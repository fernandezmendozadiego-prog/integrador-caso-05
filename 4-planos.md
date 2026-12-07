# Misión 4 · Los planos

## Diagrama de casos de uso

Actores: el **cliente** de la tienda, el **encargado** de devoluciones y dos sistemas externos: **Google Forms** (por donde llega la solicitud) y el **reloj de Google** (el disparador por hora del reporte).

```mermaid
flowchart LR
    cliente(["👤 Cliente"])
    encargado(["👤 Encargado"])
    forms(["⚙️ Google Forms"])
    reloj(["⏰ Reloj de Google<br/>(lunes 8:00)"])

    subgraph sistema["Sistema de devoluciones Teline"]
        CU1(["CU1 · Solicitar devolución"])
        CU2(["CU2 · Validar pedido y producto"])
        CU3(["CU3 · Revisar plazo de 30 días"])
        CU4(["CU4 · Revisar si el producto acepta devolución"])
        CU5(["CU5 · Revisar estado de la prenda"])
        CU6(["CU6 · Aprobar y enviar guía en PDF"])
        CU7(["CU7 · Rechazar y avisar el motivo"])
        CU8(["CU8 · Enviar reporte semanal"])
    end

    cliente --> CU1
    forms --> CU1
    CU1 -. incluye .-> CU2
    CU1 -. incluye .-> CU4
    CU1 -. incluye .-> CU3
    CU1 -. incluye .-> CU5
    CU2 -. extiende .-> CU7
    CU4 -. extiende .-> CU7
    CU3 -. extiende .-> CU7
    CU5 -. extiende .-> CU7
    CU5 -. extiende .-> CU6
    CU6 --> cliente
    CU7 --> cliente
    reloj --> CU8
    CU8 --> encargado
```

| Caso de uso | Actor que lo inicia | Qué hace el sistema |
|---|---|---|
| CU1 · Solicitar devolución | Cliente (por Google Forms) | Recibe la solicitud y arranca el proceso |
| CU2 · Validar pedido y producto | Sistema | Busca el folio y el código en la hoja Pedidos |
| CU3 · Revisar plazo de 30 días | Sistema | Cuenta los días desde la entrega |
| CU4 · Revisar si el producto acepta devolución | Sistema | Revisa la columna «Acepta devolución» de Productos |
| CU5 · Revisar estado de la prenda | Sistema | Solo acepta «sin usar» o «defecto de fábrica» |
| CU6 · Aprobar y enviar guía en PDF | Sistema | Genera la guía y la manda al cliente |
| CU7 · Rechazar y avisar el motivo | Sistema | Manda al cliente el motivo del rechazo |
| CU8 · Enviar reporte semanal | Reloj de Google | Manda al encargado el resumen de la semana |

## Diagrama de clases

Apps Script no usa clases como Java; cada «clase» es un objeto con datos (atributos) y las funciones del código que trabajan con él (métodos).

```mermaid
classDiagram
    class Solicitud {
        +Date fecha
        +String folio
        +String codigo
        +String correo
        +String motivo
        +String estado
        +leerSolicitud(e) Solicitud
        +registrar(hoja, resultado, motivo, folioDevolucion)
    }
    class Pedido {
        +String folio
        +String cliente
        +String codigoProducto
        +Date fechaEntrega
    }
    class Producto {
        +String codigo
        +String nombre
        +String categoria
        +String aceptaDevolucion
    }
    class Decision {
        +Boolean aprobada
        +String motivo
        +decidir(solicitud, libro, config) Decision
    }
    class Guia {
        +String folioDevolucion
        +crearGuiaPdf(solicitud, decision, folioDevolucion, config) PDF
        +enviarGuia(solicitud, decision, folioDevolucion, config)
    }
    class Rechazo {
        +String motivo
        +enviarRechazo(solicitud, motivo)
    }
    class ReporteSemanal {
        +Number recibidas
        +Number aprobadas
        +Number rechazadas
        +Map rechazosPorMotivo
        +enviarReporteSemanal()
    }
    class Config {
        +String correoEncargado
        +Number diasDePlazo
        +String direccionBodega
        +leerConfig(libro) Config
    }

    Solicitud "1" --> "1" Pedido : busca
    Pedido "*" --> "1" Producto : contiene
    Solicitud "1" --> "1" Decision : produce
    Decision ..> Config : usa el plazo
    Decision "1" --> "0..1" Guia : si se aprueba
    Decision "1" --> "0..1" Rechazo : si se rechaza
    ReporteSemanal "1" --> "*" Solicitud : cuenta
    ReporteSemanal ..> Config : usa el correo del encargado
```

## Tabla de trazabilidad

Ningún requisito sin caso de uso y ninguna clase sin requisito.

| Requisito | Caso de uso | Clase | Paso del flujo (ver 6-flujo.md) |
|---|---|---|---|
| RF1 · Recibir y registrar la solicitud | CU1 | Solicitud | 1. Cliente envía el formulario · 2. Leer solicitud · 9. Registrar |
| RF2 · Validar pedido y producto | CU2 | Pedido, Decision | 3. ¿Existe el pedido con ese producto? |
| RF3 · Plazo de 30 días | CU3 | Pedido, Decision, Config | 5. ¿Pasaron 30 días o menos? |
| RF4 · Producto sin devolución (restricción) | CU4 | Producto, Decision | 4. ¿El producto acepta devolución? |
| RF5 · Estado de la prenda | CU5 | Solicitud, Decision | 6. ¿Sin usar o defecto de fábrica? |
| RF6 · Guía en PDF al aprobar | CU6 | Guia | 7. Generar guía PDF y mandarla |
| RF7 · Correo con el motivo al rechazar | CU7 | Rechazo | 8. Mandar motivo del rechazo |
| RF8 · Reporte semanal | CU8 | ReporteSemanal, Config | 10. Lunes 8:00: reporte al encargado |
| RNF1 · Corre en la nube | CU1, CU8 | Todas | Disparadores de Google (pasos 1 y 10) |
| RNF2 · Responde en 2 min o menos | CU6, CU7 | Guia, Rechazo | Pasos 7 y 8 |
| RNF3 · Un error no detiene el proceso | CU1 | Solicitud | try/catch: se registra «Error» (paso 9) |
