// Builds the blog from content/blog/*.md (no dependencies):
//   blog/<slug>/index.html (clean URL /blog/<slug>/), blog/index.html, blog/feed.xml, sitemap.xml, robots.txt
//   + the same page at blog/<slug>.html (old URL form, canonical = clean URL)
// Links inside posts: use root paths: /services/crm/, /contact/, /blog/<slug>/ (old ../x.html forms are rewritten).
// Run: node tools/build-blog.mjs   (also run after adding/editing any post)
//
// Post format (content/blog/<slug>.md):
//   ---
//   title: Başlık
//   description: 150-160 karakterlik meta açıklama
//   date: 2026-12-16
//   service: crm            (optional: crm | tunnel-vpn | private-mail | erp | web | infrastructure)
//   keywords: anahtar, kelime
//   ---
//   Markdown body: ## headings, paragraphs, - lists, 1. lists, **bold**, *italic*, `code`, [link](url), > quote, | tables |
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SERVICES } from '../js/content.js';

const root = new URL('../', import.meta.url);
const cfg = JSON.parse(readFileSync(new URL('tools/blog/config.json', root), 'utf8'));
const SITE = cfg.siteUrl.replace(/\/$/, '');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cssV = createHash('sha1').update(readFileSync(new URL('css/site.css', root))).digest('hex').slice(0, 8);
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const trDate = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${MONTHS[m - 1]} ${y}`; };

// old relative .html links -> clean root URLs
function cleanUrl(u) {
  if (/^(https?:|mailto:|tel:|#)/.test(u)) return u;
  let m;
  if ((m = u.match(/^(?:\.\.\/)*services\/([\w-]+)(?:\.html|\/)?$/))) return `/services/${m[1]}/`;
  if (/^(?:\.\.\/)*contact(?:\.html|\/)?$/.test(u)) return '/contact/';
  if (/^(?:\.\.\/)*(homepage|index)\.html$/.test(u)) return '/';
  if ((m = u.match(/^(?:\.\.\/)*(?:blog\/)?([a-z0-9-]+)\.html$/))) return `/blog/${m[1]}/`;
  return u;
}

// ---------- tiny markdown ----------
function inline(s) {
  s = esc(s);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, url) => {
    url = cleanUrl(url);
    const ext = /^https?:/.test(url) && !url.startsWith(SITE);
    return `<a href="${url}"${ext ? ' rel="noopener" target="_blank"' : ''}>${txt}</a>`;
  });
  return s;
}
function markdown(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const out = [], toc = [];
  let i = 0;
  const slugify = (t) => t.toLowerCase().replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{2,4})\s+(.*)$/))) {
      const lv = m[1].length, id = slugify(m[2]);
      if (lv === 2) toc.push({ id, t: m[2] });
      out.push(`<h${lv} id="${id}">${inline(m[2])}</h${lv}>`); i++; continue;
    }
    if (/^[-*]\s+/.test(l)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(/^[-*]\s+/, ''))}</li>`);
      out.push(`<ul>${items.join('')}</ul>`); continue;
    }
    if (/^\d+[.)]\s+/.test(l)) {
      const items = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(/^\d+[.)]\s+/, ''))}</li>`);
      out.push(`<ol>${items.join('')}</ol>`); continue;
    }
    if (/^>\s?/.test(l)) {
      const q = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote><p>${inline(q.join(' '))}</p></blockquote>`); continue;
    }
    if (/^\|/.test(l)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(rows[1] && /^\|[\s:|-]+\|?$/.test(rows[1]) ? 2 : 1);
      out.push(`<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,4}\s|[-*]\s|\d+[.)]\s|>|\|)/.test(lines[i])) para.push(lines[i++]);
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return { html: out.join('\n'), toc };
}
function parse(file) {
  const raw = readFileSync(file, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error('missing front matter: ' + file);
  const meta = {};
  for (const line of m[1].split('\n')) { const k = line.match(/^(\w+):\s*(.*)$/); if (k) meta[k[1]] = k[2].replace(/^["']|["']$/g, '').trim(); }
  for (const f of ['title', 'description', 'date']) if (!meta[f]) throw new Error(`${file}: missing ${f}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`${file}: date must be YYYY-MM-DD`);
  return { meta, body: m[2] };
}

