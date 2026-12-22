// ============================================
// АК БАРС АЭРОХОККЕЙ 2.0
// КОЛЛЕКЦИЯ КХЛ
// By Arefyev | Пост №20
// ============================================

const KHL = (() => {

  const rarity = {
    common: {
      name: "Обычная",
      plural: "Обычные",
      icon: "⚪",
      color: "#edf5ff",
      duration: 2000,
      stars: 1
    },

    rare: {
      name: "Редкая",
      plural: "Редкие",
      icon: "🔵",
      color: "#429cff",
      duration: 2500,
      stars: 2
    },

    epic: {
      name: "Эпическая",
      plural: "Эпические",
      icon: "🟣",
      color: "#c376ff",
      duration: 3000,
      stars: 3
    },

    legendary: {
      name: "Легендарная",
      plural: "Легендарные",
      icon: "🟡",
      color: "#ffcf52",
      duration: 4000,
      stars: 4
    },

    exclusive: {
      name: "Эксклюзивная",
      plural: "Эксклюзивные",
      icon: "🌈",
      color: "#ff85e8",
      duration: 5000,
      stars: 5
    }
  };

  let data = null;
  let view = "home";
  let filter = "all";
  let busy = false;
  let revealTimer = null;
  let owner = null;
  let generation = 0;

  const esc = value => escapeHTML(value);

  const number = value =>
    Number(value || 0).toLocaleString("ru-RU");

  function serial(id) {
    return String(id).padStart(3, "0");
  }

  function storageKey() {
    return "akbars_khl_pending_" + String(me.id);
  }

  function readPending() {
    try {
      const raw = localStorage.getItem(storageKey());
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function savePending(request) {
    try {
      localStorage.setItem(
        storageKey(),
        JSON.stringify(request)
      );
      return true;
    } catch {
      return false;
    }
  }

  function clearPending() {
    try {
      localStorage.removeItem(storageKey());
    } catch {}
  }

  function button(
    label,
    action,
    css = "",
    extra = ""
  ) {
    return `
      <button
        type="button"
        class="${css}"
        data-khl="${action}"
        ${extra}
      >
        ${label}
      </button>
    `;
  }

  function closeDialog() {
    const dialog = $("khlWindow");

    if (dialog) {
      dialog.close();
      dialog.remove();
    }

    clearTimeout(revealTimer);
  }

  function dialog(html, extra = "") {
    closeDialog();

    const element = document.createElement("dialog");

    element.id = "khlWindow";
    element.className = `kc-dialog ${extra}`;

    element.innerHTML = html;

    document.body.appendChild(element);

    element.addEventListener("cancel", event => {
      if (busy) {
        event.preventDefault();
      }
    });

    element.addEventListener("close", () => {
      element.remove();
    });

    element.showModal();

    return element;
  }

  function loading() {
    show("cards", `
      <section class="kc-root">
        <div class="kc-loading">
          <div class="kc-loader"></div>
          <h2>ЗАГРУЖАЕМ КОЛЛЕКЦИЮ</h2>
          <p>Подключение к серверу…</p>
        </div>
      </section>
    `);
  }

  async function open(target = "home") {
    if (!me || busy) return;

    const uid = String(me.id);
    const current = ++generation;

    owner = uid;
    view = target;
    filter = "all";

    loading();

    try {
      const result = await api("cards");

      if (
        current !== generation ||
        !me ||
        String(me.id) !== uid ||
        page !== "cards"
      ) return;

      data = result;

      render();

      const pending = readPending();

      if (pending) {
        dialog(`
          <div class="kc-dialog-icon">🎴</div>
          <h2>НЕЗАВЕРШЁННЫЙ ЗАПРОС</h2>

          <p>
            Связь могла прерваться во время
            предыдущего открытия.
          </p>

          <p>
            Восстановите результат той же операции.
          </p>

          ${button(
            "ВОССТАНОВИТЬ РЕЗУЛЬТАТ",
            "retry",
            "primary"
          )}

          ${button("ПОЗЖЕ", "close")}
        `);
      }

    } catch (error) {
      if (
        current !== generation ||
        page !== "cards"
      ) return;

      show("cards", `
        <section class="kc-root">
          <div class="kc-empty panel">
            <div class="kc-dialog-icon">🔒</div>

            <h2>КАРТОЧКИ КХЛ</h2>

            <p>${esc(error.message)}</p>

            ${button(
              "ПОПРОБОВАТЬ СНОВА",
              "refresh",
              "primary"
            )}

            ${back()}
          </div>
        </section>
      `);
    }
  }

  function pack() {
    return `
      <div class="kc-pack">
        <div class="kc-pack-edge"></div>

        <div class="kc-pack-content">

          <div class="kc-pack-top">
            HOCKEY COLLECTION
          </div>

          <div class="kc-pack-shield">
            20
          </div>

          <div class="kc-pack-brand">
            АК БАРС
          </div>

          <div class="kc-pack-title">
            КХЛ
          </div>

          <div class="kc-pack-season">
            COLLECTION • 01
          </div>

          <div class="kc-pack-bottom">
            1 КАРТОЧКА
          </div>

        </div>

        <div class="kc-pack-shine"></div>
      </div>
    `;
  }

   // ==========================================
  // ОБНОВЛЕНИЕ 2.1
  // Поддержка текстовых карточек без фотографий
  // By Arefyev | Пост №20
  // ==========================================

  function cardMarkup(card, big = false) {
    const r = rarity[card.rarity];

    if (!r) return "";

    const owned = card.quantity > 0;

    const hasImage =
      typeof card.image === "string" &&
      card.image.trim().length > 0;

    const textCard = owned && !hasImage;

    const fullName = String(card.name || "").trim();

    const nameParts = fullName.split(/\s+/);

    const firstName = nameParts[0] || "";

    const lastName = nameParts.slice(1).join(" ");

    const initials = nameParts
      .map(s => s[0] || "")
      .join("");

    const club = String(card.club || "").trim();

    const league = String(
      card.league || "КХЛ"
    ).trim();

    const historical = league === "ИСТОРИЯ";

    return `
      <div
        class="
          kc-card
          kc-${card.rarity}
          ${big ? "kc-big" : ""}
          ${owned ? "" : "kc-locked"}
          ${textCard ? "kc-text-card" : ""}
          ${textCard && historical
            ? "kc-historical"
            : ""}
        "
        style="
          --kc-color:${r.color};
          --kc-angle:${(card.id * 37) % 180}deg;
        "
      >

        <div class="kc-card-inner">

          <div class="kc-card-top">
            <span>#${serial(card.id)}</span>

            <span>
              ${owned ? esc(league) : "КХЛ"}
            </span>
          </div>

          ${textCard ? `

            <div class="kc-text-background"></div>

            <div class="kc-text-content">

              <div class="kc-text-line"></div>

              <div class="kc-text-firstname">
                ${esc(firstName)}
              </div>

              <div class="kc-text-lastname">
                ${esc(lastName)}
              </div>

              <div class="kc-text-divider"></div>

              <div class="kc-text-club">
                ${esc(club)}
              </div>

              <div class="kc-text-line"></div>

            </div>

          ` : `

            <div class="kc-portrait">

              ${owned ? `
                <div class="kc-initials">
                  ${esc(initials)}
                </div>

                <img
                  src="${esc(card.image)}"
                  alt="${esc(card.name)}"
                  loading="lazy"
                  data-khl-photo
                >
              ` : `
                <div class="kc-question">?</div>
              `}

            </div>

          `}

          <div class="kc-card-bottom">

            <div class="kc-stars">
              ${"★".repeat(r.stars)}
            </div>

            ${!textCard ? `
              <div class="kc-player-name">
                ${owned
                  ? esc(card.name)
                  : "НЕ ОТКРЫТА"}
              </div>
            ` : ""}

            <div class="kc-card-rarity">
              ${r.name.toUpperCase()}
            </div>

          </div>

          ${owned && card.quantity > 1 ? `
            <div class="kc-quantity">
              ×${card.quantity}
            </div>
          ` : ""}

        </div>

      </div>
    `;
  } 

  function header() {
    return `
      <div class="kc-header">

        <div>
          <small>АК БАРС • COLLECTION</small>
          <h2>КАРТОЧКИ КХЛ</h2>
        </div>

        <div class="kc-balance">
          🪙 ${number(data.coins)}
        </div>

      </div>

      <div class="kc-links">

        ${button(
          "← МЕНЮ",
          "menu",
          "kc-link"
        )}

        ${button(
          "❔ Как заработать карточки?",
          "quests",
          "kc-link"
        )}

      </div>
    `;
  }

  function progress(value, max) {
    const percentage = Math.max(
      0,
      Math.min(100, value / Math.max(1, max) * 100)
    );

    return `
      <div
        class="kc-progress"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="${max}"
        aria-valuenow="${value}"
      >
        <div style="width:${percentage}%"></div>
      </div>
    `;
  }

  function home() {
    const available =
      data.quests.air.available +
      data.quests.shoot.available;

    const canExchange = data.cards.filter(
      c => c.duplicates >= 3
    ).length;

    return `
      ${header()}

      <div class="kc-stage">

        <div class="kc-stage-light"></div>

        <div class="kc-edition">
          СЕРИЯ 01 • ${data.totalCards} ХОККЕИСТОВ
        </div>

        <div class="kc-pack-wrap">
          ${pack()}
        </div>

        <h2>НАБОР КХЛ</h2>

        <p>
          Одна случайная коллекционная карточка
        </p>

        ${button(
          `ОТКРЫТЬ НАБОР • 🪙 ${data.packPrice}`,
          "pack",
          "kc-open"
        )}

        ${data.coins < data.packPrice ? `
          <div class="kc-warning">
            Не хватает
            ${data.packPrice - data.coins}
            Барс-коинов
          </div>
        ` : ""}

        ${button(
          "ⓘ ШАНСЫ ВЫПАДЕНИЯ",
          "odds",
          "kc-link"
        )}

      </div>

      <div class="kc-overview">
        ${oyModule &&
          oyState?.received &&
          !oyState?.author &&
          oyOwner === String(me?.id)
          ? `
            <div class="oy-count">
              ✨ ${data.collected} + 1
              · Всего: ${data.collected + 1}
            </div>
          `
          : ""}
        <div class="kc-overview-top">
          <b>МОЯ КОЛЛЕКЦИЯ</b>

          <strong>
            ${data.collected}/${data.totalCards}
          </strong>
        </div>

        ${progress(
          data.collected,
          data.totalCards
        )}

        <div class="kc-small">
          Всего экземпляров: ${data.totalCopies}
          · Повторок: ${data.duplicates}
        </div>

      </div>

      <div class="kc-menu">

        ${button(`
          <span>🎴 МОЯ КОЛЛЕКЦИЯ</span>
          <span>→</span>
        `, "collection", "kc-nav")}

        ${button(`
          <span>🔄 ОБМЕНЯТЬ ПОВТОРКИ</span>
          <span class="kc-badge">
            ${canExchange}
          </span>
        `, "exchangeList", "kc-nav")}

        ${button(`
          <span>🎯 ЗАДАНИЯ</span>
          <span class="kc-badge">
            ${available > 0
              ? `🎁 ${available}`
              : "→"}
          </span>
        `, "quests", "kc-nav")}

        ${button(`
          <span>🤝 ОБМЕН КАРТОЧКАМИ</span>
          <span class="kc-soon">СКОРО</span>
        `, "trade", "kc-nav kc-trade")}

      </div>

      ${back()}
    `;
  }

  function collection() {
        // ONLY YOU 2.7

    const hasGift = Boolean(
      oyModule &&
      oyState?.received &&
      !oyState?.author &&
      oyOwner === String(me?.id)
    );
    const cards = data.cards.filter(c =>
      filter === "all" ||
      c.rarity === filter
    );

    return `
      ${header()}
      ${hasGift
        ? oyModule.collectionHTML(data.collected)
        : ""}
      <section class="kc-collection-head">

        <h2>МОЯ КОЛЛЕКЦИЯ</h2>

        <div class="kc-total">
          ${data.collected}
          <small>/ ${data.totalCards}</small>
        </div>

        ${progress(
          data.collected,
          data.totalCards
        )}

        <p>
          Собрано
          ${Math.round(
            data.collected /
            Math.max(1, data.totalCards) * 100
          )}%
        </p>

        <div class="kc-stat-grid">

          <div>
            <b>${data.totalCopies}</b>
            <small>Карточек</small>
          </div>

          <div>
            <b>${data.duplicates}</b>
            <small>Повторок</small>
          </div>

          <div>
            <b>${data.packsOpened}</b>
            <small>Наборов</small>
          </div>

          <div>
            <b>${data.exchanges}</b>
            <small>Обменов</small>
          </div>

        </div>

      </section>

      <section class="kc-breakdown">

        ${data.breakdown.map(item => {
          const r = rarity[item.rarity];

          return `
            <div class="kc-odds-row">
              <span>
                ${r.icon} ${r.plural}
              </span>

              <b style="color:${r.color}">
                ${item.collected}/${item.total}
              </b>
            </div>
          `;
        }).join("")}

      </section>

      <div class="kc-filters">

        ${button(
          "ВСЕ",
          "filter",
          filter === "all" ? "kc-active" : "",
          'data-value="all"'
        )}

        ${Object.entries(rarity).map(([key, r]) =>
          button(
            `${r.icon} ${r.plural}`,
            "filter",
            filter === key ? "kc-active" : "",
            `data-value="${key}"`
          )
        ).join("")}

      </div>

      <div class="kc-cards-grid">

        ${cards.map(card => `
          <button
            type="button"
            class="kc-card-button"
            data-khl="detail"
            data-id="${card.id}"
            aria-label="${
              card.quantity
                ? esc(card.name)
                : "Неоткрытая карточка"
            }"
          >
            ${cardMarkup(card)}
          </button>
        `).join("")}

      </div>

      ${button(
        "🔄 ОБМЕНЯТЬ ПОВТОРКИ",
        "exchangeList"
      )}

      ${button("← К НАБОРАМ", "home")}

      ${back()}
    `;
  }

  function exchangeList() {
    const cards = data.cards.filter(
      c => c.duplicates > 0
    );

    return `
      ${header()}

      <section class="kc-breakdown">

        <h2>🔄 ОБМЕН ПОВТОРОК</h2>

        <p>
          Обменяй три одинаковые повторные
          карточки на одну новую.
        </p>

        <p>
          Основной экземпляр всегда остаётся
          в твоей коллекции.
        </p>

        <p>
          Пока коллекция не собрана полностью,
          обмен выдаёт отсутствующего хоккеиста.
        </p>

      </section>

      ${cards.length ? cards.map(card => `
        <section class="kc-exchange-row">

          <div class="kc-mini-card">
            ${cardMarkup(card)}
          </div>

          <div class="kc-exchange-info">

            <h3>${esc(card.name)}</h3>

            <div style="
              color:${rarity[card.rarity].color}
            ">
              ${rarity[card.rarity].name}
            </div>

            <p>
              Экземпляров: ${card.quantity}<br>
              Повторок: ${card.duplicates}
            </p>

            ${button(
              card.duplicates >= 3
                ? "ОБМЕНЯТЬ 3 ПОВТОРКИ"
                : `Нужно ещё ${3 - card.duplicates}`,
              "exchange",
              card.duplicates >= 3 ? "primary" : "",
              `data-id="${card.id}"
               ${card.duplicates < 3
                 ? "disabled"
                 : ""}`
            )}

          </div>

        </section>
      `).join("") : `
        <section class="kc-empty">
          <div class="kc-dialog-icon">🎴</div>
          <h3>ПОВТОРОК ПОКА НЕТ</h3>
          <p>Открывай наборы и собирай коллекцию.</p>
        </section>
      `}

      ${button("← К НАБОРАМ", "home")}

      ${back()}
    `;
  }

  function render() {
    if (
      !data ||
      !me ||
      String(me.id) !== owner
    ) return;

    const html =
      view === "collection"
        ? collection()
        : view === "exchange"
          ? exchangeList()
          : home();

    show("cards", `
      <section class="kc-root">
        ${html}
      </section>
    `);
  }

  function detail(id) {
    const card = data.cards.find(c => c.id === id);

    if (!card) return;

    if (!card.quantity) {
      dialog(`
        <div class="kc-dialog-icon">🔒</div>

        <h2>КАРТОЧКА НЕ ОТКРЫТА</h2>

        <p>
          Продолжай открывать наборы
          и выполнять задания.
        </p>

        ${button("ПОНЯТНО", "close", "primary")}
      `);

      return;
    }

    const first = new Date(
      Number(card.first_received)
    ).toLocaleDateString("ru-RU");

    dialog(`
      ${cardMarkup(card, true)}

      <h2>${esc(card.name)}</h2>

      <p>
        Номер карточки: #${serial(card.id)}<br>
        Экземпляров: ${card.quantity}<br>
        Повторок: ${card.duplicates}<br>
        Получена: ${first}
      </p>

      ${card.duplicates >= 3 ? button(
        "ОБМЕНЯТЬ 3 ПОВТОРКИ",
        "exchange",
        "primary",
        `data-id="${card.id}"`
      ) : ""}

      ${button("ЗАКРЫТЬ", "close")}
    `);
  }

  function odds() {
    dialog(`
      <div class="kc-dialog-icon">🎲</div>

      <h2>ШАНСЫ ВЫПАДЕНИЯ</h2>

      <p>
        Один набор содержит одну карточку.
      </p>

      ${data.breakdown.map(item => {
        const r = rarity[item.rarity];

        return `
          <div class="kc-odds-row">

            <span>${r.icon} ${r.plural}</span>

            <b style="color:${r.color}">
              ${item.chance}%
            </b>

          </div>
        `;
      }).join("")}

      <p>
        Все хоккеисты внутри одной редкости
        имеют одинаковые шансы.
      </p>

      <p>
        Каждое открытие независимо.
        Возможно получение повторок.
      </p>

      ${button("ПОНЯТНО", "close", "primary")}
    `);
  }

  function quests() {
    dialog(`
      <div class="kc-dialog-icon">🎯</div>

      <h2>КАК ЗАРАБОТАТЬ КАРТОЧКИ?</h2>

      <div class="kc-coin-info">
        🪙 +${data.winCoins} Барс-коинов
        за каждую победу
      </div>

      ${["air", "shoot"].map(mode => {
        const q = data.quests[mode];

        const title = mode === "air"
          ? "🏒 МАСТЕР АЭРОХОККЕЯ"
          : "🥅 КОРОЛЬ БУЛЛИТОВ";

        return `
          <section class="kc-quest">

            <h3>${title}</h3>

            <p>
              Выиграй ${q.goal} матчей
              ${mode === "air"
                ? "в аэрохоккей"
                : "по буллитам"}
            </p>

            ${progress(q.progress, q.goal)}

            <div class="kc-quest-progress">
              ${q.progress}/${q.goal}
            </div>

            <p>🎴 Награда: 1 карточка</p>

            ${q.available > 0 ? `
              <div class="kc-available">
                Доступно наград: ${q.available}
              </div>

              ${button(
                "ЗАБРАТЬ КАРТОЧКУ",
                "quest",
                "primary",
                `data-mode="${mode}"`
              )}
            ` : `
              <div class="kc-small">
                Осталось побед:
                ${q.goal - q.progress}
              </div>
            `}

          </section>
        `;
      }).join("")}

      <p>
        Задания повторяются.
        Лишние победы не сгорают.
      </p>

      ${button("ЗАКРЫТЬ", "close")}
    `);
  }

  function trade() {
    dialog(`
      <div class="kc-trade-icon">🔄</div>

      <h2>В РАЗРАБОТКЕ</h2>

      <p>
        Возможность обмениваться карточками
        КХЛ с друзьями появится в одном из
        следующих обновлений.
        Следите за новостями!
      </p>

      ${button("ПОНЯТНО", "close", "primary")}
    `);
  }

  function particles(type) {
    const count = {
      common: 0,
      rare: 12,
      epic: 22,
      legendary: 34,
      exclusive: 48
    }[type];

    return Array.from(
      { length: count },
      (_, i) => {
        const angle = Math.random() * 360;
        const length = 80 + Math.random() * 150;

        return `
          <i
            class="kc-particle"
            style="
              --a:${angle}deg;
              --d:${length}px;
              --delay:${Math.random() * 1.2}s;
              --particle:${
                type === "exclusive"
                  ? `hsl(${i * 37},100%,72%)`
                  : rarity[type].color
              };
            "
          ></i>
        `;
      }
    ).join("");
  }

  function reveal(reward) {
    const r = rarity[reward.rarity];

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    function finish() {
      clearTimeout(revealTimer);

      busy = false;

      if (
        !me ||
        String(me.id) !== owner ||
        page !== "cards"
      ) {
        closeDialog();
        return;
      }

      sound("award");

      dialog(`
        <div
          class="kc-reward"
          style="--kc-color:${r.color}"
        >

          <div
            class="kc-reward-title"
            style="color:${r.color}"
          >
            ${r.icon} ${r.name.toUpperCase()}
          </div>

          ${cardMarkup(reward, true)}

          <h2>${esc(reward.name)}</h2>

          <div class="${
            reward.isNew
              ? "kc-new"
              : "kc-duplicate"
          }">
            ${reward.isNew
              ? "✨ НОВАЯ КАРТОЧКА!"
              : "🔄 ПОВТОРКА"}
          </div>

          <p>
            Экземпляров: ${reward.quantity}
            · Повторок: ${reward.duplicates}
          </p>

          ${button(
            "ПРОДОЛЖИТЬ",
            "close",
            "primary"
          )}

          ${button(
            "МОЯ КОЛЛЕКЦИЯ",
            "collection"
          )}

        </div>
      `, "kc-reward-dialog");
    }

    if (reduced) {
      finish();
      return;
    }

    const element = dialog(`
      <div
        class="kc-opening kc-${reward.rarity}"
        style="
          --kc-color:${r.color};
          --kc-duration:${r.duration}ms;
        "
      >

        <div class="kc-rays"></div>

        <div class="kc-opening-pack">
          ${pack()}
        </div>

        <div class="kc-card-back">
          <div class="kc-back-shield">20</div>
          <b>АК БАРС</b>
          <small>КХЛ COLLECTION</small>
        </div>

        <div class="kc-particles">
          ${particles(reward.rarity)}
        </div>

        <div class="kc-opening-text">
          ОТКРЫТИЕ НАБОРА
        </div>

        <button
          type="button"
          id="kcSkip"
          class="kc-skip"
        >
          ПРОПУСТИТЬ ›
        </button>

      </div>
    `, "kc-opening-dialog");

    element.querySelector("#kcSkip").onclick =
      finish;

    sound("hit");

    revealTimer = setTimeout(
      finish,
      r.duration
    );
  }

  async function sendRequest(request) {
    if (busy) return;

    busy = true;

    const uid = String(me.id);

    dialog(`
      <div class="kc-loader"></div>
      <h2>ПОЛУЧАЕМ КАРТОЧКУ</h2>
      <p>Сохраняем результат на сервере…</p>
    `);

    try {
      const response = await fetch(
        "/api/cards/action",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(request)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (
          response.status === 400 ||
          response.status === 409
        ) {
          clearPending();
        }

        throw new Error(
          result.error || "Ошибка открытия набора."
        );
      }

      if (!me || String(me.id) !== uid) {
        busy = false;
        closeDialog();
        return;
      }

      clearPending();

      data = result.state;

      if (page !== "cards") {
        busy = false;
        closeDialog();
        return;
      }

      render();

      reveal(result.reward);

    } catch (error) {
      busy = false;

      closeDialog();

      if (page !== "cards") return;

      dialog(`
        <div class="kc-dialog-icon">⚠️</div>

        <h2>НЕ УДАЛОСЬ ЗАВЕРШИТЬ</h2>

        <p>${esc(error.message)}</p>

        ${readPending()
          ? button(
              "ПРОВЕРИТЬ РЕЗУЛЬТАТ",
              "retry",
              "primary"
            )
          : button(
              "ОБНОВИТЬ КОЛЛЕКЦИЮ",
              "refresh",
              "primary"
            )}

        ${button("ЗАКРЫТЬ", "close")}
      `);
    }
  }

  async function action(type, cardId) {
    if (busy || !data || !me) return;

    if (readPending()) {
      notify(
        "Предыдущее открытие",
        "Сначала восстановите результат."
      );

      await open(view);
      return;
    }

    if (
      type === "pack" &&
      data.coins < data.packPrice
    ) {
      quests();
      return;
    }

    const request = {
      requestId: crypto.randomUUID(),
      action: type,
      version: data.version
    };

    if (type === "exchange") {
      request.cardId = cardId;
    }

    if (!savePending(request)) {
      notify(
        "Ошибка сохранения",
        "Разрешите браузеру хранение данных."
      );

      return;
    }

    await sendRequest(request);
  }

  function confirmExchange(id) {
    const card = data.cards.find(
      c => c.id === id
    );

    if (!card || card.duplicates < 3) return;

    dialog(`
      <div class="kc-trade-icon">🔄</div>

      <h2>ПОДТВЕРДИТЬ ОБМЕН</h2>

      <h3>${esc(card.name)}</h3>

      <p>
        Будет списано 3 повторки.
        Основная карточка останется в коллекции.
      </p>

      ${button(
        "ОБМЕНЯТЬ",
        "confirmExchange",
        "primary",
        `data-id="${id}"`
      )}

      ${button("ОТМЕНА", "close")}
    `);
  }

  async function matchResult(result) {
    if (!result.win || !me) return;

    const uid = String(me.id);

    try {
      const state = await api("cards");

      if (
        !me ||
        String(me.id) !== uid ||
        page !== "result"
      ) return;

      const holder = $("kcMatchReward");

      if (!holder) return;

      const q = state.quests[result.mode];

      holder.innerHTML = `
        <div class="kc-match-reward">

          <b>
            🪙 +${state.winCoins} БАРС-КОИНОВ
          </b>

          <p>
            Баланс: ${number(state.coins)}
          </p>

          <div>
            🎴 Прогресс задания:
            ${q.progress}/${q.goal}
          </div>

          ${progress(q.progress, q.goal)}

          ${q.available > 0
            ? `<p>🎁 Доступна награда!</p>`
            : ""}

        </div>
      `;

      if (q.available > 0) {
        notify(
          "🎴 ДОСТУПНА НАГРАДА",
          "Заберите карточку в разделе заданий."
        );
      }

    } catch {
      // Если карточки отключены,
      // результат матча остаётся доступен.
    }
  }

  function reset() {
    generation++;
    busy = false;
    data = null;
    owner = null;
    filter = "all";
    closeDialog();
  }

  document.addEventListener("error", event => {
    if (
      event.target instanceof HTMLImageElement &&
      event.target.hasAttribute("data-khl-photo")
    ) {
      event.target.style.display = "none";
    }
  }, true);

  document.addEventListener("click", async event => {
    const target = event.target.closest(
      "[data-khl]"
    );

    if (!target || busy || target.disabled) return;

    unlockAudio();

    const id = Number(target.dataset.id);

    try {
      switch (target.dataset.khl) {

        case "close":
          closeDialog();
          break;

        case "menu":
          closeDialog();
          await menu();
          break;

        case "refresh":
          closeDialog();
          await open(view);
          break;

        case "home":
          closeDialog();
          view = "home";
          render();
          break;

        case "collection":
          closeDialog();
          view = "collection";
          filter = "all";
          render();
          break;

        case "exchangeList":
          closeDialog();
          view = "exchange";
          render();
          break;

        case "filter":
          filter = target.dataset.value;
          render();
          break;

        case "detail":
          detail(id);
          break;

        case "odds":
          odds();
          break;

        case "quests":
          quests();
          break;

        case "trade":
          trade();
          break;

        case "pack":
          await action("pack");
          break;

        case "quest":
          await action(
            "quest_" + target.dataset.mode
          );
          break;

        case "exchange":
          confirmExchange(id);
          break;

        case "confirmExchange":
          await action("exchange", id);
          break;

        case "retry": {
          const request = readPending();

          if (request) {
            await sendRequest(request);
          } else {
            closeDialog();
            await open(view);
          }

          break;
        }

      }
    } catch (error) {
      notify("Ошибка", error.message);
    }
  });
// ONLY YOU — просмотр золотой карточки

function openPersonalCard(event) {

  const target = event.target.closest?.(
    "[data-oy-card]"
  );

  if (!target) return;

  if (
    event.type === "keydown" &&
    event.key !== "Enter" &&
    event.key !== " "
  ) return;

  if (
    !oyModule ||
    !oyState?.received ||
    oyState?.author ||
    oyOwner !== String(me?.id)
  ) return;

  event.preventDefault();

  unlockAudio();

  oyModule.showCard();
}

document.addEventListener(
  "click",
  openPersonalCard
);

document.addEventListener(
  "keydown",
  openPersonalCard
);
return { open, matchResult, reset, cardMarkup };

})();
