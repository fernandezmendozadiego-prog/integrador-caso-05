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
| T16 | RNF1 | Enviar el formulario desde el celular con la computadora apagada | Se procesa completo | Computadora en suspensión de 11:24 a 11:27 p. m. (registro de Windows). Desde el celular se envió TL-1001 · P007 a las 11:25 p. m. y a las 11:25 p. m. llegó al celular el correo «Tu solicitud de devolución fue rechazada» con su motivo (grabado en video) | Sí |
| T17 | RF6 (después de la revisión 3) | TL-1003 · P003 · sin usar | Folio de devolución con el folio del pedido | Aprobada, folio DEV-20261206-225614-TL-1003 | Sí |
| T18 | RNF3 (después de la revisión 4) | TL-1002 · correo «correo-sin-arroba» | «Error» en la hoja y aviso al encargado | «Error» registrado y llegó el correo «Teline · Solicitud con error» al encargado | Sí |

## Indicadores: antes y después

**Cómo se obtuvieron:** el caso es ficticio, no existe una tienda real donde cronometrar a una persona. Por eso:

- **Antes (a mano)** es la **estimación** de la Misión 2 ([2-negocio.md](2-negocio.md)), paso por paso. No es una medición.
- **Después (automático)** está **medido** con los registros reales del sistema: la pestaña *Ejecuciones* de Apps Script (duración de cada corrida disparada por el formulario el 6 de diciembre) y la hora de llegada de los correos en Gmail.

| Indicador | Cómo se mide | Antes (a mano) | Después (automático) | Mejora |
|---|---|---|---|---|
| Tiempo por solicitud | Del envío del formulario a la respuesta al cliente | ≈ 12 min (estimado, Misión 2) | 4.2 s de proceso en promedio (20 ejecuciones, de 2.2 s a 7.1 s); el correo llegó en el mismo minuto del envío en todas | De minutos a segundos |
| Errores | Solicitudes resueltas con el resultado equivocado | No medido (caso ficticio) | 0 de 18 pruebas ejecutadas (T1–T18) | — |
| **Propio:** trabajo del encargado por semana | Tiempo que el encargado dedica a devoluciones | ≈ 9 h (estimado, Misión 2: 40 × 12 min + 1 h de reporte) | Solo revisa las solicitudes marcadas «Error» (le llega aviso) y lee el reporte del lunes; no medido | Ya no atiende cada solicitud a mano |

## Revisión de código

**Revisó:** revisión hecha con apoyo de IA (Claude, de Anthropic), declarada. Cada hallazgo se corrigió en Apps Script y se subió como un commit aparte. · **Fecha:** 6 de diciembre de 2026

| # | Qué encontró | Archivo y línea | Cómo lo corregí | Commit |
|---|---|---|---|---|
| 1 | Si «Días de plazo» en Config queda vacío o con texto, `Number()` da 0 o `NaN`: con 0 se rechaza todo y con `NaN` la comparación `dias > plazo` siempre es falsa y se aprueba todo | `flujo/Codigo.gs` línea 145 | Si el plazo no es un número mayor que 0, se lanza un error y la solicitud queda como «Error» | [6f69093](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/6f69093735159be803a9486a9442888866888ba4) |
| 2 | Si la fecha de entrega del pedido es futura (pedido aún no entregado o fecha mal capturada), los días salen negativos y la devolución se aprueba | `flujo/Codigo.gs` línea 150 | Si los días son negativos se rechaza con «El pedido todavía no se entrega» | [b7bbf49](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/b7bbf491d9e686b22fb3460b55cba685e1254ec1) |
| 3 | El folio de devolución solo usaba fecha y hora: dos solicitudes en el mismo segundo tendrían el mismo folio | `flujo/Codigo.gs` línea 78 | Se le agrega el folio del pedido: `DEV-aaaaMMdd-HHmmss-TL-1003` (probado en T17) | [cf5e8bd](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/cf5e8bd0cd00646c2b57d49d2765ffe9ae2635eb) |
| 4 | Cuando una solicitud daba «Error», el cliente no recibía nada y el encargado no se enteraba hasta revisar la hoja | `flujo/Codigo.gs` línea 91 | Nueva función `avisarError`: manda correo al encargado con el folio y el error (probado en T18) | [17e2d6f](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/17e2d6f5aef5b7dba6304fc99eb5789936a207a3) |
| 5 | En el reporte semanal, un renglón de Solicitudes con la fecha vacía o escrita a mano hacía que `aFecha` lanzara error y no se mandaba el reporte completo | `flujo/Codigo.gs` línea 226 | Solo se cuentan renglones cuya fecha es una fecha real; los demás se saltan | [ccc53ba](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/ccc53ba08562be6b951ef68a9fe4ac74d5e99c2c) |
