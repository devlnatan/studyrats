# StudyRats - CS50x final project by Luciano Natan.
# AI assistance: parts of this code were written with help from Claude (Anthropic), as allowed by CS50's final project policy.

import json
import os
import random
import secrets
import sqlite3
import time
from functools import wraps

from flask import Flask, g, jsonify, render_template, request, session
from werkzeug.security import check_password_hash, generate_password_hash

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "studyrats.db")
KEY_PATH = os.path.join(BASE_DIR, ".secret_key")
DAY = 86400
LIVE_WINDOW = 90
HISTORY_DAYS = 400

app = Flask(__name__)


def load_secret_key():
    if os.path.exists(KEY_PATH):
        with open(KEY_PATH) as file:
            return file.read().strip()
    key = secrets.token_hex(32)
    with open(KEY_PATH, "w") as file:
        file.write(key)
    return key


app.config["SECRET_KEY"] = load_secret_key()
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["PERMANENT_SESSION_LIFETIME"] = 30 * DAY

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    hash TEXT NOT NULL,
    name TEXT NOT NULL,
    course TEXT NOT NULL DEFAULT '',
    bio TEXT NOT NULL DEFAULT '',
    avatar TEXT NOT NULL,
    subjects TEXT NOT NULL DEFAULT '[]',
    role TEXT NOT NULL DEFAULT 'user',
    pro INTEGER NOT NULL DEFAULT 0,
    banned INTEGER NOT NULL DEFAULT 0,
    private INTEGER NOT NULL DEFAULT 0,
    demo INTEGER NOT NULL DEFAULT 0,
    created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS follows (
    follower_id INTEGER NOT NULL REFERENCES users(id),
    followee_id INTEGER NOT NULL REFERENCES users(id),
    PRIMARY KEY (follower_id, followee_id)
);
CREATE TABLE IF NOT EXISTS study_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    ts INTEGER NOT NULL,
    minutes INTEGER NOT NULL,
    pomos INTEGER NOT NULL,
    subject TEXT NOT NULL,
    title TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    focus INTEGER NOT NULL DEFAULT 4,
    public INTEGER NOT NULL DEFAULT 1,
    base_likes INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_sessions_user_ts ON study_sessions(user_id, ts);
