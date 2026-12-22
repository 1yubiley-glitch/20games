/* АК БАРС 2.4 — ТВОЙ СТИЛЬ */

(() => {
  "use strict";

  const C = window.ABCosmeticsCatalog;
  if (!C) return;

  let root = null;
  let frame = 0;
  let selected = "paddle";
  let preview = { ...C.defaults };

  const tabs = {
    paddle: "🏒 Моя битка",
    botPaddle: "🤖 Битка бота",
    puck: "⚫ Шайба",
    trail: "💫 След",
    goal: "💥 Гол",
    glow: "✨ Свечение"
  };

  function category() {
    return selected === "botPaddle"
      ? "paddle"
      : selected;
  }

  function circle(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function disk(ctx, x, y, r, color, paddle) {
    ctx.save();

    ctx.shadowColor = "#0009";
    ctx.shadowBlur = 8;

    circle(ctx, x, y + 3, r, "#001b19");

    ctx.shadowBlur = 0;

    const gradient = ctx.createRadialGradient(
      x - r * .35,
      y - r * .4,
      1,
      x,
      y,
      r
    );

    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(.28, color);
    gradient.addColorStop(.76, color);
    gradient.addColorStop(1, "#101d25");

    circle(ctx, x, y, r, gradient);

    ctx.strokeStyle = "#ffffff70";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (paddle) {
      circle(ctx, x, y, r * .69, "#0004");
      circle(ctx, x, y, r * .55, gradient);

      ctx.strokeStyle = "#ffffff65";
      ctx.stroke();
    }

    ctx.restore();
  }

  function particles(ctx, x, y, color, t, size) {
    ctx.save();

    for (let i = 0; i < 24; i++) {
      const angle = i * Math.PI * 2 / 24;
      const distance = size * (.3 + t * .7);

      ctx.globalAlpha = 1 - t * .85;

      circle(
        ctx,
        x + Math.cos(angle) * distance,
        y + Math.sin(angle) * distance,
        1.5 + i % 3,
        color
      );
    }

    ctx.restore();
  }

  function icon(canvas, item) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, 96, 96);

    if (item.key === "none") {
      ctx.font = "34px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff88";
      ctx.fillText("—", 48, 59);
      return;
    }
    if (
      window.AB24Render &&
      (item.category === "paddle" ||
       item.category === "puck")
    ) {
      const rendered = window.AB24Render.disk(
        ctx,
        48,
        46,
        item.category === "paddle" ? 37 : 32,
        item,
        item.category === "paddle",
        0
      );

      if (rendered) return;
    }
    switch (item.category) {
      case "paddle":
        disk(ctx, 48, 46, 37, item.color, true);
        break;

      case "puck":
        disk(ctx, 48, 46, 32, item.color, false);
        break;

      case "trail":
        for (let i = 10; i >= 0; i--) {
          ctx.globalAlpha = 1 - i / 12;

          circle(
            ctx,
            72 - i * 5,
            30 + i * 3,
            13 - i,
            item.color
          );
        }

        ctx.globalAlpha = 1;
        disk(ctx, 72, 30, 14, "#222222", false);
        break;

      case "goal":
        particles(ctx, 48, 48, item.color, .8, 43);
        circle(ctx, 48, 48, 10, item.color);
        break;

      case "glow":
        ctx.save();
        ctx.shadowColor = item.color;
        ctx.shadowBlur = 17;
        circle(ctx, 48, 48, 31, item.color);
        ctx.restore();

        disk(ctx, 48, 48, 25, "#008858", true);
        break;
    }
  }

  function draw(time) {
    if (!root || !root.isConnected) return;

    const canvas = root.querySelector("#ab24-preview");
    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const t = reduced ? 1 : time / 1000;

    const player = C.getItem(preview.paddle);
    const bot = C.getItem(preview.botPaddle);
    const puck = C.getItem(preview.puck);
    const trail = C.getItem(preview.trail);
    const glow = C.getItem(preview.glow);
    const goal = C.getItem(preview.goal);

    ctx.clearRect(0, 0, 540, 210);

    ctx.strokeStyle = "#ffffff40";
    ctx.lineWidth = 2;

    ctx.strokeRect(14, 14, 512, 182);

    ctx.beginPath();
    ctx.moveTo(270, 14);
    ctx.lineTo(270, 196);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(270, 105, 46, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ffffff50";
    ctx.fillRect(12, 68, 5, 74);
    ctx.fillRect(523, 68, 5, 74);

    const playerY = 108 + Math.sin(t * 2) * 25;
    const botY = 108 + Math.cos(t * 2) * 25;

    if (glow.key !== "none") {
      ctx.save();

      ctx.shadowColor = glow.color;
      ctx.shadowBlur = 24;

      ctx.globalAlpha =
        glow.key === "pulse"
          ? .65 + Math.sin(t * 5) * .3
          : .85;

      circle(ctx, 86, playerY, 34, glow.color);

      ctx.restore();
    }

  if (!window.AB24Render?.disk(
  ctx, 86, playerY, 30, player, true, t * 1000
)) {
  disk(ctx, 86, playerY, 30, player.color, true);
}

      if (!window.AB24Render?.disk(
      ctx,
      454,
      botY,
      30,
      bot,
      true,
      t * 1000
    )) {
      disk(
        ctx,
        454,
        botY,
        30,
        bot.key === "classic"
          ? "#ed3047"
          : bot.color,
        true
      );
    }

    const px = 270 + Math.sin(t * 2.5) * 126;
    const py = 105 + Math.sin(t * 4) * 39;

    if (trail.key !== "none") {
      ctx.save();

      for (let i = 16; i > 0; i--) {
        const past = t - i * .018;

        ctx.globalAlpha = (17 - i) / 25;

        const color =
          trail.key === "rainbow"
            ? `hsl(${(t * 150 + i * 16) % 360},100%,65%)`
            : trail.color;

        circle(
          ctx,
          270 + Math.sin(past * 2.5) * 126,
          105 + Math.sin(past * 4) * 39,
          12 - i * .5,
          color
        );
      }

      ctx.restore();
    }

    if (!window.AB24Render?.disk(
  ctx, px, py, 15, puck, false, t * 1000
)) {
  disk(ctx, px, py, 15, puck.color, false);
}

    if (
      selected === "goal" &&
      goal.key !== "none"
    ) {
      if (
        window.AB24Render &&
        goal.key !== "classic"
      ) {
        window.AB24Render.goal(
          ctx,
          445,
          105,
          goal,
          reduced ? .55 : t % 1
        );
      } else {
        particles(
          ctx,
          480,
          105,
          goal.color,
          reduced ? .55 : t % 1,
          65
        );
      }
    }
    if (!reduced) {
      frame = requestAnimationFrame(draw);
    }
  }

  function refreshPreview() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }
  let shopBusy = false;
  let shopError = "";

  async function purchaseOrEquip() {
    if (shopBusy) return;

    const account = window.AB24Account;
    const state = account?.state();

    if (!state) return;

    const slot = selected;
    const item = C.getItem(preview[slot]);

    if (!item) return;

    const owned = state.owned.includes(item.id);

    if (!owned) {
      if (state.coins < item.price) {
        alert(
          "Не хватает " +
          (item.price - state.coins) +
          " монет"
        );
        return;
      }

      const accepted = confirm(
        `Купить «${item.name}»?\n\n` +
        `Стоимость: ${item.price} монет\n` +
        `Баланс: ${state.coins}\n` +
        `Останется: ${state.coins - item.price}\n\n` +
        "Предмет останется навсегда."
      );

      if (!accepted) return;
    }

    shopBusy = true;
    shopError = "";

    render();

    try {
      if (!owned) {
        await account.buy(item.id);

        alert(
          "🎉 Покупка завершена!\n" +
          "Нажмите «Установить»."
        );
      } else {
        await account.equip(slot, item.id);

        alert("✅ Предмет установлен!");
      }
    } catch (error) {
      shopError = error.message;

      try {
        await account.load();
      } catch {}
    } finally {
      shopBusy = false;
      render();
    }
  }
  function render() {
    if (!root) return;

    const tabBar = root.querySelector(".ab24-tabs");
    const grid = root.querySelector(".ab24-grid");
    const info = root.querySelector(".ab24-info");

    tabBar.innerHTML = Object.entries(tabs)
      .map(([key, title]) => `
        <button
          type="button"
          class="ab24-tab ${selected === key ? "active" : ""}"
          data-tab24="${key}"
        >${title}</button>
      `).join("");

    const items = C.getCategory(category());

    grid.innerHTML = items.map(item => `
      <button
        type="button"
        class="ab24-item ${
          preview[selected] === item.id ? "selected" : ""
        }"
        data-item24="${item.id}"
      >
        <canvas width="96" height="96"></canvas>

        <span>${item.name}</span>

        <span class="${item.free ? "ab24-free" : "ab24-price"}">
          ${item.free ? "БЕСПЛАТНО" : "🪙 " + item.price}
        </span>
      </button>
    `).join("");

    grid.querySelectorAll("[data-item24]").forEach(button => {
      const item = C.getItem(button.dataset.item24);

      icon(button.querySelector("canvas"), item);
    });

    const item = C.getItem(preview[selected]);

      const account = window.AB24Account;
    const state = account?.state();

    const owned =
      state?.owned?.includes(item.id) || false;

    const equipped =
      state?.equipped?.[selected] === item.id;

    const balance = state?.coins ?? 0;

    let label = "Магазин недоступен";

    if (state) {
      if (equipped) {
        label = "✅ УСТАНОВЛЕНО";
      } else if (owned) {
        label = "УСТАНОВИТЬ";
      } else if (balance < item.price) {
        label =
          "Не хватает " +
          (item.price - balance) +
          " монет";
      } else {
        label = "КУПИТЬ ЗА 🪙 " + item.price;
      }
    }

    if (shopBusy) label = "Подождите...";

    const collected = C.getPaidItems().filter(
      product => state?.owned?.includes(product.id)
    ).length;

    info.innerHTML = `
      <div class="ab24-name">
        ${item.name}
      </div>

      <div class="ab24-description">
        ${state ? `🪙 Баланс: ${balance}` : "Предпросмотр"}
        <br>
        🎨 Коллекция: ${collected}/45
        <br>
        ${
          owned
            ? "✅ Предмет получен"
            : "Цена: 🪙 " + item.price
        }
      </div>

      <div class="ab24-error"></div>

      <button
        type="button"
        class="ab24-action"
        ${
          !state ||
          equipped ||
          shopBusy ||
          (!owned && balance < item.price)
            ? "disabled"
            : ""
        }
      >
        ${label}
      </button>
    `;

    const errorBox = info.querySelector(".ab24-error");

    errorBox.textContent = shopError;
    errorBox.style.color = "#ff9d9d";

    info.querySelector(".ab24-action")
      .addEventListener("click", purchaseOrEquip);

    grid.querySelectorAll("[data-item24]").forEach(button => {
      const product = C.getItem(button.dataset.item24);

      const price = button.querySelector(
        ".ab24-price, .ab24-free"
      );

      if (!price || !state) return;

      if (state.equipped[selected] === product.id) {
        price.textContent = "✓ УСТАНОВЛЕНО";
        price.className = "ab24-free";
      } else if (state.owned.includes(product.id)) {
        price.textContent = "✓ ПОЛУЧЕНО";
        price.className = "ab24-free";
      }
    });

    refreshPreview();
  }

  function close() {
    cancelAnimationFrame(frame);

    if (root) {
      root.remove();
      root = null;
    }

    document.removeEventListener("keydown", keyboard);
  }

  function keyboard(event) {
    if (event.key === "Escape") close();
  }

  function open() {
    if (root) return;

    preview = { ...C.defaults };
    selected = "paddle";

    root = document.createElement("div");
    root.id = "ab24-shop";

    root.innerHTML = `
      <div
        class="ab24-window"
        role="dialog"
        aria-modal="true"
        aria-label="Персонализация"
      >
        <div class="ab24-header">
          <div>
<div class="ab24-title">
  🛒 МАГАЗИН
</div>

            <div class="ab24-subtitle">
             АК БАРС • ТВОЙ СТИЛЬ
            </div>
          </div>

          <button
            type="button"
            class="ab24-close"
            aria-label="Закрыть"
          >✕</button>
        </div>

        <div class="ab24-preview">
          <canvas
            id="ab24-preview"
            width="540"
            height="210"
          ></canvas>

          <div class="ab24-preview-label">
            ПРЕДПРОСМОТР
          </div>
        </div>

        <div class="ab24-tabs"></div>

        <div class="ab24-grid"></div>

        <div class="ab24-info"></div>

        <button type="button" class="ab24-reset">
          ↺ Сбросить предпросмотр
        </button>
      </div>
    `;

    document.body.appendChild(root);

    root.addEventListener("click", event => {
      event.stopPropagation();

      const button = event.target.closest("button");

      if (event.target === root) {
        close();
        return;
      }

      if (!button) return;

      if (button.classList.contains("ab24-close")) {
        close();
        return;
      }

      if (button.classList.contains("ab24-reset")) {
        preview = { ...C.defaults };
        render();
        return;
      }

      if (button.dataset.tab24) {
        selected = button.dataset.tab24;
        render();

        root.querySelector(".ab24-tab.active")
          ?.scrollIntoView({
            block: "nearest",
            inline: "nearest"
          });

        return;
      }

      if (button.dataset.item24) {
        const id = button.dataset.item24;

        if (!C.isValidSelection(selected, id)) return;

        preview[selected] = id;
        render();
      }
    });

    document.addEventListener("keydown", keyboard);

    render();

    root.querySelector(".ab24-close").focus();
        const openedRoot = root;

    shopError = "";

    window.AB24Account?.load()
      .then(state => {
        if (root !== openedRoot || !state) return;

        preview = {
          ...C.defaults,
          ...state.equipped
        };

        render();
      })
      .catch(error => {
        if (root !== openedRoot) return;

        shopError = error.message;
        render();
      });
  }

  window.AB24Shop = Object.freeze({
    open,
    close
  });
})();
