/**
 * Teline · Devoluciones automáticas para una tienda de ropa en línea (caso 05)
 *
 * Cada vez que un cliente envía el Google Form, Google corre sola la función
 * alEnviarFormulario: busca el pedido, revisa el plazo, si el producto acepta
 * devolución y el estado de la prenda, decide, registra el resultado en la hoja
 * «Solicitudes» y le manda al cliente la guía en PDF o el motivo del rechazo.
 * Cada lunes a las 8:00 la función enviarReporteSemanal le manda el resumen
 * de la semana al encargado.
 */

// Nombres de las pestañas de la hoja de cálculo
const HOJA_SOLICITUDES = 'Solicitudes';
const HOJA_PEDIDOS = 'Pedidos';
const HOJA_PRODUCTOS = 'Productos';
const HOJA_CONFIG = 'Config';

// Estados de la prenda: de aquí salen las opciones del formulario y la regla de RF5
const ESTADOS_PRENDA = [
  { texto: 'Sin usar y con etiquetas', seAcepta: true },
  { texto: 'Defecto de fábrica', seAcepta: true },
  { texto: 'Usada', seAcepta: false },
  { texto: 'Dañada', seAcepta: false }
];

// Plazo de devolución del caso 05: la pestaña Config debe decir exactamente esto
const PLAZO_DEL_CASO = 30;

// Días que tiene el cliente para enviar el paquete después de que se aprueba
const DIAS_PARA_ENVIAR = 7;

// Cuánto espera una solicitud a que termine la anterior antes de marcar «Error»
const ESPERA_TURNO_MS = 30 * 1000;

const UN_DIA_MS = 24 * 60 * 60 * 1000;

/* ───────────── Configuración (se corre una sola vez, a mano) ───────────── */

/**
 * Crea el formulario de devoluciones, manda sus respuestas a la hoja de
 * cálculo y crea el disparador que corre cada vez que alguien lo envía.
 */
function configurar() {
  const libro = abrirLibro();

  const form = FormApp.create('Teline · Solicitud de devolución');
  form.setDescription('Tienes ' + PLAZO_DEL_CASO + ' días después de recibir tu pedido para pedir una devolución. ' +
    'Algunos productos no aceptan devolución.');
  form.addTextItem().setTitle('Folio del pedido').setHelpText('Ejemplo: TL-1001').setRequired(true);
  form.addTextItem().setTitle('Código del producto').setHelpText('Viene en tu ticket. Ejemplo: P001').setRequired(true);
  form.addTextItem().setTitle('Correo electrónico').setRequired(true);
  form.addMultipleChoiceItem().setTitle('Motivo')
    .setChoiceValues(['No me quedó', 'No me gustó', 'Llegó un producto diferente', 'Otro'])
    .setRequired(true);
  form.addMultipleChoiceItem().setTitle('Estado de la prenda')
    .setChoiceValues(ESTADOS_PRENDA.map(function (p) { return p.texto; }))
    .setRequired(true);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, libro.getId());

  ScriptApp.newTrigger('alEnviarFormulario').forForm(form).onFormSubmit().create();

  Logger.log('Liga del formulario para los clientes: ' + form.getPublishedUrl());
  Logger.log('Liga para editar el formulario: ' + form.getEditUrl());
}

/** Crea el disparador por hora: cada lunes a las 8:00 manda el reporte semanal. */
function programarReporte() {
  ScriptApp.newTrigger('enviarReporteSemanal')
    .timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).create();
}

/* ───────────── Disparador del formulario ───────────── */

/**
 * DISPARADOR. Google la corre sola cada vez que un cliente envía el formulario.
 * «e» trae la respuesta que se acaba de enviar.
 * Todo va dentro de try/catch: si una solicitud trae un error, se registra
 * como «Error» y las siguientes se siguen procesando (RNF3).
 */
