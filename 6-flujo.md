# Misión 6 · Prueba de funcionamiento

## El flujo

```mermaid
flowchart TD
    A["1. El cliente envía el Google Form<br/>(DISPARADOR)"] --> B["2. Leer la solicitud<br/>leerSolicitud"]
    B --> C{"3. ¿Existe el pedido<br/>con ese producto?"}
    C -- No --> R1["Rechazo: pedido o producto no encontrado"]
    C -- Sí --> D{"4. ¿El producto acepta<br/>devolución? (restricción)"}
    D -- No --> R2["Rechazo: producto sin devolución"]
    D -- Sí --> E{"5. ¿Pasaron 30 días<br/>o menos desde la entrega?"}
    E -- No --> R3["Rechazo: fuera de plazo"]
    E -- Sí --> F{"6. ¿Sin usar con etiquetas<br/>o defecto de fábrica?"}
    F -- No --> R4["Rechazo: prenda usada o dañada"]
    F -- Sí --> G["7. Generar guía en PDF<br/>y mandarla por correo"]
    R1 & R2 & R3 & R4 --> H["8. Mandar al cliente<br/>el motivo del rechazo"]
    G --> I["9. Registrar en la hoja Solicitudes<br/>(Aprobada / Rechazada)"]
    H --> I
    B -. "si algo falla" .-> X["9. Registrar como Error<br/>y seguir con la siguiente"]
    T["10. Lunes 8:00<br/>(DISPARADOR POR HORA)"] --> S["Contar solicitudes de la semana<br/>y mandar reporte al encargado"]
```

## Dónde vive cada pieza

| Pieza | Dónde está | En el repositorio |
|---|---|---|
| Formulario del cliente | Google Forms («Teline · Solicitud de devolución»), lo crea la función `configurar` | `flujo/Codigo.gs` |
| Datos (Pedidos, Productos, Solicitudes, Config) | Google Sheets «Teline · Devoluciones» | — (son datos, no código) |
| Código del flujo | Proyecto de Apps Script «Teline · Devoluciones» | `flujo/Codigo.gs` |
| Versión del motor y zona horaria | Manifiesto del proyecto | `flujo/appsscript.json` |
| Disparador del formulario | Activadores de Apps Script → `alEnviarFormulario` | se crea en `configurar` |
| Disparador del reporte | Activadores de Apps Script → `enviarReporteSemanal`, lunes 8:00 | se crea en `programarReporte` |
| ID de la hoja | Propiedades del script (`ID_HOJA`) | — (fuera del código, a propósito) |

## Cómo se prueba con datos nuevos

1. Se pegan los pedidos y productos del docente en las pestañas **Pedidos** (Folio · Cliente · Código producto · Fecha de entrega) y **Productos** (Código · Producto · Categoría · Acepta devolución).
2. Se envía el formulario y no se toca nada.
3. El resultado aparece en la pestaña **Solicitudes** y el cliente recibe el correo (con la guía en PDF si se aprobó).

El código acepta fechas como fecha de la hoja, `20/11/2026` o `2026-11-20`, y compara folios y códigos sin importar mayúsculas, espacios o acentos.

## Video

Video de 2 minutos del proceso corriendo solo: ver la liga en el [README](README.md).
