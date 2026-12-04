require("dotenv").config({ quiet: true });

const fs = require("fs");
const path = require("path");
const http = require("http");
const express = require("express");
const cookieParser = require("cookie-parser");
const { Server } = require("socket.io");

const auth = require("./src/auth");
const store = require("./src/store");
const { validateJoin, cleanMessage } = require("./src/validate");

const PROFILE_PATH = path.join(__dirname, "content", "profile.js");
const PORT = Number(process.env.PORT) || 3000;
const IMAGES_DIR = path.join(__dirname, "public", "images");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 1e5 });

if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.disable("x-powered-by");

app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  });
  next();
});
app.use(express.static(path.join(__dirname, "public"), { maxAge: "1h" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser(auth.SECRET));

// ── Helpers available in every page ─────────────────────────
function loadProfile() {
  // Re-read on each request so edits to content/profile.js show up after a refresh.
  delete require.cache[require.resolve(PROFILE_PATH)];
  return require(PROFILE_PATH);
}

function ageFrom(isoDate) {
  const b = new Date(isoDate);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age;
}

// Use your own image if it exists in public/images/, else the built-in sketch.
function img(name) {
  for (const ext of ["webp", "png", "jpg", "jpeg"]) {
    if (fs.existsSync(path.join(IMAGES_DIR, `${name}.${ext}`))) return `/images/${name}.${ext}`;
  }
  return `/images/fallback/${name}.svg`;
}
const hasOwnImage = (name) => !img(name).includes("/fallback/");

app.use((req, res, next) => {
  const p = loadProfile();
  res.locals.p = p;
  res.locals.age = ageFrom(p.born);
  res.locals.img = img;
  res.locals.hasOwnImage = hasOwnImage;
  res.locals.path = req.path;
  res.locals.isOwner = auth.isOwnerReq(req);
  res.locals.year = new Date().getFullYear();
  next();
});

// ── Pages ───────────────────────────────────────────────────
const pages = [
  ["/", "index", "Home"],
  ["/about", "about", "Who I Am"],
  ["/skills", "skills", "My Skills"],
  ["/projects", "projects", "Projects"],
  ["/goal", "goal", "My Future Goal"],
  ["/now", "now", "Now"],
  ["/chat", "chat", "Recruiter Chat"],
];
for (const [route, view, title] of pages) {
  app.get(route, (req, res) => res.render(view, { title }));
}

app.get("/resume", (req, res) => {
  const url = res.locals.p.links.resume;
  if (url) return res.redirect(url);
  res.status(404).render("404", { title: "Resume coming soon", message: "The resume link hasn't been added yet. Ask Jawad for it in the chat room." });
});

// ── Chat sign-up (format checks only, no OTP yet) ───────────
app.post("/api/join", (req, res) => {
  const { ok, errors, data } = validateJoin(req.body);
  if (!ok) return res.status(400).json({ ok: false, errors });
  const user = store.createUser(data);
  io.to("owners").emit("user:new", ownerView(user));
  res.json({ ok: true, token: user.token });
});

// ── Admin / owner ───────────────────────────────────────────
const loginAttempts = new Map(); // ip -> [timestamps]
function tooManyAttempts(ip) {
  const now = Date.now();
  const list = (loginAttempts.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  loginAttempts.set(ip, list);
  return list.length >= 5;
}

app.get("/admin/login", (req, res) => {
  if (res.locals.isOwner) return res.redirect("/admin");
  res.render("admin-login", { title: "Owner login", error: null });
});

app.post("/admin/login", (req, res) => {
  const ip = req.ip;
  if (tooManyAttempts(ip)) {
    return res.status(429).render("admin-login", { title: "Owner login", error: "Too many tries. Wait 10 minutes and try again." });
  }
  if (!auth.passwordMatches(req.body.password)) {
    loginAttempts.get(ip).push(Date.now());
    return res.status(401).render("admin-login", { title: "Owner login", error: "Wrong password." });
  }
  loginAttempts.delete(ip);
  auth.setOwnerCookie(res);
  res.redirect("/admin");
});

app.post("/admin/logout", (req, res) => {
  auth.clearOwnerCookie(res);
  res.redirect("/");
});

app.get("/admin", auth.requireOwner, (req, res) => res.render("admin", { title: "Owner dashboard" }));

app.get("/admin/recruiters.csv", auth.requireOwner, (req, res) => {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
  const rows = [["Name", "Company", "Email", "Phone", "Hiring for", "Joined", "Last seen", "Banned"]];
  for (const u of store.listUsers()) rows.push([u.name, u.company, u.email, u.phone, u.hiringFor, u.createdAt, u.lastSeen, u.banned ? "yes" : "no"]);
  res.set("Content-Type", "text/csv; charset=utf-8");
  res.set("Content-Disposition", 'attachment; filename="recruiters.csv"');
  res.send(rows.map((r) => r.map(esc).join(",")).join("\n"));
});

app.use((req, res) => res.status(404).render("404", { title: "Page not found", message: null }));

// ── Real-time chat ──────────────────────────────────────────
const publicView = (u) => ({ id: u.id, name: u.name, company: u.company });
const ownerView = (u) => ({
  id: u.id, name: u.name, company: u.company, email: u.email, phone: u.phone,
  hiringFor: u.hiringFor, createdAt: u.createdAt, lastSeen: u.lastSeen, banned: u.banned,
});

const online = new Map(); // userId -> number of open sockets
let ownersOnline = 0;

function presence() {
  const users = [...online.keys()].map(store.getUser).filter(Boolean).map(publicView);
  return { ownerOnline: ownersOnline > 0, users };
}
const broadcastPresence = () => io.emit("presence", presence());

io.use((socket, next) => {
  const { token, mode } = socket.handshake.auth || {};
  if (mode === "owner") {
    if (auth.isOwnerHandshake(socket.handshake.headers.cookie)) {
      socket.data.owner = true;
      return next();
    }
    return next(new Error("not-owner"));
  }
  const user = store.getUserByToken(token);
  if (!user) return next(new Error("unknown-user"));
  if (user.banned) return next(new Error("banned"));
  socket.data.user = user;
  next();
});

io.on("connection", (socket) => {
  const isOwner = !!socket.data.owner;
  const user = socket.data.user;
  const p = loadProfile();
  const ownerIdentity = { userId: "owner", name: p.shortName, company: "Owner" };

  // Simple flood protection: max 6 messages per 8 seconds per connection.
  const sent = [];
  const allowed = () => {
    const now = Date.now();
    while (sent.length && now - sent[0] > 8000) sent.shift();
    if (sent.length >= 6) return false;
    sent.push(now);
    return true;
  };

  socket.join("common");

  if (isOwner) {
    socket.join("owners");
    ownersOnline++;
    const users = store.listUsers().map((u) => {
      const thread = store.messagesFor(`dm:${u.id}`, 1);
      return { ...ownerView(u), lastDm: thread[0] || null };
    });
    socket.emit("init", { role: "owner", common: store.messagesFor("common"), users, presence: presence() });
  } else {
    socket.join(`dm:${user.id}`);
    socket.join(`user:${user.id}`);
    online.set(user.id, (online.get(user.id) || 0) + 1);
    store.touchUser(user.id);
    socket.emit("init", {
      role: "guest",
      me: publicView(user),
      owner: p.shortName,
      common: store.messagesFor("common"),
      dm: store.messagesFor(`dm:${user.id}`),
      presence: presence(),
    });
  }
  broadcastPresence();

  socket.on("send", (payload = {}, ack = () => {}) => {
    if (typeof ack !== "function") ack = () => {};
    const text = cleanMessage(payload.text);
    if (!text) return ack({ ok: false, error: "Empty message." });
    if (!allowed()) return ack({ ok: false, error: "Slow down a little 🙂" });

    let room;
    if (payload.room === "common") room = "common";
    else if (payload.room === "dm") {
      if (isOwner) {
        const target = store.getUser(payload.to);
        if (!target) return ack({ ok: false, error: "That recruiter no longer exists." });
        room = `dm:${target.id}`;
      } else room = `dm:${user.id}`;
    } else return ack({ ok: false, error: "Unknown room." });

    if (!isOwner) {
      const fresh = store.getUser(user.id);
      if (!fresh || fresh.banned) return ack({ ok: false, error: "You can't send messages right now." });
    }

    const who = isOwner ? ownerIdentity : { userId: user.id, name: user.name, company: user.company };
    const msg = store.addMessage({ room, ...who, isOwner, text });
    if (room === "common") io.to("common").emit("message", msg);
    else io.to(room).to("owners").emit("message", msg);
    if (!isOwner) store.touchUser(user.id);
    ack({ ok: true, id: msg.id });
  });

  socket.on("typing", (payload = {}) => {
    if (!allowedTyping()) return;
    const name = isOwner ? ownerIdentity.name : user.name;
    if (payload.room === "common") socket.to("common").emit("typing", { room: "common", name });
    else if (payload.room === "dm") {
      if (isOwner && store.getUser(payload.to)) socket.to(`dm:${payload.to}`).emit("typing", { room: "dm", name });
      else if (!isOwner) socket.to("owners").emit("typing", { room: `dm:${user.id}`, name });
    }
  });
  let lastTyping = 0;
  function allowedTyping() {
    const now = Date.now();
    if (now - lastTyping < 1500) return false;
    lastTyping = now;
    return true;
  }

  // ── Owner-only actions ──
  socket.on("dm:history", ({ userId } = {}, ack = () => {}) => {
    if (!isOwner || typeof ack !== "function") return;
    ack(store.messagesFor(`dm:${userId}`));
  });

  socket.on("delete", ({ id } = {}, ack = () => {}) => {
    if (!isOwner) return;
    const m = store.deleteMessage(id);
    if (m) io.to(m.room).to("owners").emit("deleted", { ids: [m.id] });
    if (typeof ack === "function") ack({ ok: !!m });
  });

  socket.on("ban", ({ userId, purge } = {}, ack = () => {}) => {
    if (!isOwner) return;
    const u = store.setBanned(userId, true);
    if (!u) return typeof ack === "function" && ack({ ok: false });
    if (purge) {
      const ids = store.deleteMessagesBy(u.id);
      if (ids.length) io.emit("deleted", { ids });
    }
    io.to(`user:${u.id}`).emit("banned");
    io.in(`user:${u.id}`).disconnectSockets(true);
    io.to("owners").emit("user:update", ownerView(u));
    if (typeof ack === "function") ack({ ok: true });
  });

  socket.on("unban", ({ userId } = {}, ack = () => {}) => {
    if (!isOwner) return;
    const u = store.setBanned(userId, false);
    if (u) io.to("owners").emit("user:update", ownerView(u));
    if (typeof ack === "function") ack({ ok: !!u });
  });

  socket.on("disconnect", () => {
    if (isOwner) ownersOnline = Math.max(0, ownersOnline - 1);
    else {
      const n = (online.get(user.id) || 1) - 1;
      if (n <= 0) online.delete(user.id);
      else online.set(user.id, n);
      store.touchUser(user.id);
    }
    broadcastPresence();
  });
});

server.listen(PORT, () => {
  console.log(`\n  ✏️  Site running at  http://localhost:${PORT}`);
  console.log(`  🔑  Owner login at   http://localhost:${PORT}/admin/login\n`);
});
