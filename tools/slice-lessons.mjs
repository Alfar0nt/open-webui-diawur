// tools/slice-lessons.mjs — offline generator (planner). Fetches W3Schools SQL core
// chapters and writes js/lessons.js (static lesson data). Run once; not shipped to app.
import { writeFile } from 'node:fs/promises';

const CH = [
  ['sql-home','SQL HOME','default.asp'],
  ['sql-intro','SQL Intro','sql_intro.asp'],
  ['sql-syntax','SQL Syntax','sql_syntax.asp'],
  ['sql-select','SQL Select','sql_select.asp'],
  ['sql-select-distinct','SQL Select Distinct','sql_distinct.asp'],
  ['sql-where','SQL Where','sql_where.asp'],
  ['sql-order-by','SQL Order By','sql_orderby.asp'],
  ['sql-and','SQL And','sql_and.asp'],
  ['sql-or','SQL Or','sql_or.asp'],
  ['sql-not','SQL Not','sql_not.asp'],
  ['sql-insert-into','SQL Insert Into','sql_insert.asp'],
  ['sql-update','SQL Update','sql_update.asp'],
  ['sql-delete','SQL Delete','sql_delete.asp'],
  ['sql-like','SQL Like','sql_like.asp'],
  ['sql-joins','SQL Joins','sql_join.asp'],
  ['sql-group-by','SQL Group By','sql_groupby.asp'],
  ['sql-having','SQL Having','sql_having.asp'],
  ['sql-create-table','SQL Create Table','sql_create_table.asp'],
  ['sql-data-types','SQL Data Types','sql_datatypes.asp'],
  ['sql-comments','SQL Comments','sql_comments.asp'],
];

const decode = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&rarr;/g, '→').replace(/&times;/g, '×');
const strip = (s) => decode(s.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();

function mainHtml(html) {
  const s = html.lastIndexOf('<h1');
  if (s < 0) return '';
  let e = html.indexOf('id="footer"', s);
  return html.slice(s, e > 0 ? e : s + 60000);
}

function blocks(html) {
  const out = [];
  const re = /<h2[^>]*>([\s\S]*?)<\/h2>|<h3[^>]*>([\s\S]*?)<\/h3>|<p[^>]*>([\s\S]*?)<\/p>|<div class="w3-code[^"]*"[^>]*>([\s\S]*?)<\/div>/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[1] != null) { const v = strip(m[1]); if (v && v.length < 120) out.push({ t: 'h2', v }); }
    else if (m[3] != null) { const v = strip(m[3]); if (v && v.length < 400 && !/^Example$/i.test(v)) out.push({ t: 'p', v }); }
    else if (m[4] != null) { const code = decode(m[4]).replace(/<[^>]*>/g, '').trim(); if (code) out.push({ t: 'code', v: code }); }
    // h3 = "Example" labels → dropped
  }
  const junk = /^(advertisement|amazon rds|free course:|created with amazon|w3schools is optimized|tip:|this tutorial|track your progress|log in to|sign up|color picker|exercise|test yourself|see all |w3schools\.com|if you want to|examples might be simplified|examples are constantly|learn sql in bite|click on the "try it|learn sql$|many chapters in this tutorial|video:)/i;
  return out
    .filter((b) => !((b.t === 'p' || b.t === 'h2') && junk.test(b.v)))
    .map((b) => (b.t === 'p' ? { ...b, v: b.v.replace(/^Learn SQL\s+(SQL is)/, '$1') } : b))
    .filter((b, i, a) => !(a[i - 1] && a[i - 1].v === b.v));
}

const lessons = [];
for (const [slug, title, href] of CH) {
  const html = await (await fetch('https://www.w3schools.com/sql/' + href, { headers: { 'user-agent': 'Mozilla/5.0' } })).text();
  const seg = mainHtml(html);
  const h1i = html.lastIndexOf('<h1');
  const h1m = h1i >= 0 ? html.slice(h1i).match(/<h1[^>]*>([\s\S]*?)<\/h1>/) : null;
  const h1 = h1m ? strip(h1m[1]) : title;
  const bs = blocks(seg);
  // keep intro paragraphs + up to 3 examples + their headings; cap size
  const seen = { code: 0 };
  const trimmed = [];
  for (const b of bs) {
    if (b.t === 'code') { if (seen.code >= 3) continue; seen.code += 1; }
    trimmed.push(b);
    if (trimmed.length > 40) break;
  }
  lessons.push({ slug, title, h1, blocks: trimmed });
  console.error('sliced', slug, trimmed.length);
}

const js = '// js/lessons.js — GENERATED static SQL lesson content for the pinned sidebar chapters.\n'
  + '// Source: www.w3schools.com/sql/*.asp (sliced offline by tools/slice-lessons.mjs). Data only.\n'
  + 'export const CHAPTERS = ' + JSON.stringify(CH.map(([slug, title]) => ({ slug, title })), null, 2) + ';\n\n'
  + 'export const LESSONS = ' + JSON.stringify(Object.fromEntries(lessons.map((l) => [l.slug, l])), null, 2) + ';\n';
await writeFile(new URL('../js/lessons.js', import.meta.url), js);
console.error('wrote js/lessons.js', js.length, 'bytes');
