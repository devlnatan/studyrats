// StudyRats - CS50x final project by Luciano Natan. AI assistance: built with help from Claude (Anthropic).
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const DAY = 864e5, now = () => Date.now();
const t0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;

const IC = {feed: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>', timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', rank: '<path d="M7 21V12M12 21V5M17 21v-6M3 21h18"/>', groups: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c3 0 5 2 5 5"/>', tools: '<circle cx="12" cy="12" r="3"/><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="19" r="2"/><path d="M6 6l4 4M18 6l-4 4M6 18l4-4M18 18l-4-4"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>', admin: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>', heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z"/>', cm: '<path d="M4 5h16v11H9l-5 4z"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>', out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', play: '<path d="M8 5l11 7-11 7z"/>', img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-6-6-9 9"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', door: '<path d="M5 21V3h11v18M16 7h3v14M12 12h.01"/>', bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>', dots: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>', flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'};
const ic = (n, f) => `<svg viewBox="0 0 24 24" fill="${f || 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;
const LOGO = `<span class="logo"><i><svg width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges"><path fill="#ff6b4a" d="M2 3h2v2H2zM8 3h2v2H8z"/><path fill="#9aa6ff" d="M3 5h6v4H3z"/><path fill="#121528" d="M4 6h1v1H4zM7 6h1v1H7z"/><path fill="#ff6b4a" d="M5 8h2v1H5z"/><path fill="#9aa6ff" d="M9 9h2v1H9z"/></svg></i>StudyRats</span>`;

const SKIN = ['#f6d3b3', '#e3ad84', '#c68a5e', '#8d5a3b', '#5c3a26'], HAIRC = ['#1d1a1a', '#5a3825', '#b07a3c', '#e8c36a', '#d6453a', '#5b6cff'], SHIRT = ['#3d5afe', '#ff6b4a', '#18b38a', '#ffc23d', '#9b5de5', '#2d3142'];
const HAIRS = ['Curto', 'Longo', 'Moicano', 'Coque', 'Careca'], ACCS = ['Nenhum', 'Óculos', 'Fone', 'Boné'];
function drawAv(x, a, ox, oy, p, legs) {
  const f = (X, Y, W, H, c) => { x.fillStyle = c; x.fillRect(ox + X * p, oy + (Y + 1) * p, W * p, H * p); };
  const sk = SKIN[a.skin], hc = HAIRC[a.hc], sh = SHIRT[a.shirt], dk = '#1a1626';
  if (a.hair == 1) f(1, 0, 8, 8, hc);
  if (legs) { f(3, 12, 2, 3, '#2d3142'); f(5, 12, 2, 3, '#2d3142'); f(3, 14, 2, 1, '#111'); f(5, 14, 2, 1, '#111'); }
  f(2, 7, 6, 5, sh); f(1, 8, 1, 3, sh); f(8, 8, 1, 3, sh); f(1, 11, 1, 1, sk); f(8, 11, 1, 1, sk); f(4, 7, 2, 1, sk);
  f(2, 1, 6, 6, sk); f(1, 3, 1, 2, sk); f(8, 3, 1, 2, sk);
  if (a.hair == 0) { f(2, 0, 6, 2, hc); f(2, 2, 1, 1, hc); f(7, 2, 1, 1, hc); }
  if (a.hair == 1) { f(2, 0, 6, 2, hc); f(2, 2, 1, 4, hc); f(7, 2, 1, 4, hc); }
  if (a.hair == 2) { f(4, -1, 2, 3, hc); }
  if (a.hair == 3) { f(2, 0, 6, 2, hc); f(4, -1, 2, 1, hc); f(3, -1, 4, 1, hc); }
  f(3, 3, 1, 1, dk); f(6, 3, 1, 1, dk); f(4, 5, 2, 1, 'rgba(120,40,40,.45)');
  if (a.acc == 1) { f(2, 3, 6, 1, dk); f(3, 3, 1, 1, '#bfe2ff'); f(6, 3, 1, 1, '#bfe2ff'); }
  if (a.acc == 2) { f(2, -1, 6, 1, '#2d3142'); f(1, 0, 1, 3, '#2d3142'); f(8, 0, 1, 3, '#2d3142'); f(0, 3, 2, 2, '#ff6b4a'); f(8, 3, 2, 2, '#ff6b4a'); }
  if (a.acc == 3) { f(2, -1, 6, 2, '#ff6b4a'); f(6, 1, 4, 1, '#d94f31'); }
}
const AVC = {};
function avURL(a, bust) { const k = JSON.stringify(a) + bust; if (AVC[k]) return AVC[k]; const p = 8, c = document.createElement('canvas'); c.width = 12 * p; c.height = (bust ? 11 : 17) * p; drawAv(c.getContext('2d'), a, p, p, p, !bust); return AVC[k] = c.toDataURL(); }
const avImg = (u, cls = '') => `<span class="av ${cls}" style="--c:${SHIRT[u.av.shirt]}"><img src="${avURL(u.av, 1)}" alt=""></span>`;

let D = null;
async function api(method, url, body) {
  if (window.StudyRatsMock) return window.StudyRatsMock.handle(method, url, body ? JSON.parse(JSON.stringify(body)) : null);
  const r = await fetch(url, {method, headers: {'Content-Type': 'application/json'}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin'});
  let data = {};
  try { data = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error(data.error || 'Algo deu errado. Tente de novo.');
  return data;
}
async function load() { D = await api('GET', '/api/state'); }
async function act(method, url, body, msg) {
  try { const r = await api(method, url, body); await load(); render(); if (msg) toast(msg); return r; }
  catch (e) { toast(e.message); return null; }
}

const users = () => D.users;
const user = id => D.users.find(u => u.id == id) || {id: 0, name: 'Usuário removido', h: 'removido', course: '', av: {skin: 0, hair: 4, hc: 0, shirt: 5, acc: 0}, subj: []};
const me = () => user(D.me);
const isPro = id => user(id).pro;
const students = () => users().filter(u => u.role != 'admin' && !u.banned);
const ALL = () => D.sessions;
const following = id => D.follows.filter(f => f.a == id).map(f => f.b);
const followers = id => D.follows.filter(f => f.b == id).length;
const sumMin = (uid, from, to = Infinity) => ALL().reduce((a, s) => s.uid == uid && s.ts >= from && s.ts < to ? a + s.min : a, 0);
function pstart(p) { const d = new Date(); d.setHours(0, 0, 0, 0); if (p == 'semana') d.setDate(d.getDate() - (d.getDay() + 6) % 7); if (p == 'mes') d.setDate(1); if (p == 'ano') d.setMonth(0, 1); return d.getTime(); }
function streak(uid) { const days = new Set(ALL().filter(s => s.uid == uid).map(s => { const d = new Date(s.ts); d.setHours(0, 0, 0, 0); return d.getTime(); })); const d = new Date(t0()); if (!days.has(d.getTime())) d.setDate(d.getDate() - 1); let n = 0; while (days.has(d.getTime())) { n++; d.setDate(d.getDate() - 1); } return n; }
const fmtH = m => m < 60 ? m + ' min' : Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0');
const ago = ts => { const m = Math.floor((now() - ts) / 6e4); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${Math.floor(m / 1440)} d`; };
const level = uid => { const h = sumMin(uid, 0) / 60; const L = Math.floor(Math.sqrt(h / 3)) + 1; return {L, name: ['Calouro', 'Rato de Biblioteca', 'Maratonista', 'Mestre do Foco', 'Lenda do Campus'][Math.min(4, Math.floor(L / 4))]}; };
const commentsOf = sid => D.comments.filter(c => c.sid == sid);
const unread = () => D.notifications.filter(n => !n.seen).length;

const S = {view: 'feed', tab: 'seguindo', per: 'semana', scope: 'global', prof: null, group: null, tool: null, open: {}, sel: 1, exp: 'semana', auth: 'login', q: ''};
const T = {phase: 'idle', left: 1500, cycle: 1, cycles: 4, focus: 25, brk: 5, subj: '', run: false, speed: 1, done: 0, last: 0, beat: 0};
let AC = null;
function beep() { try { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = 880; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(.2, AC.currentTime); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + .6); o.start(); o.stop(AC.currentTime + .6); } catch (e) {} }
function toast(t) { const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2600); }
function modal(h) { const m = $('#modal'); m.innerHTML = `<div class="mbg" data-a="close"></div><div class="mbox" role="dialog" aria-modal="true"><button class="mx" data-a="close" aria-label="Fechar">×</button>${h}</div>`; m.hidden = false; const f = $('#modal input:not([type=hidden]),#modal textarea'); if (f) f.focus(); }
const closeM = () => { $('#modal').hidden = true; $('#modal').innerHTML = ''; };

const DESKS = [[14, 56], [60, 56], [106, 56], [152, 56], [37, 84], [83, 84], [129, 84]];
const LOGIN_ROOM = [{u: 'marina.med', st: 'focus'}, {u: 'rafa.dev', st: 'focus'}, {u: 'ju.andrade', st: 'break'}, {u: 'bia.pp', st: 'focus'}, {u: 'caio.dir', st: 'focus'}];
const LOGIN_AV = {'marina.med': {skin: 1, hair: 1, hc: 1, shirt: 1, acc: 0}, 'rafa.dev': {skin: 3, hair: 2, hc: 0, shirt: 2, acc: 2}, 'ju.andrade': {skin: 1, hair: 1, hc: 4, shirt: 4, acc: 0}, 'bia.pp': {skin: 0, hair: 3, hc: 3, shirt: 3, acc: 1}, 'caio.dir': {skin: 4, hair: 4, hc: 0, shirt: 5, acc: 3}};
function myStatus() { return T.phase == 'idle' ? 'idle' : T.phase == 'focus' && T.run ? 'focus' : 'break'; }
function occ() {
  if (!D || !D.me) return LOGIN_ROOM.map((r, i) => ({desk: i + 1, st: r.st, user: {name: r.u.split('.')[0], av: LOGIN_AV[r.u]}}));
  const o = D.live.filter(p => p.uid != D.me && !user(p.uid).banned).slice(0, 6).map((p, i) => ({desk: i + 1, st: p.st, sub: p.sub, user: user(p.uid)}));
  if (me().role != 'admin') o.push({desk: 0, st: myStatus() == 'idle' ? 'empty' : myStatus(), user: me(), sub: T.subj, mine: 1});
  return o;
}
function drawRoom(cv, t) {
  const x = cv.getContext('2d'), P = 4; x.imageSmoothingEnabled = false; const f = (X, Y, W, H, c) => { x.fillStyle = c; x.fillRect(X * P, Y * P, W * P, H * P); };
  f(0, 0, 192, 44, '#262d5c'); f(0, 40, 192, 4, '#1b2046');
  [[12, 7], [54, 7]].forEach(([a, b]) => { f(a, b, 32, 24, '#3b3f78'); f(a + 2, b + 2, 28, 20, '#0f1438'); f(a + 15, b + 2, 2, 20, '#3b3f78'); f(a + 2, b + 11, 28, 2, '#3b3f78'); });
  [[16, 11], [22, 16], [38, 10], [59, 12], [66, 19], [80, 11], [28, 20], [40, 18], [76, 17]].forEach(([a, b], i) => f(a, b, 1, 1, (Math.floor(t / 450) + i) % 3 ? '#dfe4ff' : '#59609a')); f(73, 10, 4, 4, '#ffe9a8');
  f(118, 5, 60, 35, '#5a3a26'); const bc = ['#ff6b4a', '#3d5afe', '#ffc23d', '#18b38a', '#e8e3d3', '#9b5de5']; for (let r = 0; r < 3; r++) { f(120, 7 + r * 11, 56, 9, '#2b1a12'); let bx = 121; for (let i = 0; i < 14 && bx < 172; i++) { const w = 2 + (i * 7 + r * 3) % 3, h = 6 + (i + r) % 3; f(bx, 7 + r * 11 + 9 - h, w, h, bc[(i + r * 2) % 6]); bx += w + 1; } }
  f(98, 9, 11, 11, '#e8e3d3'); f(99, 10, 9, 9, '#fff'); f(103, 11, 1, 4, '#222'); f(103, 14, 3, 1, '#222');
  f(186, 18, 4, 22, '#18b38a'); f(184, 14, 8, 6, '#1fd19f');
  for (let y = 44; y < 108; y += 6) { f(0, y, 192, 6, (y / 6 | 0) % 2 ? '#6e4b34' : '#7a553b'); for (let a = (y / 6 % 2) * 16; a < 192; a += 32) f(a, y, 1, 6, '#5d3f2c'); }
  f(30, 66, 132, 38, '#2f3a8a'); f(32, 68, 128, 34, '#3d4aa8');
  const O = occ();
  DESKS.forEach((d, i) => {
    const o = O.find(z => z.desk == i), st = o ? o.st : 'none', [dx, dy] = d;
    if (st == 'focus') { x.fillStyle = 'rgba(255,214,120,.16)'; x.beginPath(); x.arc((dx + 22) * P, (dy - 4) * P, 22 * P, 0, 7); x.fill(); }
    if (o && st != 'empty') { const bob = st == 'focus' && !RM ? (Math.floor(t / 520 + i) % 2) : 0; drawAv(x, o.user.av, (dx + 8) * P, (dy - 15 + bob) * P, P, false); }
    f(dx, dy, 26, 4, '#c58b58'); f(dx, dy + 4, 26, 2, '#8f5f3a'); f(dx + 1, dy + 6, 2, 8, '#8f5f3a'); f(dx + 23, dy + 6, 2, 8, '#8f5f3a');
    f(dx + 21, dy - 6, 1, 6, '#3a3a4a'); f(dx + 19, dy - 8, 5, 3, st == 'focus' ? '#ffd36e' : '#77788a');
    f(dx + 3, dy - 2, 9, 2, '#e8e3d3'); f(dx + 3, dy - 3, 9, 1, bc[i % 6]);
    if (st == 'break') { f(dx + 14, dy - 3, 3, 3, '#fff'); f(dx + 17, dy - 2, 1, 1, '#fff'); x.fillStyle = '#cfd6ff'; x.font = '12px Silkscreen'; const z = Math.floor(t / 400) % 3; x.fillText('z'.repeat(z + 1), (dx + 18) * P, (dy - 17) * P); }
    if (o) {
      const label = o.mine && st == 'empty' ? 'SEU LUGAR' : o.user.name.split(' ')[0]; x.font = '11px Silkscreen'; const w = x.measureText(label).width + 12, cx = (dx + 13) * P - w / 2, cy = (dy - 24) * P;
      if (!(o.mine && st == 'empty' && Math.floor(t / 600) % 2)) { x.fillStyle = o.mine ? '#ff6b4a' : st == 'break' ? '#ffc23d' : 'rgba(10,12,40,.82)'; x.fillRect(cx, cy, w, 16); x.fillStyle = st == 'break' && !o.mine ? '#1a1626' : '#fff'; x.fillText(label, cx + 6, cy + 12); }
    }
  });
}
let raf = 0;
function loop(t) { const c = $$('canvas.room'); if (!c.length) { raf = 0; return; } c.forEach(v => drawRoom(v, t)); raf = requestAnimationFrame(loop); }
const ensureLoop = () => { if (!raf) raf = requestAnimationFrame(loop); };

function vLogin() {
  const reg = S.auth == 'cadastro';
  return `<div class="login"><section class="lhero">${LOGO.replace('class="logo"', 'class="logo" style="color:#fff"')}
<h1>Estudar vira jogo quando todo mundo está na sala</h1>
<p>Registre cada sessão com Pomodoro, apareça na sala de estudos com seu bonequinho, siga amigos e dispute o ranking da semana.</p>
<div class="roomwrap"><canvas class="room" width="768" height="432" aria-label="Sala de estudos em pixel art com estudantes nas mesas"></canvas></div></section>
<section class="lpick"><div class="seg authtabs"><button class="${reg ? '' : 'on'}" data-a="auth:login">Entrar</button><button class="${reg ? 'on' : ''}" data-a="auth:cadastro">Criar conta</button></div>
${reg ? `<h2>Crie sua conta</h2><p class="mut" style="margin:0">Depois você monta seu bonequinho em pixel art.</p>
<form class="auth" data-f="register"><label class="f">Nome<input name="name" required maxlength="40" autocomplete="name"></label>
<label class="f">Usuário<input name="username" required maxlength="20" placeholder="ex.: ana.silva" autocomplete="username"></label>
<label class="f">Curso e instituição<input name="course" maxlength="60" placeholder="Ex.: Direito · UEFS"></label>
<label class="f">Matérias (separe por vírgula)<input name="subjects" maxlength="200" placeholder="Cálculo, Física, Algoritmos"></label>
<label class="f">Senha<input name="password" type="password" required minlength="6" autocomplete="new-password"></label>
<label class="f">Confirmar senha<input name="confirmation" type="password" required minlength="6" autocomplete="new-password"></label>
<p class="err" id="authErr"></p><button class="btn acc">Continuar para o avatar</button></form>`
  : `<h2>Entrar</h2><form class="auth" data-f="login"><label class="f">Usuário<input name="username" required autocomplete="username"></label>
<label class="f">Senha<input name="password" type="password" required autocomplete="current-password"></label>
<p class="err" id="authErr"></p><button class="btn">Entrar</button></form>
<div class="demo-cred"><b>Contas de demonstração</b><br>Usuário: <code>luciano</code> · senha <code>studyrats123</code><br>Admin: <code>admin</code> · senha <code>admin123</code></div>`}
</section></div>`;
}

function navItems() { const a = [['feed', 'Feed', 'feed'], ['estudar', 'Estudar', 'timer'], ['ranking', 'Ranking', 'rank'], ['grupos', 'Grupos', 'groups'], ['ferramentas', 'Ferramentas', 'tools'], ['avisos', 'Avisos', 'bell'], ['perfil', 'Perfil', 'user']]; if (me().role == 'admin') a.push(['admin', 'Admin', 'admin']); return a; }
function shell(inner) {
  const u = me(), n = unread();
  return `<div class="mbar">${LOGO}${isPro(u.id) ? '<span class="pro">PRO</span>' : u.role == 'admin' ? '' : `<button class="btn sm acc" data-a="pro">Seja Pro</button>`}</div><div class="app"><nav class="side">${LOGO}
${navItems().map(([v, l, i]) => `<button class="nv ${v == 'estudar' ? 'timer' : ''} ${v == 'avisos' ? 'bell' : ''} ${S.view == v ? 'on' : ''}" data-a="go:${v}">${ic(i)}${v == 'avisos' && n ? `<span class="cnt">${n}</span>` : ''}<span>${l}${v == 'estudar' && T.run ? ' ●' : ''}</span></button>`).join('')}
<div class="meBox">${avImg(u, 'sm')}<div><b>${esc(u.name.split(' ')[0])}</b> ${isPro(u.id) ? '<span class="pro">PRO</span>' : ''}<br><small class="mut">@${esc(u.h)}</small></div><button data-a="logout" title="Sair" aria-label="Sair">${ic('out')}</button></div>
</nav><main>${inner}</main></div>`;
}
function render() {
  const r = $('#root');
  if (!D || !D.me) r.innerHTML = vLogin();
  else { const V = {feed: vFeed, estudar: vStudy, ranking: vRank, grupos: vGroups, ferramentas: vTools, avisos: vNotes, perfil: vProfile, admin: vAdmin}[S.view] || vFeed; r.innerHTML = shell(V()); }
  after(); ensureLoop();
}
function after() { if (S.view == 'estudar') updTimer(); if (S.view == 'ferramentas' && S.tool == 'mapa') drawMind(); }
const go = v => { if (v == 'avisos' && unread()) { api('POST', '/api/notifications/read').catch(() => {}); D.notifications.forEach(n => setTimeout(() => { n.seen = 1; }, 2500)); } S.view = v; if (v == 'perfil') S.prof = D.me; if (v != 'grupos') S.group = null; if (v != 'ferramentas') S.tool = null; render(); scrollTo(0, 0); };

function weekBars(uid) { const T0 = t0(), L = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']; const a = [...Array(7)].map((_, i) => { const s = T0 - (6 - i) * DAY; return {m: sumMin(uid, s, s + DAY), l: L[new Date(s).getDay()]}; }); const mx = Math.max(60, ...a.map(z => z.m)); return `<div class="wk">${a.map(z => `<div><span style="height:${z.m / mx * 100}%" title="${fmtH(z.m)}"></span><small>${z.l}</small></div>`).join('')}</div>`; }
function postCard(s) {
  const u = user(s.uid), cs = commentsOf(s.id), op = S.open[s.id], mine = s.uid == D.me, adm = me().role == 'admin';
  return `<article class="post"><header><button class="lnk" data-a="prof:${u.id}">${avImg(u)}</button><div><button class="lnk nm" data-a="prof:${u.id}">${esc(u.name)}</button> ${u.pro ? '<span class="pro">PRO</span>' : ''}<small>${ago(s.ts)} · ${esc(u.course)}${s.pub ? '' : ' · só você vê'}</small></div>
<div class="menu more">${mine || adm ? `<button class="ib" data-a="delpost:${s.id}" aria-label="Apagar sessão" title="Apagar">${ic('trash')}</button>` : `<button class="ib" data-a="report:${s.id}" aria-label="Denunciar" title="Denunciar">${ic('flag')}</button>`}</div></header>
<h3>${esc(s.title)}</h3><span class="chip">${esc(s.subj)}</span>
<div class="stats"><div><small>Tempo</small><b>${fmtH(s.min)}</b></div><div><small>Pomodoros</small><b>${s.pomo}</b></div><div><small>Foco</small><b style="color:var(--gold)">${'★'.repeat(s.focus)}<i>${'★'.repeat(5 - s.focus)}</i></b></div></div>
${s.notes ? `<p>${esc(s.notes)}</p>` : ''}<div class="pomos">${'<span></span>'.repeat(Math.min(12, s.pomo))}</div>
<footer><button class="ib ${s.liked ? 'on' : ''}" data-a="like:${s.id}" aria-label="Curtir">${ic('heart')}<span>${s.lk}</span></button><button class="ib" data-a="cm:${s.id}" aria-label="Comentários">${ic('cm')}<span>${cs.length}</span></button></footer>
${op ? `<div class="cms">${cs.map(c => { const cu = user(c.uid); return `<div class="cm">${avImg(cu, 'sm')}<div style="flex:1"><b>${esc(cu.name)}</b>${esc(c.t)}<br><small class="mut">${ago(c.ts)}</small></div>${c.uid == D.me || adm ? `<button class="lnk mut" data-a="delcm:${c.id}" aria-label="Apagar comentário">×</button>` : ''}</div>`; }).join('')}<form data-f="cm:${s.id}"><input name="t" placeholder="Escreva um comentário" autocomplete="off" maxlength="280" required><button class="btn sm">Enviar</button></form></div>` : ''}</article>`;
}
function suggestions() {
  const u = me(), fl = following(u.id), q = S.q.toLowerCase();
  const list = students().filter(x => x.id != u.id && (q ? (x.name + ' ' + x.h + ' ' + x.course).toLowerCase().includes(q) : !fl.includes(x.id))).slice(0, 6);
  return list.map(x => { const f = fl.includes(x.id); return `<div class="who">${avImg(x, 'sm')}<div><button class="lnk" data-a="prof:${x.id}"><b>${esc(x.name)}</b></button><br><small>${esc(x.course)}</small></div><button class="btn sm ${f ? 'line' : 'ghost'}" data-a="follow:${x.id}">${f ? 'Seguindo' : 'Seguir'}</button></div>`; }).join('') || `<small class="mut">${q ? 'Ninguém encontrado.' : 'Você já segue todo mundo.'}</small>`;
}
function vFeed() {
  const u = me(), fl = following(u.id), lim = now() - 4 * DAY;
  const ps = ALL().filter(s => s.ts > lim && (s.pub || s.uid == u.id) && (S.tab == 'descobrir' || fl.includes(s.uid) || s.uid == u.id)).sort((a, b) => b.ts - a.ts).slice(0, 40);
  const live = occ().filter(o => o.st != 'empty').length;
  return `<div class="top"><h1>Feed</h1><div class="seg"><button class="${S.tab == 'seguindo' ? 'on' : ''}" data-a="tab:seguindo">Seguindo</button><button class="${S.tab == 'descobrir' ? 'on' : ''}" data-a="tab:descobrir">Descobrir</button></div></div>
<div class="grid2"><div>${u.role != 'admin' ? `<button class="startc" data-a="go:estudar"><span class="pl">${ic('play', 'currentColor')}</span><span><b>${T.run ? 'Sessão em andamento' : 'Começar sessão de estudo'}</b><small>${T.run ? 'Volte para a sala e continue o foco' : 'Pomodoro, sala ao vivo e post automático no feed'}</small></span></button>` : ''}
<p class="note">Sessões dos últimos 4 dias</p>
${ps.map(postCard).join('') || '<div class="card empty">Nada por aqui ainda. Siga pessoas em Descobrir.</div>'}</div>
<aside class="side">${u.role != 'admin' ? `<div class="card"><h3>Sua semana</h3><div class="kv"><div><small>Estudado</small><span class="big">${fmtH(sumMin(u.id, pstart('semana')))}</span></div><div><small>Sequência</small><span class="big" style="color:var(--acc)">${streak(u.id)}d</span></div></div>${weekBars(u.id)}</div>` : ''}
<div class="card" style="background:#151a3d;color:#fff;border:0"><h3><span class="live" style="font:13px Silkscreen">AO VIVO</span> Sala de estudos</h3><div class="roomwrap" style="border-width:2px"><canvas class="room" width="768" height="432" aria-label="Sala de estudos ao vivo"></canvas></div><p style="margin:10px 0;font-size:14px;opacity:.8">${live} ${live == 1 ? 'pessoa estudando' : 'pessoas estudando'} agora</p><button class="btn" data-a="go:estudar" style="width:100%">Entrar na sala</button></div>
<div class="card"><h3>Encontrar pessoas</h3><input class="search" id="peopleQ" type="search" placeholder="Nome, usuário ou curso" value="${esc(S.q)}" aria-label="Buscar pessoas"><div id="peopleList">${suggestions()}</div></div></aside></div>`;
}

function vStudy() {
  const u = me(), idle = T.phase == 'idle', O = occ().filter(o => !o.mine);
  if (u.role == 'admin') return `<div class="top"><h1>Sala de estudos</h1></div><div class="roomc"><div class="roomwrap"><canvas class="room" width="768" height="432" aria-label="Sala de estudos"></canvas></div></div><p class="mut">Administradores acompanham a sala, mas não estudam por ela.</p>`;
  return `<div class="top"><h1>Estudar</h1><span class="mut">${esc(level(u.id).name)} · nível ${level(u.id).L}</span></div>
<div class="study"><div class="roomc"><div class="hd"><span class="live">SALA GERAL · AO VIVO</span><span>${O.length + (idle ? 0 : 1)} ESTUDANDO</span></div>
<div class="roomwrap"><canvas class="room" width="768" height="432" aria-label="Sala de estudos pixel com seu avatar"></canvas></div>
<div class="inroom">${O.map(o => `<div>${avImg(o.user, 'sm')}<span><b>${esc(o.user.name.split(' ')[0])}</b><small>${o.st == 'break' ? 'Pausa' : 'Focando'} · ${esc(o.sub)}</small></span></div>`).join('') || '<div>Ninguém mais na sala agora. Comece e seja o primeiro!</div>'}</div></div>
<div class="card tm"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" stroke="var(--line)"/><circle id="tRing" cx="60" cy="60" r="52" stroke="var(--acc)" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="0"/></svg><div class="t"><small id="tPh">Pronto para começar</small><b id="tTime">25:00</b><small id="tSub" class="mut"></small></div></div>
<div class="dots" id="tDots"></div>
${idle ? `<div class="cfg"><label class="f full">Matéria<input id="tSubj" list="subjs" value="${esc(T.subj || u.subj[0] || '')}" placeholder="Ex.: Banco de Dados" maxlength="40"><datalist id="subjs">${(u.subj || []).map(s => `<option value="${esc(s)}">`).join('')}</datalist></label>
<label class="f">Foco (min)<input id="tFocus" type="number" min="1" max="120" value="${T.focus}"></label><label class="f">Pausa (min)<input id="tBrk" type="number" min="1" max="60" value="${T.brk}"></label><label class="f">Ciclos<input id="tCyc" type="number" min="1" max="12" value="${T.cycles}"></label></div>
<div class="ctr"><button class="btn acc" data-a="start" style="min-width:200px">${ic('play', 'currentColor').replace('<svg', '<svg width="18" height="18"')} Iniciar Pomodoro</button></div>`
    : `<div class="ctr"><button class="btn" data-a="pause">${T.run ? 'Pausar' : 'Retomar'}</button><button class="btn line" data-a="skip">Pular fase</button><button class="btn acc" data-a="stop">Encerrar e salvar</button></div>`}
<label class="demo"><input type="checkbox" data-a="speed" ${T.speed > 1 ? 'checked' : ''}> Modo apresentação: tempo 60x mais rápido</label></div></div>`;
}
function updTimer() {
  const e = $('#tTime'); if (!e) return; const tot = (T.phase == 'break' ? T.brk : T.focus) * 60, l = Math.max(0, Math.ceil(T.left));
  e.textContent = String(Math.floor(l / 60)).padStart(2, '0') + ':' + String(l % 60).padStart(2, '0');
  $('#tPh').textContent = T.phase == 'idle' ? 'Pronto para começar' : T.phase == 'focus' ? (T.run ? 'Foco' : 'Pausado') : 'Pausa curta'; $('#tSub').textContent = T.phase == 'idle' ? '' : `${T.subj} · ciclo ${T.cycle}/${T.cycles}`;
  const rg = $('#tRing'); rg.style.stroke = T.phase == 'break' ? 'var(--gold)' : 'var(--acc)'; rg.setAttribute('stroke-dashoffset', T.phase == 'idle' ? 0 : 326.7 * (1 - l / tot));
  $('#tDots').innerHTML = [...Array(T.cycles)].map((_, i) => `<i class="${i + 1 < T.cycle || (i + 1 == T.cycle && T.phase == 'break') ? 'd' : i + 1 == T.cycle && T.phase != 'idle' ? 'c' : ''}"></i>`).join('');
}
function heartbeat(force) {
  if (!D || !D.me || me().role == 'admin') return;
  const st = myStatus(); if (!force && st == 'idle' && !T.beat) return;
  T.beat = st == 'idle' ? 0 : now();
  api('POST', '/api/presence', {status: st, subject: T.subj}).then(r => { D.live = r.live; }).catch(() => {});
}
setInterval(() => {
  if (!T.run) return; const n = now(), dt = (n - T.last) / 1e3 * T.speed; T.last = n; T.left -= dt; if (T.phase == 'focus') T.done += dt;
  if (T.left <= 0) {
    beep();
    if (T.phase == 'focus') { if (T.cycle >= T.cycles) { T.run = false; heartbeat(true); openSave(); return; } T.phase = 'break'; T.left = T.brk * 60; toast('Pausa! Levanta, bebe água.'); }
    else { T.cycle++; T.phase = 'focus'; T.left = T.focus * 60; toast('Volta pro foco!'); }
    heartbeat(true); if (S.view == 'estudar') render();
  }
  updTimer();
}, 250);
setInterval(() => { if (T.phase != 'idle') heartbeat(true); }, 20000);
setInterval(async () => {
  if (!D || !D.me || !$('#modal').hidden || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) || (S.view == 'ferramentas' && S.tool)) return;
  try { await load(); if (D.me) render(); } catch (e) {}
}, 30000);
function openSave() {
  const min = Math.max(1, Math.round(T.done / 60)), pomo = Math.max(1, Math.round(T.done / 60 / T.focus)); T.run = false;
  modal(`<h2>Sessão concluída</h2><p class="mut">${fmtH(min)} de foco em ${esc(T.subj)} · ${pomo} pomodoro${pomo > 1 ? 's' : ''}</p>
<form data-f="save" style="display:grid;gap:12px"><label class="f">Título<input name="title" value="${esc(T.subj ? 'Sessão de ' + T.subj : 'Sessão de estudo')}" maxlength="80" required></label>
<label class="f">Como foi?<textarea name="notes" rows="3" maxlength="500" placeholder="O que você estudou, onde travou, o que fica pra amanhã"></textarea></label>
<div class="f"><b style="font-size:14px">Nível de foco</b><div class="stars" id="stars">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-a="star:${i}" class="${i <= 4 ? 'on' : ''}" aria-label="${i} estrelas">★</button>`).join('')}</div><input type="hidden" name="focus" value="4"></div>
<label class="demo" style="justify-content:start"><input type="checkbox" name="pub" checked> Publicar no feed</label>
<div class="ctr" style="justify-content:end"><button type="button" class="btn line" data-a="discard">Descartar</button><button class="btn acc">Salvar sessão</button></div>
<input type="hidden" name="min" value="${min}"><input type="hidden" name="pomo" value="${pomo}"></form>`);
}

function vRank() {
  const u = me(), p = S.per, from = pstart(p), myG = D.groups.filter(g => g.m.includes(u.id));
  let pool = students(); if (S.scope == 'seguindo') pool = pool.filter(x => following(u.id).includes(x.id) || x.id == u.id); else if (S.scope != 'global') pool = pool.filter(x => (D.groups.find(g => g.id == S.scope) || {m: []}).m.includes(x.id));
  const L = pool.map(x => ({u: x, m: sumMin(x.id, from)})).sort((a, b) => b.m - a.m), top = L.slice(0, 3), cols = ['#c0c6dc', 'var(--gold)', '#e59a63'], ord = [1, 0, 2], hs = ['120px', '160px', '96px'];
  return `<div class="top"><h1>Ranking</h1><div class="seg">${[['dia', 'Hoje'], ['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']].map(([k, l]) => `<button class="${p == k ? 'on' : ''}" data-a="per:${k}">${l}</button>`).join('')}</div></div>
<div class="card"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between"><label class="f" style="max-width:280px;flex:1">Disputa<select data-c="scope"><option value="global">Global</option><option value="seguindo" ${S.scope == 'seguindo' ? 'selected' : ''}>Quem eu sigo</option>${myG.map(g => `<option value="${g.id}" ${S.scope == g.id ? 'selected' : ''}>Grupo: ${esc(g.name)}</option>`).join('')}</select></label><small class="mut">Horas de foco registradas</small></div>
<div class="podium">${ord.map(i => top[i] ? `<div class="pd">${avImg(top[i].u, 'md')}<b>${esc(top[i].u.name.split(' ')[0])}</b><small>${fmtH(top[i].m)}</small><div class="blk" style="height:${hs[i]};background:${cols[i]}">${i + 1}</div></div>` : '<div></div>').join('')}</div>
<div>${L.map((r, i) => `<div class="rk ${r.u.id == u.id ? 'me' : ''}"><span class="n">${i + 1}</span>${avImg(r.u, 'sm')}<div><button class="lnk" data-a="prof:${r.u.id}"><b>${esc(r.u.name)}</b></button> ${r.u.pro ? '<span class="pro">PRO</span>' : ''}<br><small class="mut">${esc(r.u.course)} · ${streak(r.u.id)} dias seguidos</small></div><b class="h">${fmtH(r.m)}</b></div>`).join('')}</div></div>`;
}

function vGroups() {
  const u = me(); if (S.group) { const g = D.groups.find(x => x.id == S.group); if (g) return vGroup(g); }
  const gc = g => { const tot = g.m.reduce((a, id) => a + sumMin(id, pstart('semana')), 0), pc = Math.min(100, tot / 60 / g.goal * 100), inG = g.m.includes(u.id); return `<div class="card gcard"><div class="stk">${g.m.slice(0, 5).map(id => avImg(user(id), 'sm')).join('')}</div><h3>${esc(g.name)}</h3><small class="mut">${esc(g.desc)} · ${g.m.length} ${g.m.length == 1 ? 'membro' : 'membros'}</small>
<div><small class="mut">Meta semanal do grupo: ${Math.round(tot / 60)}h de ${g.goal}h</small><div class="bar"><span style="width:${pc}%"></span></div></div>
<div style="display:flex;gap:8px"><button class="btn sm ghost" data-a="grp:${g.id}">Abrir</button>${u.role != 'admin' ? (inG ? `<button class="btn sm line" data-a="leave:${g.id}">Sair</button>` : `<button class="btn sm" data-a="join:${g.id}">Entrar</button>`) : ''}</div></div>`; };
  const mine = D.groups.filter(g => g.m.includes(u.id)), oth = D.groups.filter(g => !g.m.includes(u.id));
  return `<div class="top"><h1>Grupos</h1>${u.role != 'admin' ? '<button class="btn acc" data-a="newgrp">+ Criar grupo</button>' : ''}</div>
<div class="sec" style="margin-top:0"><h2>Meus grupos</h2><div class="cards">${mine.map(gc).join('') || '<div class="card mut">Você ainda não está em nenhum grupo.</div>'}</div></div>
<div class="sec"><h2>Descobrir grupos</h2><div class="cards">${oth.map(gc).join('') || '<div class="card mut">Nenhum outro grupo por enquanto.</div>'}</div></div>`;
}
function vGroup(g) {
  const from = pstart('semana'), L = g.m.map(id => ({u: user(id), m: sumMin(id, from)})).sort((a, b) => b.m - a.m), tot = L.reduce((a, r) => a + r.m, 0), mx = Math.max(1, ...L.map(r => r.m)), inG = g.m.includes(D.me);
  const feed = ALL().filter(s => g.m.includes(s.uid) && s.pub && s.ts > now() - 4 * DAY).sort((a, b) => b.ts - a.ts).slice(0, 10);
  return `<div class="top"><div><button class="lnk mut" data-a="grp:">← Grupos</button><h1>${esc(g.name)}</h1><span class="mut">${esc(g.desc)}</span></div><div style="display:flex;gap:8px">${inG ? `<button class="btn ghost" data-a="rankg:${g.id}">Ver no ranking</button>` : me().role != 'admin' ? `<button class="btn" data-a="join:${g.id}">Entrar no grupo</button>` : ''}</div></div>
<div class="kpis"><div class="kpi hot"><small>Grupo na semana</small><b>${fmtH(tot)}</b></div><div class="kpi"><small>Meta</small><b>${g.goal}h</b></div><div class="kpi"><small>Membros</small><b>${g.m.length}</b></div></div>
<div class="card"><h3 style="margin-bottom:12px">Ranking interno da semana</h3>${L.map((r, i) => `<div class="rk ${r.u.id == D.me ? 'me' : ''}"><span class="n">${i + 1}</span>${avImg(r.u, 'sm')}<div><b>${esc(r.u.name)}</b><div class="bar" style="margin-top:6px"><span style="width:${r.m / mx * 100}%"></span></div></div><b class="h">${fmtH(r.m)}</b></div>`).join('')}</div>
<div class="sec"><h2>Sessões do grupo</h2>${feed.map(postCard).join('') || '<div class="card mut">Nenhuma sessão recente.</div>'}</div>`;
}

function vNotes() {
  const T2 = {like: 'curtiu sua sessão', comment: 'comentou na sua sessão', follow: 'começou a seguir você'};
  return `<div class="top"><h1>Avisos</h1></div><div class="card">${D.notifications.map(n => { const a = user(n.actor), s = ALL().find(x => x.id == n.sid); return `<div class="ntf ${n.seen ? '' : 'new'}">${avImg(a, 'sm')}<div><button class="lnk" data-a="prof:${a.id}"><b>${esc(a.name)}</b></button> ${T2[n.kind] || ''}${s ? `: “${esc(s.title)}”` : ''}<small>${ago(n.ts)}</small></div></div>`; }).join('') || '<p class="mut empty">Nenhum aviso ainda. Estude, publique e interaja!</p>'}</div>`;
}

function heat(uid) {
  const T0 = t0(), d0 = new Date(T0); const start = T0 - ((d0.getDay() + 6) % 7) * DAY - 25 * 7 * DAY, m = {}; ALL().forEach(s => { if (s.uid == uid && s.ts >= start) { const k = Math.floor((s.ts - start) / DAY); m[k] = (m[k] || 0) + s.min; } });
  const lv = v => !v ? 'var(--line)' : v < 60 ? 'color-mix(in srgb,var(--pri) 30%,var(--card))' : v < 120 ? 'color-mix(in srgb,var(--pri) 55%,var(--card))' : v < 180 ? 'color-mix(in srgb,var(--pri) 80%,var(--card))' : 'var(--pri)';
  return `<div class="heat">${[...Array(26 * 7)].map((_, i) => `<i style="background:${start + i * DAY > T0 ? 'transparent' : lv(m[i])}" title="${fmtH(m[i] || 0)}"></i>`).join('')}</div>`;
}
function analysis(uid) {
  const ss = ALL().filter(s => s.uid == uid && s.ts >= now() - 30 * DAY), by = {}, hr = Array(24).fill(0); ss.forEach(s => { by[s.subj] = (by[s.subj] || 0) + s.min; hr[new Date(s.ts).getHours()] += s.min; });
  const L = Object.entries(by).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...L.map(z => z[1])), mh = Math.max(1, ...hr), best = hr.indexOf(mh), avg = ss.length ? Math.round(ss.reduce((a, s) => a + s.focus, 0) / ss.length * 10) / 10 : 0;
  return `<div class="kv" style="margin-bottom:12px"><div><small>Melhor horário</small><span class="big">${ss.length ? best + 'h' : '-'}</span></div><div><small>Foco médio</small><span class="big">${avg}★</span></div><div><small>Sessões em 30 dias</small><span class="big">${ss.length}</span></div></div>
<h3 style="font-size:16px;margin-top:8px">Tempo por matéria (30 dias)</h3>${L.map(([k, v]) => `<div class="hb"><span>${esc(k)}</span><div class="bar"><span style="width:${v / mx * 100}%"></span></div><b>${fmtH(v)}</b></div>`).join('') || '<p class="mut">Sem sessões nos últimos 30 dias.</p>'}
<h3 style="font-size:16px;margin-top:16px">Horários de estudo</h3><div class="hrs">${hr.map((v, i) => `<span style="height:${v / mh * 100}%" title="${i}h: ${fmtH(v)}"></span>`).join('')}</div><div style="display:flex;justify-content:space-between" class="mut"><small>0h</small><small>12h</small><small>23h</small></div>`;
}
function vProfile() {
  const u = user(S.prof || D.me), mine = u.id == D.me, fl = following(D.me).includes(u.id), priv = u.private && !mine && !fl && me().role != 'admin';
  const ss = ALL().filter(s => s.uid == u.id && (s.pub || mine)).sort((a, b) => b.ts - a.ts), lv = level(u.id);
  return `<div class="phd">${avImg(u, 'lg')}<div style="flex:1"><h1>${esc(u.name)} ${u.pro ? '<span class="pro">PRO</span>' : ''}</h1><div class="mut">@${esc(u.h)} · ${esc(u.course)}</div><p style="margin:6px 0">${esc(u.bio || '')}</p>
<div class="kv"><span><b>${followers(u.id)}</b> seguidores</span><span><b>${following(u.id).length}</b> seguindo</span>${u.role != 'admin' ? `<span><b>Nível ${lv.L}</b> · ${lv.name}</span>` : ''}</div></div>
<div style="display:flex;gap:8px;flex-wrap:wrap">${mine ? `<button class="btn ghost" data-a="edit">Editar perfil</button><button class="btn line" data-a="priv">${u.private ? 'Perfil privado' : 'Perfil público'}</button><button class="btn line" data-a="pwd">Trocar senha</button>` : u.role != 'admin' && me().role != 'admin' ? `<button class="btn ${fl ? 'line' : ''}" data-a="follow:${u.id}">${fl ? 'Seguindo' : 'Seguir'}</button>` : ''}</div></div>
${priv ? `<div class="card" style="margin-top:20px;text-align:center">${ic('lock').replace('<svg', '<svg width="40" height="40"')}<h3>Perfil privado</h3><p class="mut">Siga ${esc(u.name.split(' ')[0])} para ver as sessões.</p></div>` : u.role == 'admin' ? '' : `
<div class="kpis"><div class="kpi hot"><small>Sequência</small><b>${streak(u.id)} dias</b></div><div class="kpi"><small>Esta semana</small><b>${fmtH(sumMin(u.id, pstart('semana')))}</b></div><div class="kpi"><small>Este mês</small><b>${fmtH(sumMin(u.id, pstart('mes')))}</b></div><div class="kpi"><small>Total</small><b>${Math.round(sumMin(u.id, 0) / 60)}h</b></div></div>
<div class="grid2" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="card"><h3>Últimos 7 dias</h3>${weekBars(u.id)}</div><div class="card"><h3>Constância · 6 meses</h3>${heat(u.id)}</div></div>
<div class="sec"><h2>Análise detalhada ${isPro(D.me) ? '' : '<span class="pro">PRO</span>'}</h2><div class="card ${isPro(D.me) ? '' : 'lock'}">${analysis(u.id)}${isPro(D.me) ? '' : `<div class="cv">${ic('lock').replace('<svg', '<svg width="34" height="34"')}<b>Gráficos por matéria e horário</b><button class="btn acc" data-a="pro">Desbloquear com o Pro</button></div>`}</div></div>
<div class="sec"><h2>Sessões</h2>${ss.slice(0, 8).map(postCard).join('') || '<div class="card mut">Nenhuma sessão ainda.</div>'}</div>`}`;
}

function vTools() {
  if (S.tool == 'mapa') return vMind(); if (S.tool == 'png') return vPNG(); const pro = isPro(D.me);
  const t = [['mapa', 'Mapa mental', 'Organize um conteúdo em ramos e arraste as ideias pela tela. Fica salvo na sua conta.', 'tools', 1], ['png', 'Resumo em PNG', 'Gere a imagem do seu dia, semana, mês ou ano para postar nos stories.', 'img', 1], ['analise', 'Análise detalhada', 'Tempo por matéria, melhor horário e média de foco.', 'chart', 1], ['sala', 'Sala de estudos', 'Pomodoro com a galera ao vivo, cada um no seu bonequinho.', 'door', 0]];
  return `<div class="top"><h1>Ferramentas</h1>${pro ? '<span class="pro">PRO ATIVO</span>' : me().role == 'admin' ? '' : '<button class="btn acc" data-a="pro">Conhecer o Pro</button>'}</div>
<div class="cards">${t.map(([k, n, d, i, p]) => `<button class="tool" data-a="tool:${k}"><span class="ico">${ic(i)}</span><h3>${n} ${p ? '<span class="pro">PRO</span>' : ''}</h3><span class="mut">${d}</span>${p && !pro ? '<small style="margin-top:auto;color:var(--acc);font-weight:700">Disponível no plano Pro</small>' : ''}</button>`).join('')}</div>`;
}
const DEFMIND = {nodes: [{id: 1, x: 400, y: 230, t: 'Banco de Dados', p: 0}, {id: 2, x: 170, y: 110, t: 'Modelo ER', p: 1}, {id: 3, x: 630, y: 110, t: 'SQL', p: 1}, {id: 4, x: 170, y: 360, t: 'Normalização', p: 1}, {id: 5, x: 630, y: 360, t: 'Índices', p: 1}, {id: 6, x: 640, y: 30, t: 'JOINs', p: 3}, {id: 7, x: 60, y: 440, t: '1FN, 2FN, 3FN', p: 4}], n: 8};
const MM = () => D.mind || (D.mind = JSON.parse(JSON.stringify(DEFMIND)));
let mindTimer = 0;
const saveMind = () => { clearTimeout(mindTimer); mindTimer = setTimeout(() => api('POST', '/api/mind', {data: MM()}).catch(e => toast(e.message)), 600); };
function vMind() { const sel = MM().nodes.find(n => n.id == S.sel); return `<div class="top"><div><button class="lnk mut" data-a="tool:">← Ferramentas</button><h1>Mapa mental</h1></div><span class="mut">Arraste os blocos · clique para selecionar</span></div>
<div class="mm"><div class="mmbar"><input id="mmT" value="${esc(sel ? sel.t : '')}" placeholder="Texto do bloco selecionado" aria-label="Texto do bloco" maxlength="40"><button class="btn sm" data-a="mm-add">+ Ramo</button><button class="btn sm line" data-a="mm-del">Excluir</button><button class="btn sm ghost" data-a="mm-reset">Novo mapa</button></div><svg id="mmS" viewBox="0 0 800 480"></svg></div>`; }
const DC = ['#3d5afe', '#ff6b4a', '#18b38a', '#9b5de5', '#ffc23d'];
function depth(n) { let d = 0, c = n; const N = MM().nodes; while (c && c.p) { c = N.find(z => z.id == c.p); d++; } return d; }
function drawMind() {
  const s = $('#mmS'); if (!s) return; const N = MM().nodes;
  s.innerHTML = N.filter(n => n.p).map(n => { const p = N.find(z => z.id == n.p); return p ? `<path d="M${p.x} ${p.y} C${(p.x + n.x) / 2} ${p.y} ${(p.x + n.x) / 2} ${n.y} ${n.x} ${n.y}" stroke="${DC[depth(n) % 5]}" stroke-width="3" fill="none" opacity=".6"/>` : ''; }).join('') +
    N.map(n => { const w = Math.max(70, n.t.length * 8.4 + 28), d = depth(n), c = d ? DC[d % 5] : '#121528'; return `<g data-n="${n.id}" transform="translate(${n.x - w / 2} ${n.y - 21})"><rect width="${w}" height="42" rx="12" fill="${c}" ${n.id == S.sel ? 'stroke="#ffc23d" stroke-width="4"' : ''}/><text x="${w / 2}" y="27" text-anchor="middle">${esc(n.t)}</text></g>`; }).join('');
}
let drag = null;
document.addEventListener('pointerdown', e => { const g = e.target.closest('#mmS g'); if (!g) return; const s = $('#mmS'), id = +g.dataset.n; S.sel = id; drag = {id, s}; $('#mmT').value = MM().nodes.find(n => n.id == id).t; s.setPointerCapture(e.pointerId); drawMind(); });
document.addEventListener('pointermove', e => { if (!drag) return; const pt = drag.s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(drag.s.getScreenCTM().inverse()), n = MM().nodes.find(z => z.id == drag.id); n.x = Math.max(40, Math.min(760, q.x)); n.y = Math.max(24, Math.min(456, q.y)); drawMind(); });
document.addEventListener('pointerup', () => { if (drag) { drag = null; saveMind(); } });

const PL = {dia: 'Hoje', semana: 'Esta semana', mes: 'Este mês', ano: 'Este ano'};
function vPNG() { return `<div class="top"><div><button class="lnk mut" data-a="tool:">← Ferramentas</button><h1>Resumo em PNG</h1></div></div>
<div class="exp"><div class="card"><h3 style="margin-bottom:10px">Período</h3><div class="seg">${Object.entries(PL).map(([k, l]) => `<button class="${S.exp == k ? 'on' : ''}" data-a="exp:${k}">${l}</button>`).join('')}</div>
<p class="mut">A imagem sai no formato de stories (1080 × 1920) com seu avatar, horas, sequência e gráfico do período.</p><button class="btn acc" data-a="gen" style="width:100%">Gerar imagem</button><div id="dl" style="margin-top:12px"></div></div>
<div id="pv"><div class="card mut" style="text-align:center;padding:60px 20px">A prévia aparece aqui</div></div></div>`; }
async function makePNG(p) {
  try { await document.fonts.ready; } catch (e) {} const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d'), u = me(), from = pstart(p); x.imageSmoothingEnabled = false;
  x.fillStyle = '#3d5afe'; x.fillRect(0, 0, 1080, 1920); x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 14; i++) x.fillRect((i * 173) % 1080, (i * 311) % 900, 40, 40);
  x.fillStyle = '#fff'; x.font = '40px Silkscreen'; x.fillText('STUDYRATS', 80, 130); x.font = '600 34px Inter'; x.globalAlpha = .85; x.fillText(PL[p] + ' · @' + u.h, 80, 190); x.globalAlpha = 1;
  x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.arc(820, 420, 200, 0, 7); x.fill(); drawAv(x, u.av, 820 - 132, 420 - 210, 26, true);
  x.fillStyle = '#fff'; x.font = '800 64px Outfit'; x.fillText(u.name.length > 18 ? u.name.slice(0, 17) + '…' : u.name, 80, 360);
  const m = sumMin(u.id, from), h = Math.floor(m / 60); x.font = '800 230px Outfit'; x.fillText(h + 'h', 70, 620); x.font = '700 80px Outfit'; x.fillText(String(m % 60).padStart(2, '0') + 'min', 80, 720); x.font = '600 34px Inter'; x.fillText('de foco registrado', 80, 780);
  let ser = []; const T0 = t0();
  if (p == 'dia') { for (let i = 6; i < 24; i++) ser.push({l: i % 3 ? '' : i + 'h', v: ALL().filter(s => s.uid == u.id && s.ts >= T0 && new Date(s.ts).getHours() == i).reduce((a, s) => a + s.min, 0)}); }
  if (p == 'semana') { const L = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']; for (let i = 0; i < 7; i++) ser.push({l: L[i], v: sumMin(u.id, from + i * DAY, from + (i + 1) * DAY)}); }
  if (p == 'mes') { const d = new Date(from), n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); for (let i = 0; i < n; i++) { const a = new Date(d.getFullYear(), d.getMonth(), i + 1).getTime(); ser.push({l: (i + 1) % 5 ? '' : String(i + 1), v: sumMin(u.id, a, a + DAY)}); } }
  if (p == 'ano') { const L = 'JFMAMJJASOND'; const y = new Date().getFullYear(); for (let i = 0; i < 12; i++) ser.push({l: L[i], v: sumMin(u.id, new Date(y, i, 1).getTime(), new Date(y, i + 1, 1).getTime())}); }
  x.fillStyle = '#fff'; rr(x, 60, 860, 960, 560, 40); x.fill(); const mx = Math.max(1, ...ser.map(s => s.v)), bw = 840 / ser.length;
  x.fillStyle = '#121528'; x.font = '700 40px Outfit'; x.fillText('Ritmo do período', 110, 940);
  ser.forEach((s, i) => { const bh = s.v / mx * 300; x.fillStyle = s.v == mx && s.v ? '#ff6b4a' : '#3d5afe'; rr(x, 120 + i * bw + bw * .15, 1320 - bh, bw * .7, Math.max(6, bh), Math.min(12, bw * .3)); x.fill(); x.fillStyle = '#5a6080'; x.font = '600 26px Inter'; x.textAlign = 'center'; x.fillText(s.l, 120 + i * bw + bw / 2, 1370); x.textAlign = 'left'; });
  const ss = ALL().filter(s => s.uid == u.id && s.ts >= from), by = {}; ss.forEach(s => by[s.subj] = (by[s.subj] || 0) + s.min); const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
  [['Sequência', streak(u.id) + ' dias'], ['Sessões', String(ss.length)], ['Mais estudada', top ? top[0] : '-']].forEach(([k, v], i) => { const y = 1480 + i * 120; x.fillStyle = 'rgba(255,255,255,.14)'; rr(x, 60, y, 960, 100, 24); x.fill(); x.fillStyle = '#fff'; x.font = '600 32px Inter'; x.fillText(k, 100, y + 62); x.font = '700 42px Outfit'; x.textAlign = 'right'; x.fillText(v.length > 22 ? v.slice(0, 21) + '…' : v, 980, y + 65); x.textAlign = 'left'; });
  x.fillStyle = '#ff6b4a'; rr(x, 60, 1840, 960, 8, 4); x.fill(); return c.toDataURL('image/png');
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

function vAdmin() {
  const us = users().filter(u => u.role != 'admin'), pros = us.filter(u => u.pro && !u.banned).length, T0 = t0(), hoje = ALL().filter(s => s.ts >= T0).length;
  const days = [...Array(14)].map((_, i) => { const a = T0 - (13 - i) * DAY; return ALL().reduce((s, z) => z.ts >= a && z.ts < a + DAY ? s + z.min : s, 0); }), mx = Math.max(1, ...days);
  const reps = D.reports || [];
  return `<div class="top"><h1>Painel do administrador</h1><span class="mut">Visão geral da plataforma</span></div>
<div class="kpis"><div class="kpi"><small>Usuários</small><b>${us.length}</b></div><div class="kpi hot"><small>Assinantes Pro</small><b>${pros}</b></div><div class="kpi"><small>Receita mensal</small><b>R$ ${(pros * 9.9).toFixed(2).replace('.', ',')}</b></div><div class="kpi"><small>Sessões hoje</small><b>${hoje}</b></div><div class="kpi"><small>Denúncias</small><b>${reps.length}</b></div></div>
<div class="card"><h3>Horas estudadas na plataforma · 14 dias</h3><div class="hrs" style="height:140px">${days.map(v => `<span style="height:${v / mx * 100}%;background:var(--pri)" title="${fmtH(v)}"></span>`).join('')}</div></div>
<div class="sec"><h2>Usuários</h2><div class="card scroll"><table><thead><tr><th>Usuário</th><th>Plano</th><th>Semana</th><th>Status</th><th>Ações</th></tr></thead><tbody>${us.map(u => `<tr><td><div class="who" style="padding:0">${avImg(u, 'sm')}<div><b>${esc(u.name)}</b><br><small>@${esc(u.h)}</small></div></div></td><td>${u.pro ? '<span class="pro">PRO</span>' : 'Grátis'}</td><td>${fmtH(sumMin(u.id, pstart('semana')))}</td><td>${u.banned ? '<b style="color:var(--acc)">Suspenso</b>' : 'Ativo'}</td><td style="white-space:nowrap"><button class="btn sm ghost" data-a="apro:${u.id}">${u.pro ? 'Remover Pro' : 'Dar Pro'}</button> <button class="btn sm line" data-a="aban:${u.id}">${u.banned ? 'Reativar' : 'Suspender'}</button></td></tr>`).join('')}</tbody></table></div></div>
<div class="sec"><h2>Denúncias</h2>${reps.map(r => `<div class="card" style="margin-bottom:10px"><small class="mut">${esc(r.reason)} · denunciado por ${esc(user(r.reporter).name)}</small><p style="margin:6px 0 10px"><b>${esc(user(r.uid).name)}:</b> “${esc(r.txt)}”</p><button class="btn sm acc" data-a="rdel:${r.id}">Remover post</button> <button class="btn sm line" data-a="rok:${r.id}">Ignorar</button></div>`).join('') || '<div class="card mut">Nenhuma denúncia pendente.</div>'}</div>`;
}

function openPro() {
  modal(`<h2>StudyRats Pro</h2><p class="mut">Para quem leva a constância a sério.</p><div class="plans"><div class="plan"><b>Grátis</b><div class="big">R$ 0</div><ul><li>Feed, seguir e grupos</li><li>Pomodoro e sala ao vivo</li><li>Ranking geral</li><li>Avatar pixel</li></ul></div>
<div class="plan p"><b>Pro</b> <span class="pro">POPULAR</span><div class="big">R$ 9,90<small>/mês</small></div><ul><li>Mapa mental</li><li>Resumo em PNG para stories</li><li>Análise detalhada com gráficos</li><li>Selo Pro no perfil</li></ul><small class="mut">ou R$ 79,90 por ano</small></div></div>
${isPro(D.me) ? '<button class="btn line" data-a="unpro" style="width:100%">Cancelar assinatura (simulação)</button>' : '<button class="btn acc" data-a="buy" style="width:100%">Assinar Pro (simulação, sem cobrança)</button>'}`);
}
let ED = null, EDnew = null;
function openEditor(signup) {
  EDnew = signup || null; const u = signup ? null : me();
  ED = u ? {...u.av} : {skin: Math.floor(Math.random() * 5), hair: Math.floor(Math.random() * 5), hc: Math.floor(Math.random() * 6), shirt: Math.floor(Math.random() * 6), acc: 0};
  const row = (k, l, arr, col) => `<div class="opt"><small>${l}</small><div>${arr.map((v, i) => col ? `<button class="sw ${ED[k] == i ? 'on' : ''}" style="--c:${v}" data-a="ed:${k}:${i}" aria-label="${l} ${i + 1}"></button>` : `<button class="ch ${ED[k] == i ? 'on' : ''}" data-a="ed:${k}:${i}">${v}</button>`).join('')}</div></div>`;
  modal(`<h2>${signup ? 'Monte seu bonequinho' : 'Editar perfil'}</h2><p class="mut">Esse bonequinho aparece na sala de estudos e no feed.</p>
<div class="edp"><div style="display:grid;gap:10px;justify-items:center"><canvas id="edc" width="96" height="136"></canvas><button class="btn sm ghost" data-a="edr">Aleatório</button></div><div id="edo">
${u ? `<label class="f" style="margin-bottom:10px">Nome<input id="edN" value="${esc(u.name)}" maxlength="40"></label><label class="f" style="margin-bottom:10px">Curso e instituição<input id="edC" value="${esc(u.course)}" maxlength="60"></label><label class="f" style="margin-bottom:12px">Bio<input id="edB" value="${esc(u.bio)}" maxlength="160"></label>` : ''}
${row('skin', 'Pele', SKIN, 1)}${row('hair', 'Cabelo', HAIRS)}${row('hc', 'Cor do cabelo', HAIRC, 1)}${row('shirt', 'Camisa', SHIRT, 1)}${row('acc', 'Acessório', ACCS)}</div></div>
<p class="err" id="edErr" style="color:var(--acc);font-weight:600"></p><button class="btn acc" data-a="edsave" style="width:100%;margin-top:8px">${signup ? 'Criar conta e entrar' : 'Salvar perfil'}</button>`);
  edDraw();
}
function edDraw() { const c = $('#edc'); if (!c) return; const x = c.getContext('2d'); x.clearRect(0, 0, 96, 136); drawAv(x, ED, 8, 0, 8, true); $$('#edo [data-a^="ed:"]').forEach(b => { const [, k, v] = b.dataset.a.split(':'); b.classList.toggle('on', ED[k] == +v); }); }

function openReport(sid) {
  modal(`<h2>Denunciar sessão</h2><p class="mut">O time de moderação vai analisar.</p><form data-f="report:${sid}" style="display:grid;gap:12px;margin-top:12px"><label class="f">Motivo<select name="reason"><option>Spam</option><option>Conteúdo fora do tema</option><option>Ofensivo</option><option>Outro</option></select></label><button class="btn acc">Enviar denúncia</button></form>`);
}

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const [a, v, w] = b.dataset.a.split(':');
  if (a == 'speed') { T.speed = b.checked ? 60 : 1; return; }
  e.preventDefault();
  switch (a) {
    case 'close': closeM(); break;
    case 'auth': S.auth = v; render(); break;
    case 'logout': T.run = false; T.phase = 'idle'; await api('POST', '/api/logout').catch(() => {}); S.view = 'feed'; S.auth = 'login'; await load(); render(); break;
    case 'edit': openEditor(null); break;
    case 'ed': ED[v] = +w; edDraw(); break;
    case 'edr': ED = {skin: Math.floor(Math.random() * 5), hair: Math.floor(Math.random() * 5), hc: Math.floor(Math.random() * 6), shirt: Math.floor(Math.random() * 6), acc: Math.floor(Math.random() * 4)}; edDraw(); break;
    case 'edsave':
      if (EDnew) {
        try { await api('POST', '/api/register', {...EDnew, avatar: ED}); closeM(); await load(); S.view = 'estudar'; render(); toast('Conta criada! Bora estudar.'); }
        catch (err) { closeM(); S.auth = 'cadastro'; render(); const f = $('[data-f=register]'); Object.entries(EDnew).forEach(([k, val]) => { if (f.elements[k]) f.elements[k].value = val; }); $('#authErr').textContent = err.message; }
      } else { const r = await act('POST', '/api/profile', {avatar: ED, name: $('#edN').value, course: $('#edC').value, bio: $('#edB').value}, 'Perfil atualizado'); if (r) closeM(); }
      break;
    case 'go': go(v); break;
    case 'prof': S.view = 'perfil'; S.prof = +v; render(); scrollTo(0, 0); break;
    case 'tab': S.tab = v; render(); break;
    case 'like': await act('POST', '/api/like/' + v); break;
    case 'cm': S.open[v] = !S.open[v]; render(); break;
    case 'delcm': await act('DELETE', '/api/comment/' + v, null, 'Comentário apagado'); break;
    case 'delpost': if (confirm('Apagar esta sessão? Não dá para desfazer.')) await act('DELETE', '/api/session/' + v, null, 'Sessão apagada'); break;
    case 'report': openReport(v); break;
    case 'follow': { const r = await act('POST', '/api/follow/' + v); if (r) toast(r.following ? 'Seguindo ' + user(v).name.split(' ')[0] : 'Deixou de seguir'); break; }
    case 'priv': await act('POST', '/api/profile', {private: !me().private}, me().private ? 'Perfil agora é público' : 'Perfil agora é privado'); break;
    case 'pwd': modal(`<h2>Trocar senha</h2><form data-f="pwd" style="display:grid;gap:12px;margin-top:12px"><label class="f">Senha atual<input name="current" type="password" required autocomplete="current-password"></label><label class="f">Nova senha<input name="new" type="password" minlength="6" required autocomplete="new-password"></label><label class="f">Confirmar nova senha<input name="confirmation" type="password" minlength="6" required autocomplete="new-password"></label><button class="btn acc">Salvar nova senha</button></form>`); break;
    case 'per': S.per = v; render(); break;
    case 'grp': S.group = v ? +v : null; render(); scrollTo(0, 0); break;
    case 'rankg': S.scope = +v; go('ranking'); break;
    case 'join': await act('POST', `/api/groups/${v}/join`, null, 'Você entrou no grupo'); break;
    case 'leave': if (S.scope == v) S.scope = 'global'; await act('POST', `/api/groups/${v}/leave`, null, 'Você saiu do grupo'); break;
    case 'newgrp': modal(`<h2>Novo grupo</h2><form data-f="grp" style="display:grid;gap:12px;margin-top:12px"><label class="f">Nome<input name="n" required maxlength="40" placeholder="Ex.: Turma de BD 2027"></label><label class="f">Descrição<input name="d" maxlength="120" placeholder="Do que se trata"></label><label class="f">Meta semanal do grupo (horas)<input name="g" type="number" min="1" max="1000" value="40"></label><button class="btn acc">Criar grupo</button></form>`); break;
    case 'tool':
      if (v == 'sala') { go('estudar'); break; }
      if (v && !isPro(D.me)) { if (me().role == 'admin') toast('Ferramentas Pro são para estudantes.'); else openPro(); break; }
      if (v == 'analise') { S.view = 'perfil'; S.prof = D.me; render(); setTimeout(() => $('.sec') && $('.sec').scrollIntoView({behavior: 'smooth'}), 50); break; }
      S.tool = v || null; render(); break;
    case 'pro': openPro(); break;
    case 'buy': { const r = await act('POST', '/api/pro', {on: true}, 'Bem-vindo ao Pro!'); if (r) closeM(); break; }
    case 'unpro': { const r = await act('POST', '/api/pro', {on: false}, 'Assinatura cancelada'); if (r) closeM(); break; }
    case 'start': { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); try { AC.resume(); } catch (err) {} T.subj = $('#tSubj').value.trim() || 'Estudo geral'; T.focus = Math.max(1, Math.min(120, +$('#tFocus').value || 25)); T.brk = Math.max(1, Math.min(60, +$('#tBrk').value || 5)); T.cycles = Math.max(1, Math.min(12, +$('#tCyc').value || 4)); T.phase = 'focus'; T.left = T.focus * 60; T.cycle = 1; T.done = 0; T.run = true; T.last = now(); heartbeat(true); render(); toast('Foco ligado. Você apareceu na sala!'); break; }
    case 'pause': T.run = !T.run; T.last = now(); heartbeat(true); render(); break;
    case 'skip': T.left = 0; T.last = now(); if (!T.run) T.run = true; break;
    case 'stop': T.run = false; heartbeat(true); openSave(); break;
    case 'discard': T.phase = 'idle'; T.run = false; heartbeat(true); closeM(); render(); break;
    case 'star': $$('#stars button').forEach((s, i) => s.classList.toggle('on', i < +v)); $('[name=focus]').value = v; break;
    case 'mm-add': { const M = MM(), p = M.nodes.find(n => n.id == S.sel) || M.nodes[0], id = M.n++; const ang = Math.random() * 6.28; M.nodes.push({id, x: Math.max(60, Math.min(740, p.x + Math.cos(ang) * 150)), y: Math.max(30, Math.min(450, p.y + Math.sin(ang) * 110)), t: 'Nova ideia', p: p.id}); S.sel = id; saveMind(); render(); $('#mmT').select(); break; }
    case 'mm-del': { const M = MM(); if (S.sel == 1 || !S.sel) { toast('O tema central fica'); break; } const rm = new Set([S.sel]); let ch = true; while (ch) { ch = false; M.nodes.forEach(n => { if (rm.has(n.p) && !rm.has(n.id)) { rm.add(n.id); ch = true; } }); } M.nodes = M.nodes.filter(n => !rm.has(n.id)); S.sel = 1; saveMind(); render(); break; }
    case 'mm-reset': D.mind = {nodes: [{id: 1, x: 400, y: 240, t: 'Tema central', p: 0}], n: 2}; S.sel = 1; saveMind(); render(); break;
    case 'exp': S.exp = v; render(); break;
    case 'gen': b.disabled = true; b.textContent = 'Gerando…'; makePNG(S.exp).then(u => { $('#pv').innerHTML = `<img src="${u}" alt="Resumo de estudos em formato stories">`; $('#dl').innerHTML = `<a class="btn ghost" style="width:100%" href="${u}" download="studyrats-${S.exp}.png">Baixar PNG</a>`; b.disabled = false; b.textContent = 'Gerar de novo'; }); break;
    case 'apro': await act('POST', '/api/admin/pro/' + v); break;
    case 'aban': await act('POST', '/api/admin/ban/' + v); break;
    case 'rdel': await act('POST', '/api/admin/report/' + v, {action: 'remove'}, 'Post removido'); break;
    case 'rok': await act('POST', '/api/admin/report/' + v, {action: 'dismiss'}, 'Denúncia arquivada'); break;
  }
});
document.addEventListener('change', e => { if (e.target.dataset.c == 'scope') { S.scope = /^\d+$/.test(e.target.value) ? +e.target.value : e.target.value; render(); } });
document.addEventListener('input', e => {
  if (e.target.id == 'mmT') { const n = MM().nodes.find(z => z.id == S.sel); if (n) { n.t = e.target.value.slice(0, 40); drawMind(); saveMind(); } }
  if (e.target.id == 'peopleQ') { S.q = e.target.value; $('#peopleList').innerHTML = suggestions(); }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, [a, v] = (f.dataset.f || '').split(':'), fd = Object.fromEntries(new FormData(f));
  if (a == 'login') { try { await api('POST', '/api/login', fd); await load(); S.view = me().role == 'admin' ? 'admin' : 'feed'; render(); } catch (err) { $('#authErr').textContent = err.message; } }
  if (a == 'register') { if (fd.password != fd.confirmation) { $('#authErr').textContent = 'As senhas não coincidem.'; return; } openEditor(fd); }
  if (a == 'cm') { const t = (fd.t || '').trim(); if (t) await act('POST', '/api/comment/' + v, {text: t}); }
  if (a == 'report') { const r = await act('POST', '/api/report/' + v, {reason: fd.reason}, 'Denúncia enviada. Obrigado!'); if (r) closeM(); }
  if (a == 'pwd') { const r = await act('POST', '/api/password', fd, 'Senha alterada'); if (r) closeM(); }
  if (a == 'grp') { const r = await act('POST', '/api/groups', {name: fd.n, desc: fd.d, goal: fd.g}, 'Grupo criado. Convide a galera!'); if (r) { closeM(); S.group = r.id; render(); } }
  if (a == 'save') { const r = await act('POST', '/api/session', {minutes: fd.min, pomos: fd.pomo, subject: T.subj, title: fd.title, notes: fd.notes, focus: fd.focus, public: !!fd.pub}); if (r) { T.phase = 'idle'; T.run = false; T.beat = 0; closeM(); S.tab = 'seguindo'; go('feed'); toast('Sessão salva! Sequência: ' + streak(D.me) + ' dias'); } }
});
document.addEventListener('keydown', e => { if (e.key == 'Escape' && !$('#modal').hidden) closeM(); });
window.addEventListener('beforeunload', () => { if (T.phase != 'idle' && !window.StudyRatsMock && navigator.sendBeacon) navigator.sendBeacon('/api/presence', new Blob([JSON.stringify({status: 'idle'})], {type: 'application/json'})); });

load().then(() => { if (D.me && me().role == 'admin') S.view = 'admin'; render(); }).catch(() => { D = {me: null}; render(); });
document.fonts && document.fonts.ready.then(ensureLoop);
})();
