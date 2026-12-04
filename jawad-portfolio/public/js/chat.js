/* Live chat for both recruiters (data-mode="guest") and the owner (data-mode="owner"). */
(() => {
  const root = document.getElementById("chat-root");
  if (!root) return;
  const MODE = root.dataset.mode;
  const TOKEN_KEY = "jk_chat_token";
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

  const store = {
    get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
    set: (v) => { try { localStorage.setItem(TOKEN_KEY, v); } catch {} },
    clear: () => { try { localStorage.removeItem(TOKEN_KEY); } catch {} },
  };

  const list = $("#messages");
  const composer = $("#composer");
  const input = $("#msg");
  const typingEl = $("[data-typing]");
  let socket = null;
  let me = null;
  let current = "common"; // guest: "common" | "dm"; owner: "common" | <userId>
  const msgs = { common: [] }; // key -> array of messages
  const unread = {};
  let hiddenUnread = 0;
  const baseTitle = document.title;

  // ── Rendering ─────────────────────────────────────────────
  const fmtTime = (iso) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const fmtDay = (iso) => {
    const d = new Date(iso), t = new Date();
    const y = new Date(); y.setDate(t.getDate() - 1);
    if (d.toDateString() === t.toDateString()) return "Today";
    if (d.toDateString() === y.toDateString()) return "Yesterday";
    return d.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
  };
  const fmtFull = (iso) => (iso ? new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—");

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function isMine(m) {
    return MODE === "owner" ? m.isOwner : me && m.userId === me.id;
  }

  function msgNode(m) {
    const li = el("li", "msg");
    li.dataset.id = m.id;
    if (m.isOwner) li.classList.add("is-owner");
    if (isMine(m)) li.classList.add("mine");

    const head = el("div", "msg-head");
    const name = el(MODE === "owner" && !m.isOwner ? "button" : "span", "msg-name", m.name);
    if (MODE === "owner" && !m.isOwner) {
      name.type = "button";
      name.title = "Open private chat & details";
      name.addEventListener("click", () => openThread(m.userId));
    }
    head.append(name);
    if (m.isOwner) head.append(el("span", "owner-badge", "★ Owner"));
    else if (m.company) head.append(el("span", "msg-co", m.company));
    head.append(el("time", "msg-time", fmtTime(m.ts)));
    if (MODE === "owner") {
      const del = el("button", "msg-del", "delete");
      del.type = "button";
      del.addEventListener("click", () => {
        if (confirm("Delete this message for everyone?")) socket.emit("delete", { id: m.id });
      });
      head.append(del);
    }
    li.append(head, el("p", "msg-text", m.text));
    return li;
  }

  function render() {
    const arr = msgs[current] || [];
    list.replaceChildren();
    if (!arr.length) {
      const empty = el("li", "empty hand");
      empty.textContent =
        current === "common" ? "No messages yet. Say hi and break the ice 👋" :
        MODE === "owner" ? "No private messages with this recruiter yet." :
        "Private line to Jawad. Only the two of you can see this.";
      list.append(empty);
    }
    let lastDay = "";
    for (const m of arr) {
      const day = fmtDay(m.ts);
      if (day !== lastDay) { list.append(el("li", "day", day)); lastDay = day; }
      list.append(msgNode(m));
    }
    scrollDown(true);
  }

  function append(m) {
    const empty = $(".empty", list);
    if (empty) empty.remove();
    const arr = msgs[current] || [];
    const prev = arr[arr.length - 2];
    if (!prev || fmtDay(prev.ts) !== fmtDay(m.ts)) list.append(el("li", "day", fmtDay(m.ts)));
    const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 120;
    list.append(msgNode(m));
    scrollDown(nearBottom || isMine(m));
  }

  function scrollDown(force) {
    if (force) requestAnimationFrame(() => { list.scrollTop = list.scrollHeight; });
  }

  function bump(key) {
    unread[key] = (unread[key] || 0) + 1;
    paintBadges();
  }
  function paintBadges() {
    $$("[data-badge]").forEach((b) => {
      const n = unread[b.dataset.badge] || 0;
      b.hidden = !n;
      b.textContent = n > 99 ? "99+" : n;
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) { hiddenUnread = 0; document.title = baseTitle; }
  });
  function titleBlip(m) {
    if (document.hidden && !isMine(m)) {
      hiddenUnread++;
      document.title = `(${hiddenUnread}) ${baseTitle}`;
    }
  }

  // ── Composer ──────────────────────────────────────────────
  function autoGrow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 160) + "px";
  }
  input.addEventListener("input", () => {
    autoGrow();
    if (socket) socket.emit("typing", MODE === "owner" ? { room: current === "common" ? "common" : "dm", to: current } : { room: current });
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      composer.requestSubmit();
    }
  });
  composer.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || !socket) return;
    const payload = MODE === "owner"
      ? (current === "common" ? { room: "common", text } : { room: "dm", to: current, text })
      : { room: current, text };
    const btn = $("button", composer);
    btn.disabled = true;
    socket.emit("send", payload, (res) => {
      btn.disabled = false;
      if (res && res.ok) { input.value = ""; autoGrow(); input.focus(); }
      else flash(res && res.error ? res.error : "Couldn't send. Check your connection.");
    });
  });

  let flashTimer;
  function flash(text) {
    typingEl.textContent = text;
    typingEl.classList.add("warn");
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { typingEl.textContent = ""; typingEl.classList.remove("warn"); }, 3000);
  }

  let typingTimer;
  function showTyping({ room, name }) {
    const key = MODE === "owner" ? (room === "common" ? "common" : room.slice(3)) : room;
    if (key !== current) return;
    typingEl.classList.remove("warn");
    typingEl.textContent = `${name} is typing…`;
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => { typingEl.textContent = ""; }, 2500);
  }

  function removeIds(ids) {
    const set = new Set(ids);
    for (const k of Object.keys(msgs)) msgs[k] = msgs[k].filter((m) => !set.has(m.id));
    render();
  }

  // ── Guest (recruiter) mode ────────────────────────────────
  function guest() {
    const joinBox = $("#join");
    const app = $("#chat-app");
    const bannedBox = $("#banned");
    const form = $("#join-form");
    msgs.dm = [];

    const show = (which) => {
      joinBox.hidden = which !== "join";
      app.hidden = which !== "app";
      bannedBox.hidden = which !== "banned";
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      $$(".err", form).forEach((x) => { x.textContent = ""; x.classList.remove("show"); });
      const status = $(".form-status", form);
      const btn = $("button[type=submit]", form);
      const data = Object.fromEntries(new FormData(form));
      btn.disabled = true;
      status.textContent = "Joining…";
      try {
        const res = await fetch("/api/join", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!json.ok) {
          status.textContent = "Please fix the highlighted fields.";
          for (const [k, v] of Object.entries(json.errors || {})) {
            const slot = $(`.err[data-for="${k}"]`, form);
            if (slot) { slot.textContent = v; slot.classList.add("show"); }
          }
          const firstBad = Object.keys(json.errors || {})[0];
          const field = form.elements[firstBad === "contact" ? "email" : firstBad];
          if (field) field.focus();
          return;
        }
        store.set(json.token);
        status.textContent = "";
        connect(json.token);
      } catch {
        status.textContent = "Network error. Is the server running?";
      } finally {
        btn.disabled = false;
      }
    });

    $$(".tab").forEach((t) =>
      t.addEventListener("click", () => {
        current = t.dataset.room;
        $$(".tab").forEach((x) => x.setAttribute("aria-selected", String(x === t)));
        unread[current] = 0;
        paintBadges();
        hint();
        typingEl.textContent = "";
        render();
        input.placeholder = current === "common" ? "Message everyone in the room…" : "Private message to Jawad…";
      })
    );

    $("#leave").addEventListener("click", () => {
      if (!confirm("Sign out on this device? You can join again with your details.")) return;
      store.clear();
      if (socket) socket.disconnect();
      location.reload();
    });

    let ownerName = "Jawad";
    function hint() {
      $("[data-hint]").textContent = current === "common"
        ? "Everyone in the room sees your name and company. Your email and phone stay private."
        : `Only you and ${ownerName} can see this conversation.`;
    }

    function connect(token) {
      socket = io({ auth: { token } });
      socket.on("connect_error", (err) => {
        if (err.message === "unknown-user") { store.clear(); socket.disconnect(); show("join"); }
        else if (err.message === "banned") { store.clear(); socket.disconnect(); show("banned"); }
        else $("[data-owner-status]").textContent = "reconnecting…";
      });
      socket.on("init", (data) => {
        me = data.me;
        ownerName = data.owner || ownerName;
        $$("[data-owner-name]").forEach((n) => (n.textContent = ownerName));
        $("[data-me-name]").textContent = `${me.name} (${me.company})`;
        msgs.common = data.common;
        msgs.dm = data.dm;
        presence(data.presence);
        hint();
        show("app");
        render();
        if (matchMedia("(max-width: 860px)").matches) app.scrollIntoView({ block: "start" });
      });
      socket.on("message", (m) => {
        const key = m.room === "common" ? "common" : "dm";
        msgs[key].push(m);
        titleBlip(m);
        if (key === current) append(m);
        else if (!isMine(m)) bump(key);
      });
      socket.on("deleted", ({ ids }) => removeIds(ids));
      socket.on("presence", presence);
      socket.on("typing", showTyping);
      socket.on("banned", () => { store.clear(); show("banned"); });
    }

    function presence(p) {
      $("[data-owner-dot]").classList.toggle("on", !!p.ownerOnline);
      $("[data-owner-status]").textContent = p.ownerOnline ? `${ownerName} is online` : `${ownerName} is away. Leave a message.`;
      $$("[data-online-count]").forEach((n) => (n.textContent = p.users.length + (p.ownerOnline ? 1 : 0)));
      const ul = $("#people");
      ul.replaceChildren();
      if (p.ownerOnline) {
        const li = el("li", "is-owner");
        li.append(el("strong", null, ownerName), el("span", "owner-badge", "★ Owner"));
        ul.append(li);
      }
      for (const u of p.users) {
        const li = el("li");
        li.append(el("strong", null, u.name), el("span", "muted", ` · ${u.company}`));
        if (me && u.id === me.id) li.append(el("span", "muted", " (you)"));
        ul.append(li);
      }
    }

    const token = store.get();
    if (token) connect(token);
    else show("join");
  }

  // ── Owner mode ────────────────────────────────────────────
  function owner() {
    const users = new Map(); // id -> user (+ lastDm)
    const threadsEl = $("#threads");
    const detail = $("#detail");
    const appEl = $(".admin-app");
    let onlineIds = new Set();

    function sortedUsers() {
      return [...users.values()].sort((a, b) => {
        const ta = a.lastDm ? a.lastDm.ts : a.createdAt;
        const tb = b.lastDm ? b.lastDm.ts : b.createdAt;
        return tb.localeCompare(ta);
      });
    }

    function paintThreads() {
      threadsEl.replaceChildren();
      $("[data-user-count]").textContent = users.size;
      if (!users.size) threadsEl.append(el("p", "muted small", "No recruiters have joined yet."));
      for (const u of sortedUsers()) {
        const b = el("button", "thread");
        b.type = "button";
        b.dataset.thread = u.id;
        if (u.id === current) b.classList.add("active");
        if (u.banned) b.classList.add("banned");
        const nm = el("span", "t-name", u.name);
        if (onlineIds.has(u.id)) nm.prepend(el("span", "status-dot on"));
        const sub = el("span", "t-sub", u.lastDm ? `${u.lastDm.isOwner ? "You: " : ""}${u.lastDm.text}` : u.company);
        const badge = el("span", "badge");
        badge.dataset.badge = u.id;
        badge.hidden = true;
        b.append(nm, sub, badge);
        b.addEventListener("click", () => openThread(u.id));
        threadsEl.append(b);
      }
      paintBadges();
    }

    $('[data-thread="common"]').addEventListener("click", () => openThread("common"));
    $("#back").addEventListener("click", () => appEl.classList.remove("show-convo"));

    openThread = function (id) {
      current = id;
      unread[id] = 0;
      typingEl.textContent = "";
      $$(".thread").forEach((t) => t.classList.toggle("active", t.dataset.thread === id));
      appEl.classList.add("show-convo");
      paintBadges();
      if (id === "common") {
        $("[data-convo-title]").textContent = "Common room";
        input.placeholder = "Reply to everyone as owner…";
        detail.hidden = true;
        render();
        return;
      }
      const u = users.get(id);
      if (!u) return;
      $("[data-convo-title]").textContent = `${u.name} · ${u.company}`;
      input.placeholder = `Private reply to ${u.name}…`;
      showDetail(u);
      if (msgs[id]) render();
      else {
        list.replaceChildren(el("li", "empty hand", "Loading…"));
        socket.emit("dm:history", { userId: id }, (arr) => {
          msgs[id] = arr;
          if (current === id) render();
        });
      }
    };

    function showDetail(u) {
      detail.hidden = false;
      $('[data-d="name"]', detail).textContent = u.name;
      $('[data-d="company"]', detail).textContent = u.company + (u.banned ? " · BANNED" : "");
      const email = $('[data-d="email"]', detail);
      email.replaceChildren(u.email ? Object.assign(el("a", null, u.email), { href: `mailto:${u.email}` }) : document.createTextNode("—"));
      const phone = $('[data-d="phone"]', detail);
      phone.replaceChildren(u.phone ? Object.assign(el("a", null, u.phone), { href: `tel:${u.phone}` }) : document.createTextNode("—"));
      $('[data-d="hiringFor"]', detail).textContent = u.hiringFor || "—";
      $('[data-d="createdAt"]', detail).textContent = fmtFull(u.createdAt);
      $('[data-d="lastSeen"]', detail).textContent = onlineIds.has(u.id) ? "Online now" : fmtFull(u.lastSeen);
      $("#ban").hidden = $("#ban-purge").hidden = !!u.banned;
      $("#unban").hidden = !u.banned;
    }

    $("#ban").addEventListener("click", () => {
      if (confirm("Ban this recruiter? They'll be disconnected and can't post again.")) socket.emit("ban", { userId: current, purge: false });
    });
    $("#ban-purge").addEventListener("click", () => {
      if (confirm("Ban this recruiter AND delete all their messages?")) socket.emit("ban", { userId: current, purge: true });
    });
    $("#unban").addEventListener("click", () => socket.emit("unban", { userId: current }));

    socket = io({ auth: { mode: "owner" } });
    socket.on("connect_error", (err) => {
      if (err.message === "not-owner") location.href = "/admin/login";
    });
    socket.on("init", (data) => {
      msgs.common = data.common;
      users.clear();
      for (const u of data.users) users.set(u.id, u);
      onlineIds = new Set(data.presence.users.map((u) => u.id));
      $("[data-online-count]").textContent = onlineIds.size;
      paintThreads();
      if (current !== "common" && !users.has(current)) current = "common";
      // Drop cached DMs so they reload fresh after a reconnect.
      for (const k of Object.keys(msgs)) if (k !== "common") delete msgs[k];
      openThread(current);
      appEl.classList.remove("show-convo");
    });
    socket.on("message", (m) => {
      titleBlip(m);
      if (m.room === "common") {
        msgs.common.push(m);
        if (current === "common") append(m);
        else if (!m.isOwner) bump("common");
        return;
      }
      const uid = m.room.slice(3);
      if (msgs[uid]) msgs[uid].push(m);
      const u = users.get(uid);
      if (u) u.lastDm = m;
      if (current === uid) append(m);
      else if (!m.isOwner) unread[uid] = (unread[uid] || 0) + 1;
      paintThreads();
    });
    socket.on("deleted", ({ ids }) => removeIds(ids));
    socket.on("typing", showTyping);
    socket.on("presence", (p) => {
      onlineIds = new Set(p.users.map((u) => u.id));
      $("[data-online-count]").textContent = onlineIds.size;
      paintThreads();
      if (current !== "common" && users.has(current)) showDetail(users.get(current));
    });
    socket.on("user:new", (u) => {
      users.set(u.id, { ...u, lastDm: null });
      paintThreads();
    });
    socket.on("user:update", (u) => {
      const old = users.get(u.id) || {};
      users.set(u.id, { ...old, ...u });
      paintThreads();
      if (current === u.id) showDetail(users.get(u.id));
    });
  }

  let openThread = () => {};
  if (MODE === "owner") owner();
  else guest();
})();
