# Misión 3 · Requisitos

**Restricción del caso:** hay productos que nunca aceptan devolución → queda como **RF4**.

## Requisitos funcionales

| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RF1 | El sistema recibe cada solicitud de devolución que el cliente llena en el Google Form (folio del pedido, código del producto, correo, motivo y estado de la prenda) | Con 10 solicitudes enviadas, las 10 quedan registradas en la hoja «Solicitudes» con fecha y hora | Debe |
| RF2 | El sistema valida que el pedido exista y que el producto venga en ese pedido | Con 3 solicitudes de folio inexistente o producto que no es del pedido, las 3 se rechazan con el motivo «pedido o producto no encontrado» | Debe |
| RF3 | El sistema revisa el plazo: solo aprueba si la solicitud llega dentro de los 30 días siguientes a la entrega. El plazo está en la pestaña Config y debe decir exactamente 30; si dice otra cosa, la solicitud queda como «Error» y se avisa al encargado | Un pedido entregado hace 30 días se aprueba, uno entregado hace 31 días se rechaza con el motivo «fuera de plazo», y con Config en 31 la solicitud queda como «Error» | Debe |
| RF4 | El sistema rechaza siempre los productos marcados como «no acepta devolución», aunque estén en plazo y nuevos (**restricción del caso**) | Con 3 solicitudes en plazo de productos marcados «No», las 3 se rechazan con el motivo «producto sin devolución» | Debe |
| RF5 | El sistema revisa el estado de la prenda: aprueba si está sin usar con etiquetas o si llegó con defecto de fábrica, y rechaza si está usada o dañada por el cliente | Con una solicitud de cada estado, se aprueban solo las de «sin usar» y «defecto de fábrica» | Debe |
| RF6 | Si la devolución se aprueba, el sistema genera la guía de devolución **simulada** en PDF y se la manda por correo al cliente. Es un PDF con folio único, datos del pedido y dirección de la bodega; **no** es una etiqueta emitida por una paquetería real (no se contrata ninguna API de paquetería). Cada producto de un pedido recibe una sola guía | Cada solicitud aprobada genera un PDF con su folio de devolución, ningún folio se repite y el cliente lo recibe en su correo. Si ya tenía una devolución aprobada, la nueva se rechaza con el motivo «devolución ya solicitada» | Debe |
| RF7 | Si la devolución se rechaza, el sistema le manda un correo al cliente con el motivo | Cada solicitud rechazada genera un correo con el motivo correcto | Debe |
| RF8 | Cada lunes el sistema manda al encargado un reporte de la semana: solicitudes recibidas, aprobadas y rechazadas por motivo | El lunes llega solo (activador «basado en el tiempo», sin correrlo a mano) un correo cuyos totales coinciden con la hoja «Solicitudes» de esa semana, y la suma de las categorías da el total de recibidas | Debe |

## Requisitos no funcionales

| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RNF1 | Corre en la nube, sin ninguna computadora del equipo encendida | Con la computadora apagada se envía una solicitud y se procesa completa | Debe |
| RNF2 | Responde rápido al cliente | Entre el envío del formulario y el correo de respuesta pasan 2 minutos o menos | Debe |
| RNF3 | Un dato con error no detiene el proceso | Una solicitud con datos incorrectos queda marcada como rechazada o «error» y la siguiente solicitud se procesa normal | Debe |

## Verificación de los criterios

Cada criterio se comprobó con las pruebas de [7-calidad.md](7-calidad.md):

| Requisito | Pruebas | Estado |
|---|---|---|
| RF1 | T19: desde el 6 de diciembre se enviaron 26 respuestas al formulario y hay 26 renglones en Solicitudes (más de las 10 que pide el criterio) | Cumple |
| RF2 | T2, T3 | Cumple |
| RF3 | T6, T7, T21, T22 | Cumple |
| RF4 | T4, T5, T12 | Cumple |
| RF5 | T8, T9, T28 | Cumple |
| RF6 | T1, T17, T20, T26 | Cumple |
| RF7 | T13 | Cumple |
| RF8 | T14 (a mano) y T24 (el lunes 7 de diciembre, solo, por el activador) | Cumple |
| RNF1 | T16: repetida el 10 de diciembre con la computadora apagada por completo | Cumple |
| RNF2 | T15 | Cumple |
| RNF3 | T11, T18, T21, T22 | Cumple |
