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
| T14 | RF8 (a mano) | Se corrió `enviarReporteSemanal` a mano desde el editor (tipo «Editor») | Totales iguales a la hoja | Correo: 13 recibidas, 4 aprobadas, 7 rechazadas, 1 con error. **La suma daba 12, no 13:** el renglón que faltaba es una prueba del primer prototipo (1 dic, TL-1003 · P006) con resultado «Recibida», que el reporte contaba como recibida pero en ninguna categoría. Corregido: ahora el reporte también muestra «Otro resultado» (ver T24) | Sí, después de la corrección |
| T15 | RNF2 | Hora del formulario contra hora del correo | 2 minutos o menos | Todos los correos llegaron en el mismo minuto del envío | Sí |
| T16 | RNF1 | Enviar el formulario desde el celular con la computadora apagada | Se procesa completo | Repetida el 10 de diciembre de 2026 con la computadora **apagada por completo** ([video de la computadora apagada, 7:37 p. m.](https://drive.google.com/file/d/15joulzk2eLAda1Ui6g6S3nB3vwYxyuIN/view?usp=sharing)). Desde el celular ([video de pantalla, 2 min 18 s](https://drive.google.com/file/d/10gKvcVrPwFQ-ShdXcdvym6Zrc8SIzkba/view?usp=sharing)) se enviaron TL-1001 · P005 a las 7:38 p. m. → «Rechazada: producto sin devolución» y TL-1002 · P003 a las 7:39 p. m. → «Rechazada: pedido o producto no encontrado». Las dos filas aparecieron en *Solicitudes* y el correo automático llegó al celular a las 7:39 p. m. | Sí |
| T17 | RF6 (después de la revisión 3) | TL-1003 · P003 · sin usar | Folio de devolución con el folio del pedido | Aprobada, folio DEV-20261206-225614-TL-1003 | Sí |
| T18 | RNF3 (después de la revisión 4) | TL-1002 · correo «correo-sin-arroba» | «Error» en la hoja y aviso al encargado | «Error» registrado y llegó el correo «Teline · Solicitud con error» al encargado | Sí |

### Pruebas agregadas después de las observaciones del docente (10 de diciembre de 2026)

| # | Requisito / hallazgo | Datos enviados | Resultado esperado | Resultado obtenido | ¿Pasa? |
|---|---|---|---|---|---|
| T19 | RF1 | Se contaron las respuestas del formulario contra los renglones de Solicitudes desde el 6 de diciembre (código final) | Cada respuesta tiene su renglón | 26 respuestas y 26 renglones. Las 2 respuestas del 1 de diciembre son del primer prototipo, antes de la versión final del código | Sí |
| T20 | RF6 · H4 | Dos solicitudes iguales TL-1003 · P003 enviadas al mismo tiempo | Dos folios distintos | DEV-20261210-175802-TL-1003-4E54 y DEV-20261210-175803-TL-1003-451C, ambas registradas 17:58:03 | Sí |
| T21 | RF3 · H2 · RNF3 | Config «Días de plazo» cambiado a 31; luego TL-1003 · P003 (que sí se aprobaría) | «Error», no se aprueba ni se rechaza, y aviso al encargado | «Error: Config: «Días de plazo» debe ser 30 y dice «31»» y llegó el correo «Teline · Solicitud con error» | Sí |
| T22 | RNF3 · H6 | Config regresado a 30; la misma solicitud otra vez | Se procesa normal, el error anterior no la afecta | Aprobada «Dentro de plazo (12 días)», DEV-20261210-180015-TL-1003-629B | Sí |
| T23 | H3 | Función `probarReglas` en el editor de Apps Script (31/11/2026, 30/02/2026, Date inválido, texto, fechas válidas, bisiesto, 30 y 31 días, entrega futura) | Las 10 pasan | «10 de 10 pruebas pasaron» (registro de ejecución, 10 dic 2026 5:56 p. m.) | Sí |
| T24 | RF8 · H1 | Ninguno: se esperó al lunes | El reporte llega solo por el activador | Activador `enviarReporteSemanal` «basado en el tiempo» instalado; ejecución del **7 dic 2026 8:33:06 a. m.**, tipo **Basada en el tiempo**, Completada; llegó el correo con 22 recibidas, 7 aprobadas, 12 rechazadas y 2 con error. Faltaba 1 por el renglón «Recibida» de T14; con la corrección, el reporte lo muestra como «Otro resultado» (probado con datos de ejemplo) | Sí |

## Indicadores: antes y después

**Cómo se obtuvieron:** el caso es ficticio, no existe una tienda real donde cronometrar a una persona. Por eso:

- **Antes (a mano)** es la **estimación** de la Misión 2 ([2-negocio.md](2-negocio.md)), paso por paso, y además se **midió con cronómetro** el proceso manual en 5 registros (sección «Medición manual»).
- **Después (automático)** está **medido** con los registros reales del sistema: la pestaña *Ejecuciones* de Apps Script (duración de cada corrida disparada por el formulario el 6 de diciembre) y la hora de llegada de los correos en Gmail.

| Indicador | Cómo se mide | Antes (a mano) | Después (automático) | Mejora |
|---|---|---|---|---|
| Tiempo por solicitud | Del envío del formulario a la respuesta al cliente | ≈ 12 min (estimado, Misión 2); **46.5 s medido a mano** (5 registros, ver abajo) | 4.2 s de proceso en promedio (20 ejecuciones, de 2.2 s a 7.1 s); el correo llegó en el mismo minuto del envío en todas | De minutos a segundos |
| Errores | Solicitudes resueltas con el resultado equivocado | No medido (caso ficticio) | 0 resultados equivocados en las pruebas T1–T24. Ojo: son pruebas, no una tasa de errores comparable con el «antes» | — |
| **Propio:** trabajo del encargado por semana | Tiempo que el encargado dedica a devoluciones | ≈ 9 h (estimado, Misión 2: 40 × 12 min + 1 h de reporte) | Solo revisa las solicitudes marcadas «Error» (le llega aviso) y lee el reporte del lunes; no medido | Ya no atiende cada solicitud a mano |

### Medición manual (5 registros)

El docente pidió medir el proceso manual con cinco registros. Procedimiento:

1. Se tomaron las **5 primeras filas** de la pestaña *Pedidos* de «Teline · Devoluciones».
2. Cada una se resolvió **a mano**, con cronómetro del celular: leer la fecha de entrega en *Pedidos* (fecha de solicitud: 6 de diciembre; plazo de 30 días), buscar el producto en *Productos* y leer «Acepta devolución», decidir y escribir y enviar el correo de respuesta desde Gmail.
3. El tiempo automático es el promedio medido en la pestaña *Ejecuciones* de Apps Script.

| # | Pedido · producto | Fecha de entrega | Resultado esperado | A mano (s) | Automático (s) |
|---|---|---|---|---|---|
| 1 | TL-1001 · P001 | 20 nov | Aprobada (16 días) | 59.14 | 4.2 (promedio) |
| 2 | TL-1001 · P005 | 20 nov | Rechazada: producto sin devolución | 23.78 | 4.2 (promedio) |
| 3 | TL-1002 · P002 | 15 oct | Rechazada: fuera de plazo | 50.14 | 4.2 (promedio) |
| 4 | TL-1003 · P003 | 28 nov | Aprobada (8 días) | 40.14 | 4.2 (promedio) |
| 5 | TL-1003 · P006 | 28 nov | Rechazada: producto sin devolución | 59.14 | 4.2 (promedio) |
| **Total / promedio** | | | | **232.34 s · 46.5 s** | **4.2 s** |

**Resultado:** a mano se tardó **46.5 s por solicitud** en promedio (de 23.8 s a 59.1 s); el flujo tarda 4.2 s, unas **11 veces menos**, y sin que nadie intervenga. La medición manual no incluye hacer la guía en PDF ni anotar en la hoja, así que el tiempo real a mano es mayor.

**Midió:** Diego Fernández Mendoza · **Fecha:** 10 de diciembre de 2026

## Revisión de código con otro equipo

**Revisó:** Javier Aram Ortega Cortez · **Equipo:** caso 20 (Javier Aram Ortega Cortez y Yordi Hernández Coronado) · **Archivo:** `flujo/Codigo.gs` · **Recibida por Telegram y atendida:** 13 de diciembre de 2026

**Opinión general:** «En general está muy bien: ordenado, bien comentado, cada solicitud va en su propio try/catch, validas fechas imposibles, el ID de la hoja está en Propiedades del script y no hay contraseñas en el código.»

Las líneas son las de la versión que revisó, antes de las correcciones.

| # | Qué encontró | Archivo y línea | Qué se hizo | Commit |
|---|---|---|---|---|
| 1 | La misma devolución se puede aprobar varias veces: dos envíos iguales dan dos guías con folios distintos | `flujo/Codigo.gs` 162–197 | **Corregido.** `decidir` busca en Solicitudes una «Aprobada» con el mismo folio y código, y rechaza con «Devolución ya solicitada». Las solicitudes pasan de una en una (`LockService`) para que dos envíos al mismo tiempo no se aprueben los dos | [a40c3f9](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/a40c3f922c0502b6a2af290325f91660ab65ac78) |
| 2 | No se comprueba que quien pide sea el cliente: con el folio y el código, cualquiera recibe la guía | `flujo/Codigo.gs` 149, 210–215, 237 | **No corregido, queda como limitación conocida.** La pestaña Pedidos no trae el correo del cliente, así que no hay contra qué compararlo. Para una tienda real habría que agregar esa columna y mandar la guía solo a ese correo | — |
| 3 | Los estados de la prenda están en dos lugares; si cambia el texto de una opción, todo se rechaza sin avisar | `flujo/Codigo.gs` 19, 44–45 | **Corregido.** Una sola lista, `ESTADOS_PRENDA`, para el formulario y la regla. Un estado desconocido ahora da «Error» y aviso al encargado | [a40c3f9](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/a40c3f922c0502b6a2af290325f91660ab65ac78) |
| 4 | El plazo está repetido en el código y en Config; el «7 días» del correo está fijo | `flujo/Codigo.gs` 22, 178–181, 214 | **Corregido en parte.** Los 7 días son la constante `DIAS_PARA_ENVIAR` y el texto del formulario usa `PLAZO_DEL_CASO`. Config se conserva a propósito: comprobar que diga 30 es la corrección H2 que pidió el docente | [a40c3f9](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/a40c3f922c0502b6a2af290325f91660ab65ac78) |
| 5 | El reporte semanal no tiene manejo de errores | `flujo/Codigo.gs` 254–292 | **Corregido.** `enviarReporteSemanal` tiene `try/catch`: avisa al encargado y marca la ejecución como fallida para que Apps Script avise al dueño | [a40c3f9](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/a40c3f922c0502b6a2af290325f91660ab65ac78) |
| 6 | Las pruebas no cubren las reglas de `decidir` | `flujo/Codigo.gs` 365–385 | **Corregido.** `probarReglas` pasó de 10 a 22 casos, con datos de ejemplo en memoria (T25) | [a40c3f9](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/a40c3f922c0502b6a2af290325f91660ab65ac78) |
| 7 | RNF1 seguía como «Parcial» aunque T16 ya se repitió con la computadora apagada | [3-requisitos.md](3-requisitos.md) 40 | **Corregido.** Cambió a «Cumple» | commit «Revisión de código de Javi: documentos» |

### Pruebas de estas correcciones (13 de diciembre de 2026)

T25 a T29 se corrieron con el mismo `Codigo.gs` en la computadora con Node.js 24, con la hoja, el correo y Drive simulados. T30 es un envío real del formulario.

| # | Qué se probó | Resultado obtenido | ¿Pasa? |
|---|---|---|---|
| T25 | `probarReglas`: fechas y las reglas de `decidir` | 22 de 22 pruebas pasaron | Sí |
| T26 | Solicitud aprobada y luego otra igual | La primera «Aprobada» con guía; la segunda «Rechazada: Devolución ya solicitada», sin folio ni guía | Sí |
| T27 | Rechazada y con «Error» primero, y después una correcta del mismo producto | La correcta se aprueba: solo estorba una «Aprobada» anterior | Sí |
| T28 | Estado de la prenda que no existe en la lista | «Error», no «Prenda usada o dañada» | Sí |
| T29 | Reporte semanal normal, sin la pestaña Solicitudes y sin correo del encargado | Normal: llega. Sin pestaña: aviso al encargado y ejecución fallida. Sin correo: ejecución fallida | Sí |
| T30 | **Envío real del formulario:** TL-1001 · P001 · sin usar, que ya tenía una devolución aprobada | Renglón del 13 de diciembre, 3:51:21 p. m.: «Rechazada: Devolución ya solicitada», sin folio | Sí |

La prueba T20 (dos solicitudes iguales, las dos aprobadas) es anterior a este cambio; ahora la segunda se rechaza.

## Correcciones por las observaciones del docente (8 de diciembre de 2026)

| Hallazgo | Qué se corrigió | Dónde | Prueba | Commit |
|---|---|---|---|---|
| H1 · Reporte semanal no acreditado | Se documentó el activador instalado y la ejecución automática del lunes 7 de diciembre; el reporte ahora muestra «Otro resultado» para que la suma cuadre | `flujo/Codigo.gs` `enviarReporteSemanal`; [6-flujo.md](6-flujo.md) | T14, T24 | [b2aed37](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/b2aed37686344ff0b9fb296249514bafdd4fc8f2) |
| H2 · Plazo configurable | El plazo de Config debe ser exactamente 30 (`PLAZO_DEL_CASO`); 31, 30.5, vacío o texto dan «Error» | `flujo/Codigo.gs` `decidir` | T21 | [b2aed37](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/b2aed37686344ff0b9fb296249514bafdd4fc8f2) |
| H3 · Fechas inválidas | `aFecha` revisa que día, mes y año existan (`fechaExacta`) y rechaza `Date` inválidos | `flujo/Codigo.gs` `aFecha`, `fechaExacta` | T23 | [b2aed37](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/b2aed37686344ff0b9fb296249514bafdd4fc8f2) |
| H4 · Folio no siempre único | El folio lleva al final 4 caracteres de un UUID y se revisa contra los folios de la hoja | `flujo/Codigo.gs` `crearFolioDevolucion` | T20 | [b2aed37](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/b2aed37686344ff0b9fb296249514bafdd4fc8f2) |
| H5 · Exportación y versiones | Sincronización con clasp 3.4.1 y `.gitignore` que deja fuera `.clasp.json` y `.clasprc.json` | [5-herramientas.md](5-herramientas.md), [.gitignore](.gitignore) | `clasp push` subió `Codigo.gs` y `appsscript.json` | commit «Misiones 3, 5, 6 y 7: observaciones del docente» |
| H6 · Cobertura de errores | Abrir la hoja ya está dentro del `try`; si no se puede registrar ni avisar, la ejecución se marca fallida y Apps Script avisa al dueño | `flujo/Codigo.gs` `alEnviarFormulario`, `avisarError` | T21, T22 | [b2aed37](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/b2aed37686344ff0b9fb296249514bafdd4fc8f2) |

## Revisión previa con apoyo de IA

Antes de la entrega se hizo una revisión con apoyo de IA (Claude, de Anthropic). **No sustituye la revisión con otro equipo**; se deja como registro de las correcciones que ya se habían hecho. · **Fecha:** 6 de diciembre de 2026

| # | Qué encontró | Archivo y línea | Cómo lo corregí | Commit |
|---|---|---|---|---|
| 1 | Si «Días de plazo» en Config queda vacío o con texto, `Number()` da 0 o `NaN`: con 0 se rechaza todo y con `NaN` la comparación `dias > plazo` siempre es falsa y se aprueba todo | `flujo/Codigo.gs` línea 145 | Si el plazo no es un número mayor que 0, se lanza un error y la solicitud queda como «Error» | [6f69093](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/6f69093735159be803a9486a9442888866888ba4) |
| 2 | Si la fecha de entrega del pedido es futura (pedido aún no entregado o fecha mal capturada), los días salen negativos y la devolución se aprueba | `flujo/Codigo.gs` línea 150 | Si los días son negativos se rechaza con «El pedido todavía no se entrega» | [b7bbf49](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/b7bbf491d9e686b22fb3460b55cba685e1254ec1) |
| 3 | El folio de devolución solo usaba fecha y hora: dos solicitudes en el mismo segundo tendrían el mismo folio | `flujo/Codigo.gs` línea 78 | Se le agrega el folio del pedido: `DEV-aaaaMMdd-HHmmss-TL-1003` (probado en T17) | [cf5e8bd](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/cf5e8bd0cd00646c2b57d49d2765ffe9ae2635eb) |
| 4 | Cuando una solicitud daba «Error», el cliente no recibía nada y el encargado no se enteraba hasta revisar la hoja | `flujo/Codigo.gs` línea 91 | Nueva función `avisarError`: manda correo al encargado con el folio y el error (probado en T18) | [17e2d6f](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/17e2d6f5aef5b7dba6304fc99eb5789936a207a3) |
| 5 | En el reporte semanal, un renglón de Solicitudes con la fecha vacía o escrita a mano hacía que `aFecha` lanzara error y no se mandaba el reporte completo | `flujo/Codigo.gs` línea 226 | Solo se cuentan renglones cuya fecha es una fecha real; los demás se saltan | [ccc53ba](https://github.com/fernandezmendozadiego-prog/integrador-caso-05/commit/ccc53ba08562be6b951ef68a9fe4ac74d5e99c2c) |
