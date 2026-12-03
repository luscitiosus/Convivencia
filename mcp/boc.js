// Hadrianus Muratellensis me fecit. CC BY-NC-SA 4.0
export const NORMAS = {
  decreto: { nombre: 'Decreto 169/2026, de 30 de octubre (BOC n.º 223)', url: 'https://www.gobiernodecanarias.org/boc/2026/223/3844.html' },
  ley: { nombre: 'Ley 8/2026, de 30 de octubre (BOC n.º 227)', url: 'https://www.gobiernodecanarias.org/boc/2026/227/3912.html' }
};
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Ntilde: 'Ñ', uuml: 'ü', laquo: '«', raquo: '»', ordf: 'ª', ordm: 'º' };
export function aTexto(html) {
  return html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/<\/(p|h\d|li|div|tr)>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(\w+);/g, (m, e) => ENT[e] ?? m)
    .split('\n').map(l => l.trim()).filter(Boolean).join('\n');
}
// El índice repite los encabezados: se toma la última aparición.
export function articulo(texto, n) {
  const L = texto.split('\n');
  const cab = new RegExp(`^Artículo ${n}\\s*\\.`);
  const i = L.findLastIndex(l => cab.test(l));
  if (i < 0) return null;
  let j = i + 1;
  while (j < L.length && !/^(Artículo \d+\s*\.|CAPÍTULO|TÍTULO|SECCIÓN|Sección \d|Disposici|DISPOSICI|Dado en|En Canarias, a|©)/.test(L[j])) j++;
  return L.slice(i, j).join('\n');
}
const cache = new Map();
export async function textoNorma(k) {
  if (!cache.has(k)) {
    const r = await fetch(NORMAS[k].url, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`El BOC respondió ${r.status}`);
    cache.set(k, aTexto(await r.text()));
  }
  return cache.get(k);
}
