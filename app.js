/* Renders everything from data/projects.json + data/site.json. No framework, no build step. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let D, S, lang = 'en', filter = 'all', ctx = [], cur = 0, img = 0, lastFocus;
try { lang = localStorage.getItem('lang') || 'en'; } catch (e) {}
const tr = o => (o && typeof o === 'object') ? (o[lang] ?? o.en ?? '') : (o ?? '');
const g = p => p.split('.').reduce((o, k) => o && o[k], S);
const vis = () => D.projects.filter(p => p.visible !== false && p.images && p.images.length);
const catNames = p => p.categories.map(id => D.categories.find(c => c.id === id)).filter(Boolean).map(c => tr(c.name)).join(' · ');

Promise.all(['data/projects.json', 'data/site.json', 'data/contact.json'].map(u => fetch(u).then(r => r.json())))
  .then(([d, s, c]) => { D = d; S = s; S.contact = c; render(); bind(); })
  .catch(() => { document.body.insertAdjacentHTML('afterbegin', '<p style="padding:90px 24px">Content could not be loaded. Open the site through a web server (see README), not by double-clicking index.html.</p>'); });

const alt = p => p.alt ? `<small class="alt" lang="${lang === 'ar' ? 'en' : 'ar'}" dir="auto">${esc(tr(p.alt))}</small>` : '';
function card(p) {
  return `<button class="card${p.wide ? ' wide' : ''} reveal" type="button" data-id="${esc(p.id)}">
    <span class="thumb"><img src="${esc(p.images[p.cover || 0])}" alt="${esc(tr(p.title))}" loading="lazy"></span>
    <span class="meta"><span class="t">${esc(tr(p.title))}${alt(p)}</span><span class="c">${esc(tr(p.subtitle) || catNames(p))}</span></span></button>`;
}
/* every project has ONE main entry: the first of its categories that has a section */
const catById = id => D.categories.find(c => c.id === id);
const mainCat = p => p.categories.map(catById).find(c => c && c.section);
const secs = () => D.categories.filter(c => c.section && vis().some(p => mainCat(p) === c));
const ordered = () => secs().flatMap(c => vis().filter(p => mainCat(p) === c));
const feats = () => vis().filter(p => p.featured);

