/* АК БАРС 2.5 — ПРОГНОЗЫ И ТУРНИР КХЛ */

(() => {
  "use strict";

  const API = "/api/predictions-soon/likes";

  const css = document.createElement("style");

  css.textContent = `

    #ab25-menu {
      display:flex !important;
      align-items:center;
      justify-content:space-between;
      gap:8px;
      width:100%;
      box-sizing:border-box;
    }

    #ab25-tournament-menu {
      display:flex !important;
      align-items:center;
      justify-content:center;
      gap:8px;
      width:100%;
      box-sizing:border-box;
      text-align:center;
    }

    #ab25-menu .ab25-badge {
      color:#ffda68;
      background:#ffca3018;
      border:1px solid #ffca3055;
      padding:5px 9px;
      border-radius:9px;
      font-size:10px;
      font-weight:900;
      letter-spacing:.4px;
      white-space:nowrap;
      animation:ab25pulse 2.5s infinite;
    }

    @keyframes ab25pulse {
      0%,100% {
        box-shadow:0 0 5px #ffcc3310;
      }
      50% {
        box-shadow:0 0 14px #ffcc3345;
      }
    }

    #ab25-window {
      width:min(420px,calc(100% - 28px));
      max-height:90dvh;
      overflow:auto;
      padding:0;
      margin:auto;
      border-radius:25px;
      border:1px solid #32ffac45;
      background:radial-gradient(
        ellipse at top,
        #10553b,
        #091f18 55%,
        #06140f
      );
      color:white;
      font-family:inherit;
      box-shadow:
        0 25px 80px #000b,
        0 0 40px #00ff8020;
      animation:ab25open .3s ease;
    }

    #ab25-window::backdrop {
      background:#020b08d9;
      backdrop-filter:blur(7px);
    }

    @keyframes ab25open {
      from {
        opacity:0;
        transform:scale(.90) translateY(20px);
      }
      to {
        opacity:1;
        transform:scale(1);
      }
    }

    #ab25-window * {
      box-sizing:border-box;
    }

    #ab25-window .body25 {
      padding:25px 20px 20px;
      text-align:center;
      position:relative;
    }

    #ab25-window .close25 {
      position:absolute;
      top:13px;
      right:13px;
      width:34px;
      height:34px;
      padding:0;
      margin:0;
      background:#ffffff10;
      border:1px solid #ffffff20;
      color:white;
      font-size:20px;
      border-radius:50%;
      cursor:pointer;
    }

    #ab25-window .tag25 {
      display:inline-block;
      background:#ffce4115;
      border:1px solid #ffce4150;
      border-radius:20px;
      padding:6px 14px;
      font-size:11px;
      font-weight:900;
      letter-spacing:1.5px;
      color:#ffda68;
    }

    #ab25-window .icon25 {
      font-size:52px;
      margin:20px 0 12px;
      filter:drop-shadow(0 0 14px #00ff8840);
    }

    #ab25-window .title25 {
      font-weight:1000;
      font-size:24px;
      margin:8px 0;
      color:#fff;
    }

    #ab25-window .subtitle25 {
      font-size:16px;
      font-weight:900;
      color:#61ffb5;
      margin:15px 0 10px;
    }

    #ab25-window .text25 {
      color:#c4ded2;
      font-size:14px;
      line-height:1.55;
      margin:12px 0 18px;
    }

    #ab25-window .date25 {
      padding:13px 10px;
      border-radius:14px;
      background:#00ed8010;
      border:1px solid #00ed8030;
      color:#80ffc3;
      font-size:13px;
      font-weight:800;
      line-height:1.5;
    }

    #ab25-window .support25 {
      display:flex;
      gap:14px;
      align-items:center;
      text-align:left;
      padding:14px;
      margin-top:18px;
      background:#ffffff08;
      border:1px solid #ffffff15;
      border-radius:18px;
    }

    #ab25-window .like25 {
      flex:0 0 100px;
      width:100px;
      min-width:0;
      min-height:105px;
      display:flex;
      flex-direction:column;
      align-items:center;
      justify-content:center;
      gap:5px;
      background:#081d16;
      color:#58ffaf;
      border:2px solid #00d98288;
      border-radius:17px;
      margin:0;
      padding:10px 4px;
      cursor:pointer;
      transition:.25s ease;
      touch-action:manipulation;
    }

    #ab25-window .like25 svg {
      width:29px;
      height:29px;
      fill:none;
      stroke:currentColor;
      stroke-width:1.8;
      transition:.25s ease;
    }

    #ab25-window .like25.active {
      background:linear-gradient(
        145deg,#00d979,#008a50
      );
      border-color:#72ffc0;
      color:white;
      box-shadow:
        0 0 24px #00ff8050,
        inset 0 1px 0 #ffffff40;
    }

    #ab25-window .like25.active svg {
      fill:currentColor;
      transform:scale(1.12);
    }

    #ab25-window .like25:active {
      transform:scale(.92);
    }

    #ab25-window .like25:disabled {
      opacity:.65;
      cursor:wait;
    }

    #ab25-window .count25 {
      font-size:24px;
      font-weight:1000;
      line-height:1.1;
      overflow-wrap:anywhere;
    }

    #ab25-window .label25 {
      font-size:11px;
      letter-spacing:2px;
      font-weight:900;
    }

    #ab25-window .info25 {
      flex:1;
      min-width:0;
    }

    #ab25-window .info25 strong {
      display:block;
      color:white;
      font-size:15px;
      margin-bottom:7px;
    }

    #ab25-window .info25 small {
      font-size:12px;
      line-height:1.5;
      color:#b4d8c6;
    }

    #ab25-window .status25 {
      font-size:12px;
      color:#6affb6;
      min-height:35px;
      font-weight:700;
      padding:12px 0 6px;
    }

    #ab25-window .ok25 {
      width:100%;
      border-radius:14px;
      background:linear-gradient(
        135deg,#00b96e,#007b4c
      );
      color:white;
      border:1px solid #51ffad50;
      padding:15px;
      font-size:15px;
      font-weight:900;
      letter-spacing:.5px;
      margin:5px 0 0;
      cursor:pointer;
    }

    #ab25-window .footer25 {
      margin-top:15px;
      color:#78a692;
      font-size:10px;
      font-weight:800;
      letter-spacing:1.2px;
    }

    @media(max-width:380px) {
      #ab25-window .body25 {
        padding:22px 13px 16px;
      }

      #ab25-window .title25 {
        font-size:21px;
      }

      #ab25-window .like25 {
        flex-basis:82px;
        width:82px;
      }

      #ab25-window .support25 {
        gap:10px;
        padding:10px;
      }

      #ab25-menu {
        font-size:13px !important;
      }

      #ab25-menu .ab25-badge {
        font-size:8px;
        padding:5px 6px;
      }
    }

    @media(prefers-reduced-motion:reduce) {
      #ab25-window,
      #ab25-menu .ab25-badge {
        animation:none;
      }

      #ab25-window * {
        transition:none !important;
      }
    }
  `;

  document.head.appendChild(css);

  function openPredictions() {
    if (document.getElementById("ab25-window")) {
      return;
    }

    const modal = document.createElement("dialog");

    modal.id = "ab25-window";

    modal.setAttribute(
      "aria-labelledby",
      "ab25-title"
    );

    modal.innerHTML = `

      <div class="body25">

        <button
          type="button"
          class="close25"
          aria-label="Закрыть"
        >×</button>

        <div class="tag25">
          COMING SOON
        </div>

        <div class="icon25">
          🎄🏒
        </div>

        <div class="title25" id="ab25-title">
          ПРОГНОЗЫ КХЛ
        </div>

        <div class="subtitle25">
          Упс! Раздел пока недоступен
        </div>

        <div class="text25">

          Мы готовим для вас кое-что
          особенное!

          <br><br>

          Совсем скоро вы сможете
          прогнозировать победителей
          реальных матчей КХЛ,
          соревноваться с другими игроками
          и получать
          <b>Барс-коины</b>
          за верные прогнозы!

        </div>

        <div class="date25">
          🎁 Планируем открыть раздел
          ближе к Новому году!
        </div>

        <div class="support25">

          <button
            type="button"
            class="like25"
            aria-label="Поддержать обновление"
            aria-pressed="false"
            disabled
          >

            <svg
              viewBox="0 0 24 24"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="
                M7 10v11
                H3a1 1 0 0 1-1-1
                v-9a1 1 0 0 1 1-1
                h4l5-8
                c2 0 3 1 3 3
                l-1 4h5
                a3 3 0 0 1 3 3
                l-2 7
                a3 3 0 0 1-3 2
                H7
              "/>
            </svg>

            <span
              class="count25"
              aria-live="polite"
            >—</span>

            <span class="label25">
              LIKE
            </span>

          </button>

          <div class="info25">

            <strong>
              Ждёшь обновление?
            </strong>

            <small>
              Поставь LIKE, чтобы
              новый раздел вышел быстрее!
              <br><br>
              Каждый голос важен. 💚
            </small>

          </div>

        </div>

        <div class="status25" role="status">
          Загружаем лайки...
        </div>

        <button type="button" class="ok25">
          БУДУ ЖДАТЬ!
        </button>

        <div class="footer25">
          АК БАРС • АЭРОХОККЕЙ
        </div>

      </div>
    `;

    document.body.appendChild(modal);

    const like = modal.querySelector(".like25");
    const count = modal.querySelector(".count25");
    const status = modal.querySelector(".status25");
    const label = modal.querySelector(".label25");

    let liked = false;
    let loaded = false;
    let busy = false;
    let closed = false;

    const controller = new AbortController();

    async function update(value) {
      if (busy || closed) return;

      busy = true;

      const changing = typeof value === "boolean";

      if (changing || !loaded) {
        like.disabled = true;
      }

      const options = {
        credentials: "same-origin",
        cache: "no-store",
        signal: controller.signal
      };

      if (changing) {
        options.method = "PUT";

        options.headers = {
          "Content-Type": "application/json"
        };

        options.body = JSON.stringify({
          liked: value
        });
      }

      try {
        const response = await fetch(API, options);

        if (!response.ok) {
          throw new Error(
            response.status === 401
              ? "Войдите в аккаунт"
              : "Ошибка сервера"
          );
        }

        const data = await response.json();

        if (
          typeof data.liked !== "boolean" ||
          !Number.isInteger(data.total) ||
          data.total < 0
        ) {
          throw new Error("Ошибка данных");
        }

        if (closed) return;

        liked = data.liked;
        loaded = true;

        count.textContent =
          data.total.toLocaleString("ru-RU");

        like.classList.toggle("active", liked);

        like.setAttribute(
          "aria-pressed",
          String(liked)
        );

        label.textContent = liked
          ? "LIKE ✓"
          : "LIKE";

        status.style.color = "#6affb6";

        status.textContent = liked
          ? "💚 Спасибо за поддержку!"
          : "Общий счётчик лайков всех игроков";

      } catch (error) {
        if (closed) return;

        status.style.color = "#ffacac";

        status.textContent =
          error.message === "Войдите в аккаунт"
            ? error.message
            : "Не удалось обновить лайки. Повторим автоматически.";

      } finally {
        busy = false;

        if (!closed) {
          like.disabled = !loaded;
        }
      }
    }

    like.addEventListener("click", () => {
      if (busy || !loaded) return;

      update(!liked);
    });

    modal.querySelector(".close25")
      .addEventListener("click", () => {
        modal.close();
      });

    modal.querySelector(".ok25")
      .addEventListener("click", () => {
        modal.close();
      });

    modal.addEventListener("click", event => {
      if (event.target !== modal) return;

      const box = modal.getBoundingClientRect();

      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      ) {
        modal.close();
      }
    });

    modal.showModal();

    update();

    const timer = setInterval(() => {
      if (!document.hidden && !closed) {
        update();
      }
    }, 10000);

    modal.addEventListener("close", () => {
      closed = true;

      clearInterval(timer);

      controller.abort();

      modal.remove();
    }, { once: true });
  }

  function openTournament() {
    if (document.getElementById("ab25-window")) {
      return;
    }

    const modal = document.createElement("dialog");

    modal.id = "ab25-window";

    modal.setAttribute(
      "aria-labelledby",
      "ab25-title"
    );

    modal.innerHTML = `
      <div class="body25">

        <button
          type="button"
          class="close25"
          aria-label="Закрыть"
        >×</button>

        <div class="tag25">
          COMING SOON
        </div>

        <div class="icon25">
          🏆🏒
        </div>

        <div class="title25" id="ab25-title">
          ТУРНИР КХЛ
        </div>

        <div class="subtitle25">
          Упс! Раздел пока недоступен
        </div>

        <div class="text25">
          Мы готовим для вас кое-что
          особенное!

          <br><br>

          Здесь появится турнир КХЛ.
        </div>

        <div class="date25">
          🏒 Раздел находится в разработке.
        </div>

        <button type="button" class="ok25">
          БУДУ ЖДАТЬ!
        </button>

        <div class="footer25">
          АК БАРС • АЭРОХОККЕЙ
        </div>

      </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector(".close25")
      .addEventListener("click", () => {
        modal.close();
      });

    modal.querySelector(".ok25")
      .addEventListener("click", () => {
        modal.close();
      });

    modal.addEventListener("click", event => {
      if (event.target !== modal) return;

      const box = modal.getBoundingClientRect();

      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      ) {
        modal.close();
      }
    });

    modal.addEventListener("close", () => {
      modal.remove();
    }, { once: true });

    modal.showModal();
  }

  function mount() {
    const screen = document.getElementById("screen");

    if (!screen) return;

    const shoot = screen.querySelector(
      'button[data-action="shoot"]'
    );

    const air = screen.querySelector(
      'button[data-action="air"]'
    );

    const modes = shoot?.closest(".grid");

    if (
      modes &&
      air &&
      modes.contains(air) &&
      !screen.querySelector("#ab25-tournament-menu")
    ) {
      const tournament = document.createElement("button");

      tournament.type = "button";
      tournament.id = "ab25-tournament-menu";
      tournament.className = "menu kc-main-button";

      tournament.innerHTML = `
        <span>🏆 ТУРНИР КХЛ</span>
        <small class="kc-main-new">СКОРО</small>
      `;

      tournament.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        openTournament();
      });

      modes.insertAdjacentElement(
        "afterend",
        tournament
      );
    }

    if (document.getElementById("ab25-menu")) {
      return;
    }

    const cards = screen.querySelector(
      'button[data-action="cards"]'
    );

    if (!cards) return;

    const button = document.createElement("button");

    button.type = "button";
    button.id = "ab25-menu";
    button.className = "menu kc-main-button";

    button.innerHTML = `
      <span>🏒 ПРОГНОЗЫ КХЛ</span>

      <small class="ab25-badge">
        COMING SOON
      </small>
    `;

    button.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      openPredictions();
    });

    cards.insertAdjacentElement(
      "afterend",
      button
    );
  }

  function start() {
    const screen = document.getElementById("screen");

    if (!screen) return;

    mount();

    const observer = new MutationObserver(mount);

    observer.observe(screen, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );
  } else {
    start();
  }
})();