CREATE TABLE IF NOT EXISTS likes (
    user_id INTEGER NOT NULL REFERENCES users(id),
    session_id INTEGER NOT NULL REFERENCES study_sessions(id),
    PRIMARY KEY (user_id, session_id)
);
CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES study_sessions(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    text TEXT NOT NULL,
    ts INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS study_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    goal INTEGER NOT NULL DEFAULT 40,
    owner_id INTEGER NOT NULL REFERENCES users(id),
    created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS memberships (
    group_id INTEGER NOT NULL REFERENCES study_groups(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    PRIMARY KEY (group_id, user_id)
);
CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES study_sessions(id),
    reporter_id INTEGER NOT NULL REFERENCES users(id),
    reason TEXT NOT NULL,
    ts INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS presence (
    user_id INTEGER PRIMARY KEY REFERENCES users(id),
    status TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT '',
    updated INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS mind_maps (
    user_id INTEGER PRIMARY KEY REFERENCES users(id),
    data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    actor_id INTEGER NOT NULL REFERENCES users(id),
    kind TEXT NOT NULL,
    session_id INTEGER,
    ts INTEGER NOT NULL,
    seen INTEGER NOT NULL DEFAULT 0
);
"""


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys = ON")
    return g.db


@app.teardown_appcontext
def close_db(error):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def query(sql, *args):
    return [dict(row) for row in get_db().execute(sql, args).fetchall()]


def execute(sql, *args):
    db = get_db()
    cursor = db.execute(sql, args)
    db.commit()
    return cursor.lastrowid


def now():
    return int(time.time())


DEMO_USERS = [
    ("marina.med", "Marina Costa", "Medicina · Unex", "Residência é logo ali.",
     {"skin": 1, "hair": 1, "hc": 1, "shirt": 1, "acc": 0},
     ["Anatomia", "Fisiologia", "Farmacologia", "Bioquímica"], 0.93, 1),
    ("rafa.dev", "Rafael Souza", "Eng. da Computação · UEFS", "Café, cálculo e código.",
     {"skin": 3, "hair": 2, "hc": 0, "shirt": 2, "acc": 2},
     ["Cálculo II", "Algoritmos", "Física III", "Circuitos"], 0.8, 0),
    ("bia.pp", "Beatriz Lima", "Publicidade e Propaganda · Unef", "Criativa, mas com cronograma.",
     {"skin": 0, "hair": 3, "hc": 3, "shirt": 3, "acc": 1},
     ["Semiótica", "Redação Publicitária", "Fotografia", "Marketing"], 0.6, 0),
    ("caio.dir", "Caio Mendes", "Direito · UEFS", "Rumo à OAB.",
     {"skin": 4, "hair": 4, "hc": 0, "shirt": 5, "acc": 3},
     ["Constitucional", "Processo Civil", "Penal"], 0.74, 0),
    ("ju.andrade", "Júlia Andrade", "Eng. da Computação · UEFS", "Maratona de programação 2027.",
     {"skin": 1, "hair": 1, "hc": 4, "shirt": 4, "acc": 0},
     ["Algoritmos", "Cálculo II", "POO", "Sistemas Digitais"], 0.85, 1),
]

TITLE_PREFIXES = ["Revisão de", "Lista de exercícios de", "Resumo de", "Flashcards de", "Simulado de", "Leitura de"]
NOTES = [
    "Rendeu demais hoje, celular em outro cômodo.",
    "Travei no começo, mas engatou no segundo pomodoro.",
    "Fechei o capítulo inteiro.",
    "Amanhã continuo de onde parei.",
    "Café e lo-fi, foco total.",
    "Errei 3 questões, revisar depois.",
    "Sala cheia hoje, deu gás.",
    "",
    "",
]
SEED_COMMENTS = ["Que constância!", "Bora, amanhã eu te passo no ranking", "Me chama pra sala amanhã",
                 "Esse conteúdo é pesado, mandou bem", "Monstro!"]


def midnight(ts):
    local = time.localtime(ts)
    return int(time.mktime((local.tm_year, local.tm_mon, local.tm_mday, 0, 0, 0, 0, 0, -1)))


def seed_history(db, user_id, subjects, consistency, rng):
    today = midnight(now())
    rows = []
    for day in range(HISTORY_DAYS):
        if rng.random() > consistency:
            continue
        for _ in range(1 + int(rng.random() * 2.4)):
            pomos = 1 + int(rng.random() * 4)
            subject = rng.choice(subjects)
            ts = today - day * DAY + (7 + int(rng.random() * 15)) * 3600 + int(rng.random() * 60) * 60
            if ts >= now():
                continue
            rows.append((user_id, ts, pomos * 25, pomos, subject, f"{rng.choice(TITLE_PREFIXES)} {subject}",
                         rng.choice(NOTES), 3 + int(rng.random() * 3), 1, int(rng.random() * 16)))
    db.executemany(
        "INSERT INTO study_sessions (user_id, ts, minutes, pomos, subject, title, notes, focus, public, base_likes) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", rows)


def seed(db):
    rng = random.Random(2027)
    created = now() - 300 * DAY

    def add_user(username, password, name, course, bio, avatar, subjects, role="user", pro=0, demo=0):
        cursor = db.execute(
            "INSERT INTO users (username, hash, name, course, bio, avatar, subjects, role, pro, demo, created) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (username, generate_password_hash(password), name, course, bio, json.dumps(avatar),
             json.dumps(subjects, ensure_ascii=False), role, pro, demo, created))
        return cursor.lastrowid

    admin = add_user("admin", "admin123", "Administrador", "Equipe StudyRats", "Conta de administração da plataforma.",
                     {"skin": 2, "hair": 0, "hc": 0, "shirt": 5, "acc": 1}, [], role="admin")
    luciano = add_user("luciano", "studyrats123", "Luciano Natan", "Sistemas de Informação · IFBA",
                       "Construindo o StudyRats e estudando no caminho.",
                       {"skin": 2, "hair": 0, "hc": 0, "shirt": 0, "acc": 2},
                       ["Banco de Dados", "Eng. de Software", "Inovação", "Estruturas de Dados", "Redes"])
    seed_history(db, luciano, ["Banco de Dados", "Eng. de Software", "Inovação", "Estruturas de Dados", "Redes"],
                 0.68, rng)

    ids = {}
    for username, name, course, bio, avatar, subjects, consistency, pro in DEMO_USERS:
        uid = add_user(username, secrets.token_hex(8), name, course, bio, avatar, subjects, pro=pro, demo=1)
        ids[username] = uid
        seed_history(db, uid, subjects, consistency, rng)

    follows = {
        luciano: ["marina.med", "rafa.dev", "bia.pp", "ju.andrade"],
        ids["marina.med"]: ["bia.pp"], ids["rafa.dev"]: ["ju.andrade", "marina.med"],
        ids["bia.pp"]: ["marina.med"], ids["caio.dir"]: ["marina.med", "rafa.dev"],
        ids["ju.andrade"]: ["rafa.dev"],
    }
    for follower, names in follows.items():
        for username in names:
            db.execute("INSERT INTO follows VALUES (?, ?)", (follower, ids[username]))
    for username in ["marina.med", "rafa.dev", "bia.pp", "ju.andrade"]:
        db.execute("INSERT INTO follows VALUES (?, ?)", (ids[username], luciano))

    groups = [
        ("UEFS Computeiros", "Galera de Computação de Feira de Santana", 60, ids["rafa.dev"],
         [ids["rafa.dev"], ids["ju.andrade"], luciano]),
        ("Medicina Unex 2027", "Rumo ao internato, sem pular revisão", 120, ids["marina.med"],
         [ids["marina.med"], ids["bia.pp"]]),
        ("Concurseiros FSA", "Edital na mão e foco no plano", 80, ids["caio.dir"],
         [ids["caio.dir"], ids["marina.med"]]),
    ]
    for name, description, goal, owner, members in groups:
        gid = db.execute("INSERT INTO study_groups (name, description, goal, owner_id, created) VALUES (?, ?, ?, ?, ?)",
                         (name, description, goal, owner, created)).lastrowid
        db.executemany("INSERT INTO memberships VALUES (?, ?)", [(gid, m) for m in members])

    recent = db.execute("SELECT id, user_id FROM study_sessions WHERE ts > ?", (now() - 4 * DAY,)).fetchall()
    people = [luciano] + list(ids.values())
    for session_id, owner in recent:
        if rng.random() < 0.4:
            author = rng.choice([p for p in people if p != owner])
            db.execute("INSERT INTO comments (session_id, user_id, text, ts) VALUES (?, ?, ?, ?)",
                       (session_id, author, rng.choice(SEED_COMMENTS), now() - int(rng.random() * DAY)))

    spam = db.execute("SELECT id FROM study_sessions WHERE user_id = ? ORDER BY ts DESC LIMIT 1",
                      (ids["caio.dir"],)).fetchone()[0]
    db.execute("INSERT INTO comments (session_id, user_id, text, ts) VALUES (?, ?, ?, ?)",
               (spam, ids["caio.dir"], "Vendo resumos prontos, chama no privado!!!", now() - 3600))
    db.execute("INSERT INTO reports (session_id, reporter_id, reason, ts) VALUES (?, ?, ?, ?)",
               (spam, ids["rafa.dev"], "Spam", now() - 3000))

    forever = 4102444800
    live = [("marina.med", "focus", "Farmacologia"), ("rafa.dev", "focus", "Cálculo II"),
            ("ju.andrade", "break", "Algoritmos"), ("caio.dir", "focus", "Constitucional"),
            ("bia.pp", "focus", "Semiótica")]
    for username, status, subject in live:
        db.execute("INSERT INTO presence VALUES (?, ?, ?, ?)", (ids[username], status, subject, forever))
    db.execute("INSERT INTO notifications (user_id, actor_id, kind, session_id, ts) VALUES (?, ?, 'follow', NULL, ?)",
               (luciano, ids["ju.andrade"], now() - 7200))
    db.commit()


def init_db():
    fresh = not os.path.exists(DB_PATH)
    db = sqlite3.connect(DB_PATH)
    db.executescript(SCHEMA)
    if fresh or not db.execute("SELECT COUNT(*) FROM users").fetchone()[0]:
        seed(db)
    db.close()


def current_user():
    uid = session.get("user_id")
    if not uid:
        return None
    rows = query("SELECT * FROM users WHERE id = ?", uid)
    if not rows or rows[0]["banned"]:
        session.clear()
        return None
    return rows[0]


def login_required(view):
    @wraps(view)
    def wrapper(*args, **kwargs):
        user = current_user()
        if user is None:
            return jsonify(error="Faça login para continuar."), 401
        g.user = user
        return view(*args, **kwargs)
    return wrapper


def admin_required(view):
    @wraps(view)
    @login_required
    def wrapper(*args, **kwargs):
        if g.user["role"] != "admin":
            return jsonify(error="Apenas administradores."), 403
        return view(*args, **kwargs)
    return wrapper


def payload():
    return request.get_json(silent=True) or {}


def clean(value, limit):
    return str(value or "").strip()[:limit]


def valid_avatar(avatar):
    limits = {"skin": 5, "hair": 5, "hc": 6, "shirt": 6, "acc": 4}
    try:
        return {key: max(0, min(top - 1, int(avatar.get(key, 0)))) for key, top in limits.items()}
    except (AttributeError, TypeError, ValueError):
        return None


def public_user(row):
    return {
        "id": row["id"], "h": row["username"], "name": row["name"], "course": row["course"], "bio": row["bio"],
        "av": json.loads(row["avatar"]), "subj": json.loads(row["subjects"]), "role": row["role"],
        "pro": bool(row["pro"]), "banned": bool(row["banned"]), "private": bool(row["private"]),
        "demo": bool(row["demo"]),
    }


def notify(user_id, kind, session_id=None):
    if user_id != g.user["id"]:
        execute("INSERT INTO notifications (user_id, actor_id, kind, session_id, ts) VALUES (?, ?, ?, ?, ?)",
                user_id, g.user["id"], kind, session_id, now())


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/register", methods=["POST"])
def register():
    data = payload()
    username = clean(data.get("username"), 20).lower()
    name = clean(data.get("name"), 40)
    password = str(data.get("password") or "")
    avatar = valid_avatar(data.get("avatar") or {})
    if not username or not username.replace(".", "").replace("_", "").isalnum():
        return jsonify(error="Usuário deve ter só letras, números, ponto ou _."), 400
    if not name:
        return jsonify(error="Informe seu nome."), 400
    if len(password) < 6:
        return jsonify(error="A senha precisa de pelo menos 6 caracteres."), 400
    if password != data.get("confirmation"):
        return jsonify(error="As senhas não coincidem."), 400
    if avatar is None:
        return jsonify(error="Avatar inválido."), 400
    if query("SELECT id FROM users WHERE username = ?", username):
        return jsonify(error="Esse nome de usuário já existe."), 400
    subjects = [s for s in (clean(x, 30) for x in str(data.get("subjects") or "").split(",")) if s][:8]
    uid = execute(
        "INSERT INTO users (username, hash, name, course, bio, avatar, subjects, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        username, generate_password_hash(password), name, clean(data.get("course"), 60) or "Estudante",
        "Começando agora no StudyRats.", json.dumps(avatar), json.dumps(subjects or ["Estudo geral"], ensure_ascii=False),
        now())
    session.clear()
    session.permanent = True
    session["user_id"] = uid
    return jsonify(ok=True)


@app.route("/api/login", methods=["POST"])
def login():
    data = payload()
    rows = query("SELECT * FROM users WHERE username = ?", clean(data.get("username"), 20).lower())
    if not rows or not check_password_hash(rows[0]["hash"], str(data.get("password") or "")):
        return jsonify(error="Usuário ou senha incorretos."), 403
    if rows[0]["banned"]:
        return jsonify(error="Esta conta está suspensa."), 403
    session.clear()
    session.permanent = True
    session["user_id"] = rows[0]["id"]
    return jsonify(ok=True)


@app.route("/api/logout", methods=["POST"])
def logout():
    uid = session.get("user_id")
    if uid:
        execute("DELETE FROM presence WHERE user_id = ?", uid)
    session.clear()
    return jsonify(ok=True)


@app.route("/api/state")
def state():
    user = current_user()
    if user is None:
        return jsonify(me=None)
    me = user["id"]
    admin = user["role"] == "admin"
    users = query("SELECT * FROM users ORDER BY id")
    follows = query("SELECT follower_id AS a, followee_id AS b FROM follows")
    following = {f["b"] for f in follows if f["a"] == me}
    hidden = {u["id"] for u in users if u["private"] and u["id"] != me and u["id"] not in following and not admin}
    banned = {u["id"] for u in users if u["banned"]}
    since = now() - HISTORY_DAYS * DAY
    sessions = [s for s in query(
        "SELECT id, user_id AS uid, ts, minutes AS min, pomos AS pomo, subject AS subj, title, notes, focus, "
        "public AS pub, base_likes FROM study_sessions WHERE ts >= ? ORDER BY ts DESC", since)
        if s["uid"] not in banned and (s["uid"] not in hidden)]
    like_counts = {r["session_id"]: r["n"] for r in query("SELECT session_id, COUNT(*) AS n FROM likes GROUP BY session_id")}
    my_likes = {r["session_id"] for r in query("SELECT session_id FROM likes WHERE user_id = ?", me)}
    for s in sessions:
        s["lk"] = s.pop("base_likes") + like_counts.get(s["id"], 0)
        s["liked"] = s["id"] in my_likes
        s["ts"] *= 1000
        if s["uid"] != me and not s["pub"]:
            s["notes"] = ""
    recent = now() - 14 * DAY
    comments = query("SELECT c.id, c.session_id AS sid, c.user_id AS uid, c.text AS t, c.ts * 1000 AS ts FROM comments c "
                     "JOIN study_sessions s ON s.id = c.session_id WHERE s.ts >= ? ORDER BY c.ts", recent)
    groups = query("SELECT id, name, description AS \"desc\", goal, owner_id AS owner FROM study_groups ORDER BY id")
    members = query("SELECT group_id, user_id FROM memberships")
    for group in groups:
        group["m"] = [m["user_id"] for m in members if m["group_id"] == group["id"] and m["user_id"] not in banned]
    live = query("SELECT user_id AS uid, status AS st, subject AS sub FROM presence WHERE updated >= ? ORDER BY updated DESC",
                 now() - LIVE_WINDOW)
    live = [p for p in live if p["uid"] not in banned]
    notes = query("SELECT id, actor_id AS actor, kind, session_id AS sid, ts * 1000 AS ts, seen FROM notifications "
                  "WHERE user_id = ? ORDER BY ts DESC LIMIT 30", me)
    mind = query("SELECT data FROM mind_maps WHERE user_id = ?", me)
    result = {
        "me": me,
        "users": [public_user(u) for u in users],
        "follows": follows,
        "sessions": sessions,
        "comments": comments,
        "groups": groups,
        "live": live,
        "notifications": notes,
        "mind": json.loads(mind[0]["data"]) if mind else None,
        "now": now() * 1000,
    }
    if admin:
        result["reports"] = query(
            "SELECT r.id, r.reason, r.reporter_id AS reporter, s.user_id AS uid, s.id AS sid, s.title, s.notes FROM reports r "
            "JOIN study_sessions s ON s.id = r.session_id ORDER BY r.ts DESC")
        for report in result["reports"]:
            last = query("SELECT text FROM comments WHERE session_id = ? AND user_id = ? ORDER BY ts DESC LIMIT 1",
                         report["sid"], report["uid"])
            report["txt"] = last[0]["text"] if last else (report["notes"] or report["title"])
    return jsonify(result)


@app.route("/api/follow/<int:uid>", methods=["POST"])
@login_required
def follow(uid):
    if uid == g.user["id"] or not query("SELECT id FROM users WHERE id = ? AND role = 'user'", uid):
        return jsonify(error="Usuário inválido."), 400
    if query("SELECT 1 FROM follows WHERE follower_id = ? AND followee_id = ?", g.user["id"], uid):
        execute("DELETE FROM follows WHERE follower_id = ? AND followee_id = ?", g.user["id"], uid)
        return jsonify(following=False)
    execute("INSERT INTO follows VALUES (?, ?)", g.user["id"], uid)
    notify(uid, "follow")
    return jsonify(following=True)


def visible_session(sid):
    rows = query("SELECT * FROM study_sessions WHERE id = ?", sid)
    return rows[0] if rows else None


@app.route("/api/like/<int:sid>", methods=["POST"])
@login_required
def like(sid):
    target = visible_session(sid)
    if target is None:
        return jsonify(error="Sessão não encontrada."), 404
    if query("SELECT 1 FROM likes WHERE user_id = ? AND session_id = ?", g.user["id"], sid):
        execute("DELETE FROM likes WHERE user_id = ? AND session_id = ?", g.user["id"], sid)
        return jsonify(liked=False)
    execute("INSERT INTO likes VALUES (?, ?)", g.user["id"], sid)
    notify(target["user_id"], "like", sid)
    return jsonify(liked=True)


@app.route("/api/comment/<int:sid>", methods=["POST"])
@login_required
def comment(sid):
    target = visible_session(sid)
    text = clean(payload().get("text"), 280)
    if target is None or not text:
        return jsonify(error="Comentário inválido."), 400
    execute("INSERT INTO comments (session_id, user_id, text, ts) VALUES (?, ?, ?, ?)", sid, g.user["id"], text, now())
    notify(target["user_id"], "comment", sid)
    return jsonify(ok=True)


@app.route("/api/comment/<int:cid>", methods=["DELETE"])
@login_required
def delete_comment(cid):
    rows = query("SELECT user_id FROM comments WHERE id = ?", cid)
    if not rows or (rows[0]["user_id"] != g.user["id"] and g.user["role"] != "admin"):
        return jsonify(error="Sem permissão."), 403
    execute("DELETE FROM comments WHERE id = ?", cid)
    return jsonify(ok=True)


@app.route("/api/session", methods=["POST"])
@login_required
def save_session():
    data = payload()
    try:
        minutes = max(1, min(720, int(data.get("minutes"))))
        pomos = max(1, min(48, int(data.get("pomos"))))
        focus = max(1, min(5, int(data.get("focus"))))
    except (TypeError, ValueError):
        return jsonify(error="Dados da sessão inválidos."), 400
    subject = clean(data.get("subject"), 40) or "Estudo geral"
    sid = execute(
        "INSERT INTO study_sessions (user_id, ts, minutes, pomos, subject, title, notes, focus, public) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        g.user["id"], now(), minutes, pomos, subject, clean(data.get("title"), 80) or "Sessão de estudo",
        clean(data.get("notes"), 500), focus, 1 if data.get("public") else 0)
    subjects = json.loads(g.user["subjects"])
    if subject not in subjects:
        execute("UPDATE users SET subjects = ? WHERE id = ?",
                json.dumps(([subject] + subjects)[:8], ensure_ascii=False), g.user["id"])
    execute("DELETE FROM presence WHERE user_id = ?", g.user["id"])
    return jsonify(id=sid)


@app.route("/api/session/<int:sid>", methods=["DELETE"])
@login_required
def delete_session(sid):
    target = visible_session(sid)
    if target is None or (target["user_id"] != g.user["id"] and g.user["role"] != "admin"):
        return jsonify(error="Sem permissão."), 403
    db = get_db()
    for table in ("likes", "comments", "reports", "notifications"):
        db.execute(f"DELETE FROM {table} WHERE session_id = ?", (sid,))
    db.execute("DELETE FROM study_sessions WHERE id = ?", (sid,))
    db.commit()
    return jsonify(ok=True)


@app.route("/api/report/<int:sid>", methods=["POST"])
@login_required
def report(sid):
    reason = clean(payload().get("reason"), 60) or "Outro"
    if visible_session(sid) is None:
        return jsonify(error="Sessão não encontrada."), 404
    if not query("SELECT 1 FROM reports WHERE session_id = ? AND reporter_id = ?", sid, g.user["id"]):
        execute("INSERT INTO reports (session_id, reporter_id, reason, ts) VALUES (?, ?, ?, ?)",
                sid, g.user["id"], reason, now())
    return jsonify(ok=True)


@app.route("/api/presence", methods=["POST"])
@login_required
def presence():
    data = payload()
    status = data.get("status")
    if g.user["role"] == "admin" or status not in ("focus", "break"):
        execute("DELETE FROM presence WHERE user_id = ?", g.user["id"])
    else:
        execute("INSERT INTO presence VALUES (?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET status = excluded.status, "
                "subject = excluded.subject, updated = excluded.updated",
                g.user["id"], status, clean(data.get("subject"), 40), now())
    live = query("SELECT user_id AS uid, status AS st, subject AS sub FROM presence WHERE updated >= ? ORDER BY updated DESC",
                 now() - LIVE_WINDOW)
    return jsonify(live=live)


@app.route("/api/profile", methods=["POST"])
@login_required
def profile():
    data = payload()
    avatar = valid_avatar(data.get("avatar") or json.loads(g.user["avatar"]))
    name = clean(data.get("name"), 40) or g.user["name"]
    if avatar is None:
        return jsonify(error="Avatar inválido."), 400
    execute("UPDATE users SET name = ?, course = ?, bio = ?, avatar = ?, private = ? WHERE id = ?",
            name, clean(data.get("course", g.user["course"]), 60), clean(data.get("bio", g.user["bio"]), 160),
            json.dumps(avatar), 1 if data.get("private", g.user["private"]) else 0, g.user["id"])
    return jsonify(ok=True)


@app.route("/api/password", methods=["POST"])
@login_required
def change_password():
    data = payload()
    if not check_password_hash(g.user["hash"], str(data.get("current") or "")):
        return jsonify(error="Senha atual incorreta."), 400
    new = str(data.get("new") or "")
    if len(new) < 6 or new != data.get("confirmation"):
        return jsonify(error="A nova senha precisa ter 6+ caracteres e coincidir com a confirmação."), 400
    execute("UPDATE users SET hash = ? WHERE id = ?", generate_password_hash(new), g.user["id"])
    return jsonify(ok=True)


@app.route("/api/groups", methods=["POST"])
@login_required
def create_group():
    data = payload()
    name = clean(data.get("name"), 40)
    if not name:
        return jsonify(error="Dê um nome ao grupo."), 400
    try:
        goal = max(1, min(1000, int(data.get("goal") or 40)))
    except ValueError:
        goal = 40
    gid = execute("INSERT INTO study_groups (name, description, goal, owner_id, created) VALUES (?, ?, ?, ?, ?)",
                  name, clean(data.get("desc"), 120) or "Grupo de estudos", goal, g.user["id"], now())
    execute("INSERT INTO memberships VALUES (?, ?)", gid, g.user["id"])
    return jsonify(id=gid)


@app.route("/api/groups/<int:gid>/<action>", methods=["POST"])
@login_required
def group_membership(gid, action):
    if not query("SELECT id FROM study_groups WHERE id = ?", gid):
        return jsonify(error="Grupo não encontrado."), 404
    if action == "join":
        execute("INSERT OR IGNORE INTO memberships VALUES (?, ?)", gid, g.user["id"])
    elif action == "leave":
        execute("DELETE FROM memberships WHERE group_id = ? AND user_id = ?", gid, g.user["id"])
    else:
        return jsonify(error="Ação inválida."), 400
    return jsonify(ok=True)


@app.route("/api/pro", methods=["POST"])
@login_required
def toggle_pro():
    execute("UPDATE users SET pro = ? WHERE id = ?", 1 if payload().get("on") else 0, g.user["id"])
    return jsonify(ok=True)


@app.route("/api/mind", methods=["POST"])
@login_required
def save_mind():
    data = payload().get("data")
    text = json.dumps(data, ensure_ascii=False)
    if not isinstance(data, dict) or len(text) > 50000:
        return jsonify(error="Mapa inválido."), 400
    execute("INSERT INTO mind_maps VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data",
            g.user["id"], text)
    return jsonify(ok=True)


@app.route("/api/notifications/read", methods=["POST"])
@login_required
def read_notifications():
    execute("UPDATE notifications SET seen = 1 WHERE user_id = ?", g.user["id"])
    return jsonify(ok=True)


@app.route("/api/admin/<action>/<int:uid>", methods=["POST"])
@admin_required
def admin_user(action, uid):
    rows = query("SELECT * FROM users WHERE id = ? AND role = 'user'", uid)
    if not rows:
        return jsonify(error="Usuário inválido."), 400
    if action == "pro":
        execute("UPDATE users SET pro = ? WHERE id = ?", 0 if rows[0]["pro"] else 1, uid)
    elif action == "ban":
        execute("UPDATE users SET banned = ? WHERE id = ?", 0 if rows[0]["banned"] else 1, uid)
    else:
        return jsonify(error="Ação inválida."), 400
    return jsonify(ok=True)


@app.route("/api/admin/report/<int:rid>", methods=["POST"])
@admin_required
def admin_report(rid):
    rows = query("SELECT * FROM reports WHERE id = ?", rid)
    if not rows:
        return jsonify(error="Denúncia não encontrada."), 404
    if payload().get("action") == "remove":
        sid = rows[0]["session_id"]
        db = get_db()
        for table in ("likes", "comments", "reports", "notifications"):
            db.execute(f"DELETE FROM {table} WHERE session_id = ?", (sid,))
        db.execute("DELETE FROM study_sessions WHERE id = ?", (sid,))
        db.commit()
    else:
        execute("DELETE FROM reports WHERE id = ?", rid)
    return jsonify(ok=True)


init_db()

if __name__ == "__main__":
    app.run(debug=False)