function render() {
  const rtl = lang === 'ar';
  document.documentElement.lang = lang; document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  document.title = tr(S.meta.title); $('meta[name=description]').content = tr(S.meta.desc);
  $$('[data-i]').forEach(el => el.textContent = tr(g(el.dataset.i)));
  $('#langBtn').textContent = tr(S.ui.lang); $('#langBtn').lang = rtl ? 'en' : 'ar';
  $('#burger').setAttribute('aria-label', tr(S.ui.menu));
  $('#ovClose').textContent = tr(S.ui.close);
  $('#topBtn').setAttribute('aria-label', tr(S.ui.top));
  $('#ovPrev').setAttribute('aria-label', tr(S.ui.prev)); $('#ovNext').setAttribute('aria-label', tr(S.ui.next));
  $('#chips').setAttribute('aria-label', tr(S.ui.filters));
  $('#yr').textContent = '© ' + new Date().getFullYear();

  const sc = secs(), F = feats();
  if (filter !== 'all' && !sc.some(c => c.id === filter)) filter = 'all';
  // navigation
  const items = [...(F.length ? [['works', tr(S.nav.work)]] : []), ...sc.map(c => ['cat-' + c.id, tr(c.name)]), ['about', tr(S.nav.about)], ['contact', tr(S.nav.contact)]];
  $('#navList').innerHTML = items.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('');
  // Selected Works: curated overview, each item opens the project's single entry
  $('#works').hidden = !F.length;
  $('#feats').innerHTML = F.map((p, i) => `<button class="feat reveal" type="button" data-id="${esc(p.id)}">
    <span class="thumb"><img src="${esc(p.images[p.cover || 0])}" alt="${esc(tr(p.title))}" loading="lazy"></span>
    <span class="feat-txt"><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="ft">${esc(tr(p.title))}</span>${alt(p).replace('class="alt"', 'class="alt"')}<span class="fs">${esc(tr(p.subtitle))}</span><span class="fd">${esc(tr(p.description))}</span><span class="more">${esc(tr(S.ui.view))} <i class="arr" aria-hidden="true">→</i></span></span></button>`).join('');
  // filters act on the category sections (no duplicate list)
  $('#chipsec').hidden = sc.length < 2;
  $('#chips').innerHTML = sc.length < 2 ? '' : [['all', tr(S.ui.all)], ...sc.map(c => [c.id, tr(c.name)])]
    .map(([id, t]) => `<button class="chip" type="button" data-f="${id}" aria-pressed="${id === filter}">${esc(t)}</button>`).join('');
  drawCats();
  // about
  const A = S.about;
  $('#aboutTxt').innerHTML = A.text.map(t => `<p>${esc(tr(t))}</p>`).join('');
  const list = (title, arr) => `<section><h3>${esc(tr(title))}</h3>${arr.map(i => `<div class="item"><b>${esc(tr(i.role))}</b><small>${esc(tr(i.org))} · ${esc(tr(i.years))}</small>${i.text ? `<p>${esc(tr(i.text))}</p>` : ''}</div>`).join('')}</section>`;
  $('#aboutSide').innerHTML = list(A.expTitle, A.exp) + list(A.eduTitle, A.edu) +
    `<section><h3>${esc(tr(A.skillsTitle))}</h3><ul class="tags">${A.tools.map(t => `<li>${esc(t)}</li>`).join('')}${A.strengths.map(t => `<li>${esc(tr(t))}</li>`).join('')}</ul></section>` +
    `<section><h3>${esc(tr(A.langTitle))}</h3><p>${esc(tr(A.langs))}</p></section>`;
  // contact (a button only appears when its link exists)
  const C = S.contact, U = S.contact_ui, b = [];
  if (C.email) b.push(`<a class="btn" href="mailto:${esc(C.email)}">${esc(tr(U.email))}</a>`);
  if (C.whatsapp) b.push(`<a class="btn alt" href="https://wa.me/${esc(C.whatsapp)}" target="_blank" rel="noopener">${esc(tr(U.whatsapp))}</a>`);
  if (C.linkedin) b.push(`<a class="btn alt" href="${esc(C.linkedin)}" target="_blank" rel="noopener">${esc(tr(U.linkedin))}</a>`);
  $('#cbtns').innerHTML = b.join('');
  observe();
}
function drawCats() {
  $('#catSections').innerHTML = secs().filter(c => filter === 'all' || c.id === filter).map(c =>
    `<section class="sec" id="cat-${c.id}"><div class="head reveal"><h2>${esc(tr(c.name))}</h2></div><div class="grid">${vis().filter(p => mainCat(p) === c).map(card).join('')}</div></section>`).join('');
  observe();
}

let io;
function observe() {
  io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal:not(.in)').forEach(el => io.observe(el));
}