function alEnviarFormulario(e) {
  let libro = null;
  let hoja = null;
  const turno = LockService.getScriptLock();
  let solicitud = { fecha: new Date(), folio: '', codigo: '', correo: '', motivo: '', estado: '' };

  try {
    // Abrir la hoja también va dentro del try: si falla, igual se avisa (RNF3)
    libro = abrirLibro();
    hoja = libro.getSheetByName(HOJA_SOLICITUDES);
    if (!hoja) throw new Error('No existe la pestaña «' + HOJA_SOLICITUDES + '»');

    solicitud = leerSolicitud(e);
    const config = leerConfig(libro);

    // Una solicitud a la vez: si llegan dos iguales juntas, la segunda ya ve la primera registrada
    turno.waitLock(ESPERA_TURNO_MS);
    const decision = decidir(solicitud, libro, config);

    let folioDevolucion = '';
    if (decision.aprobada) {
      folioDevolucion = crearFolioDevolucion(solicitud, hoja);
      enviarGuia(solicitud, decision, folioDevolucion, config);
    } else {
      enviarRechazo(solicitud, decision.motivo);
    }
    registrar(hoja, solicitud, decision.aprobada ? 'Aprobada' : 'Rechazada', decision.motivo, folioDevolucion);
    SpreadsheetApp.flush();
  } catch (error) {
    // Se intenta registrar el error; si ni eso se puede, el aviso al encargado sale de todos modos
    try {
      if (hoja) registrar(hoja, solicitud, 'Error', error.message, '');
    } catch (errorAlRegistrar) {
      error = new Error(error.message + ' (y no se pudo registrar en la hoja: ' + errorAlRegistrar.message + ')');
    }
    avisarError(libro, solicitud, error);
  } finally {
    turno.releaseLock();
  }
}

/**
 * Folio único de devolución: DEV-fecha-hora-pedido-código al azar.
 * El código al azar sale de un UUID, y si por casualidad ya existe en la hoja
 * se genera otro; así dos solicitudes del mismo pedido en el mismo segundo
 * nunca comparten folio.
 */
function crearFolioDevolucion(solicitud, hoja) {
  const usados = hoja.getRange(1, 9, hoja.getLastRow(), 1).getValues().map(function (r) { return String(r[0]); });
  const base = 'DEV-' + Utilities.formatDate(solicitud.fecha, 'America/Mexico_City', 'yyyyMMdd-HHmmss') + '-' + solicitud.folio;
  let folio;
  do {
    folio = base + '-' + Utilities.getUuid().substring(0, 4).toUpperCase();
  } while (usados.indexOf(folio) !== -1);
  return folio;
}

/**
 * Si una solicitud falla, le avisa al encargado para que la revise a mano (RNF3).
 * Si ni siquiera se puede leer su correo (porque no abrió la hoja), la ejecución
 * se marca como fallida: Apps Script le manda al dueño del script su correo de
 * «ejecuciones con error» y el detalle queda en la pestaña Ejecuciones.
 * Como cada envío del formulario es una ejecución aparte, las solicitudes
 * siguientes no se afectan.
 */
function avisarError(libro, s, error) {
  const detalle = 'No se pudo procesar la solicitud del pedido ' + s.folio + ' (producto ' + s.codigo +
    ', correo ' + s.correo + ').\n\nError: ' + error.message +
    '\n\nRevísala a mano en la pestaña Solicitudes.';
  try {
    GmailApp.sendEmail(leerConfig(libro)['Correo del encargado'], 'Teline · Solicitud con error', detalle);
  } catch (e) {
    console.error(detalle);
    throw new Error('Teline · Solicitud con error y sin poder avisar al encargado: ' + error.message);
  }
}

/** Convierte la respuesta del formulario en un objeto con nombres claros. */
function leerSolicitud(e) {
  const respuestas = {};
  e.response.getItemResponses().forEach(function (r) {
    respuestas[r.getItem().getTitle()] = String(r.getResponse()).trim();
  });
  return {
    fecha: e.response.getTimestamp(),
    folio: normalizar(respuestas['Folio del pedido']),
    codigo: normalizar(respuestas['Código del producto']),
    correo: respuestas['Correo electrónico'],
    motivo: respuestas['Motivo'],
    estado: respuestas['Estado de la prenda']
  };
}

/**
 * LAS REGLAS DEL NEGOCIO. Revisa en este orden y en cuanto una falla, rechaza:
 *   1. El pedido existe y trae ese producto            (RF2)
 *   2. El producto acepta devolución — la restricción  (RF4)
 *   3. Está dentro del plazo de días                  (RF3)
 *   4. La prenda está sin usar o tiene defecto        (RF5)
 *   5. Ese producto de ese pedido no tiene ya una guía (RF6)
 */
