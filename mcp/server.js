// Hadrianus Muratellensis me fecit. CC BY-NC-SA 4.0
import express from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import { C, EXPLICA, TEXTO, ATEN, AGRA, M } from './catalogo.js';
import { NORMAS, textoNorma, articulo } from './boc.js';

const ART = { L: 37, G: 38, M: 39 }, NOM = { L: 'leve', G: 'grave', M: 'muy grave' };
const GRADO = { leve: 'L', grave: 'G', 'muy grave': 'M' };
const grado = z.enum(['leve', 'grave', 'muy grave']);
const norm = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const txt = text => ({ content: [{ type: 'text', text }] });

const GUIA = `CÓMO REDACTAR UNA ANOTACIÓN
Relato (art. 7 de la Ley 8/2026): solo datos y hechos comprobados por observación propia y directa, con claridad y precisión. Fuera del relato: valoraciones, calificaciones jurídicas, opiniones y juicios de valor. Lo que se conoce por terceros se indica aparte como tal.
Estructura: 1) fecha, hora y lugar; 2) alumno o alumna (iniciales) y grupo; 3) hechos, con palabras literales entre comillas; 4) testigos; 5) actuación inmediata; 6) aparte del relato: posible tipificación y medidas.
Antes de tipificar, comprobar el texto literal con la herramienta articulo y el Plan de convivencia del centro. No inventar datos: preguntar lo que falte.
Privacidad: no pedir ni usar nombres completos; usar iniciales.`;

function crear() {
  const s = new McpServer({ name: 'convivencia-canarias', version: '1.0.0' },
    { instructions: 'Anotaciones disciplinarias en Canarias. Empieza por guia_anotacion. El resultado es un borrador que revisa el docente.' });
  const ro = { readOnlyHint: true };

  s.registerTool('guia_anotacion', { description: 'Reglas y estructura para redactar una anotación disciplinaria.', annotations: ro },
    async () => txt(GUIA));

  s.registerTool('buscar_conducta', {
    description: 'Conductas de los arts. 37 a 39 del Decreto 169/2026, filtradas por palabras o grado.',
    inputSchema: { palabras: z.string().max(100).optional().describe('Palabras sueltas, sin datos personales'), grado: grado.optional() },
    annotations: ro
  }, async ({ palabras, grado: g }) => {
    const q = norm(palabras || '').split(/\s+/).filter(p => p.length > 2);
    const out = [];
    for (const k of g ? [GRADO[g]] : ['L', 'G', 'M']) C[k].forEach((c, i) => {
      const donde = norm(`${c[1]} ${EXPLICA[k][i]} ${TEXTO[k][i]}`);
      if (!q.length || q.some(p => donde.includes(p)))
        out.push(`art. ${ART[k]}.1.${c[0]} (${NOM[k]}): «${TEXTO[k][i]}»\nOrientación (resumen no oficial): ${EXPLICA[k][i]}`);
    });
    return txt(out.length ? out.join('\n\n') : 'Sin coincidencias. Repita sin palabras o pida el grado completo.');
  });

  s.registerTool('medidas', {
    description: 'Medidas correctoras (resumidas) según el grado, con atenuantes y agravantes.',
    inputSchema: { grado }, annotations: ro
  }, async ({ grado: g }) => txt([
    `Medidas ante conducta ${g} (resumen: comprobar el art. ${{ L: 44, G: 45, M: 46 }[GRADO[g]]}):`,
    ...M[GRADO[g]].map(m => `${m[0]} ${m[1]}`),
    `Atenuantes: ${ATEN.join('; ')}`, `Agravantes: ${AGRA.join('; ')}`
  ].join('\n')));

  s.registerTool('articulo', {
    description: 'Texto de un artículo del Decreto 169/2026 o de la Ley 8/2026, descargado del BOC.',
    inputSchema: { norma: z.enum(['decreto', 'ley']), numero: z.number().int().min(1).max(53) },
    annotations: ro
  }, async ({ norma, numero }) => {
    try {
      const a = articulo(await textoNorma(norma), numero);
      return a ? txt(`${NORMAS[norma].nombre}\n${NORMAS[norma].url}\n\n${a}`)
        : { ...txt(`No se encontró el artículo ${numero}.`), isError: true };
    } catch (e) {
      return { ...txt(`No se pudo leer el BOC (${e.message}). Consulte ${NORMAS[norma].url}`), isError: true };
    }
  });
  return s;
}

const app = express();
app.use(express.json({ limit: '50kb' }));
app.get('/', (_, r) => r.type('text').send('Conector de convivencia (Canarias). Ruta MCP: /mcp'));
app.get('/estado', async (_, res) => {
  const r = {};
  for (const [k, n] of [['decreto', 37], ['ley', 7]]) {
    try { r[k] = (articulo(await textoNorma(k), n) || 'artículo no encontrado').slice(0, 120); }
    catch (e) { r[k] = `error: ${e.message}`; }
  }
  res.json(r);
});
app.post('/mcp', async (req, res) => {
  const s = crear();
  const t = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on('close', () => { t.close(); s.close(); });
  await s.connect(t);
  await t.handleRequest(req, res, req.body);
});
app.all('/mcp', (_, r) => r.status(405).end());
app.listen(process.env.PORT || 3000);