/* project overlay */
function openP(id) {
  ctx = ordered(); cur = Math.max(0, ctx.findIndex(p => p.id === id)); img = 0; fill();
  lastFocus = document.activeElement; const ov = $('#ov'); ov.hidden = false; document.body.classList.add('lock');
  requestAnimationFrame(() => { ov.classList.add('on'); $('#ovClose').focus(); });
}
function closeP() { const ov = $('#ov'); ov.classList.remove('on'); document.body.classList.remove('lock'); setTimeout(() => ov.hidden = true, 450); lastFocus && lastFocus.focus(); }
function fill() {
  const p = ctx[cur], t = tr(p.title);
  $('#ovImg').src = p.images[img]; $('#ovImg').alt = `${t} — ${img + 1}`;
  $('#thumbs').innerHTML = p.images.length > 1 ? p.images.map((s, i) => `<button type="button" data-i="${i}" aria-current="${i === img}" aria-label="${esc(t)} ${i + 1}"><img src="${esc(s)}" alt=""></button>`).join('') : '';
  $('#ovCat').textContent = catNames(p); $('#ovT').innerHTML = esc(t) + alt(p); $('#ovSub').textContent = tr(p.subtitle); $('#ovDesc').textContent = tr(p.description);
  const rows = [];
  if (p.type && S.types[p.type]) rows.push([(lang === 'ar' ? 'النوع' : 'Type'), tr(S.types[p.type])]);
  if (p.tools && p.tools.length) rows.push([tr(S.ui.tools), p.tools.join(', ')]);
  $('#ovMeta').innerHTML = rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#ovCount').textContent = `${cur + 1} / ${ctx.length}`;
  const pv = ctx[(cur - 1 + ctx.length) % ctx.length], nx = ctx[(cur + 1) % ctx.length];
  $('#ovPrev span').textContent = tr(pv.title); $('#ovNext span').textContent = tr(nx.title);
  $('#ovPrev').style.visibility = $('#ovNext').style.visibility = ctx.length > 1 ? 'visible' : 'hidden';
}
const step = d => { cur = (cur + d + ctx.length) % ctx.length; img = 0; fill(); $('#ov').scrollTop = 0; };

function bind() {
  document.addEventListener('click', e => {
    const c = e.target.closest('.card, .feat'); if (c) return openP(c.dataset.id);
    const f = e.target.closest('.chip'); if (f) { filter = f.dataset.f; $$('.chip').forEach(x => x.setAttribute('aria-pressed', x === f)); drawCats(); }
    const th = e.target.closest('#thumbs button'); if (th) { img = +th.dataset.i; fill(); }
    if (e.target.closest('#nav a')) closeMenu();
  });
  $('#ovClose').onclick = closeP; $('#ovPrev').onclick = () => step(-1); $('#ovNext').onclick = () => step(1);
  document.addEventListener('keydown', e => {
    if ($('#ov').hidden) { if (e.key === 'Escape') closeMenu(); return; }
    const rtl = lang === 'ar';
    if (e.key === 'Escape') closeP();
    if (e.key === 'ArrowLeft') step(rtl ? 1 : -1);
    if (e.key === 'ArrowRight') step(rtl ? -1 : 1);
    if (e.key === 'Tab') { const f = $$('#ov button').filter(b => b.offsetParent); const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  });
  $('#langBtn').onclick = () => { lang = lang === 'en' ? 'ar' : 'en'; try { localStorage.setItem('lang', lang); } catch (e) {} render(); };
  const nav = $('#nav'), bg = $('#burger');
  window.closeMenu = () => { nav.classList.remove('open'); bg.setAttribute('aria-expanded', 'false'); };
  bg.onclick = () => { const o = nav.classList.toggle('open'); bg.setAttribute('aria-expanded', o); };
  // active section + header + back to top
  const top = $('#topBtn'), hdr = $('.hdr');
  addEventListener('scroll', () => { hdr.classList.toggle('stuck', scrollY > 10); const s = scrollY > 700; top.hidden = false; top.classList.toggle('show', s); }, { passive: true });
  top.onclick = () => scrollTo({ top: 0 });
  window._sec = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('#navList a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  const watch = () => $$('main section[id]').forEach(s => _sec.observe(s)); watch();
  new MutationObserver(watch).observe($('#catSections'), { childList: true });
  // cursor (desktop pointers only)
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const c = $('#cur'); let x = 0, y = 0, cx = 0, cy = 0;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; c.classList.add('on'); });
    document.addEventListener('mouseover', e => c.classList.toggle('big', !!e.target.closest('a,button')));
    (function loop() { cx += (x - cx) * .2; cy += (y - cy) * .2; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  }
}
})();