function decidir(solicitud, libro, config) {
  const pedido = leerTabla(libro, HOJA_PEDIDOS).find(function (p) {
    return normalizar(p['Folio']) === solicitud.folio && normalizar(p['Código producto']) === solicitud.codigo;
  });
  const producto = leerTabla(libro, HOJA_PRODUCTOS).find(function (p) {
    return normalizar(p['Código']) === solicitud.codigo;
  });
  if (!pedido || !producto) {
    return { aprobada: false, motivo: 'Pedido o producto no encontrado' };
  }

  // Si la columna está vacía o dice otra cosa, se toma como «No» para no aprobar por error
  if (normalizar(producto['Acepta devolución']) !== 'SI') {
    return { aprobada: false, motivo: 'Producto sin devolución' };
  }

  const plazo = Number(config['Días de plazo']);
  // El caso 05 fija 30 días: si Config dice otra cosa (vacío, 31, 30.5, texto), es error y no se decide nada
  if (plazo !== PLAZO_DEL_CASO) {
    throw new Error('Config: «Días de plazo» debe ser ' + PLAZO_DEL_CASO + ' y dice «' + config['Días de plazo'] + '»');
  }
  const dias = diasEntre(aFecha(pedido['Fecha de entrega']), solicitud.fecha);
  // Una fecha de entrega futura daría días negativos y se aprobaría por error
  if (dias < 0) {
    return { aprobada: false, motivo: 'El pedido todavía no se entrega' };
  }
  if (dias > plazo) {
    return { aprobada: false, motivo: 'Fuera de plazo (' + dias + ' días)' };
  }

  const estado = ESTADOS_PRENDA.find(function (p) {
    return normalizar(p.texto) === normalizar(solicitud.estado);
  });
  // Si alguien cambia el texto de una opción en el formulario, es error y no un rechazo equivocado
  if (!estado) throw new Error('Estado de la prenda desconocido: «' + solicitud.estado + '»');
  if (!estado.seAcepta) {
    return { aprobada: false, motivo: 'Prenda usada o dañada' };
  }

  const yaAprobada = leerTabla(libro, HOJA_SOLICITUDES).some(function (f) {
    return f['Resultado'] === 'Aprobada' && normalizar(f['Folio']) === solicitud.folio &&
      normalizar(f['Código producto']) === solicitud.codigo;
  });
  if (yaAprobada) {
    return { aprobada: false, motivo: 'Devolución ya solicitada' };
  }

  return { aprobada: true, motivo: 'Dentro de plazo (' + dias + ' días)', pedido: pedido, producto: producto };
}

/* ───────────── Resultados ───────────── */

/** Agrega el renglón de la solicitud a la pestaña Solicitudes. */
function registrar(hoja, s, resultado, motivoResultado, folioDevolucion) {
  hoja.appendRow([s.fecha, s.folio, s.codigo, s.correo, s.motivo, s.estado,
    resultado, motivoResultado, folioDevolucion]);
}

/** Aprobada: genera la guía en PDF y se la manda al cliente (RF6). */
function enviarGuia(s, decision, folioDevolucion, config) {
  const pdf = crearGuiaPdf(s, decision, folioDevolucion, config);
  GmailApp.sendEmail(s.correo,
    'Teline · Tu devolución fue aprobada (' + folioDevolucion + ')',
    'Hola, ' + decision.pedido['Cliente'] + '. Tu devolución del producto «' + decision.producto['Producto'] +
    '» (pedido ' + s.folio + ') fue aprobada.\n\n' +
    'Imprime la guía que viene adjunta, pégala en el paquete y envíalo a más tardar en ' + DIAS_PARA_ENVIAR + ' días.',
    { attachments: [pdf] });
}

/** Rechazada: le explica al cliente el motivo (RF7). */
function enviarRechazo(s, motivo) {
  GmailApp.sendEmail(s.correo,
    'Teline · Tu solicitud de devolución fue rechazada',
    'Hola. Revisamos tu solicitud del pedido ' + s.folio + ' (producto ' + s.codigo + ').\n\n' +
    'No se puede aceptar la devolución. Motivo: ' + motivo + '.\n\n' +
    'Si crees que es un error, responde a este correo.');
}

/**
 * Arma la guía en un documento de Google, la convierte a PDF y borra el
 * documento (queda solo el PDF que se adjunta al correo).
 */
