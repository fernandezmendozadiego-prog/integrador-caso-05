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
    F -- Sí --> K{"¿Ese producto ya tiene<br/>una devolución aprobada?"}
    K -- Sí --> R5["Rechazo: devolución ya solicitada"]
    K -- No --> G["7. Generar guía en PDF<br/>y mandarla por correo"]
    R1 & R2 & R3 & R4 & R5 --> H["8. Mandar al cliente<br/>el motivo del rechazo"]
    G --> I["9. Registrar en la hoja Solicitudes<br/>(Aprobada / Rechazada)"]
    H --> I
    B -. "si algo falla (hoja, Config, fecha, correo)" .-> X["9. Registrar como Error<br/>y avisar al encargado"]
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
| Sincronización repositorio ↔ Apps Script | clasp 3.4.1 (`clasp push` / `clasp pull`), ver [5-herramientas.md](5-herramientas.md) | `.clasp.json` queda fuera por [.gitignore](.gitignore) |

## El reporte semanal corre solo

El activador «basado en el tiempo» de `enviarReporteSemanal` está instalado (pestaña **Activadores** de Apps Script) y ya corrió solo:

| Evidencia | Dato |
|---|---|
| Activador | `enviarReporteSemanal` · Basado en el tiempo · lunes de 8 a 9 a. m. |
| Ejecución | 7 dic 2026, 8:33:06 a. m. · tipo **Basada en el tiempo** (no «Editor») · 1.756 s · Completada |
| Correo recibido | «Teline · Reporte semanal de devoluciones», lun 7 dic 8:33 a. m.: 22 recibidas, 7 aprobadas, 12 rechazadas, 2 con error |
| Conciliación | La suma daba 21: el renglón 22 era una prueba del primer prototipo (1 dic) con resultado «Recibida». Desde el commit de correcciones, el reporte muestra también «Otro resultado», así que las categorías siempre suman el total (T14 y T24 en [7-calidad.md](7-calidad.md)) |

Google corre los activadores semanales en algún minuto dentro de la hora elegida; por eso salió a las 8:33 y no a las 8:00 exactas.

## Cómo se prueba con datos nuevos

1. Se pegan los pedidos y productos del docente en las pestañas **Pedidos** (Folio · Cliente · Código producto · Fecha de entrega) y **Productos** (Código · Producto · Categoría · Acepta devolución).
2. Se envía el formulario y no se toca nada. Cada producto de un pedido se aprueba una sola vez: para repetir una prueba aprobada se usa otro pedido o se borra su renglón de **Solicitudes**.
3. El resultado aparece en la pestaña **Solicitudes** y el cliente recibe el correo (con la guía en PDF si se aprobó).

El código acepta fechas como fecha de la hoja, `20/11/2026` o `2026-11-20`, rechaza fechas imposibles como `31/11/2026`, y compara folios y códigos sin importar mayúsculas, espacios o acentos.

Para revisar las fechas y las reglas sin mandar correos: en el editor de Apps Script se elige `probarReglas` y se da **Ejecutar**; el registro dice cuántas de las 22 pruebas pasaron.

## Video

Video del proceso corriendo solo (1 min 30 s): ver la liga en el [README](README.md).
