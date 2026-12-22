{
const app = document.getElementById('app');
const bar = document.getElementById('bar');

const ROOMS = {
  letters: {name: 'رسائل', sub: 'إلى «عزيزي» الّذي لا يُسمّى، وإلى الأم، والصديق، والأشياء الضائعة. رسائلُ تُكتب لمن لن يقرأها.'},
  war: {name: 'زمن الحرب', sub: 'نصوصٌ كُتبت تحت الحرب وبعدها: عن البيوت والمدن، وعن الّذين غابوا ومن عادوا ولم يعودوا.'},
  stories: {name: 'حكايات', sub: 'قصصٌ قصيرة بضمير الغائب، عن شخصيّاتٍ تهرب من ضجيج العالم إلى وسادةٍ أو نافذةٍ مفتوحة.'},
  thoughts: {name: 'تأمّلات', sub: 'شذراتٌ عن التعب والوقت والوحدة، وعن هذا العالم الّذي «لا يجب أن يتجاوز كونه نكتة».'},
};

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const num = new Intl.NumberFormat('ar-LB-u-nu-arab');
const n = x => num.format(x);
const yf = new Intl.NumberFormat('ar-LB-u-nu-arab', {useGrouping: false});
const dFull = new Intl.DateTimeFormat('ar-LB-u-nu-arab', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
const dShort = new Intl.DateTimeFormat('ar-LB-u-nu-arab', {day: 'numeric', month: 'long', timeZone: 'UTC'});
const day = s => new Date(s + 'T00:00:00Z');
const full = s => dFull.format(day(s));
const short = s => dShort.format(day(s));
const year = s => s.slice(0, 4);
const mins = m => m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتان' : `${n(m)} ${m <= 10 ? 'دقائق' : 'دقيقة'}`;
const store = {get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }};

let posts = [], byId = {}, lines = [];
let filter = {room: 'all', q: ''};

const plain = p => p.body.map(b => b.h.replace(/<[^>]+>/g, '')).join(' ');
const opening = (p, len = 200) => { const t = plain(p).replace(/\s+/g, ' ').trim(); return t.length > len ? t.slice(0, len).replace(/\s\S*$/, '') + '…' : t; };

const meta = p => `<div class="meta"><span class="r">${ROOMS[p.room].name}</span><time datetime="${p.date}">${full(p.date)}</time><span>${mins(p.min)}</span></div>`;

const card = p => `<a class="card" href="#${p.id}">
  ${p.img ? `<div class="ph"><img src="${p.img}" alt="" loading="lazy"></div>` : `<div class="ph type">${esc(p.title)}</div>`}
  ${meta(p)}<h3>${esc(p.title)}</h3><p class="ex">${esc(opening(p, 160))}</p></a>`;

const art = `<svg class="art" viewBox="0 0 520 620" role="img" aria-label="نافذة مقوّسة ليلاً، قمرٌ كبير فوق أسطح المدينة، وعلى حافّتها رسالة وفنجان قهوة">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f1520"/><stop offset="1" stop-color="#5a3040"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#f7e8d4" stop-opacity=".35"/><stop offset="1" stop-color="#f7e8d4" stop-opacity="0"/></radialGradient>
    <linearGradient id="moonG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff5e8"/><stop offset="1" stop-color="#efd6bb"/></linearGradient>
    <clipPath id="win"><path d="M90 540V250a170 170 0 0 1 340 0v290z"/></clipPath>
  </defs>
    <path d="M60 560V250a200 200 0 0 1 400 0v310z" fill="#241a1f"/>
  <g clip-path="url(#win)">
    <rect x="80" y="70" width="360" height="480" fill="url(#sky)"/>
    <circle cx="345" cy="205" r="150" fill="url(#glow)"/>
    <circle cx="345" cy="205" r="62" fill="url(#moonG)"/>
    <circle cx="326" cy="188" r="11" fill="#e6c9ab" opacity=".55"/><circle cx="364" cy="226" r="16" fill="#e6c9ab" opacity=".45"/><circle cx="363" cy="178" r="6" fill="#e6c9ab" opacity=".5"/>
    <g fill="#f7e8d4">
      <circle cx="140" cy="150" r="1.8"/><circle cx="182" cy="112" r="1.2"/><circle cx="215" cy="190" r="1.5"/><circle cx="150" cy="260" r="1.1"/><circle cx="395" cy="320" r="1.4"/><circle cx="250" cy="125" r="1"/><circle cx="405" cy="140" r="1.6"/><circle cx="120" cy="330" r="1.3"/>
    </g>
    <path d="M80 430h40v-40h30v-25h40v45h25v-60h45v50h30v-30h40v45h30v-70h35v55h40v120H80z" fill="#3d2733"/>
    <path d="M80 470h55v-50h45v30h35v-45h50v60h40v-35h45v25h35v-55h55v140H80z" fill="#2a1b22"/>
    <g fill="#f08c7e"><rect x="150" y="436" width="7" height="9"/><rect x="243" y="420" width="7" height="9"/><rect x="351" y="440" width="7" height="9"/><rect x="290" y="450" width="7" height="9" opacity=".6"/></g>
  </g>
  <path d="M90 540V250a170 170 0 0 1 340 0v290" fill="none" stroke="#4a3640" stroke-width="16"/>
  <path d="M260 82v458M90 360h340" stroke="#4a3640" stroke-width="9"/>
  <rect x="40" y="540" width="440" height="34" rx="4" fill="#3a2a31"/>
  <rect x="40" y="540" width="440" height="4" rx="2" fill="#5a4450"/>
    <ellipse cx="200" cy="574" rx="120" ry="7" fill="#1a1216" opacity=".7"/>
  <g transform="rotate(-7 190 520)">
    <rect x="120" y="492" width="150" height="54" rx="3" fill="#efe2d0"/>
    <path d="M120 495l75 30 75-30" fill="none" stroke="#c9b49c" stroke-width="2"/>
    <rect x="122" y="540" width="146" height="6" fill="#d6c3ab"/>
    <circle cx="195" cy="524" r="7" fill="#c0564b"/>
  </g>
  <path d="M348 502h56l-6 38a10 10 0 0 1-10 8h-24a10 10 0 0 1-10-8z" fill="#f3eae1"/>
  <path d="M378 502h26l-6 38a10 10 0 0 1-10 8h-6z" fill="#d9cabd"/>
  <path d="M404 512a12 12 0 0 1 0 22" fill="none" stroke="#f3eae1" stroke-width="5"/>
  <ellipse cx="376" cy="503" rx="28" ry="4" fill="#5a3a2c"/>
  <path d="M368 490c-8-12 8-18 0-32M384 488c-8-12 8-18 0-30" fill="none" stroke="#f3eae1" stroke-width="2" stroke-linecap="round" opacity=".35"/>
</svg>`;

function home() {
  const p = posts[0];
  const counts = Object.keys(ROOMS).map(k => [k, posts.filter(x => x.room === k)]);
  const years = [...new Set(posts.map(x => year(x.date)))];
  const maxY = Math.max(...years.map(y => posts.filter(x => year(x.date) === y).length));
  const pick = lines.slice(0, 14);
  return `
  <section class="band"><div class="hero">
    <div>
      <p class="kicker">أحدث رسالة · <time datetime="${p.date}">${full(p.date)}</time></p>
      <h1>${esc(p.title)}</h1>
      <p class="open">${esc(opening(p, 240))}</p>
      <div class="acts"><a class="btn" href="#${p.id}">اقرأ النصّ كاملاً</a><a class="link" href="#archive">كلّ النصوص (${n(posts.length)}) ←</a></div>
    </div>
    ${art}
  </div></section>

  <section class="band rooms-band"><div class="wrap">
    <div class="head"><h2>أربع غرف</h2><p>نصوص المدوّنة مرتّبةً بحسب ما تكتب عنه: رسائل لمن لا يقرأ، أيّام الحرب، حكاياتٌ قصيرة، وتأمّلات.</p></div>
    <div class="rooms">${counts.map(([k, list]) => {
      const img = list.find(x => x.img);
      return `<a class="room" href="#${k}">${img ? `<img src="${img.img}" alt="" loading="lazy">` : ''}
        <div class="in"><div class="n">${n(list.length)}</div><h3>${ROOMS[k].name}</h3><p>${esc(ROOMS[k].sub)}</p>
        <ul>${list.slice(0, 3).map(x => `<li>${esc(x.title)}</li>`).join('')}</ul></div></a>`;
    }).join('')}</div>
  </div></section>

  <section class="band lines-band"><div class="wrap">
    <div class="head"><h2>سطورٌ من الأرشيف</h2><div class="arrows"><button type="button" id="next" aria-label="التالي">→</button><button type="button" id="prev" aria-label="السابق">←</button></div></div>
    <div class="rail" id="rail" tabindex="0" aria-label="اقتباسات">${pick.map(([t, x]) => `<a class="line" href="#${x.id}"><q>${esc(t)}</q><span class="src"><b>${esc(x.title)}</b> · ${full(x.date)}</span></a>`).join('')}</div>
  </div></section>

  <section class="band"><div class="wrap">
    <div class="head"><h2>الأحدث</h2><a class="link" href="#archive">الأرشيف كاملاً ←</a></div>
    <div class="cards">${posts.slice(1, 7).map(card).join('')}</div>
  </div></section>

  <section class="band years-band"><div class="wrap">
    <div class="head"><h2>خمسُ سنواتٍ من الكتابة</h2><p>منذ ${full(posts[posts.length - 1].date)}، نصٌّ بعد نصّ.</p></div>
    <div class="years">${years.map(y => {
      const c = posts.filter(x => year(x.date) === y).length;
      return `<a class="yr" href="#archive" data-year="${y}"><b>${yf.format(+y)}</b><div class="track"><div class="fill" style="width:${Math.max(14, c / maxY * 100)}%">${n(c)} نصّاً</div></div><span>${esc(posts.find(x => year(x.date) === y).title)}</span></a>`;
    }).join('')}</div>
  </div></section>`;
}

function room(k) {
  const list = posts.filter(x => x.room === k || x.also.includes(k));
  return `<section class="band page-head"><div class="wrap"><h1>${ROOMS[k].name}</h1><p>${esc(ROOMS[k].sub)}</p><p class="count">${n(list.length)} نصّاً · ${yf.format(+year(list[list.length - 1].date))}–${yf.format(+year(list[0].date))}</p></div></section>
  <section class="band"><div class="wrap cards">${list.map(card).join('')}</div></section>`;
}

function archiveList() {
  const q = filter.q.trim();
  const list = posts.filter(p => (filter.room === 'all' || p.room === filter.room || p.also.includes(filter.room)) && (!q || p.title.includes(q) || plain(p).includes(q)));
  if (!list.length) return `<p class="empty">لا نصوص تطابق «${esc(q)}».</p>`;
  const years = [...new Set(list.map(x => year(x.date)))];
  return years.map(y => {
    const g = list.filter(x => year(x.date) === y);
    return `<div class="ygroup" id="y${y}"><h2>${yf.format(+y)}<small>${n(g.length)} نصّاً</small></h2><div>${g.map(p => `<a class="row" href="#${p.id}"><time datetime="${p.date}">${short(p.date)}</time><span class="t">${esc(p.title)}</span><span class="m">${ROOMS[p.room].name} · ${mins(p.min)}</span></a>`).join('')}</div></div>`;
  }).join('');
}

function archive() {
  const chips = [['all', 'الكلّ'], ...Object.entries(ROOMS).map(([k, v]) => [k, v.name])];
  return `<section class="band page-head"><div class="wrap"><h1>الأرشيف</h1><p>كلّ النصوص بتواريخ نشرها، من الأحدث إلى الأقدم.</p><p class="count">${n(posts.length)} نصّاً · ${n(posts.reduce((a, p) => a + p.words, 0))} كلمة</p></div></section>
  <section class="band"><div class="wrap">
    <div class="tools">${chips.map(([k, v]) => `<button type="button" class="chip" data-room="${k}" aria-pressed="${filter.room === k}">${v}</button>`).join('')}
      <input class="search" id="q" type="search" placeholder="ابحث في العناوين والنصوص…" value="${esc(filter.q)}" aria-label="بحث"></div>
    <div id="list">${archiveList()}</div>
  </div></section>`;
}

function read(p) {
  const i = posts.indexOf(p), newer = posts[i - 1], older = posts[i + 1];
  return `<article>
  <header class="band"><div class="read-head">${meta(p)}<h1>${esc(p.title)}</h1>
    <div class="size" aria-label="حجم الخط"><button type="button" data-fs="-1" aria-label="تصغير الخط">أ−</button><button type="button" data-fs="1" aria-label="تكبير الخط">أ+</button></div></div>
    ${p.img ? `<figure class="lead"><img src="${p.img}" alt=""></figure>` : ''}
  </header>
  <div class="band" style="padding-top:0"><div class="prose">${p.body.map(b => `<p${b.q ? ' class="q"' : ''}>${b.h}</p>`).join('')}<p class="end">···</p></div>
  <div class="after"><span>نُشر في ${full(p.date)}${p.comments ? ` · ${n(p.comments)} ${p.comments > 2 ? 'تعليقات' : p.comments === 2 ? 'تعليقان' : 'تعليق'}` : ''}</span><a class="link" href="${esc(p.url)}">على المدوّنة الأصليّة ←</a></div></div>
  </article>
  <nav class="band" style="padding-top:0" aria-label="نصوص مجاورة"><div class="pn">
    ${newer ? `<a href="#${newer.id}"><small>→ الأحدث · ${full(newer.date)}</small><b>${esc(newer.title)}</b></a>` : '<span></span>'}
    ${older ? `<a class="older" href="#${older.id}"><small>الأقدم · ${full(older.date)} ←</small><b>${esc(older.title)}</b></a>` : '<span></span>'}
  </div></nav>
  <section class="band years-band"><div class="wrap"><div class="head"><h2>من ${ROOMS[p.room].name} أيضاً</h2><a class="link" href="#${p.room}">الغرفة كاملة ←</a></div>
    <div class="cards">${posts.filter(x => x.room === p.room && x !== p).slice(0, 3).map(card).join('')}</div></div></section>`;
}

function about() {
  const words = posts.reduce((a, p) => a + p.words, 0);
  const first = posts[posts.length - 1], last = posts[0];
  return `<section class="band page-head"><div class="wrap"><h1>عن المدوّنة</h1><p lang="en" dir="ltr" class="motto" style="text-align:right">live, love, write.</p></div></section>
  <section class="band"><div class="about">
    <div class="prose">
      <p><span lang="en" dir="ltr">Sįmagination</span> مدوّنة نصوصٍ نثريّة قصيرة بالعربيّة، يكتبها Si منذ ${full(first.date)}.</p>
      <p>أغلبها رسائل إلى مخاطَبٍ لا اسم له، «عزيزي»، تكتب عن الفقد والتعب والحرب والأم والوحدة، بلغةٍ تقترب من الشعر وتستعير أحياناً سطراً بالمحكيّة.</p>
      <p>«أكتبُ كي لا يفترس الزهايمر عقلي… أكتبُ لأنّني لا أُجيدُ الصّراخ».</p>
      <p class="small" style="font-family:var(--ui)">هذا الموقع إعادة ترتيبٍ للمدوّنة الأصليّة على <a class="link" href="https://simph0ni.wordpress.com/">ووردبريس</a>، بالنصوص والتواريخ نفسها.</p>
    </div>
    <div class="facts">
      <div class="fact"><b>${n(posts.length)}</b><span>نصّاً منشوراً</span></div>
      <div class="fact"><b>${n(words)}</b><span>كلمة</span></div>
      <div class="fact"><b>${yf.format(+year(first.date))}</b><span>أوّل نصّ: «${esc(first.title)}»</span></div>
      <div class="fact"><b>${yf.format(+year(last.date))}</b><span>أحدث نصّ: «${esc(last.title)}»</span></div>
    </div>
  </div></section>`;
}

function route() {
  const h = location.hash.slice(1) || 'home';
  let html, title = 'Sįmagination';
  if (byId[h]) { html = read(byId[h]); title = byId[h].title + ' — Sįmagination'; }
  else if (ROOMS[h]) { html = room(h); title = ROOMS[h].name + ' — Sįmagination'; }
  else if (h === 'archive') { html = archive(); title = 'الأرشيف — Sįmagination'; }
  else if (h === 'about') { html = about(); title = 'عن المدوّنة — Sįmagination'; }
  else html = home();
  app.innerHTML = html;
  document.title = title;
  document.querySelectorAll('.top nav a').forEach(a => a.toggleAttribute('aria-current', !!(a.getAttribute('href') === '#' + h || (byId[h] && a.getAttribute('href') === '#' + byId[h].room))));
  if (!route.year) window.scrollTo(0, 0);
  else { document.getElementById('y' + route.year)?.scrollIntoView(); route.year = null; }
  progress();
}

function progress() {
  const on = !!byId[location.hash.slice(1)];
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = on && max > 0 ? (scrollY / max * 100) + '%' : '0';
}

function setFs(d) {
  const cur = parseInt(store.get('fs') || '20', 10);
  const v = Math.min(28, Math.max(16, cur + d * 2));
  store.set('fs', v);
  document.documentElement.style.setProperty('--fs', v + 'px');
}

app.addEventListener('click', e => {
  const t = e.target.closest('[data-room],[data-fs],#next,#prev,.yr');
  if (!t) return;
  if (t.dataset.fs) setFs(+t.dataset.fs);
  else if (t.dataset.room) {
    filter.room = t.dataset.room;
    document.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === t));
    document.getElementById('list').innerHTML = archiveList();
  } else if (t.id === 'next' || t.id === 'prev') {
    const r = document.getElementById('rail');
    r.scrollBy({left: (t.id === 'next' ? -1 : 1) * r.clientWidth * 0.8, behavior: 'smooth'});
  } else if (t.classList.contains('yr')) route.year = t.dataset.year;
});
app.addEventListener('input', e => {
  if (e.target.id !== 'q') return;
  filter.q = e.target.value;
  document.getElementById('list').innerHTML = archiveList();
});
app.addEventListener('keydown', e => {
  if (e.target.id !== 'rail' || !/Arrow(Left|Right)/.test(e.key)) return;
  e.target.scrollBy({left: (e.key === 'ArrowLeft' ? -1 : 1) * e.target.clientWidth * 0.8, behavior: 'smooth'});
});
document.getElementById('rand').addEventListener('click', () => {
  const cur = location.hash.slice(1);
  let p; do p = posts[Math.floor(Math.random() * posts.length)]; while (p.id === cur && posts.length > 1);
  location.hash = p.id;
});
addEventListener('hashchange', route);
addEventListener('scroll', progress, {passive: true});
addEventListener('claude:export', e => e.detail.setRows('#app', posts.map(p => ({'العنوان': p.title, 'التاريخ': p.date, 'الغرفة': ROOMS[p.room].name, 'الرابط': p.url}))));

setFs(0);
fetch('posts.json').then(r => r.json()).then(data => {
  posts = data;
  posts.forEach(p => { byId[p.id] = p; });
  lines = posts.flatMap(p => p.lines.map(t => [t, p]));
  for (let i = lines.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [lines[i], lines[j]] = [lines[j], lines[i]]; }
  route();
}).catch(() => { app.innerHTML = '<p class="wait band">تعذّر تحميل النصوص. افتح الموقع عبر خادم محلّي (python3 -m http.server).</p>'; });
}