function crearGuiaPdf(s, decision, folioDevolucion, config) {
  const doc = DocumentApp.create('Guía ' + folioDevolucion);
  const cuerpo = doc.getBody();
  cuerpo.appendParagraph('Teline · Guía de devolución').setHeading(DocumentApp.ParagraphHeading.HEADING1);
  cuerpo.appendParagraph('Folio de devolución: ' + folioDevolucion);
  cuerpo.appendParagraph('Pedido: ' + s.folio);
  cuerpo.appendParagraph('Cliente: ' + decision.pedido['Cliente']);
  cuerpo.appendParagraph('Producto: ' + s.codigo + ' · ' + decision.producto['Producto']);
  cuerpo.appendParagraph('Motivo: ' + s.motivo);
  cuerpo.appendParagraph('Enviar a: ' + config['Dirección de la bodega']);
  cuerpo.appendParagraph('Fecha de aprobación: ' +
    Utilities.formatDate(s.fecha, 'America/Mexico_City', 'dd/MM/yyyy HH:mm'));
  doc.saveAndClose();

  const archivo = DriveApp.getFileById(doc.getId());
  const pdf = archivo.getAs(MimeType.PDF).setName('Guia_' + folioDevolucion + '.pdf');
  archivo.setTrashed(true);
  return pdf;
}

/* ───────────── Reporte semanal (disparador por hora) ───────────── */

/**
 * DISPARADOR. Cada lunes manda el resumen (RF8). Si algo falla, intenta avisarle
 * al encargado y marca la ejecución como fallida, para que Apps Script también
 * le avise al dueño del script.
 */
function enviarReporteSemanal() {
  let config = {};
  try {
    const libro = abrirLibro();
    config = leerConfig(libro);
    if (!config['Correo del encargado']) throw new Error('Config: falta «Correo del encargado»');
    GmailApp.sendEmail(config['Correo del encargado'], 'Teline · Reporte semanal de devoluciones',
      armarReporte(libro));
  } catch (error) {
    if (config['Correo del encargado']) {
      try {
        GmailApp.sendEmail(config['Correo del encargado'], 'Teline · El reporte semanal falló',
          'No se pudo armar el reporte de esta semana.\n\nError: ' + error.message);
      } catch (errorAlAvisar) {
        console.error('Tampoco se pudo avisar al encargado: ' + errorAlAvisar.message);
      }
    }
    throw new Error('Teline · Falló el reporte semanal: ' + error.message);
  }
}

/** Cuenta las solicitudes de los últimos 7 días y arma el texto del reporte. */
function armarReporte(libro) {
  const desde = new Date(Date.now() - 7 * UN_DIA_MS);

  const semana = leerTabla(libro, HOJA_SOLICITUDES).filter(function (f) {
    // Un renglón sin fecha válida se salta en lugar de detener todo el reporte
    return f['Fecha de solicitud'] instanceof Date && f['Fecha de solicitud'] >= desde;
  });

  const porResultado = {};
  const porMotivo = {};
  semana.forEach(function (f) {
    porResultado[f['Resultado']] = (porResultado[f['Resultado']] || 0) + 1;
    if (f['Resultado'] === 'Rechazada') {
      const motivo = String(f['Motivo del resultado']).replace(/ \(.*\)$/, '');
      porMotivo[motivo] = (porMotivo[motivo] || 0) + 1;
    }
  });

  let texto = 'Reporte de devoluciones de los últimos 7 días\n\n' +
    'Solicitudes recibidas: ' + semana.length + '\n' +
    'Aprobadas: ' + (porResultado['Aprobada'] || 0) + '\n' +
    'Rechazadas: ' + (porResultado['Rechazada'] || 0) + '\n' +
    'Con error: ' + (porResultado['Error'] || 0) + '\n';
  // Cualquier otro resultado (p. ej. un renglón viejo que dice «Recibida») también se muestra,
  // para que la suma de las categorías siempre dé el total de recibidas
  Object.keys(porResultado).forEach(function (r) {
    if (['Aprobada', 'Rechazada', 'Error'].indexOf(r) === -1) {
      texto += 'Otro resultado («' + (r || 'vacío') + '»): ' + porResultado[r] + '\n';
    }
  });
  texto += '\nRechazos por motivo:\n';
  Object.keys(porMotivo).forEach(function (m) {
    texto += '  · ' + m + ': ' + porMotivo[m] + '\n';
  });

  return texto;
}

