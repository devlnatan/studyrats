// StudyRats - CS50x final project by Luciano Natan. AI assistance: built with help from Claude (Anthropic).
(() => {
const KEY = 'studyrats-demo-v1', DAY = 86400, LIVE = 90, HIST = 400;
const now = () => Math.floor(Date.now() / 1000);
const midnight = ts => { const d = new Date(ts * 1000); d.setHours(0, 0, 0, 0); return Math.floor(d.getTime() / 1000); };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
async function hash(pw) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('studyrats:' + pw)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

const DEMO = [
  ['marina.med', 'Marina Costa', 'Medicina · Unex', 'Residência é logo ali.', {skin: 1, hair: 1, hc: 1, shirt: 1, acc: 0}, ['Anatomia', 'Fisiologia', 'Farmacologia', 'Bioquímica'], .93, 1],
  ['rafa.dev', 'Rafael Souza', 'Eng. da Computação · UEFS', 'Café, cálculo e código.', {skin: 3, hair: 2, hc: 0, shirt: 2, acc: 2}, ['Cálculo II', 'Algoritmos', 'Física III', 'Circuitos'], .8, 0],
  ['bia.pp', 'Beatriz Lima', 'Publicidade e Propaganda · Unef', 'Criativa, mas com cronograma.', {skin: 0, hair: 3, hc: 3, shirt: 3, acc: 1}, ['Semiótica', 'Redação Publicitária', 'Fotografia', 'Marketing'], .6, 0],
  ['caio.dir', 'Caio Mendes', 'Direito · UEFS', 'Rumo à OAB.', {skin: 4, hair: 4, hc: 0, shirt: 5, acc: 3}, ['Constitucional', 'Processo Civil', 'Penal'], .74, 0],
  ['ju.andrade', 'Júlia Andrade', 'Eng. da Computação · UEFS', 'Maratona de programação 2027.', {skin: 1, hair: 1, hc: 4, shirt: 4, acc: 0}, ['Algoritmos', 'Cálculo II', 'POO', 'Sistemas Digitais'], .85, 1]];
const PREF = ['Revisão de', 'Lista de exercícios de', 'Resumo de', 'Flashcards de', 'Simulado de', 'Leitura de'];
const NOTES = ['Rendeu demais hoje, celular em outro cômodo.', 'Travei no começo, mas engatou no segundo pomodoro.', 'Fechei o capítulo inteiro.', 'Amanhã continuo de onde parei.', 'Café e lo-fi, foco total.', 'Errei 3 questões, revisar depois.', 'Sala cheia hoje, deu gás.', '', ''];
const CMTS = ['Que constância!', 'Bora, amanhã eu te passo no ranking', 'Me chama pra sala amanhã', 'Esse conteúdo é pesado, mandou bem', 'Monstro!'];

let db = null;
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
const nid = t => (db.seq[t] = (db.seq[t] || 0) + 1);

async function seed() {
  const r = rng(2027), created = now() - 300 * DAY;
  db = {seq: {}, users: [], follows: [], sessions: [], likes: [], comments: [], groups: [], members: [], reports: [], presence: [], minds: {}, notes: [], me: null};
  const add = async (h, pw, name, course, bio, av, subj, role = 'user', pro = 0, demo = 0) => { const id = nid('users'); db.users.push({id, h, hash: await hash(pw), name, course, bio, av, subj, role, pro, banned: 0, private: 0, demo, created}); return id; };
  const hist = (uid, subj, k) => {
    const today = midnight(now());
    for (let d = 0; d < HIST; d++) {
      if (r() > k) continue;
      for (let j = 0, n = 1 + Math.floor(r() * 2.4); j < n; j++) {
        const pomo = 1 + Math.floor(r() * 4), s = subj[Math.floor(r() * subj.length)], ts = today - d * DAY + (7 + Math.floor(r() * 15)) * 3600 + Math.floor(r() * 60) * 60;
        if (ts >= now()) continue;
        db.sessions.push({id: nid('sessions'), uid, ts, min: pomo * 25, pomo, subj: s, title: PREF[Math.floor(r() * PREF.length)] + ' ' + s, notes: NOTES[Math.floor(r() * NOTES.length)], focus: 3 + Math.floor(r() * 3), pub: 1, base: Math.floor(r() * 16)});
      }
    }
  };
  await add('admin', 'admin123', 'Administrador', 'Equipe StudyRats', 'Conta de administração da plataforma.', {skin: 2, hair: 0, hc: 0, shirt: 5, acc: 1}, [], 'admin');
  const lsub = ['Banco de Dados', 'Eng. de Software', 'Inovação', 'Estruturas de Dados', 'Redes'];
  const lu = await add('luciano', 'studyrats123', 'Luciano Natan', 'Sistemas de Informação · IFBA', 'Construindo o StudyRats e estudando no caminho.', {skin: 2, hair: 0, hc: 0, shirt: 0, acc: 2}, lsub);
  hist(lu, lsub, .68);
  const ids = {};
  for (const [h, name, course, bio, av, subj, k, pro] of DEMO) { ids[h] = await add(h, Math.random().toString(36), name, course, bio, av, subj, 'user', pro, 1); hist(ids[h], subj, k); }
  const F = {[lu]: ['marina.med', 'rafa.dev', 'bia.pp', 'ju.andrade'], [ids['marina.med']]: ['bia.pp'], [ids['rafa.dev']]: ['ju.andrade', 'marina.med'], [ids['bia.pp']]: ['marina.med'], [ids['caio.dir']]: ['marina.med', 'rafa.dev'], [ids['ju.andrade']]: ['rafa.dev']};
  Object.entries(F).forEach(([a, l]) => l.forEach(h => db.follows.push({a: +a, b: ids[h]})));
  ['marina.med', 'rafa.dev', 'bia.pp', 'ju.andrade'].forEach(h => db.follows.push({a: ids[h], b: lu}));
  [['UEFS Computeiros', 'Galera de Computação de Feira de Santana', 60, ids['rafa.dev'], [ids['rafa.dev'], ids['ju.andrade'], lu]], ['Medicina Unex 2027', 'Rumo ao internato, sem pular revisão', 120, ids['marina.med'], [ids['marina.med'], ids['bia.pp']]], ['Concurseiros FSA', 'Edital na mão e foco no plano', 80, ids['caio.dir'], [ids['caio.dir'], ids['marina.med']]]]
    .forEach(([name, desc, goal, owner, m]) => { const id = nid('groups'); db.groups.push({id, name, desc, goal, owner}); m.forEach(u => db.members.push({g: id, u})); });
  const people = [lu, ...Object.values(ids)];
  db.sessions.filter(s => s.ts > now() - 4 * DAY).forEach(s => { if (r() < .4) { const o = people.filter(p => p != s.uid); db.comments.push({id: nid('comments'), sid: s.id, uid: o[Math.floor(r() * o.length)], t: CMTS[Math.floor(r() * CMTS.length)], ts: now() - Math.floor(r() * DAY)}); } });
  const spam = db.sessions.filter(s => s.uid == ids['caio.dir']).sort((a, b) => b.ts - a.ts)[0];
  db.comments.push({id: nid('comments'), sid: spam.id, uid: ids['caio.dir'], t: 'Vendo resumos prontos, chama no privado!!!', ts: now() - 3600});
  db.reports.push({id: nid('reports'), sid: spam.id, by: ids['rafa.dev'], reason: 'Spam', ts: now() - 3000});
  [['marina.med', 'focus', 'Farmacologia'], ['rafa.dev', 'focus', 'Cálculo II'], ['ju.andrade', 'break', 'Algoritmos'], ['caio.dir', 'focus', 'Constitucional'], ['bia.pp', 'focus', 'Semiótica']]
    .forEach(([h, st, sub]) => db.presence.push({uid: ids[h], st, sub, updated: 4102444800}));
  db.notes.push({id: nid('notes'), user: lu, actor: ids['ju.andrade'], kind: 'follow', sid: null, ts: now() - 7200, seen: 0});
  save();
}
async function ready() { if (db) return; try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!db || !db.users) await seed(); }

class E extends Error { constructor(m, s) { super(m); this.status = s; } }
const fail = (m, s = 400) => { throw new E(m, s); };
const me = () => { const u = db.users.find(x => x.id == db.me); if (!u || u.banned) { db.me = null; return null; } return u; };
const needUser = () => me() || fail('Faça login para continuar.', 401);
const needAdmin = () => { const u = needUser(); if (u.role != 'admin') fail('Apenas administradores.', 403); return u; };
const clean = (v, n) => String(v ?? '').trim().slice(0, n);
const sess = id => db.sessions.find(s => s.id == id) || fail('Sessão não encontrada.', 404);
const notify = (user, kind, sid = null) => { if (user != db.me) db.notes.push({id: nid('notes'), user, actor: db.me, kind, sid, ts: now(), seen: 0}); };
const live = () => db.presence.filter(p => p.updated >= now() - LIVE).sort((a, b) => b.updated - a.updated).map(p => ({uid: p.uid, st: p.st, sub: p.sub}));
const validAv = a => { const L = {skin: 5, hair: 5, hc: 6, shirt: 6, acc: 4}; if (!a || typeof a != 'object') return null; const o = {}; for (const k in L) o[k] = Math.max(0, Math.min(L[k] - 1, parseInt(a[k] || 0) || 0)); return o; };
const pub = u => ({id: u.id, h: u.h, name: u.name, course: u.course, bio: u.bio, av: u.av, subj: u.subj, role: u.role, pro: !!u.pro, banned: !!u.banned, private: !!u.private, demo: !!u.demo});
const dropSession = sid => { db.likes = db.likes.filter(l => l.sid != sid); db.comments = db.comments.filter(c => c.sid != sid); db.reports = db.reports.filter(r => r.sid != sid); db.notes = db.notes.filter(n => n.sid != sid); db.sessions = db.sessions.filter(s => s.id != sid); };

function state() {
  const u = me(); if (!u) return {me: null};
  const admin = u.role == 'admin', fol = new Set(db.follows.filter(f => f.a == u.id).map(f => f.b));
  const hidden = new Set(db.users.filter(x => x.private && x.id != u.id && !fol.has(x.id) && !admin).map(x => x.id)), banned = new Set(db.users.filter(x => x.banned).map(x => x.id));
  const since = now() - HIST * DAY;
  const sessions = db.sessions.filter(s => s.ts >= since && !banned.has(s.uid) && !hidden.has(s.uid)).sort((a, b) => b.ts - a.ts).map(s => {
    const lk = db.likes.filter(l => l.sid == s.id);
    return {id: s.id, uid: s.uid, ts: s.ts * 1000, min: s.min, pomo: s.pomo, subj: s.subj, title: s.title, notes: s.uid != u.id && !s.pub ? '' : s.notes, focus: s.focus, pub: s.pub, lk: s.base + lk.length, liked: lk.some(l => l.uid == u.id)};
  });
  const recent = new Set(db.sessions.filter(s => s.ts >= now() - 14 * DAY).map(s => s.id));
  const res = {
    me: u.id, users: db.users.map(pub), follows: db.follows, sessions,
    comments: db.comments.filter(c => recent.has(c.sid)).sort((a, b) => a.ts - b.ts).map(c => ({...c, ts: c.ts * 1000})),
    groups: db.groups.map(g => ({...g, m: db.members.filter(m => m.g == g.id && !banned.has(m.u)).map(m => m.u)})),
    live: live().filter(p => !banned.has(p.uid)),
    notifications: db.notes.filter(n => n.user == u.id).sort((a, b) => b.ts - a.ts).slice(0, 30).map(n => ({...n, ts: n.ts * 1000})),
    mind: db.minds[u.id] || null, now: Date.now()};
  if (admin) res.reports = db.reports.slice().sort((a, b) => b.ts - a.ts).map(r => { const s = db.sessions.find(x => x.id == r.sid) || {}; const c = db.comments.filter(x => x.sid == r.sid && x.uid == s.uid).sort((a, b) => b.ts - a.ts)[0]; return {id: r.id, reason: r.reason, reporter: r.by, uid: s.uid, sid: r.sid, txt: c ? c.t : (s.notes || s.title)}; });
  return res;
}

async function handle(method, url, b) {
  await ready(); b = b || {};
  const p = url.replace(/^\/api\//, '').split('/');
  if (method == 'GET' && p[0] == 'state') return state();
  if (p[0] == 'register') {
    const h = clean(b.username, 20).toLowerCase(), name = clean(b.name, 40), pw = String(b.password || ''), av = validAv(b.avatar);
    if (!h || !/^[a-z0-9._]+$/.test(h)) fail('Usuário deve ter só letras, números, ponto ou _.');
    if (!name) fail('Informe seu nome.'); if (pw.length < 6) fail('A senha precisa de pelo menos 6 caracteres.');
    if (pw != b.confirmation) fail('As senhas não coincidem.'); if (!av) fail('Avatar inválido.');
    if (db.users.some(u => u.h == h)) fail('Esse nome de usuário já existe.');
    const subj = String(b.subjects || '').split(',').map(s => clean(s, 30)).filter(Boolean).slice(0, 8);
    const id = nid('users'); db.users.push({id, h, hash: await hash(pw), name, course: clean(b.course, 60) || 'Estudante', bio: 'Começando agora no StudyRats.', av, subj: subj.length ? subj : ['Estudo geral'], role: 'user', pro: 0, banned: 0, private: 0, demo: 0, created: now()});
    db.me = id; save(); return {ok: true};
  }
  if (p[0] == 'login') {
    const u = db.users.find(x => x.h == clean(b.username, 20).toLowerCase());
    if (!u || u.hash != await hash(String(b.password || ''))) fail('Usuário ou senha incorretos.', 403);
    if (u.banned) fail('Esta conta está suspensa.', 403);
    db.me = u.id; save(); return {ok: true};
  }
  if (p[0] == 'logout') { db.presence = db.presence.filter(x => x.uid != db.me); db.me = null; save(); return {ok: true}; }
  const u = needUser();
  switch (p[0]) {
    case 'follow': {
      const t = +p[1]; if (t == u.id || !db.users.some(x => x.id == t && x.role == 'user')) fail('Usuário inválido.');
      const i = db.follows.findIndex(f => f.a == u.id && f.b == t);
      if (i >= 0) { db.follows.splice(i, 1); save(); return {following: false}; }
      db.follows.push({a: u.id, b: t}); notify(t, 'follow'); save(); return {following: true};
    }
    case 'like': {
      const s = sess(+p[1]), i = db.likes.findIndex(l => l.uid == u.id && l.sid == s.id);
      if (i >= 0) { db.likes.splice(i, 1); save(); return {liked: false}; }
      db.likes.push({uid: u.id, sid: s.id}); notify(s.uid, 'like', s.id); save(); return {liked: true};
    }
    case 'comment': {
      if (method == 'DELETE') { const c = db.comments.find(x => x.id == +p[1]); if (!c || (c.uid != u.id && u.role != 'admin')) fail('Sem permissão.', 403); db.comments = db.comments.filter(x => x.id != c.id); save(); return {ok: true}; }
      const s = sess(+p[1]), t = clean(b.text, 280); if (!t) fail('Comentário inválido.');
      db.comments.push({id: nid('comments'), sid: s.id, uid: u.id, t, ts: now()}); notify(s.uid, 'comment', s.id); save(); return {ok: true};
    }
    case 'session': {
      if (method == 'DELETE') { const s = sess(+p[1]); if (s.uid != u.id && u.role != 'admin') fail('Sem permissão.', 403); dropSession(s.id); save(); return {ok: true}; }
      const min = Math.max(1, Math.min(720, parseInt(b.minutes) || 0)), pomo = Math.max(1, Math.min(48, parseInt(b.pomos) || 1)), focus = Math.max(1, Math.min(5, parseInt(b.focus) || 4));
      const subj = clean(b.subject, 40) || 'Estudo geral', id = nid('sessions');
      db.sessions.push({id, uid: u.id, ts: now(), min, pomo, subj, title: clean(b.title, 80) || 'Sessão de estudo', notes: clean(b.notes, 500), focus, pub: b.public ? 1 : 0, base: 0});
      if (!u.subj.includes(subj)) u.subj = [subj, ...u.subj].slice(0, 8);
      db.presence = db.presence.filter(x => x.uid != u.id); save(); return {id};
    }
    case 'report': { const s = sess(+p[1]); if (!db.reports.some(r => r.sid == s.id && r.by == u.id)) db.reports.push({id: nid('reports'), sid: s.id, by: u.id, reason: clean(b.reason, 60) || 'Outro', ts: now()}); save(); return {ok: true}; }
    case 'presence': {
      db.presence = db.presence.filter(x => x.uid != u.id);
      if (u.role != 'admin' && (b.status == 'focus' || b.status == 'break')) db.presence.push({uid: u.id, st: b.status, sub: clean(b.subject, 40), updated: now()});
      save(); return {live: live()};
    }
    case 'profile': {
      const av = validAv(b.avatar || u.av); if (!av) fail('Avatar inválido.');
      u.av = av; u.name = clean(b.name, 40) || u.name; if ('course' in b) u.course = clean(b.course, 60); if ('bio' in b) u.bio = clean(b.bio, 160); if ('private' in b) u.private = b.private ? 1 : 0;
      save(); return {ok: true};
    }
    case 'password': {
      if (u.hash != await hash(String(b.current || ''))) fail('Senha atual incorreta.');
      const n = String(b.new || ''); if (n.length < 6 || n != b.confirmation) fail('A nova senha precisa ter 6+ caracteres e coincidir com a confirmação.');
      u.hash = await hash(n); save(); return {ok: true};
    }
    case 'groups': {
      if (p[1]) {
        const g = +p[1]; if (!db.groups.some(x => x.id == g)) fail('Grupo não encontrado.', 404);
        if (p[2] == 'join') { if (!db.members.some(m => m.g == g && m.u == u.id)) db.members.push({g, u: u.id}); }
        else if (p[2] == 'leave') db.members = db.members.filter(m => !(m.g == g && m.u == u.id)); else fail('Ação inválida.');
        save(); return {ok: true};
      }
      const name = clean(b.name, 40); if (!name) fail('Dê um nome ao grupo.');
      const id = nid('groups'); db.groups.push({id, name, desc: clean(b.desc, 120) || 'Grupo de estudos', goal: Math.max(1, Math.min(1000, parseInt(b.goal) || 40)), owner: u.id}); db.members.push({g: id, u: u.id}); save(); return {id};
    }
    case 'pro': u.pro = b.on ? 1 : 0; save(); return {ok: true};
    case 'mind': if (!b.data || typeof b.data != 'object') fail('Mapa inválido.'); db.minds[u.id] = b.data; save(); return {ok: true};
    case 'notifications': db.notes.forEach(n => { if (n.user == u.id) n.seen = 1; }); save(); return {ok: true};
    case 'admin': {
      needAdmin();
      if (p[1] == 'report') { const r = db.reports.find(x => x.id == +p[2]) || fail('Denúncia não encontrada.', 404); if (b.action == 'remove') dropSession(r.sid); else db.reports = db.reports.filter(x => x.id != r.id); save(); return {ok: true}; }
      const t = db.users.find(x => x.id == +p[2] && x.role == 'user') || fail('Usuário inválido.');
      if (p[1] == 'pro') t.pro = t.pro ? 0 : 1; else if (p[1] == 'ban') t.banned = t.banned ? 0 : 1; else fail('Ação inválida.');
      save(); return {ok: true};
    }
  }
  fail('Rota não encontrada.', 404);
}
window.StudyRatsMock = {handle, reset: async () => { localStorage.removeItem(KEY); db = null; await ready(); }};
})();
