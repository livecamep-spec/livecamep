import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';

const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT5uXCsQXyL_ggWEnH8xAb7E-kqs0z5WyKmqEKVkHUOXRw-d1CYeiz789rSVNYtTLnYzmvzMZ7K7c8B/pub?output=csv';

const decode = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const cleanName = (t) => t.replace(/樹氷原ライブカメラ|絶景鉄道ライブカメラ|ライブカメラ/g, '').replace(/（.*?）/g, '').trim();
const fmtDate = (d) => {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '';
  const j = new Date(dt.getTime() + 9 * 3600000);
  return `${j.getUTCFullYear()}/${String(j.getUTCMonth() + 1).padStart(2, '0')}/${String(j.getUTCDate()).padStart(2, '0')}`;
};

async function fetchRss(name) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(name + ' スキー')}&hl=ja&gl=JP&ceid=JP:ja`;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = [];
    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      if (items.length >= 4) break;
      const b = m[1];
      const t = b.match(/<title>([\s\S]*?)<\/title>/);
      const l = b.match(/<link>([\s\S]*?)<\/link>/);
      const d = b.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
      const s = b.match(/<source[^>]*>([\s\S]*?)<\/source>/);
      if (!t || !l) continue;
      let title = decode(t[1]);
      const source = s ? decode(s[1]) : '';
      if (source && title.endsWith(` - ${source}`)) title = title.slice(0, -(source.length + 3)).trim();
      items.push({ title, url: decode(l[1]), source, date: d ? fmtDate(decode(d[1])) : '' });
    }
    return items;
  } catch { return []; }
}

async function main() {
  const csv = await (await fetch(SHEET_CSV_URL)).text();
  const spots = Papa.parse(csv, { header: false, skipEmptyLines: true }).data
    .map((c) => ({ slug: (c[0] || '').trim(), title: (c[1] || '').trim(), genre: (c[2] || '').trim() }))
    .filter((i) => i.slug && i.title && i.slug !== 'slug' && i.genre === 'ski');
  console.log(`対象スキー場: ${spots.length}件`);
  const out = { updatedAt: new Date().toISOString(), spots: {} };
  for (let i = 0; i < spots.length; i++) {
    const q = cleanName(spots[i].title);
    out.spots[spots[i].slug] = await fetchRss(q);
    console.log(`[${i + 1}/${spots.length}] ${q}: ${out.spots[spots[i].slug].length}件`);
    await new Promise((r) => setTimeout(r, 250));
  }
  fs.writeFileSync(path.resolve('src/data/news.json'), JSON.stringify(out, null, 2));
  console.log('保存完了: src/data/news.json');
}
main();