/* ───────────── Funciones de apoyo ───────────── */

/**
 * Abre la hoja de cálculo de la tienda. Su ID no está escrito en el código:
 * se guarda en Propiedades del script (Configuración del proyecto) como ID_HOJA.
 */
function abrirLibro() {
  const id = PropertiesService.getScriptProperties().getProperty('ID_HOJA');
  return SpreadsheetApp.openById(id);
}

/**
 * Lee una pestaña y devuelve una lista de objetos, uno por renglón, usando
 * los encabezados como nombres: [{ 'Folio': 'TL-1001', 'Cliente': 'Ana López', ... }]
 */
function leerTabla(libro, nombreHoja) {
  const valores = libro.getSheetByName(nombreHoja).getDataRange().getValues();
  const encabezados = valores[0].map(function (h) { return String(h).trim(); });
  return valores.slice(1).map(function (renglon) {
    const objeto = {};
    encabezados.forEach(function (h, i) { objeto[h] = renglon[i]; });
    return objeto;
  });
}

/** Lee la pestaña Config como { 'Correo del encargado': ..., 'Días de plazo': 30, ... } */
function leerConfig(libro) {
  const config = {};
  leerTabla(libro, HOJA_CONFIG).forEach(function (f) { config[String(f['Dato']).trim()] = f['Valor']; });
  return config;
}

/** Quita espacios y acentos y pasa a mayúsculas, para comparar sin fallar por cómo se escribió. */
function normalizar(texto) {
  return String(texto).trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Acepta una fecha de la hoja o un texto como 20/11/2026 o 2026-11-20.
 * Rechaza fechas imposibles como 31/11/2026: JavaScript las «corrige» solo
 * (las convierte en 1/12/2026), así que se revisa que día, mes y año no cambien.
 */
function aFecha(valor) {
  if (valor instanceof Date) {
    if (isNaN(valor.getTime())) throw new Error('Fecha de entrega no válida');
    return valor;
  }
  const texto = String(valor).trim();
  const dma = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dma) return fechaExacta(Number(dma[3]), Number(dma[2]), Number(dma[1]), texto);
  const amd = texto.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (amd) return fechaExacta(Number(amd[1]), Number(amd[2]), Number(amd[3]), texto);
  throw new Error('Fecha de entrega no válida: ' + texto);
}

/** Arma la fecha y comprueba que exista de verdad en el calendario. */
function fechaExacta(anio, mes, dia, texto) {
  const fecha = new Date(anio, mes - 1, dia);
  if (fecha.getFullYear() !== anio || fecha.getMonth() !== mes - 1 || fecha.getDate() !== dia) {
    throw new Error('Fecha de entrega imposible: ' + texto);
  }
  return fecha;
}

/* ───────────── Pruebas que se pueden repetir ───────────── */

/**
 * Se corre a mano desde el editor (Ejecutar → probarReglas). No manda correos
 * ni escribe en la hoja: solo revisa las funciones de fechas y las reglas
 * de decidir con datos de ejemplo, y escribe en el registro cuántas pasaron.
 */
