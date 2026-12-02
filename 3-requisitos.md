# Misión 3 · Requisitos

**Restricción del caso:** hay productos que nunca aceptan devolución → queda como **RF4**.

## Requisitos funcionales

| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RF1 | El sistema recibe cada solicitud de devolución que el cliente llena en el Google Form (folio del pedido, código del producto, correo, motivo y estado de la prenda) | Con 10 solicitudes enviadas, las 10 quedan registradas en la hoja «Solicitudes» con fecha y hora | Debe |
| RF2 | El sistema valida que el pedido exista y que el producto venga en ese pedido | Con 3 solicitudes de folio inexistente o producto que no es del pedido, las 3 se rechazan con el motivo «pedido o producto no encontrado» | Debe |
| RF3 | El sistema revisa el plazo: solo aprueba si la solicitud llega dentro de los 30 días siguientes a la entrega | Un pedido entregado hace 30 días se aprueba y uno entregado hace 31 días se rechaza con el motivo «fuera de plazo» | Debe |
| RF4 | El sistema rechaza siempre los productos marcados como «no acepta devolución», aunque estén en plazo y nuevos (**restricción del caso**) | Con 3 solicitudes en plazo de productos marcados «No», las 3 se rechazan con el motivo «producto sin devolución» | Debe |
| RF5 | El sistema revisa el estado de la prenda: aprueba si está sin usar con etiquetas o si llegó con defecto de fábrica, y rechaza si está usada o dañada por el cliente | Con una solicitud de cada estado, se aprueban solo las de «sin usar» y «defecto de fábrica» | Debe |
| RF6 | Si la devolución se aprueba, el sistema genera la guía de devolución en PDF y se la manda por correo al cliente | Cada solicitud aprobada genera un PDF con el folio de devolución y el cliente lo recibe en su correo | Debe |
| RF7 | Si la devolución se rechaza, el sistema le manda un correo al cliente con el motivo | Cada solicitud rechazada genera un correo con el motivo correcto | Debe |
| RF8 | Cada lunes el sistema manda al encargado un reporte de la semana: solicitudes recibidas, aprobadas y rechazadas por motivo | El lunes llega un correo cuyos totales coinciden con la hoja «Solicitudes» de esa semana | Debe |

## Requisitos no funcionales

| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RNF1 | Corre en la nube, sin ninguna computadora del equipo encendida | Con la computadora apagada se envía una solicitud y se procesa completa | Debe |
| RNF2 | Responde rápido al cliente | Entre el envío del formulario y el correo de respuesta pasan 2 minutos o menos | Debe |
| RNF3 | Un dato con error no detiene el proceso | Una solicitud con datos incorrectos queda marcada como rechazada o «error» y la siguiente solicitud se procesa normal | Debe |
