const $ = id => document.getElementById(id);
const screen = $("screen");
let me = null;
// ONLY YOU 2.7
let oyModule = null;
let oyState = null;
let oyOwner = null;
let socket = null;
let page = "";
let game = null;
let canvas = null;
let ctx = null;
let animation = null;
let audio = null;
let online = 0;
let cheerUntil = 0;
let flashUntil = 0;
let flashText = "";
const ref = new URLSearchParams(location.search).get("ref");
if (ref && /^[a-f0-9]{20}$/.test(ref)) {
  sessionStorage.setItem("akbars_ref", ref);
}
const awards = {
  shoot: {
    icon: "🥅",
    title: "ПЕРВЫЙ ГОЛ: БУЛЛИТЫ",
    text: "Ты забросил свою первую шайбу в серии буллитов!"
  },
  air: {
    icon: "🏒",
    title: "ПЕРВЫЙ ГОЛ: АЭРОХОККЕЙ",
    text: "Твой первый гол в АК БАРС АЭРОХОККЕЙ!"
  },
  clean: {
    icon: "🧤",
    title: "НЕПРОБИВАЕМЫЙ ВРАТАРЬ",
    text: "Ни одной шайбы за спиной. Первая игра на ноль!"
  }
};
const modeName = mode =>
  mode === "air" ? "АЭРОХОККЕЙ" : "БУЛЛИТЫ";
const signed = value =>
  value > 0 ? `+${value}` : String(value);
const date = time => {
  if (time === null || time === undefined || time === "") {
    return "Не указана";
  }
  const value = typeof time === "string" &&
    /^\d+$/.test(time)
      ? Number(time)
      : time;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return "Не указана";
  }
  return d.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}