// ---------- page shell ----------
const LOGO = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="logo" viewBox="0 0 48 48"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="5" d="M13 36.6V7h13l6 6v3l-5 5h-2.6"/><path stroke-width="5" d="M27 21l8 8v5l-7 7H17.4"/><circle stroke-width="2.8" cx="20" cy="21" r="4"/><circle stroke-width="2.8" cx="13" cy="41" r="4"/></g></symbol></svg>`;
function shell({ title, description, canonical, body, head = '', ogType = 'website' }) {
  return `<!doctype html>
<!-- Generated by tools/build-blog.mjs. Edit content/blog/*.md instead. -->
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="${esc(cfg.siteName)}">
  <meta property="og:locale" content="tr_TR">
  <meta name="theme-color" content="#17110d">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="alternate" type="application/rss+xml" title="${esc(cfg.blogTitle)}" href="/blog/feed.xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500&family=Barlow+Condensed:wght@500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/site.css?v=${cssV}">
${head}</head>
<body class="contact blog">
  <a class="skip-link" href="#main">İçeriğe geç</a>
  ${LOGO}
  <div class="page">
    <header class="topbar">
      <a class="brand" href="/" aria-label="Bytno"><svg aria-hidden="true"><use href="#logo"/></svg><span>BYTNO</span></a>
      <nav class="topnav" aria-label="Ana menü">
        <a class="keep" href="/">Ana hat</a>
        <a class="keep" href="/blog/">Blog</a>
        <a class="keep" href="/contact/">İletişim</a>
      </nav>
    </header>
    <main id="main" class="page-main blog-main">
${body}
    </main>
    <div class="rail" aria-hidden="true"></div>
    <div class="grain" aria-hidden="true"></div>
    <div class="vignette" aria-hidden="true"></div>
  </div>
</body>
</html>
`;
}

const redirect = (to) => `<!doctype html>\n<html lang="tr"><head><meta charset="utf-8"><title>${esc(cfg.siteName)}</title><link rel="canonical" href="${SITE}${to}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${to}"><script>location.replace('${to}' + location.hash);</script></head><body><p><a href="${to}">${esc(cfg.siteName)}</a></p></body></html>\n`;

// ---------- build ----------
const dir = new URL('content/blog/', root);
const posts = (existsSync(dir) ? readdirSync(dir) : []).filter((f) => f.endsWith('.md')).map((f) => {
  const { meta, body } = parse(new URL(f, dir));
  const slug = meta.slug || f.replace(/\.md$/, '');
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`${f}: slug must be a-z, 0-9 and dashes`);
  const { html, toc } = markdown(body);
  const words = body.split(/\s+/).filter(Boolean).length;
  return { ...meta, slug, html, toc, words, readMin: Math.max(1, Math.round(words / 200)) };
}).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));

mkdirSync(new URL('blog/', root), { recursive: true });
const svcBySlug = Object.fromEntries(SERVICES.map((s) => [s.slug, s]));

for (const [k, p] of posts.entries()) {
  const url = `${SITE}/blog/${p.slug}/`;
  const svc = svcBySlug[p.service];
  const related = posts.filter((q) => q.slug !== p.slug && (q.service === p.service)).slice(0, 3);
  const more = related.length < 3 ? related.concat(posts.filter((q) => q.slug !== p.slug && !related.includes(q)).slice(0, 3 - related.length)) : related;
  const ld = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.date, dateModified: p.updated || p.date, inLanguage: 'tr-TR', mainEntityOfPage: url, author: { '@type': 'Organization', name: cfg.siteName, url: SITE }, publisher: { '@type': 'Organization', name: cfg.siteName, url: SITE }, keywords: p.keywords || undefined };
  const body = `      <article class="post">
        <nav class="crumbs" aria-label="Konum"><a href="/">Ana hat</a><span>/</span><a href="/blog/">Blog</a></nav>
        <header class="post-head">
          <span class="kicker">${svc ? esc(svc.tr.tag) : 'Blog'} · ${p.readMin} dk okuma</span>
          <h1>${esc(p.title)}</h1>
          <p class="lead">${esc(p.description)}</p>
          <time datetime="${p.date}">${trDate(p.date)}</time>
        </header>
        ${p.toc.length >= 3 ? `<aside class="toc"><strong>İçindekiler</strong><ol>${p.toc.map((t) => `<li><a href="#${t.id}">${esc(t.t)}</a></li>`).join('')}</ol></aside>` : ''}
        <div class="post-body">
${p.html}
        </div>
        ${svc ? `<aside class="post-cta"><span class="kicker">İlgili hizmet</span><h2>${esc(svc.tr.name)}</h2><p>${esc(svc.tr.short)}</p><div class="row"><a class="btn solid" href="/services/${svc.slug}/">Hizmeti inceleyin</a><a class="btn" href="/contact/">İletişime geçin</a></div></aside>` : `<aside class="post-cta"><span class="kicker">Bytno</span><h2>Doğru hatta birlikte ilerleyelim.</h2><div class="row"><a class="btn solid" href="/contact/">İletişime geçin</a></div></aside>`}
        ${more.length ? `<section class="post-more"><span class="kicker">Diğer yazılar</span><ul class="post-list">${more.map(card).join('')}</ul></section>` : ''}
      </article>`;
  mkdirSync(new URL(`blog/${p.slug}/`, root), { recursive: true });
  const html = shell({ title: `${p.title} | ${cfg.siteName}`, description: p.description, canonical: url, ogType: 'article', body, head: `  <meta property="article:published_time" content="${p.date}">\n  <script type="application/ld+json">${JSON.stringify(ld)}</script>\n` });
  writeFileSync(new URL(`blog/${p.slug}/index.html`, root), html);
  writeFileSync(new URL(`blog/${p.slug}/homepage.html`, root), html); // live server's directory index is homepage.html
  writeFileSync(new URL(`blog/${p.slug}.html`, root), html); // old URL form: same page, canonical is the clean URL
}
function card(p) {
  const svc = svcBySlug[p.service];
  return `<li><a href="/blog/${p.slug}/"><span class="meta">${trDate(p.date)}${svc ? ' · ' + esc(svc.tr.name) : ''} · ${p.readMin} dk</span><strong>${esc(p.title)}</strong><span class="desc">${esc(p.description)}</span></a></li>`;
}
const indexBody = `      <section class="blog-intro">
        <span class="kicker">Bytno Blog</span>
        <h1>Hattın notları</h1>
        <p class="lead">${esc(cfg.blogDescription)}</p>
      </section>
      ${posts.length ? `<ul class="post-list">${posts.map(card).join('')}</ul>` : '<p class="lead">Yakında ilk yazılar burada.</p>'}`;
const blogIndex = shell({ title: `${cfg.blogTitle} | Güvenli teknoloji çözümleri`, description: cfg.blogDescription, canonical: `${SITE}/blog/`, body: indexBody, head: `  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Blog', name: cfg.blogTitle, url: `${SITE}/blog/`, inLanguage: 'tr-TR' })}</script>\n` });
writeFileSync(new URL('blog/index.html', root), blogIndex);
writeFileSync(new URL('blog/homepage.html', root), blogIndex);

// RSS
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${esc(cfg.blogTitle)}</title><link>${SITE}/blog/</link><description>${esc(cfg.blogDescription)}</description><language>tr-TR</language>
<atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
${posts.slice(0, 30).map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}/blog/${p.slug}/</link><guid>${SITE}/blog/${p.slug}/</guid><pubDate>${new Date(p.date + 'T09:00:00+03:00').toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join('\n')}
</channel></rss>
`;
writeFileSync(new URL('blog/feed.xml', root), rss);

// sitemap + robots
const today = new Date().toISOString().slice(0, 10);
const urls = [
  { loc: `${SITE}/`, lastmod: today, pr: '1.0' },
  ...SERVICES.map((s) => ({ loc: `${SITE}/services/${s.slug}/`, lastmod: today, pr: '0.8' })),
  { loc: `${SITE}/contact/`, lastmod: today, pr: '0.6' },
  { loc: `${SITE}/blog/`, lastmod: posts[0]?.date || today, pr: '0.7' },
  ...posts.map((p) => ({ loc: `${SITE}/blog/${p.slug}/`, lastmod: p.updated || p.date, pr: '0.6' }))
];
writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.pr}</priority></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(new URL('robots.txt', root), `User-agent: *\nAllow: /\nDisallow: /src/\nDisallow: /content/\nDisallow: /tools/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`blog: ${posts.length} post(s) built`);
