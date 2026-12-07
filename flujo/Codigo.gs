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

// Estados de la prenda con los que sí se acepta la devolución
const ESTADOS_ACEPTADOS = ['SIN USAR Y CON ETIQUETAS', 'DEFECTO DE FABRICA'];

const UN_DIA_MS = 24 * 60 * 60 * 1000;

/* ───────────── Configuración (se corre una sola vez, a mano) ───────────── */

/**
 * Crea el formulario de devoluciones, manda sus respuestas a la hoja de
 * cálculo y crea el disparador que corre cada vez que alguien lo envía.
 */
function configurar() {
  const libro = abrirLibro();

  const form = FormApp.create('Teline · Solicitud de devolución');
  form.setDescription('Tienes 30 días después de recibir tu pedido para pedir una devolución. ' +
    'Algunos productos no aceptan devolución.');
  form.addTextItem().setTitle('Folio del pedido').setHelpText('Ejemplo: TL-1001').setRequired(true);
  form.addTextItem().setTitle('Código del producto').setHelpText('Viene en tu ticket. Ejemplo: P001').setRequired(true);
  form.addTextItem().setTitle('Correo electrónico').setRequired(true);
  form.addMultipleChoiceItem().setTitle('Motivo')
    .setChoiceValues(['No me quedó', 'No me gustó', 'Llegó un producto diferente', 'Otro'])
    .setRequired(true);
  form.addMultipleChoiceItem().setTitle('Estado de la prenda')
    .setChoiceValues(['Sin usar y con etiquetas', 'Defecto de fábrica', 'Usada', 'Dañada'])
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
  const libro = abrirLibro();
  const hoja = libro.getSheetByName(HOJA_SOLICITUDES);
  let solicitud = { fecha: new Date(), folio: '', codigo: '', correo: '', motivo: '', estado: '' };

  try {
    solicitud = leerSolicitud(e);
    const config = leerConfig(libro);
    const decision = decidir(solicitud, libro, config);

    let folioDevolucion = '';
    if (decision.aprobada) {
      folioDevolucion = 'DEV-' + Utilities.formatDate(solicitud.fecha, 'America/Mexico_City', 'yyyyMMdd-HHmmss') + '-' + solicitud.folio;
      enviarGuia(solicitud, decision, folioDevolucion, config);
    } else {
      enviarRechazo(solicitud, decision.motivo);
    }
    registrar(hoja, solicitud, decision.aprobada ? 'Aprobada' : 'Rechazada', decision.motivo, folioDevolucion);
  } catch (error) {
    registrar(hoja, solicitud, 'Error', error.message, '');
    avisarError(libro, solicitud, error);
  }
}

/** Si una solicitud falla, le avisa al encargado para que la revise a mano (RNF3). */
function avisarError(libro, s, error) {
  try {
    const config = leerConfig(libro);
    GmailApp.sendEmail(config['Correo del encargado'],
      'Teline · Solicitud con error',
      'No se pudo procesar la solicitud del pedido ' + s.folio + ' (producto ' + s.codigo +
      ', correo ' + s.correo + ').\n\nError: ' + error.message +
      '\n\nRevísala a mano en la pestaña Solicitudes.');
  } catch (e) {
    // Si tampoco se puede mandar el aviso, la solicitud ya quedó registrada como «Error».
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
  // Si el plazo de Config está vacío o no es número, se marca como error en vez de aprobar o rechazar todo
  if (!(plazo > 0)) {
    throw new Error('Config: «Días de plazo» no es un número válido');
  }
  const dias = diasEntre(aFecha(pedido['Fecha de entrega']), solicitud.fecha);
  // Una fecha de entrega futura daría días negativos y se aprobaría por error
  if (dias < 0) {
    return { aprobada: false, motivo: 'El pedido todavía no se entrega' };
  }
  if (dias > plazo) {
    return { aprobada: false, motivo: 'Fuera de plazo (' + dias + ' días)' };
  }

  if (ESTADOS_ACEPTADOS.indexOf(normalizar(solicitud.estado)) === -1) {
    return { aprobada: false, motivo: 'Prenda usada o dañada' };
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
    'Imprime la guía que viene adjunta, pégala en el paquete y envíalo a más tardar en 7 días.',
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

/** Cada lunes: cuenta las solicitudes de los últimos 7 días y manda el resumen (RF8). */
function enviarReporteSemanal() {
  const libro = abrirLibro();
  const config = leerConfig(libro);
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
    'Con error: ' + (porResultado['Error'] || 0) + '\n\nRechazos por motivo:\n';
  Object.keys(porMotivo).forEach(function (m) {
    texto += '  · ' + m + ': ' + porMotivo[m] + '\n';
  });

  GmailApp.sendEmail(config['Correo del encargado'], 'Teline · Reporte semanal de devoluciones', texto);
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

/** Acepta una fecha de la hoja o un texto como 20/11/2026 o 2026-11-20. */
function aFecha(valor) {
  if (valor instanceof Date) return valor;
  const texto = String(valor).trim();
  const dma = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dma) return new Date(Number(dma[3]), Number(dma[2]) - 1, Number(dma[1]));
  const amd = texto.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (amd) return new Date(Number(amd[1]), Number(amd[2]) - 1, Number(amd[3]));
  throw new Error('Fecha de entrega no válida: ' + texto);
}

/** Días completos de calendario entre dos fechas (sin contar la hora). */
function diasEntre(inicio, fin) {
  const a = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
  const b = new Date(fin.getFullYear(), fin.getMonth(), fin.getDate());
  return Math.round((b - a) / UN_DIA_MS);
}