async function api(path, body) {
  const options = body === undefined ? {} : {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  };
  const response = await fetch("/api/" + path, options);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Ошибка сервера");
  }
  return data;
}
function notify(title, text = "") {
  const card = document.createElement("div");
  card.className = "toast";
  const heading = document.createElement("b");
  heading.textContent = title;
  card.append(heading);
  if (text) {
    card.append(document.createTextNode(text));
  }
  $("notifications").append(card);
  setTimeout(() => card.remove(), 4700);
}
function show(name, html) {
  page = name;
  cancelAnimationFrame(animation);
  screen.innerHTML = html;
  window.scrollTo(0, 0);
}
function btn(label, action, css = "") {
  return `
    <button class="${css}" data-action="${action}">
      ${label}
    </button>
  `;
}
function back() {
  return btn("← ГЛАВНОЕ МЕНЮ", "menu");
}
function welcome() {
  $("status").textContent = "";
  show("welcome", `
    <section class="hero">
      <div class="hero-icon">🏒</div>
      <h1>
        АК БАРС
        <span>АЭРОХОККЕЙ</span>
      </h1>
      <p class="slogan">
        ЛЁД. СКОРОСТЬ. ПОБЕДА.
      </p>
      <div class="panel">
        ${btn("ЗАРЕГИСТРИРОВАТЬСЯ", "register", "primary")}
        ${btn("ВОЙТИ", "login")}
      </div>
      <p>
        Два игровых режима.<br>
        Один общий рейтинг.
      </p>
    </section>
  `);
}
function auth(type) {
  const register = type === "register";
  const recover = type === "recover";
  show(type, `
    <section class="hero panel">
      <h2>
        ${recover
          ? "ВОССТАНОВЛЕНИЕ"
          : register
            ? "РЕГИСТРАЦИЯ"
            : "ВХОД"}
      </h2>
      <form id="authForm">
        ${recover
          ? `<input
               name="recovery"
               placeholder="Секретный код восстановления"
               required
             >`
          : `<input
               name="nick"
               placeholder="Никнейм"
               minlength="3"
               maxlength="20"
               autocomplete="username"
               required
             >`
        }
        <input
          type="password"
          name="password"
          placeholder="${recover ? "Новый пароль" : "Пароль"}"
          minlength="8"
          maxlength="128"
          autocomplete="${register || recover
            ? "new-password"
            : "current-password"}"
          required
        >
        <button type="submit" class="primary">
          ${recover
            ? "СМЕНИТЬ ПАРОЛЬ"
            : register
              ? "СОЗДАТЬ АККАУНТ"
              : "ВОЙТИ"}
        </button>
      </form>
      ${type === "login"
        ? btn("ЗАБЫЛ ПАРОЛЬ", "recover")
        : ""}
      ${btn("← НАЗАД", "welcome")}
    </section>
  `);
  $("authForm").onsubmit = async event => {
    event.preventDefault();
    unlockAudio();
    const form = event.currentTarget;
    const data = Object.fromEntries(
      new FormData(form)
    );
    if (register) {
      data.ref = sessionStorage.getItem("akbars_ref");
    }
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      const result = await api(type, data);
      if (register) {
        sessionStorage.removeItem("akbars_ref");
      }
      me = await api("me");
      connect();
      if (result.recovery) {
        recoveryScreen(result.recovery);
      } else {
        await menu();
      }
    } catch (error) {
      notify("Ошибка", error.message);
      button.disabled = false;
    }
  };
}
function recoveryScreen(code) {
  show("secret", `
    <section class="hero panel">
      <div class="hero-icon">🔐</div>
      <h2>СОХРАНИ СЕКРЕТНЫЙ КОД</h2>
      <p>
        Этот код нужен для восстановления аккаунта
        без электронной почты.
        Никому его не сообщай.
      </p>
      <div class="secret" id="secret">
        ${escapeHTML(code)}
      </div>
      ${btn("СКОПИРОВАТЬ КОД", "copySecret")}
      ${btn("Я СОХРАНИЛ КОД", "menu", "primary")}
    </section>
  `);
}
function connect() {
  socket?.disconnect();
  socket = io();
  // ONLY YOU — уведомление автору
  socket.on("onlyYouReceived", result => {
    if (!result.received) return;
    if (
      !oyState?.author ||
      oyOwner !== String(me?.id)
    ) return;
    oyState.received = true;
    notify(
      "💚 ПОДАРОК ПОЛУЧЕН!",
      "Болельщица из Омска забрала 100 Барс-коинов и карточку ONLY YOU!"
    );
    sound("award");
    const status = document.getElementById("oyStatus");
    if (status) {
      status.textContent = "💚 Подарок получен!";
    }
  });
  socket.on("online", count => {
    online = count;
    $("status").textContent = `🟢 Онлайн: ${count}`;
  });
  socket.on("disconnect", () => {
    $("status").textContent = "Нет соединения";
  });
  socket.on("connect_error", error => {
    $("status").textContent = "Нет соединения";
    if (error.message === "AUTH") {
      welcome();
    }
  });
  // ============================================
  // АК БАРС — БУЛЛИТЫ 2.0 / 3D
  // ============================================
  socket.on("started", mode => {
    if (mode === "shoot") {
      bullitsStarted3();
      return;
    }
    closeBullits3();
    startGame(mode);
  });
  socket.on("state", state => {
    if (
      state?.mode === "shoot" &&
      state?.version === 3
    ) {
      bullitsState3(state);
      return;
    }
    game = state;
  });
  socket.on("bullitsEvent", event => {
    bullitsEvent3(event);
  });
  socket.on("result", result => {
    if (result?.mode === "shoot") {
      bullitsResult3(result);
      return;
    }
    resultScreen(result);
  });
  socket.on("achievement", code => {
    const a = awards[code];
    if (a) {
      notify(`${a.icon} ${a.title}`, a.text);
      sound("award");
    }
  });
  socket.on("ratingChanged", () => {
    if (page === "rating") {
      loadRating().catch(error =>
        notify("Ошибка", error.message)
      );
    }
  });
  socket.on("goal", scored => {
    flashText = scored ? "ГОООЛ!" : "ГОЛ СОПЕРНИКА";
    flashUntil = performance.now() + 1050;
    sound(scored ? "cheer" : "miss");
  });
  socket.on("effect", effect => {
    if (effect === "cheer") {
      cheerUntil = performance.now() + 1800;
    }
    sound(effect);
  });
}
async function menu() {
  me = await api("me");
  // ONLY YOU 2.7
  const oyUid = String(me.id);
  oyModule = null;
  oyState = null;
  oyOwner = null;
  try {
    const state = await api("only-you");
    if (!me || String(me.id) !== oyUid) return;
    if (state.visible) {
      const module = await import(
        "/api/only-you/view.js"
      );
      if (!me || String(me.id) !== oyUid) return;
      oyModule = module;
      oyState = state;
      oyOwner = oyUid;
    }
  } catch (error) {
    console.error("ONLY YOU:", error);
  }
  show("menu", `
    <section class="panel row">
      ${AKProfile.avatar(
        me.avatar_id,
        me.favorite_club
      )}
      <div style="flex:1; min-width:0">
        <h3 style="overflow-wrap:anywhere">
          ${escapeHTML(me.nick)}
        </h3>
        ${me.favorite_club
          ? `
            <div style="
              color:#7dffb6;
              font-size:12px;
              font-weight:900;
              margin-bottom:5px;
            ">
              ${AKProfile.getClub(
                me.favorite_club
              ).name}
            </div>
          `
          : ""}
        <div class="muted" style="font-size:13px">
          ${me.wins} побед · ${me.games} матчей
        </div>
      </div>
      <div class="stat">
        <b>${me.points}</b>
        <small>РЕЙТИНГ</small>
      </div>
    </section>
    <div id="ak23Menu"></div>
    <div id="oyAuthor"></div>
    <div class="grid">
      <button class="mode" data-action="bullitsMenu">
        <span class="mode-icon">🏒</span>
        БУЛЛИТЫ 2.0
        <small>НОВОЕ • 3D ОТ ПЕРВОГО ЛИЦА</small>
      </button>
      <button class="mode air" data-action="air">
        <span class="mode-icon">🏒</span>
        АЭРОХОККЕЙ
        <small>Первым забей три</small>
      </button>
    </div>
    <button
      type="button"
      data-action="cosmetics24"
      class="menu kc-main-button"
    >
      <span>🛒 МАГАЗИН</span>
      <small class="kc-main-new">NEW</small>
    </button>
    <button
      type="button"
      data-action="cards"
      class="menu kc-main-button"
    >
      <span>🎴 КАРТОЧКИ КХЛ</span>
      <small class="kc-main-new">NEW</small>
    </button>
    ${btn("🏆 ОБЩИЙ РЕЙТИНГ", "rating", "menu")}
    ${btn("📋 ИСТОРИЯ МАТЧЕЙ", "history", "menu")}
    ${btn("👤 МОЙ ПРОФИЛЬ", "profile", "menu")}
    ${btn("🎁 ПРИГЛАСИТЬ ДРУЗЕЙ", "friends", "menu")}
    <div class="grid">
      ${btn("⚙ НАСТРОЙКИ", "settings")}
      ${btn(me.sound ? "🔊 ЗВУК" : "🔇 ЗВУК", "toggleSound")}
    </div>
    ${btn("ВЫЙТИ ИЗ АККАУНТА", "logout", "danger")}
  `);
  AK23.menuMount();
  // ONLY YOU 2.7
  if (
    oyModule &&
    oyState &&
    oyOwner === String(me.id)
  ) {
    if (oyState.author) {
      oyModule.authorButton(oyState);
    }
    if (
      oyState.available &&
      !oyState.received &&
      !oyState.author
    ) {
      oyModule.openGift(oyState);
    }
  }
  window.AB24Account?.load().catch(() => {});
}
async function rating() {
  show("rating", `
    <h2>🏆 ОБЩИЙ РЕЙТИНГ</h2>
    <p>
      🥇 Золото · 🥈 Серебро · 🥉 Бронза
    </p>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>МЕСТО</th>
            <th>ИГРОК</th>
            <th>ПОБЕДЫ</th>
            <th>МАТЧИ</th>
            <th>БУЛЛИТЫ</th>
            <th>АЭРОХОККЕЙ</th>
            <th>ОБЩИЕ ОЧКИ</th>
          </tr>
        </thead>
        <tbody id="ratingRows"></tbody>
      </table>
    </div>
    ${back()}
  `);
  await loadRating();
}
async function loadRating() {
  const users = await api("rating");
  if (!$("ratingRows")) return;
  $("ratingRows").innerHTML = users.map((user, i) => `
    <tr class="${["gold", "silver", "bronze"][i] || ""}">
      <td>${["🥇", "🥈", "🥉"][i] || i + 1}</td>
      <td>
        ${escapeHTML(user.nick)}
        ${user.id === me.id ? " ★" : ""}
      </td>
      <td>${user.wins}</td>
      <td>${user.games}</td>
      <td>${user.shoot}</td>
      <td>${user.air}</td>
      <td><b>${user.points}</b></td>
    </tr>
  `).join("");
}
async function historyPage() {
  show("history", `
    <h2>📋 ИСТОРИЯ МАТЧЕЙ</h2>
    <select id="filter">
      <option value="">Все режимы</option>
      <option value="shoot">Буллиты</option>
      <option value="air">Аэрохоккей</option>
    </select>
    <div class="history" id="matches"></div>
    ${back()}
  `);
  $("filter").onchange = () =>
    loadHistory().catch(e => notify("Ошибка", e.message));
  await loadHistory();
}
async function loadHistory() {
  const filter = $("filter").value;
  const matches = await api("history?mode=" + filter);
  if (!$("matches")) return;
  $("matches").innerHTML = matches.length
    ? matches.map(m => `
      <section class="panel">
        <small class="muted">${date(m.created)}</small>
        <h3>${modeName(m.mode)}</h3>
        <div class="row">
          <b>${m.scored} : ${m.missed}</b>
          <b class="${m.scored > m.missed
            ? "positive"
            : "negative"}">
            ${m.scored > m.missed
              ? "ПОБЕДА"
              : "ПОРАЖЕНИЕ"}
          </b>
          <b>${signed(m.points)} очк.</b>
        </div>
      </section>
    `).join("")
    : `<p>Завершённых матчей пока нет.</p>`;
}
// ==========================================
// ОБНОВЛЕНИЕ 2.2
// НОВЫЙ ПРОФИЛЬ ИГРОКА
// ==========================================
async function profile() {
  me = await api("me");
  show("profile", `
    <h2>👤 МОЙ ПРОФИЛЬ</h2>
    ${AKProfile.header(me)}
    <div id="ak23Profile"></div>
    <div class="grid">
      <div class="stat">
        <b>${me.points}</b>
        <small>ОЧКИ</small>
      </div>
      <div class="stat">
        <b>${me.games}</b>
        <small>МАТЧИ</small>
      </div>
      <div class="stat">
        <b>${me.wins}</b>
        <small>ПОБЕДЫ</small>
      </div>
      <div class="stat">
        <b>${me.losses}</b>
        <small>ПОРАЖЕНИЯ</small>
      </div>
    </div>
    <section class="panel">
      <h3>СТАТИСТИКА ПО РЕЖИМАМ</h3>
      ${["shoot", "air"].map(mode => {
        const s = me.modes.find(
          m => m.mode === mode
        );
        return `
          <h3>${modeName(mode)}</h3>
          <p>
            Матчей: ${s?.games || 0}<br>
            Побед: ${s?.wins || 0}<br>
            Забито: ${s?.goals || 0}<br>
            Пропущено: ${s?.conceded || 0}<br>
            Очков: ${s?.points || 0}
          </p>
        `;
      }).join("")}
      <p>
        Приглашено друзей: ${me.friends.length}
      </p>
    </section>
    ${btn(
      "🎴 МОИ КАРТОЧКИ",
      "myCards",
      "kc-main-button"
    )}
    <h2>🏅 ДОСТИЖЕНИЯ</h2>
    ${Object.entries(awards).map(([code, award]) => {
      const earned = me.achievements.some(
        a => a.code === code
      );
      return `
        <section
          class="panel"
          style="opacity:${earned ? 1 : .5}">
          <h3>
            ${earned ? award.icon : "🔒"}
            ${award.title}
          </h3>
          <p>${award.text}</p>
          <b>
            ${earned
              ? "ПОЛУЧЕНО"
              : "НЕ ПОЛУЧЕНО"}
          </b>
        </section>
      `;
    }).join("")}
    ${back()}
  `);
  AK23.profileMount();
}
async function friends() {
  me = await api("me");
  const link = `${location.origin}/?ref=${me.ref}`;
  show("friends", `
    <h2>🎁 ПРИГЛАСИТЬ ДРУЗЕЙ</h2>
    <section class="panel">
      <p>Твоя персональная ссылка:</p>
      <input readonly id="link" value="${escapeHTML(link)}">
      ${btn("СКОПИРОВАТЬ ССЫЛКУ", "copyLink", "primary")}
      ${btn("ПОДЕЛИТЬСЯ", "share")}
    </section>
    <section class="panel">
      <h3>ПРИГЛАШЕНО: ${me.friends.length}</h3>
      ${me.friends.length
        ? me.friends.map(f => `
            <p>👤 ${escapeHTML(f.nick)} · ${date(f.created)}</p>
          `).join("")
        : "<p>Пригласи первого друга по своей ссылке.</p>"}
    </section>
    ${back()}
  `);
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    notify("✅ Скопировано");
  } catch {
    const input = document.createElement("textarea");
    input.value = text;
    document.body.append(input);
    input.select();
    const copied = document.execCommand("copy");
    input.remove();
    if (copied) {
      notify("✅ Скопировано");
    } else {
      window.prompt("Скопируй вручную:", text);
    }
  }
}
function settings() {
  show("settings", `
    <h2>⚙ НАСТРОЙКИ</h2>
    <section class="panel">
      <label class="row">
        <b>Звуковые эффекты</b>
        <input
          id="soundEnabled"
          type="checkbox"
          ${me.sound ? "checked" : ""}
        >
      </label>
      <p>Громкость</p>
      <input
        id="volume"
        type="range"
        min="0"
        max="100"
        value="${Math.round(me.volume * 100)}"
      >
      ${btn("СОХРАНИТЬ", "saveSettings", "primary")}
    </section>
    ${back()}
  `);
}
function unlockAudio() {
  try {
    if (!audio) {
      const AudioClass =
        window.AudioContext || window.webkitAudioContext;
      if (AudioClass) audio = new AudioClass();
    }
    audio?.resume();
  } catch {}
}
function sound(type) {
  if (!audio || !me?.sound || me.volume <= 0) return;
  const volume = me.volume;
  function tone(frequency, duration, gain, delay = 0) {
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    const start = audio.currentTime + delay;
    osc.type = type === "hit" ? "triangle" : "sine";
    osc.frequency.value = frequency;
    amp.gain.setValueAtTime(
      Math.max(.0001, gain * volume),
      start
    );
    amp.gain.exponentialRampToValueAtTime(
      .0001,
      start + duration
    );
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(start);
    osc.stop(start + duration);
  }
  if (type === "hit") {
    tone(145, .1, .45);
    tone(680, .045, .16);
  }
  if (type === "miss") {
    tone(130, .35, .24);
    tone(95, .45, .17, .16);
  }
  if (type === "award") {
    [450, 570, 680, 900].forEach((f, i) =>
      tone(f, .3, .15, i * .09)
    );
  }
  if (type === "cheer") {
    tone(330, .6, .17);
    tone(415, .65, .13);
    tone(495, .7, .12);
    const length = Math.floor(audio.sampleRate * 1.35);
    const buffer = audio.createBuffer(
      1,
      length,
      audio.sampleRate
    );
    const values = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      values[i] =
        (Math.random() * 2 - 1) *
        Math.sin(Math.PI * i / length);
    }
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = 1100;
    gain.gain.value = .35 * volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    source.start();
  }
}
function startGame(mode) {
  KHL.reset();
  AK23.reset();
  
  game = null;
  flashUntil = 0;
  show("game", `
    <div class="scoreboard">
      <span>ТЫ</span>
      <b id="score">0 : 0</b>
      <span>БОТ</span>
    </div>
    <canvas id="arena" width="800" height="1280"></canvas>
    <div id="instructions">Подготовка матча…</div>
    ${mode === "shoot"
      ? `<div class="defense" id="defense" hidden>
           ${btn("← ЛЕВО", "left")}
           ${btn("ЦЕНТР", "center")}
           ${btn("ПРАВО →", "right")}
         </div>`
      : ""}
  `);
  canvas = $("arena");
  if (canvas) {
    canvas.style.touchAction = "none";
  }
  ctx = canvas.getContext("2d");
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  let lastMove = 0;
  const position = event => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * 400 / rect.width,
      y: (event.clientY - rect.top) * 640 / rect.height
    };
  };
  canvas.onpointerdown = event => {
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    const p = position(event);
    if (mode === "air") {
      canvas._airPointer = p;
      socket.emit("move", p);
    } else if (game?.phase === "aim") {
      socket.emit("shoot", p);
    } else if (game?.phase === "defend") {
      socket.emit("defend", Math.min(2, Math.floor(p.x / 134)));
    }
  };
  canvas.onpointermove = event => {
    if (mode !== "air") return;
    const p = position(event);
    canvas._airPointer = p; // Мгновенный 1:1 отклик для отрисовки (0 мс задержки)
    const now = performance.now();
    if (now - lastMove < 12) return; // Плавная передача серверу (~80 Гц)
    lastMove = now;
    socket.emit("move", p);
  };
  render();
}
function circle(x, y, r, fill, stroke, width = 1) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}
function box(x, y, w, h, color, radius = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}
function line(x1, y1, x2, y2, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}
function text(value, x, y, size, color = "white") {
  ctx.font = `900 ${size}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}
function ice() {
  const gradient = ctx.createLinearGradient(0, 0, 0, 640);
  gradient.addColorStop(0, "#b3e4e5");
  gradient.addColorStop(.5, "#ffffff");
  gradient.addColorStop(1, "#bce6e5");
  box(0, 0, 400, 640, gradient);
}
function paddle(p, color, edge, ab24Slot = null) {
  if (
    ab24Slot &&
    window.AB24Match?.paddle(
      ctx,
      p,
      ab24Slot,
      performance.now()
    )
  ) {
    return;
  }
  circle(p.x + 2, p.y + 6, 24, "#001c2644");
  circle(p.x, p.y, 24, edge);
  circle(p.x, p.y - 2, 21, color);
  circle(p.x, p.y - 3, 13, edge);
  circle(p.x, p.y - 6, 10, color);
  circle(p.x - 5, p.y - 10, 3, "#ffffff99");
}
function drawAir(g, time) {
  // ===== АК БАРС — МОМЕНТАЛЬНЫЙ АЭРОХОККЕЙ ПРОТИВ БОТА (0 МС ЛАГА) =====
  const v = (canvas._akAirView ??= {
    puck: { x: g.puck.x, y: g.puck.y, vx: g.puck.vx || 0, vy: g.puck.vy || 0 },
    bot: { x: g.bot.x, y: g.bot.y },
    player: { x: g.player.x, y: g.player.y, vx: 0, vy: 0 },
    frame: time
  });

  const dt = Math.max(0.001, Math.min(0.05, (time - (v.frame || time)) / 1000));
  v.frame = time;

  const limit = (n, min, max) => Math.max(min, Math.min(max, n));

  // 1. БИТОК ИГРОКА: Мгновенное следование за курсором/пальцем БЕЗ задержки и БЕЗ сглаживания
  const aim = canvas._airPointer;
  const prevPlayerX = v.player.x;
  const prevPlayerY = v.player.y;

  if (aim && g.phase === "play") {
    v.player.x = limit(aim.x, 24, 376);
    v.player.y = limit(aim.y, 330, 616);
  } else {
    v.player.x += (limit(g.player.x, 24, 376) - v.player.x) * 0.45;
    v.player.y += (limit(g.player.y, 330, 616) - v.player.y) * 0.45;
  }

  // Расчёт честной скорости руки игрока для хлёсткого удара
  v.player.vx = (v.player.x - prevPlayerX) / dt;
  v.player.vy = (v.player.y - prevPlayerY) / dt;

  // 2. БОТ: Плавная интерполяция
  v.bot.x += (limit(g.bot.x, 24, 376) - v.bot.x) * 0.4;
  v.bot.y += (limit(g.bot.y, 24, 290) - v.bot.y) * 0.4;

  // 3. ШАЙБА: Локальное устранение залипания
  if (g.phase !== "play") {
    v.puck.x = g.puck.x;
    v.puck.y = g.puck.y;
    v.puck.vx = g.puck.vx || 0;
    v.puck.vy = g.puck.vy || 0;
  } else {
    const puckErrX = g.puck.x - v.puck.x;
    const puckErrY = g.puck.y - v.puck.y;
    const errDist = Math.hypot(puckErrX, puckErrY);

    if (errDist > 70) {
      v.puck.x = g.puck.x;
      v.puck.y = g.puck.y;
      v.puck.vx = g.puck.vx || 0;
      v.puck.vy = g.puck.vy || 0;
    } else {
      v.puck.x += puckErrX * 0.4 + (g.puck.vx || 0) * dt;
      v.puck.y += puckErrY * 0.4 + (g.puck.vy || 0) * dt;
      v.puck.vx = g.puck.vx || 0;
      v.puck.vy = g.puck.vy || 0;
    }

    // ГЛАВНЫЙ ФИКС: ВЫТАЛКИВАЕМ ТОЛЬКО ШАЙБУ, БИТОК В РУКЕ НИКОГДА НЕ ТОРМОЗИТ
    const minDist = 24 + 11; // Радиус битка (24) + радиус шайбы (11) = 35
    const pdx = v.puck.x - v.player.x;
    const pdy = v.puck.y - v.player.y;
    const pDist = Math.hypot(pdx, pdy);

    if (pDist < minDist && pDist > 0.001) {
      const nx = pdx / pDist;
      const ny = pdy / pDist;
      // Мгновенный вынос шайбы из битка — больше никаких дрожаний и залипаний
      v.puck.x = v.player.x + nx * (minDist + 1);
      v.puck.y = v.player.y + ny * (minDist + 1);

      // Передача импульса от замаха
      const relVx = (v.puck.vx || 0) - v.player.vx;
      const relVy = (v.puck.vy || 0) - v.player.vy;
      const velAlongNormal = relVx * nx + relVy * ny;

      if (velAlongNormal < 0) {
        const impulse = -1.9 * velAlongNormal;
        v.puck.vx += nx * impulse + v.player.vx * 0.45;
        v.puck.vy += ny * impulse + v.player.vy * 0.45;
      }
    }
  }

  v.puck.x = limit(v.puck.x, 11, 389);
  v.puck.y = limit(v.puck.y, 11, 629);

  g = {
    ...g,
    puck: v.puck,
    bot: v.bot,
    player: v.player
  };
  // ===== КОНЕЦ ФИКСА АЭРОХОККЕЯ =====

  ice();
  box(0, 0, 400, 640, "#a7ffd510");
  line(0, 320, 400, 320, "#229b8855", 3);
  circle(200, 320, 81, null, "#168e7555", 3);
  circle(200, 320, 8, "#168e7566");
  circle(200, 0, 83, "#db57651a", "#ce647355", 3);
  circle(200, 640, 83, "#00ce801c", "#00834d66", 3);
  for (let y = 40; y < 630; y += 55) {
    for (let x = 25; x < 390; x += 50) {
      circle(x, y, .8, "#548d9b33");
    }
  }
  box(0, 0, 8, 640, "#12654f");
  box(392, 0, 8, 640, "#12654f");
  box(0, 0, 130, 8, "#12654f");
  box(270, 0, 130, 8, "#12654f");
  box(0, 632, 130, 8, "#12654f");
  box(270, 632, 130, 8, "#12654f");
  box(130, 0, 140, 7, "#e44657");
  box(130, 633, 140, 7, "#00aa62");
  text("АК БАРС", 200, 304, 22, "#12654f55");
  text("АЭРОХОККЕЙ", 200, 340, 16, "#12654f55");
  // ===== АК БАРС 2.4 — ТВОЙ СТИЛЬ =====
  const ab24 = window.AB24Match;
  // Битка бота
  if (!ab24?.paddle(ctx, g.bot, "botPaddle", time)) {
    paddle(g.bot, "#ff6677", "#9c1e3d");
  }
  // Битка игрока
  if (!ab24?.paddle(ctx, g.player, "paddle", time)) {
    paddle(g.player, "#00db79", "#00633d");
  }
  // Шайба и динамический след
  const p = g.puck;
  if (!ab24?.puck(ctx, p.x, p.y, 11, time)) {
    circle(p.x + 2, p.y + 4, 11, "#102b3855");
    circle(p.x, p.y, 11, "#101d25");
    circle(p.x, p.y - 2, 8, "#243942");
    circle(p.x - 3, p.y - 5, 2, "#82969d");
  }
  // ===== КОНЕЦ ПЕРСОНАЛИЗАЦИИ 2.4 =====
  if (g.phase === "ready") {
    text("ПРИГОТОВЬСЯ", 200, 400, 21, "#006b47");
  }
  if (time < flashUntil) {
    box(37, 270, 326, 95, "#004e34e8", 20);
    text(flashText, 200, 318, 26);
  }
  $("instructions").textContent =
    "Управляй нижней битой • Матч до 3 голов";
}
function drawFans(time) {
  const cheering = time < cheerUntil;
  box(0, 0, 400, 181, "#063d32");
  for (let row = 0; row < 5; row++) {
    const y = 28 + row * 26;
    box(0, y + 13, 400, 5, "#021e19");
    for (let i = 0; i < 23; i++) {
      const x = i * 18 + (row % 2) * 8;
      const wave = Math.sin(time / 170 + i * .8 + row);
      const jump = cheering
        ? Math.abs(wave * 10)
        : wave * 1.6;
      const py = y - jump;
      const colors = [
        "#00b66a",
        "#ffffff",
        "#008c51",
        "#8fffd0",
        "#04623d"
      ];
      const color = colors[(i * 3 + row) % colors.length];
      box(x - 6, py, 12, 14, color, 3);
      circle(x, py - 4, 4.6, "#efc6a1");
      box(x - 5, py - 9, 10, 4, "#008c55", 2);
      const arm = cheering ? 12 : 3;
      line(x - 4, py + 4, x - 8, py - arm, color, 3);
      line(x + 4, py + 4, x + 8, py - arm, color, 3);
      if ((i + row) % 7 === 0) {
        box(x - 10, py - arm - 5, 20, 4, "white");
        box(x - 10, py - arm - 3, 20, 2, "#00cd74");
      }
    }
  }
  box(0, 145, 400, 36, "#00754b");
  text(
    cheering ? "ГОООЛ!  МЫ С ТОБОЙ!" : "ВПЕРЁД, АК БАРС!",
    200,
    163,
    18
  );
  for (let x = 20; x < 400; x += 52) {
    box(x, 3, 32, 4, "#eaffff", 2);
  }
}
function drawGoal() {
  box(46, 190, 308, 166, "#c7e6ea77");
  for (let x = 52; x < 354; x += 13) {
    line(x, 193, x, 352, "#698e9b66");
  }
  for (let y = 200; y < 354; y += 13) {
    line(48, y, 352, y, "#698e9b66");
  }
  line(46, 355, 46, 190, "#ce273b", 8);
  line(46, 190, 354, 190, "#ce273b", 8);
  line(354, 190, 354, 355, "#ce273b", 8);
  line(35, 355, 365, 355, "#ce273b99", 3);
}
function hockeyPlayer(x, y, green, keeper = false) {
  ctx.save();
  ctx.translate(x, y);
  const shirt = green ? "#00874e" : "#ba2840";
  circle(0, 38, keeper ? 40 : 26, "#1c415322");
  box(-25, -7, 50, 47, shirt, 12);
  box(-25, 18, 50, 7, "#ffffff");
  line(-20, 0, -40, 25, shirt, 19);
  line(20, 0, 40, 25, shirt, 19);
  circle(-40, 25, 10, "#122b35");
  circle(40, 25, 10, "#122b35");
  box(-23, 32, 19, 31, "#f1f6f6", 5);
  box(4, 32, 19, 31, "#f1f6f6", 5);
  box(-25, 57, 23, 7, "#1b303a", 3);
  box(2, 57, 23, 7, "#1b303a", 3);
  circle(0, -14, 19, "#ffffff", "#37536b", 2);
  box(-15, -17, 30, 15, "#284654", 4);
  for (let x = -12; x <= 12; x += 6) {
    line(x, -17, x, -3, "#dbe9ec", 1);
  }
  line(-14, -10, 14, -10, "#dbe9ec", 1);
  if (keeper) {
    box(-54, 8, 27, 38, "white", 10);
    box(29, 8, 22, 36, "#eef6fb", 6);
    line(41, 12, 53, 62, "#263c45", 5);
    line(53, 62, 15, 62, "#263c45", 5);
  } else {
    line(39, 15, 64, 75, "#222f35", 6);
    line(64, 75, 32, 75, "#222f35", 6);
  }
  text(green ? "20" : "1", 0, 8, 13);
  ctx.restore();
}
function drawShoot(g, time) {
  ice();
  drawFans(time);
  box(0, 181, 400, 12, "#f3fbff");
  box(0, 181, 400, 3, "#f0ca3d");
  line(0, 425, 400, 425, "#1764b142", 5);
  circle(200, 350, 112, "#47aec122", "#188ba333", 3);
  if (g.turn === "attack") {
    drawGoal();
    let keeperX = 200 + Math.sin(time / 380) * 20;
    let keeperY = 278;
    let progress = 0;
    if (g.keeper) {
      progress = g.phase === "flight"
        ? 1 - g.remaining / 580
        : 1;
      keeperX = 200 +
        ([100, 200, 300][g.keeper.side] - 200) *
        progress;
      keeperY = 278 +
        (g.keeper.high ? -33 : 12) * progress;
    }
    hockeyPlayer(keeperX, keeperY, false, true);
    if (g.phase === "aim") {
      for (const x of [83, 317]) {
        for (const y of [225, 317]) {
          circle(
            x,
            y,
            14 + Math.sin(time / 170) * 2,
            "#00b97522",
            "#00a565aa",
            2
          );
        }
      }
    }
    let puckX = 200;
    let puckY = 544;
    if (g.target) {
      puckX += (g.target.x - 200) * progress;
      puckY += (g.target.y - 544) * progress;
    }
    circle(puckX, puckY + 4, 14, "#11324133");
    circle(puckX, puckY, 14, "#19272d");
    circle(puckX, puckY - 3, 11, "#34444d");
    line(370, 635, 250, 558, "#293b45", 13);
    line(250, 558, 207, 558, "#293b45", 13);
    box(310, 566, 57, 45, "#00764d", 12);
    $("instructions").textContent =
      g.phase === "aim"
        ? `Нажми на точку в воротах • ${Math.ceil(g.remaining / 1000)} сек.`
        : "Твой бросок";
  } else {
    hockeyPlayer(200, 260, false);
    circle(200, 345, 10, "#132833");
    const defend = g.phase === "defend";
    if (defend) {
      const progress = 1 - g.remaining / 850;
      const target = [62, 200, 338][g.direction];
      circle(
        200 + (target - 200) * progress,
        345 + progress * 220,
        10 + progress * 8,
        "#132833"
      );
    }
    for (let i = 0; i < 3; i++) {
      const x = [65, 200, 335][i];
      const selected = g.choice === i;
      box(
        x - 55,
        493,
        110,
        89,
        selected ? "#00a463" : "#084336bb",
        17
      );
      text(["←", "●", "→"][i], x, 538, 37);
    }
    $("instructions").textContent = defend
      ? "Реагируй! Куда летит шайба?"
      : "Ты вратарь. Следи за броском!";
  }
  const defense = $("defense");
  if (defense) {
    defense.style.display =
      g.turn === "defense" ? "flex" : "none";
  }
  box(55, 382, 290, 39, "#063d32dd", 12);
  const round = Math.min(g.playerShots, g.botShots) + 1;
  text(
    round <= 3
      ? `СЕРИЯ ${round} / 3`
      : "ДО ПЕРВОЙ РАЗНИЦЫ",
    200,
    402,
    16
  );
  if (g.phase === "outcome") {
    box(18, 432, 364, 64, "#053c2ff2", 17);
    text(g.message, 200, 465, 21, "#8cffb7");
  }
}
function render(time = performance.now()) {
  if (page !== "game") return;
  if (game) {
    $("score").textContent = `${game.a} : ${game.b}`;
    ctx.clearRect(0, 0, 400, 640);
    if (game.mode === "air") {
      drawAir(game, time);
      window.AB24Match?.goal(ctx, game, time);
    } else {
      drawShoot(game, time);
    }
  }
  animation = requestAnimationFrame(render);
}
function resultScreen(result) {
  window.AB24Match?.reset();
  game = null;
  show("result", `
    <section class="panel result">
      <div class="hero-icon">
        ${result.win ? "🏆" : "🏒"}
      </div>
      <h2>${modeName(result.mode)}</h2>
      <h1 class="${result.win ? "positive" : "negative"}"
        style="font-size:clamp(32px,7vw,60px)">
        ${result.win ? "ПОБЕДА!" : "ПОРАЖЕНИЕ"}
      </h1>
      <div class="result-score">
        ${result.a}:${result.b}
      </div>
      <h2 class="${result.points >= 0
        ? "positive"
        : "negative"}">
        ${signed(result.points)} ОЧКОВ
      </h2>
      ${!result.win && result.points === 0
        ? "<p>🛡️ Действует защита нового игрока.</p>"
        : ""}
      <div id="kcMatchReward"></div>
      <div id="ak23Match"></div>
      ${btn("ИГРАТЬ ЕЩЁ", result.mode, "primary")}
      ${back()}
    </section>
  `);
  sound(result.win ? "award" : "miss");
  KHL.matchResult(result);
  AK23.match(result);
}
document.addEventListener("keydown", event => {
  if (page !== "game" || game?.phase !== "defend") return;
  const keys = {
    ArrowLeft: 0,
    ArrowDown: 1,
    ArrowUp: 1,
    ArrowRight: 2
  };
  if (event.key in keys) {
    event.preventDefault();
    socket.emit("defend", keys[event.key]);
  }
});
screen.addEventListener("click", async event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  unlockAudio();
  try {
    switch (action) {
      case "welcome":
        welcome();
        break;
      case "register":
      case "login":
      case "recover":
        auth(action);
        break;
      case "menu":
        await menu();
        break;
      case "cards":
        await KHL.open("home");
        break;
      case "myCards":
        await KHL.open("collection");
        break;
      case "rating":
        await rating();
        break;
      case "history":
        await historyPage();
        break;
      case "profile":
        await profile();
        break;
      case "friends":
        await friends();
        break;
      case "settings":
        settings();
        break;
      case "copySecret":
        await copyText($("secret").textContent.trim());
        break;
      case "copyLink":
        await copyText($("link").value);
        break;
      case "share":
        if (navigator.share) {
          await navigator.share({
            title: "АК БАРС АЭРОХОККЕЙ",
            text: "Сыграй со мной в хоккей и побей мой рейтинг!",
            url: $("link").value
          });
        } else {
          await copyText($("link").value);
        }
        break;
      case "toggleSound":
        await api("settings", {
          sound: !me.sound,
          volume: me.volume
        });
        await menu();
        sound("award");
        break;
      case "cosmetics24":
        if (window.AB24Shop) {
          window.AB24Shop.open();
        } else {
          notify("Персонализация временно недоступна");
        }
        break;
      case "saveSettings":
        await api("settings", {
          sound: $("soundEnabled").checked,
          volume: Number($("volume").value) / 100
        });
        me = await api("me");
        sound("award");
        notify("Настройки сохранены");
        break;
      case "bullitsMenu":
        bullitsMenu3();
        break;
      case "bullitsTraining":
        await openBullits3(true, false);
        break;
      case "bullitsFriend":
        bullitsDialog3("friend");
        break;
      case "bullitsHelp":
        bullitsDialog3("help");
        break;
      case "shoot":
        await openBullits3(false, false);
        break;
      case "air":
        closeBullits3();
        if (!socket?.connected) {
          throw new Error(
            "Нет подключения к серверу."
          );
        }
        socket.emit("start", "air");
        break;
      case "left":
        socket.emit("defend", 0);
        break;
      case "center":
        socket.emit("defend", 1);
        break;
      case "right":
        socket.emit("defend", 2);
        break;
      case "logout":
        closeBullits3();
        window.AB24Account?.clear();
        window.AB24Match?.reset();
        await api("logout", {});
        socket?.disconnect();
        KHL.reset();
        AK23.reset();
        me = null;
        welcome();
        break;
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      notify("Ошибка", error.message);
    }
  }
});
async function init() {
  try {
    me = await api("me");
    await menu();
    connect();
  } catch {
    welcome();
  }
}
init();
