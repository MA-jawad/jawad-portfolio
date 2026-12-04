// Tiny JSON-file database. No native modules, so it runs anywhere Node runs.
// Data lives in data/db.json (created automatically).
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.join(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const MAX_MESSAGES = 5000;

const empty = () => ({ users: [], messages: [] });

let db = empty();
let saveTimer = null;

function load() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(DB_FILE)) {
    try {
      db = { ...empty(), ...JSON.parse(fs.readFileSync(DB_FILE, "utf8")) };
    } catch (err) {
      const backup = DB_FILE + ".broken-" + Date.now();
      fs.copyFileSync(DB_FILE, backup);
      console.warn(`[store] db.json was unreadable; backed up to ${backup} and started fresh.`);
      db = empty();
    }
  }
}

function saveNow() {
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 300);
}

const id = () => crypto.randomBytes(8).toString("hex");

// ── Users (recruiters) ──────────────────────────────────────
function createUser({ name, company, email, phone, hiringFor }) {
  const user = {
    id: id(),
    token: crypto.randomBytes(24).toString("hex"),
    name,
    company,
    email,
    phone,
    hiringFor,
    banned: false,
    createdAt: new Date().toISOString(),
    lastSeen: new Date().toISOString(),
  };
  db.users.push(user);
  save();
  return user;
}

const getUserByToken = (token) => (token ? db.users.find((u) => u.token === token) : undefined);
const getUser = (userId) => db.users.find((u) => u.id === userId);
const listUsers = () => db.users;

function touchUser(userId) {
  const u = getUser(userId);
  if (u) {
    u.lastSeen = new Date().toISOString();
    save();
  }
}

function setBanned(userId, banned) {
  const u = getUser(userId);
  if (!u) return null;
  u.banned = banned;
  save();
  return u;
}

// ── Messages ────────────────────────────────────────────────
// room is "common" or "dm:<userId>"
function addMessage({ room, userId, name, company, isOwner, text }) {
  const msg = {
    id: id(),
    room,
    userId,
    name,
    company,
    isOwner: !!isOwner,
    text,
    ts: new Date().toISOString(),
  };
  db.messages.push(msg);
  if (db.messages.length > MAX_MESSAGES) db.messages.splice(0, db.messages.length - MAX_MESSAGES);
  save();
  return msg;
}

const messagesFor = (room, limit = 200) => db.messages.filter((m) => m.room === room).slice(-limit);

function deleteMessage(msgId) {
  const i = db.messages.findIndex((m) => m.id === msgId);
  if (i === -1) return null;
  const [m] = db.messages.splice(i, 1);
  save();
  return m;
}

function deleteMessagesBy(userId) {
  const removed = db.messages.filter((m) => m.userId === userId).map((m) => m.id);
  db.messages = db.messages.filter((m) => m.userId !== userId);
  save();
  return removed;
}

// Flush to disk when the process exits.
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    clearTimeout(saveTimer);
    try { saveNow(); } catch (_) {}
    process.exit(0);
  });
}

load();

module.exports = {
  createUser, getUserByToken, getUser, listUsers, touchUser, setBanned,
  addMessage, messagesFor, deleteMessage, deleteMessagesBy,
};
