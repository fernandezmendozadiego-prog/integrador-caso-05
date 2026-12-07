# Misión 7 · Calidad

## Pruebas del sistema

Hechas el 6 de diciembre de 2026 enviando el formulario real y revisando la hoja **Solicitudes** y el correo. Los pedidos y productos son los de la hoja de prueba (datos inventados).

| # | Requisito | Datos enviados | Resultado esperado | Resultado obtenido | ¿Pasa? |
|---|---|---|---|---|---|
| T1 | RF1, RF6 | TL-1001 · P001 · sin usar y con etiquetas | Aprobada y guía PDF por correo | Aprobada «Dentro de plazo (16 días)», folio DEV-20261206-204849, correo con PDF | Sí |
| T2 | RF2 | TL-9999 (no existe) · P001 | Rechazo «pedido o producto no encontrado» | Rechazada «Pedido o producto no encontrado» | Sí |
| T3 | RF2 | TL-1001 · P003 (no viene en ese pedido) | Rechazo «pedido o producto no encontrado» | Rechazada «Pedido o producto no encontrado» | Sí |
| T4 | RF4 (restricción) | TL-1001 · P005 (marcado «No») | Rechazo «producto sin devolución» | Rechazada «Producto sin devolución» | Sí |
| T5 | RF4 (restricción) | TL-1003 · P006 (marcado «No») | Rechazo «producto sin devolución» | Rechazada «Producto sin devolución» | Sí |
| T6 | RF3 | TL-1008 · P002, entregado hace 30 días | Aprobada (el día 30 todavía cuenta) | Aprobada «Dentro de plazo (30 días)» | Sí |
| T7 | RF3 | TL-1009 · P003, entregado hace 31 días | Rechazo «fuera de plazo» | Rechazada «Fuera de plazo (31 días)» | Sí |
| T8 | RF5 | TL-1005 · P004 · usada | Rechazo «prenda usada o dañada» | Rechazada «Prenda usada o dañada» | Sí |
| T9 | RF5 | TL-1005 · P004 · defecto de fábrica | Aprobada | Aprobada «Dentro de plazo (11 días)» | Sí |
| T10 | RF2 | « tl-1003 » · « p003» (minúsculas y espacios) | Lo reconoce igual | Aprobada «Dentro de plazo (8 días)» | Sí |
| T11 | RNF3 | Correo mal escrito: «correo-sin-arroba» | Queda como «Error» y no se detiene | «Error: El correo electrónico no es válido» y la T12 se procesó normal | Sí |
| T12 | RF4, RF7 | TL-1006 · P010 (marcado «No») | Rechazo y correo con el motivo | Rechazada «Producto sin devolución», correo recibido | Sí |
| T13 | RF7 | Las 7 solicitudes rechazadas | Cada una recibe correo con su motivo | 7 correos «Tu solicitud de devolución fue rechazada», uno por cada pedido rechazado (T2–T5, T7, T8, T12) | Sí |
| T14 | RF8 | Se corrió `enviarReporteSemanal` a mano | Totales iguales a la hoja | Correo: 13 recibidas, 4 aprobadas, 7 rechazadas, 1 con error, rechazos por motivo; coincide con la hoja | Sí |
| T15 | RNF2 | Hora del formulario contra hora del correo | 2 minutos o menos | Todos los correos llegaron en el mismo minuto del envío | Sí |
| T16 | RNF1 | Enviar el formulario desde el celular con la computadora apagada | Se procesa completo | _Pendiente: se hace el 7 de diciembre_ | — |

## Indicadores: antes y después

Medidos con cronómetro por _(nombre de la persona de otro equipo)_. «Antes» es hacer 5 devoluciones a mano (buscar el pedido en la hoja, revisar el producto, contar los días, escribir el correo y la guía); «después» es enviar 5 formularios y esperar el correo.

| Indicador | Cómo se mide | Antes (a mano) | Después (automático) | Mejora |
|---|---|---|---|---|
| Tiempo por solicitud | Promedio de 5 solicitudes, del envío a la respuesta al cliente | ___ min | ___ min | ___ |
| Errores | Solicitudes mal resueltas de 5 (motivo equivocado o plazo mal contado) | ___ de 5 | ___ de 5 | ___ |
| **Propio:** trabajo del encargado por semana | Minutos que el encargado pasa en devoluciones (revisar + reporte) | ___ min | ___ min | ___ |

## Revisión de código

Revisó: _(nombre y equipo)_ · Fecha: ___

| # | Qué encontró | Archivo y línea | Cómo lo corregí | Commit |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
