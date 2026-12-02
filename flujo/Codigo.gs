/**
 * Teline · Devoluciones automáticas para una tienda de ropa en línea (caso 05)
 *
 * Revisión 1: el disparador ya funciona. Cada vez que un cliente envía el
 * Google Form, la función alEnviarFormulario corre sola en los servidores de
 * Google, registra la solicitud en la hoja «Solicitudes» y le avisa al cliente.
 */

// Nombre de la pestaña donde se registran las solicitudes
const HOJA_SOLICITUDES = 'Solicitudes';

/**
 * Abre la hoja de cálculo de la tienda. Su ID no está escrito en el código:
 * se guarda en Propiedades del script (Configuración del proyecto) como ID_HOJA.
 */
function abrirLibro() {
  const id = PropertiesService.getScriptProperties().getProperty('ID_HOJA');
  return SpreadsheetApp.openById(id);
}

/**
 * Se corre UNA sola vez, a mano, desde el editor.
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

/**
 * DISPARADOR. Google la corre sola cada vez que un cliente envía el formulario.
 * «e» trae la respuesta que se acaba de enviar.
 */
function alEnviarFormulario(e) {
  const respuestas = {};
  e.response.getItemResponses().forEach(function (r) {
    respuestas[r.getItem().getTitle()] = String(r.getResponse()).trim();
  });

  const solicitud = {
    fecha: e.response.getTimestamp(),
    folio: respuestas['Folio del pedido'].toUpperCase(),
    codigo: respuestas['Código del producto'].toUpperCase(),
    correo: respuestas['Correo electrónico'],
    motivo: respuestas['Motivo'],
    estado: respuestas['Estado de la prenda']
  };

  abrirLibro().getSheetByName(HOJA_SOLICITUDES).appendRow([
    solicitud.fecha, solicitud.folio, solicitud.codigo, solicitud.correo,
    solicitud.motivo, solicitud.estado, 'Recibida', '', ''
  ]);

  GmailApp.sendEmail(solicitud.correo,
    'Teline · Recibimos tu solicitud de devolución',
    'Hola. Recibimos tu solicitud de devolución del pedido ' + solicitud.folio +
    ' (producto ' + solicitud.codigo + '). En unos minutos te llega la respuesta.');
}
