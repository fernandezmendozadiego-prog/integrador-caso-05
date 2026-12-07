# Misión 5 · Las herramientas

## Comparación de 3 opciones

- **Opción A:** Google Apps Script con Google Forms, Google Sheets, Google Docs y Gmail.
- **Opción B:** Python con GitHub Actions, leyendo una hoja de Google Sheets y mandando correo.
- **Opción C:** Make con sus módulos de Google Forms, Sheets y Gmail.

Calificación del 1 al 5, multiplicada por el peso.

| Criterio | Peso | Opción A · Apps Script | Opción B · Python + Actions | Opción C · Make |
|---|---|---|---|---|
| Cumple la restricción del caso | 3 | 5 → 15 | 5 → 15 | 4 → 12 |
| Corre en la nube, sin mi computadora encendida | 3 | 5 → 15 | 5 → 15 | 5 → 15 |
| Tiene el disparador que necesito (formulario) | 3 | 5 → 15 | 3 → 9 | 4 → 12 |
| La sé usar o aprender en el tiempo del proyecto | 2 | 3 → 6 | 5 → 10 | 3 → 6 |
| Es gratis o su versión de prueba alcanza | 1 | 5 → 5 | 5 → 5 | 3 → 3 |
| Se puede exportar y guardar en el repositorio | 1 | 4 → 4 | 5 → 5 | 4 → 4 |
| **Propio:** genera la guía en PDF y manda correos sin claves extra | 2 | 5 → 10 | 2 → 4 | 4 → 8 |
| **Total ponderado (máximo 75)** | | **70** | **63** | **60** |

**Por qué cada calificación:**

- **Restricción:** en A y B la regla «nunca acepta devolución» es un `if` sobre la columna de la hoja de productos. En Make se arma con filtros entre módulos y se complica al juntarla con el plazo de 30 días.
- **Disparador:** Apps Script tiene el disparador «al enviar el formulario», que corre en el momento. GitHub Actions no recibe el formulario: tendría que revisar la hoja cada 5 minutos o más, y ese horario se puede retrasar. Make revisa las respuestas cada 15 minutos en el plan gratis.
- **Saber usarla:** Python ya lo usé en otro proyecto; JavaScript (Apps Script) lo tengo que aprender, pero el código es corto.
- **Gratis:** Apps Script y Actions alcanzan de sobra. Make da 1,000 créditos al mes y cada solicitud gasta unos 6 pasos, o sea unas 160 solicitudes al mes.
- **Criterio propio:** Apps Script ya tiene permiso sobre las hojas, el Docs y el Gmail de la misma cuenta. Con Python necesito una cuenta de servicio de Google y una contraseña de aplicación para el correo, guardadas como secretos.
- **Descartada:** Zapier, porque en el plan gratis solo permite flujos de 2 pasos.

**Elegimos la opción A: Google Apps Script.**

## Ficha del stack

| Pieza | Tipo | Versión exacta | Qué hace en mi proyecto | Qué otra opción descarté y por qué |
|---|---|---|---|---|
| Google Apps Script | Lenguaje de programación | Motor V8 (`"runtimeVersion": "V8"` en `appsscript.json`) | Ejecuta el código del flujo: valida la solicitud, decide, genera la guía y manda los correos | Python: su disparador no recibe el formulario al momento |
| Google Forms | Servicio o API | Servicio en la nube, sin número de versión | Es el disparador: el cliente llena su solicitud de devolución | Microsoft Forms: el resto del proyecto está en Google |
| Google Sheets | Servicio o API | Servicio en la nube, sin número de versión | Guarda pedidos, productos, solicitudes y la configuración | CSV en el repositorio: habría que hacer commit en cada solicitud |
| Google Docs | Servicio o API | Servicio en la nube, sin número de versión | En él se arma la guía de devolución (`DocumentApp`) antes de convertirla a PDF | Librería de PDF: Apps Script no instala librerías como pip |
| Google Drive | Servicio o API | Servicio en la nube, sin número de versión | Convierte el documento de la guía a PDF (`getAs`) y lo manda a la papelera | — (Docs guarda sus documentos en Drive, no hay otra opción) |
| PDF | Formato de datos | PDF 1.4 (el que exporta Google Docs) | La guía de devolución que recibe el cliente adjunta al correo | Mandar la guía como texto en el correo: no se puede imprimir y pegar igual |
| Gmail | Servicio o API | Servicio en la nube, sin número de versión | Manda la respuesta al cliente y el reporte semanal al encargado | Telegram: el cliente de la tienda no tiene el bot |
| JSON | Formato de datos | RFC 8259 | `appsscript.json` guarda la configuración del proyecto y la versión del motor | — |
| Markdown | Formato de datos | GitHub Flavored Markdown 0.29-gfm | Los documentos de las misiones en el repositorio | Word: no se ve directo en GitHub |

## Decisiones de diseño

| Decisión | Opciones | Elegimos | Consecuencia |
|---|---|---|---|
| Dónde guardar pedidos, productos y solicitudes | Google Sheets, CSV en el repositorio, Excel en OneDrive | Google Sheets | El encargado la consulta sin instalar nada y Apps Script la lee directo; no sirve si crece a miles de filas |
| Cómo marcar los productos que no aceptan devolución | Una columna «Acepta devolución» en la hoja de productos, una lista escrita en el código, por categoría de producto | Columna en la hoja | El dueño puede cambiar un producto sin tocar el código; si alguien deja la columna vacía, el sistema lo toma como «No» para no aprobar por error |
| Cómo generar la guía de devolución | Documento de Google armado por el código y exportado a PDF, plantilla fija de Google Docs, API real de una paquetería | Documento armado por el código | No hay que guardar el ID de una plantilla y cada guía sale igual; la guía es un PDF con folio, no una guía real de paquetería porque esas APIs son de paga |
