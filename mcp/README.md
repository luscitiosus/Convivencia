# Conector de convivencia (Canarias)

Conector MCP, no oficial, para redactar anotaciones disciplinarias con el Decreto 169/2026 y la Ley 8/2026.

Herramientas: `guia_anotacion`, `buscar_conducta`, `medidas`, `articulo`.

No pide ni guarda datos del alumnado. Lo que se escriba en el chat sí lo trata el servicio de IA: use iniciales.

## Instalación
1. El código está en la carpeta `mcp` de la rama `conector-mcp`.
2. En Render: servicio web Node, con `npm --prefix mcp ci` y `npm --prefix mcp start`.
3. En Claude, añada un conector personalizado con la dirección `https://SU-SERVICIO.onrender.com/mcp`.

Hadrianus Muratellensis me fecit. Licencia CC BY-NC-SA 4.0.