function probarReglas() {
  const casos = [
    ['31/11/2026 es fecha imposible', function () { return lanzaError(function () { aFecha('31/11/2026'); }); }],
    ['30/02/2026 es fecha imposible', function () { return lanzaError(function () { aFecha('30/02/2026'); }); }],
    ['Date inválido se rechaza', function () { return lanzaError(function () { aFecha(new Date('xyz')); }); }],
    ['Texto sin formato se rechaza', function () { return lanzaError(function () { aFecha('ayer'); }); }],
    ['30/11/2026 es válida', function () { return aFecha('30/11/2026').getDate() === 30; }],
    ['2026-11-20 es válida', function () { return aFecha('2026-11-20').getMonth() === 10; }],
    ['29/02/2028 (bisiesto) es válida', function () { return aFecha('29/02/2028').getDate() === 29; }],
    ['Entrega 6/11 y solicitud 6/12 = 30 días', function () { return diasEntre(new Date(2026, 10, 6), new Date(2026, 11, 6, 22, 0)) === 30; }],
    ['Entrega 5/11 y solicitud 6/12 = 31 días', function () { return diasEntre(new Date(2026, 10, 5), new Date(2026, 11, 6, 8, 0)) === 31; }],
    ['Entrega futura da días negativos', function () { return diasEntre(new Date(2026, 11, 10), new Date(2026, 11, 6)) < 0; }],

    ['Decidir: pedido que no existe', function () { return motivoDe({ folio: 'TL-9' }) === 'Pedido o producto no encontrado'; }],
    ['Decidir: producto sin devolución', function () { return motivoDe({ codigo: 'P2' }) === 'Producto sin devolución'; }],
    ['Decidir: 30 días se aprueba', function () { return motivoDe({}) === 'Dentro de plazo (30 días)'; }],
    ['Decidir: 31 días se rechaza', function () { return motivoDe({ fecha: new Date(2026, 11, 7) }) === 'Fuera de plazo (31 días)'; }],
    ['Decidir: entrega futura se rechaza', function () { return motivoDe({ fecha: new Date(2026, 10, 1) }) === 'El pedido todavía no se entrega'; }],
    ['Decidir: prenda usada se rechaza', function () { return motivoDe({ estado: 'Usada' }) === 'Prenda usada o dañada'; }],
    ['Decidir: prenda dañada se rechaza', function () { return motivoDe({ estado: 'Dañada' }) === 'Prenda usada o dañada'; }],
    ['Decidir: defecto de fábrica se aprueba', function () { return motivoDe({ estado: 'Defecto de fábrica' }) === 'Dentro de plazo (30 días)'; }],
    ['Decidir: estado desconocido es error', function () { return lanzaError(function () { motivoDe({ estado: 'Nueva' }); }); }],
    ['Decidir: Config en 31 es error', function () { return lanzaError(function () { motivoDe({}, 31); }); }],
    ['Decidir: devolución ya aprobada se rechaza', function () { return motivoDe({ codigo: 'P3' }) === 'Devolución ya solicitada'; }],
    ['Decidir: una rechazada antes no estorba', function () { return motivoDe({ codigo: 'P4' }) === 'Dentro de plazo (30 días)'; }]
  ];
  let pasaron = 0;
  casos.forEach(function (c) {
    const ok = c[1]();
    if (ok) pasaron++;
    Logger.log((ok ? 'PASA   ' : 'FALLA  ') + c[0]);
  });
  Logger.log(pasaron + ' de ' + casos.length + ' pruebas pasaron');
}

/**
 * Corre decidir con una hoja de ejemplo que solo existe en memoria. «cambios»
 * reemplaza datos de una solicitud que sí se aprobaría (pedido entregado el
 * 6/11/2026 y solicitud del 6/12/2026). Devuelve el motivo del resultado.
 */
function motivoDe(cambios, plazo) {
  const tablas = {};
  tablas[HOJA_PEDIDOS] = [['Folio', 'Cliente', 'Código producto', 'Fecha de entrega']]
    .concat(['P1', 'P2', 'P3', 'P4'].map(function (c) { return ['TL-1', 'Ejemplo', c, '2026-11-06']; }));
  tablas[HOJA_PRODUCTOS] = [['Código', 'Producto', 'Categoría', 'Acepta devolución'],
    ['P1', 'Playera', 'Ropa', 'Sí'], ['P2', 'Aretes', 'Accesorios', 'No'],
    ['P3', 'Jeans', 'Ropa', 'Sí'], ['P4', 'Blusa', 'Ropa', 'Sí']];
  tablas[HOJA_SOLICITUDES] = [['Folio', 'Código producto', 'Resultado'],
    ['TL-1', 'P3', 'Aprobada'], ['TL-1', 'P4', 'Rechazada']];
  const libroDeEjemplo = {
    getSheetByName: function (nombre) {
      return { getDataRange: function () { return { getValues: function () { return tablas[nombre]; } }; } };
    }
  };
  const solicitud = Object.assign({ fecha: new Date(2026, 11, 6), folio: 'TL-1', codigo: 'P1',
    estado: 'Sin usar y con etiquetas' }, cambios);
  return decidir(solicitud, libroDeEjemplo, { 'Días de plazo': plazo || PLAZO_DEL_CASO }).motivo;
}

function lanzaError(fn) {
  try { fn(); return false; } catch (e) { return true; }
}

/** Días completos de calendario entre dos fechas (sin contar la hora). */
function diasEntre(inicio, fin) {
  const a = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
  const b = new Date(fin.getFullYear(), fin.getMonth(), fin.getDate());
  return Math.round((b - a) / UN_DIA_MS);
}
