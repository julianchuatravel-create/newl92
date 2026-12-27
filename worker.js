const enc = new TextEncoder();
const J = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', ...h } });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function hash(pw, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, k, 256));
}
let ready = false;
async function init(db) {
  if (ready) return;
  await db.batch([
    'CREATE TABLE IF NOT EXISTS admin(id INTEGER PRIMARY KEY, username TEXT, email TEXT, salt TEXT, hash TEXT)',
    'CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, exp INTEGER)',
    'CREATE TABLE IF NOT EXISTS resets(token TEXT PRIMARY KEY, exp INTEGER)',
    'CREATE TABLE IF NOT EXISTS items(id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT, title TEXT, subtitle TEXT, meta TEXT, body TEXT, image TEXT, link TEXT, published INTEGER DEFAULT 0, featured INTEGER DEFAULT 0, sort INTEGER DEFAULT 0, created INTEGER)',
    'CREATE TABLE IF NOT EXISTS enquiries(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, company TEXT, email TEXT, country TEXT, category TEXT, message TEXT, created INTEGER)',
    'CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT)'
  ].map(s => db.prepare(s)));
  if (!(await db.prepare("SELECT 1 FROM settings WHERE k='seeded'").first())) {
    await db.batch([...SEED.map((s, n) => db.prepare('INSERT INTO items(type,title,subtitle,meta,body,image,link,published,featured,sort,created) VALUES(?,?,?,?,?,?,?,1,?,?,?)').bind(s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[8], Date.now() + n)), db.prepare("INSERT INTO settings VALUES('seeded','1')"), db.prepare("INSERT OR IGNORE INTO settings VALUES('group_name','L9')")]);
  }
  if (!(await db.prepare("SELECT 1 FROM settings WHERE k='cleanup1'").first())) {
    await db.batch([db.prepare("DELETE FROM items WHERE title LIKE '%CLIP%' OR title LIKE '%QuikBot%' OR title LIKE '%AMLS%' OR title LIKE '%SSEDS%'"), db.prepare("UPDATE items SET title='Healthcare Cold Chain Solutions', body=? WHERE title='Healthcare Cold Chain Integrated Platform'").bind(HC), db.prepare("UPDATE items SET body=? WHERE title='L9 Logistics' AND type='business'").bind(L9B), db.prepare("INSERT OR IGNORE INTO settings VALUES('cleanup1','1')")]);
  }
  if (!(await db.prepare("SELECT 1 FROM settings WHERE k='loc1'").first())) {
    await db.batch([db.prepare("INSERT INTO items(type,title,subtitle,meta,body,image,link,published,featured,sort,created) VALUES('location','Singapore','Headquarters','Headquarters','Headquarters and base for business development.','','1.3521,103.8198',1,1,0,?)").bind(Date.now()), db.prepare("INSERT OR IGNORE INTO settings VALUES('loc1','1')")]);
  }
  if (!(await db.prepare("SELECT 1 FROM settings WHERE k='prof1'").first())) {
    await db.batch([db.prepare("UPDATE items SET body=? WHERE title='L9 Logistics' AND type='business' AND body=?").bind('Singapore-based logistics and consultative BPO solutions provider specialising in strategic outsourcing and healthcare cold chain logistics, working with specialist partners.\n## What we do\n- Healthcare cold chain logistics, arranged with specialist partners\n- Temperature monitoring with partner-supplied loggers\n- Strategic outsourcing: mailroom, print, digitisation and document management\n## Industries\n- Healthcare and life sciences\n- Corporate and financial services\n## Location\nSingapore', L9B), db.prepare("INSERT OR IGNORE INTO settings VALUES('prof1','1')")]);
  }
  if (!(await db.prepare("SELECT 1 FROM settings WHERE k='flat1'").first())) {
    await db.batch([db.prepare("UPDATE items SET image=REPLACE(image,'/people/','/') WHERE image LIKE '/people/%'"), db.prepare("INSERT OR IGNORE INTO settings VALUES('flat1','1')")]);
  }
  if (!(await db.prepare("SELECT 1 FROM settings WHERE k='note1'").first())) {
    await db.batch([db.prepare("UPDATE items SET body=REPLACE(body,' [PUBLISH HOLD-TIME CLAIMS ONLY WITH TEST DATA]','')"), db.prepare("INSERT OR IGNORE INTO settings VALUES('note1','1')")]);
  }
  if (!(await db.prepare("SELECT 1 FROM settings WHERE k='pos1'").first())) {
    await db.batch([db.prepare("UPDATE items SET subtitle='Singapore · Supply chain hyper-scaler', body=? WHERE title='L9 Logistics' AND type='business' AND body LIKE 'Singapore-based logistics%'").bind('L9 is a Singapore supply chain hyper-scaler that helps businesses build end-to-end supply chain capability through SOPs, new technology and specialist partners.'), db.prepare("INSERT OR IGNORE INTO settings VALUES('pos1','1')")]);
  }
  if (!(await db.prepare("SELECT 1 FROM settings WHERE k='team1'").first())) {
    await db.batch([
      db.prepare("INSERT INTO items(type,title,subtitle,meta,body,image,link,published,featured,sort,created) SELECT 'person','Julian Chua','','Leadership','','','',1,1,3,? WHERE NOT EXISTS (SELECT 1 FROM items WHERE type='person' AND title='Julian Chua')").bind(Date.now()),
      db.prepare("UPDATE items SET subtitle=?, body=?, image='/t-eddie.jpg', link=? WHERE type='person' AND title=?").bind("Chief Executive Officer", "Eddie founded L9. He has led operations, strategy and client relationships across Asia Pacific, and has seen supply chains from both the provider and the banking client side.", "https://www.linkedin.com/in/leesceddie/", "Eddie S.C. Lee"),
      db.prepare("UPDATE items SET subtitle=?, body=?, image='/t-joseph.jpg', link=? WHERE type='person' AND title=?").bind("Chief Operating Officer", "Joseph turns plans into working operations, with experience in business planning, sourcing, supplier management and robotics integration.", "https://www.linkedin.com/in/joseph-seetoh-09479911/", "Joseph Seetoh"),
      db.prepare("UPDATE items SET subtitle=?, body=?, image='/t-julian.jpg', link=? WHERE type='person' AND title=?").bind("Chief Marketing Officer", "Julian is a business strategist who builds go-to-market plans, digital marketing and partnerships. He has founded businesses in marketing, technology and wellness.", "https://www.linkedin.com/in/judefy/", "Julian Chua"),
      db.prepare("INSERT OR IGNORE INTO settings VALUES('team1','1')")]);
  }
  ready = true;
}
const NAV = `<header class="nav"><a class="logo" href="/"><img src="/logo.png" alt="L9 Logistics Redefined" width="160" height="62"></a><nav><a href="/about">About</a><a href="/solutions">Solutions</a><a href="/projects">Projects</a><a href="/network">Network</a><a href="/team">Team</a><a href="/insights">Insights</a></nav><button class="burger" aria-label="Menu" onclick="this.parentNode.classList.toggle('open')">☰</button><a class="btn" href="/#contact">Talk to Us</a></header>`;
const FOOT = `<footer><div class="wrap"><a href="/about">About</a><a href="/healthcare">Healthcare</a><a href="/solutions">Solutions</a><a href="/projects">Projects</a><a href="/network">Network</a><a href="/#contact">Contact</a><a href="/faq">FAQ</a><a href="/privacy">Privacy</a><a href="/cookies">Cookies</a><a href="/terms">Terms</a><p>© L9 · Singapore · eddie.lee@L9.com.sg</p></div></footer><script src="/app.js" defer></script><script src="/i18n.js" defer></script><script>const io=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting&&x.target.classList.add('in')),{threshold:.1});document.querySelectorAll('.rv').forEach(n=>io.observe(n))</script>`;
const PAGES = {
  '/businesses': ['business', 'Our Businesses', 'Different capabilities. One connected group.', 'Businesses and divisions in the L9 ecosystem.'],
  '/projects': ['project', 'Our Projects', 'Projects that connect ideas with opportunity.', 'Solutions and initiatives with their current status clearly shown.'],
  '/network': ['partner', 'Our Network', 'Strong relationships. Greater possibilities.', 'Confirmed partners and alliances.'],
  '/people': ['person', 'Our People', 'Experience. Expertise. Shared ambition.', 'The leadership behind L9.'],
  '/insights': ['news', 'Insights', 'Perspectives that move business forward.', 'News, announcements and industry insights.']
};
const SEED = [
  ['business', 'L9 Logistics', 'Singapore · Healthcare cold chain and strategic outsourcing', 'Existing', 'Singapore-based logistics and consultative BPO solutions provider specialising in strategic outsourcing and healthcare cold chain logistics, working with specialist partners.', '/logo.png', '', 1, 1],
  ['project', 'Healthcare Cold Chain Solutions', 'Healthcare · Pharma · ASEAN', 'In Development', 'Cold boxes with temperature loggers, long-hold gas-powered containers and storage, and partner last-mile delivery, arranged through L9. Boxes and containers are supplied by manufacturing partners.', '', '', 1, 1],
  ['person', 'Eddie S.C. Lee', 'Founder & CEO', 'Leadership', 'Over 25 years in business outsourcing and courier logistics across Asia Pacific, with roles at TNT, Spring Global Mail, DHL and JPMorgan Chase Bank, followed by 15 years in entrepreneurship. Double major in E-Commerce and Marketing, Edith Cowan University.', '/eddie.jpg', '', 1, 1],
  ['person', 'Joseph Seetoh', 'Director, Business Development', 'Leadership', 'Leadership roles in the BPO industry since 2007, including Canon, Williams Lea and Novation Solutions. Expertise in print services, digitisation and document management. Double major in English Language and Management Studies, Singapore Institute of Management.', '/joseph.jpg', '', 1, 2]
];
const HC = 'Cold boxes with temperature loggers, long-hold gas-powered containers and storage, and partner last-mile delivery, arranged through L9. Boxes and containers are supplied by manufacturing partners.', L9B = 'Singapore-based logistics and consultative BPO solutions provider specialising in strategic outsourcing and healthcare cold chain logistics, working with specialist partners.';
const shell = (s, title, desc, path, origin, hero, main) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="icon" href="/favicon.png"><link rel="apple-touch-icon" href="/favicon.png"><link rel="canonical" href="${origin}${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#162364"><link rel="stylesheet" href="/app.css"></head><body>${NAV}<section class="hero sub"><div class="wrap">${hero}</div></section>${main}${FOOT}</body></html>`;
const dt = n => new Date(n).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const rich = t => { let h = '', ul = false; for (const raw of String(t || '').split('\n')) { const l = raw.trim(); if (l.startsWith('- ')) { if (!ul) { h += '<ul class="list">'; ul = true } h += `<li>${esc(l.slice(2))}</li>`; continue } if (ul) { h += '</ul>'; ul = false } if (l.startsWith('## ')) h += `<h2>${esc(l.slice(3))}</h2>`; else if (l) h += `<p>${esc(l)}</p>` } return h + (ul ? '</ul>' : '') };
const cardH = i => `<a class="card ${i.type === 'person' ? 'person ' : ''}rv" href="/item/${i.id}">${i.image ? `<img loading="lazy" src="${esc(i.image)}" alt="${esc(i.title)}">` : '<div class="ph"></div>'}<div class="b">${i.meta ? `<span class="badge ${esc(i.meta)}">${esc(i.meta)}</span>` : ''}<h3>${esc(i.title)}</h3><p>${esc(i.subtitle)}</p>${i.type === 'news' ? `<p><small>${dt(i.created)}</small></p>` : ''}</div></a>`;
const TYPES = ['business', 'project', 'partner', 'person', 'news', 'location'];
async function authed(req, db) {
  const m = /sid=([a-f0-9]+)/.exec(req.headers.get('cookie') || '');
  if (!m) return false;
  return !!(await db.prepare('SELECT 1 FROM sessions WHERE token=? AND exp>?').bind(await sha(m[1]), Date.now()).first());
}
async function session(db) {
  const t = rnd(32);
  await db.prepare('INSERT INTO sessions VALUES(?,?)').bind(await sha(t), Date.now() + 7 * 864e5).run();
  return { 'set-cookie': `sid=${t}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800` };
}
async function settings(db) {
  const o = {};
  (await db.prepare('SELECT * FROM settings').all()).results.forEach(r => (o[r.k] = r.v));
  return o;
}
async function mail(env, to, subject, html) {
  if (!env.RESEND_API_KEY) return false;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM || 'onboarding@resend.dev', to, subject, html })
  });
  return r.ok;
}
const str = (v, n) => String(v ?? '').trim().slice(0, n);

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname, db = env.DB, M = req.method;
    if (!db) return new Response('D1 database binding missing', { status: 500 });
    await init(db);

    if (p === '/') {
      const r = await env.ASSETS.fetch(req), set = (a, v) => ({ element: e => e.setAttribute(a, v) });
      return new HTMLRewriter().on('meta[property="og:image"]', set('content', url.origin + '/og.png')).on('meta[name="twitter:image"]', set('content', url.origin + '/og.png')).on('link[rel="canonical"]', set('href', url.origin + '/')).on('meta[property="og:type"]', { element: e => e.after(`<meta property="og:url" content="${url.origin}/">`, { html: true }) }).transform(r);
    }
    if (p === '/people') return Response.redirect(url.origin + '/team', 301);
    if (PAGES[p]) {
      const [t, title, h, lead] = PAGES[p], s = await settings(db);
      let rows = (await db.prepare('SELECT * FROM items WHERE type=? AND published=1 ORDER BY featured DESC, sort ASC, id DESC').bind(t).all()).results;
      if (t === 'partner') rows = rows.filter(r => r.meta === 'Confirmed');
      const note = t === 'partner' ? 'Only confirmed, authorised partners are shown here.' : '';
      const main = `<section class="s"><div class="wrap"><div class="grid">${rows.map(cardH).join('') || '<p class="lead">Content coming soon. ' + note + '</p>'}</div></div></section><section class="cta-band"><div class="wrap"><h2>Have an Opportunity in Mind?</h2><p class="lead">We welcome conversations about partnerships, projects and capabilities.</p><p><a class="btn g" href="/#contact">Talk to Our Team</a></p></div></section>`;
      return new Response(shell(s, title + ' | L9 Logistics', lead, p, url.origin, `<span class="tag rv in">${esc(title)}</span><h1 class="rv in">${esc(h)}</h1><p class="lead rv in">${esc(lead)} ${note}</p>`, main), { headers: { 'content-type': 'text/html;charset=utf-8' } });
    }
    if (p === '/robots.txt') return new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${url.origin}/sitemap.xml`);
    if (p === '/sitemap.xml') {
      const rows = (await db.prepare("SELECT id FROM items WHERE published=1 AND type!='location'").all()).results;
      const u = ['/', '/about', '/solutions', '/team', '/healthcare', '/healthcare-delivery', '/healthcare-cold-chain-products', '/faq', '/privacy', '/cookies', '/terms', ...Object.keys(PAGES), ...rows.map(r => '/item/' + r.id)].map(x => `<url><loc>${url.origin}${x}</loc></url>`).join('');
      return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u}</urlset>`, { headers: { 'content-type': 'application/xml' } });
    }
    if (p.startsWith('/item/')) {
      const it = await db.prepare('SELECT * FROM items WHERE id=? AND published=1').bind(+p.slice(6)).first();
      if (!it) return new Response('Not found', { status: 404 });
      const s = await settings(db), d = (it.body || it.subtitle || '').slice(0, 155);
      return new Response(shell(s, it.title + ' | L9 Logistics', d, p, url.origin, `<span class="tag rv in">${esc(it.type)} · ${esc(it.meta)}${it.type === 'news' ? ' · ' + dt(it.created) : ''}</span><h1 class="rv in">${esc(it.title)}</h1><p class="lead rv in">${esc(it.subtitle)}</p>`, `<main class="wrap article">${it.image && it.type !== 'business' ? `<img class="cover" src="${esc(it.image)}" alt="${esc(it.title)}">` : ''}${rich(it.body)}<p><a class="btn" href="/#contact">Enquire about this</a> <a class="btn ghost" href="javascript:history.back()">← Back</a>${it.link ? ` <a class="btn ghost" rel="noopener" href="${esc(it.link)}">Visit website</a>` : ''}</p></main>`), { headers: { 'content-type': 'text/html;charset=utf-8' } });
    }

    if (p === '/api/i18n') return new Response((await settings(db)).i18n_extra || '', { headers: { 'content-type': 'text/plain;charset=utf-8', 'cache-control': 'public,max-age=120' } });
    if (p === '/api/site') {
      const items = (await db.prepare('SELECT id,type,title,subtitle,meta,body,image,link,featured,created FROM items WHERE published=1 ORDER BY featured DESC, sort ASC, id DESC').all()).results;
      return J({ settings: await settings(db), items }, 200, { 'cache-control': 'public,max-age=60' });
    }
    if (p === '/api/enquiry' && M === 'POST') {
      const b = await req.json().catch(() => ({}));
      if (b.website) return J({ ok: true });
      const e = { name: str(b.name, 100), company: str(b.company, 120), email: str(b.email, 150), country: str(b.country, 80), category: str(b.category, 60), message: str(b.message, 3000) };
      if (!e.name || !/^\S+@\S+\.\S+$/.test(e.email) || !e.message || !b.consent) return J({ error: 'Please complete all required fields and accept the privacy notice.' }, 400);
      await db.prepare('INSERT INTO enquiries(name,company,email,country,category,message,created) VALUES(?,?,?,?,?,?,?)').bind(e.name, e.company, e.email, e.country, e.category, e.message, Date.now()).run();
      const a = await db.prepare('SELECT email FROM admin LIMIT 1').first();
      if (a) await mail(env, a.email, 'New website enquiry: ' + e.category, `<p><b>${esc(e.name)}</b> (${esc(e.company)}) ${esc(e.email)}<br>${esc(e.country)}</p><p>${esc(e.message)}</p>`);
      return J({ ok: true });
    }

    if (p.startsWith('/admin/api/')) {
      const a = p.slice(11), body = M === 'POST' || M === 'PUT' ? await req.json().catch(() => ({})) : {};
      const adm = await db.prepare('SELECT * FROM admin LIMIT 1').first();
      if (a === 'state') return J({ setup: !adm, authed: await authed(req, db) });
      if (a === 'setup' && M === 'POST') {
        if (adm) return J({ error: 'Already set up' }, 403);
        const u = str(body.username, 50), pw = String(body.password || ''), em = str(body.email, 150);
        if (u.length < 3 || pw.length < 10 || !/^\S+@\S+\.\S+$/.test(em)) return J({ error: 'ID 3+ chars, password 10+ chars, valid email required.' }, 400);
        const salt = rnd(16);
        await db.prepare('INSERT INTO admin(username,email,salt,hash) VALUES(?,?,?,?)').bind(u, em, salt, await hash(pw, salt)).run();
        return J({ ok: true }, 200, await session(db));
      }
      if (a === 'login' && M === 'POST') {
        await new Promise(r => setTimeout(r, 400));
        if (!adm || body.username !== adm.username || (await hash(String(body.password || ''), adm.salt)) !== adm.hash) return J({ error: 'Incorrect ID or password.' }, 401);
        return J({ ok: true }, 200, await session(db));
      }
      if (a === 'logout') return J({ ok: true }, 200, { 'set-cookie': 'sid=; Max-Age=0; Path=/' });
      if (a === 'forgot' && M === 'POST') {
        if (adm && (body.username === adm.username || body.username === adm.email)) {
          const t = rnd(32);
          await db.prepare('INSERT INTO resets VALUES(?,?)').bind(await sha(t), Date.now() + 36e5).run();
          await mail(env, adm.email, 'Reset your admin password', `<p>Reset link (valid 1 hour):</p><p><a href="${url.origin}/admin#reset=${t}">${url.origin}/admin#reset=${t}</a></p>`);
        }
        return J({ ok: true });
      }
      if (a === 'reset' && M === 'POST') {
        const h = await sha(String(body.token || '')), r = await db.prepare('SELECT 1 FROM resets WHERE token=? AND exp>?').bind(h, Date.now()).first();
        if (!r || String(body.password || '').length < 10) return J({ error: 'Link expired or password too short (10+).' }, 400);
        const salt = rnd(16);
        await db.batch([db.prepare('UPDATE admin SET salt=?,hash=?').bind(salt, await hash(body.password, salt)), db.prepare('DELETE FROM resets'), db.prepare('DELETE FROM sessions')]);
        return J({ ok: true });
      }
      if (!(await authed(req, db))) return J({ error: 'Unauthorised' }, 401);
      if (a.startsWith('items')) {
        const id = +a.split('/')[1] || 0;
        if (M === 'GET') return J((await db.prepare('SELECT * FROM items ORDER BY type, sort, id DESC').all()).results);
        if (M === 'DELETE') { await db.prepare('DELETE FROM items WHERE id=?').bind(id).run(); return J({ ok: true }); }
        if (!TYPES.includes(body.type) || !str(body.title, 200)) return J({ error: 'Type and title required' }, 400);
        const v = [body.type, str(body.title, 200), str(body.subtitle, 300), str(body.meta, 60), str(body.body, 8000), String(body.image || '').slice(0, 400000), str(body.link, 300), body.published ? 1 : 0, body.featured ? 1 : 0, +body.sort || 0];
        if (M === 'PUT' && id) await db.prepare('UPDATE items SET type=?,title=?,subtitle=?,meta=?,body=?,image=?,link=?,published=?,featured=?,sort=? WHERE id=?').bind(...v, id).run();
        else await db.prepare('INSERT INTO items(type,title,subtitle,meta,body,image,link,published,featured,sort,created) VALUES(?,?,?,?,?,?,?,?,?,?,?)').bind(...v, Date.now()).run();
        return J({ ok: true });
      }
      if (a === 'enquiries') return J((await db.prepare('SELECT * FROM enquiries ORDER BY id DESC LIMIT 200').all()).results);
      if (a === 'settings') {
        if (M === 'GET') return J(await settings(db));
        await db.batch(Object.entries(body).slice(0, 40).map(([k, v]) => db.prepare('INSERT INTO settings VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(str(k, 40), str(v, k === 'i18n_extra' ? 20000 : 1000))));
        return J({ ok: true });
      }
      return J({ error: 'Not found' }, 404);
    }
    const OK = new Set(['/', '/about', '/solutions', '/team', '/healthcare', '/healthcare-delivery', '/healthcare-cold-chain-products', '/faq', '/privacy', '/cookies', '/terms', '/admin', '/app.css', '/app.js', '/i18n.js', '/logo.png', '/favicon.png', '/og.png', '/eddie.jpg', '/joseph.jpg', '/p-hero.jpg', '/p-lastmile.jpg', '/p-smart.jpg', '/p-final.jpg', '/p-health.jpg', '/p-sop.jpg', '/t-eddie.jpg', '/t-joseph.jpg', '/t-julian.jpg', '/p-shelves.jpg', '/p-team.jpg', '/p-port.jpg', '/p-courier.jpg', '/p-bulk.jpg']);
    if (OK.has(p.length > 1 ? p.replace(/\/$/, '') : p)) { const r = await env.ASSETS.fetch(req); if (!(r.headers.get('content-type') || '').includes('text/html') || p === '/admin') return r; const abs = a => ({ element: e => e.setAttribute(a, new URL(e.getAttribute(a), url.origin).href) }); return new HTMLRewriter().on('link[rel="canonical"]', abs('href')).on('meta[property="og:image"]', abs('content')).transform(r); }
    return new Response('Page not found', { status: 404, headers: { 'content-type': 'text/plain;charset=utf-8' } });
  }
};
