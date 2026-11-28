# Aplicación para gestión de la convivencia

Herramienta **no oficial** para redactar partes de convivencia en centros públicos de Canarias (Decreto 169/2026, de 30 de octubre, BOC n.º 223; Ley 8/2026, de 30 de octubre, de autoridad del profesorado, BOC n.º 227).

Genera el parte, la comunicación a la familia, el acta de audiencia, una guía de actuaciones y plazos y una hoja de comprobación para imprimir. Al comienzo incluye instrucciones breves para docentes, tutoría y equipo directivo.

También permite añadir conductas y medidas del Plan de convivencia, calcular fechas límite (orientativas), redactar borradores del expediente disciplinario (sin revisión jurídica), revisar campos pendientes, seguir un recorrido por pasos en el móvil y guardar un caso en un archivo cifrado con contraseña (AES-GCM; clave derivada con PBKDF2-SHA-256). Sin la contraseña no se puede recuperar.

Antes de copiar, imprimir, descargar o enviar, la app busca en el propio navegador posibles nombres de terceros (con una lista de nombres y apellidos incorporada y, si se pega, la lista del grupo, que no se guarda), iniciales, identificadores, datos delicados y errores de contenido, y pide confirmar la revisión si hay avisos. Son reglas automáticas: pueden fallar y no sustituyen la lectura del documento.

La sección «Familias: redactar la comunicación» permite informar de la incidencia, citar a la familia o comunicar las medidas adoptadas, con destinatarios, cita, colaboración solicitada y recuadro de autorización cuando una medida lo exige. No incluye testigos, informantes ni las manifestaciones de la audiencia.

- Es una sola página (`public/index.html`), sin servidor ni base de datos.
- No guarda ni envía a ningún servidor los datos del alumnado. Si se marca la opción, recuerda en el navegador el centro, el docente y los ajustes del centro (días no lectivos) y, si se carga, el logo.
- El texto de las conductas es literal; los títulos y las medidas están resumidos: prevalecen el BOC y el Plan de convivencia del centro. Revise cada texto antes de firmarlo.

## Despliegue en Render
En Render: **New → Blueprint** y elegir este repositorio (usa `render.yaml`).

## Autoría y licencia
Hadrianus Muratellensis me fecit. Licencia [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es).
