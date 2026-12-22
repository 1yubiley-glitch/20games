/* АК БАРС 2.6 — ОБЩИЙ ЧАТ */

(() => {

  "use strict";

  const API = "/api/chat26";

  function mountChatButton() {

    const screen =
      document.getElementById("screen");

    if (!screen) return;

    if (
      document.getElementById("ab26-menu")
    ) return;

    const cards = screen.querySelector(
      '[data-action="cards"]'
    );

    if (!cards) return;

    const buttons =
      Array.from(screen.querySelectorAll("button"));

    const logout =

      screen.querySelector(
        '[data-action="logout"]'
      ) ||

      buttons.find(button =>
        /ВЫЙТИ|ВЫХОД/i.test(
          button.textContent.trim()
        )
      );

    const settings =

      screen.querySelector(
        '[data-action="settings"]'
      ) ||

      buttons.find(button =>
        /НАСТРОЙКИ/i.test(
          button.textContent
        )
      );

    const sound = buttons.find(button =>

      /ЗВУК/i.test(button.textContent)

    );

    const button = document.createElement(
      "button"
    );

    button.id = "ab26-menu";

    button.type = "button";

    button.className = "menu";

    button.innerHTML = `

      <span>💬 ОБЩИЙ ЧАТ</span>

      <small class="chat26new">
        NEW
      </small>

    `;

    button.addEventListener("click", event => {

      event.preventDefault();
      event.stopPropagation();

      openChat();

    });

    if (
      settings &&
      sound &&
      settings.parentElement === sound.parentElement &&
      settings.parentElement !== screen &&
      !settings.parentElement.contains(cards)
    ) {

      settings.parentElement.insertAdjacentElement(
        "afterend",
        button
      );

    } else if (logout) {

      logout.insertAdjacentElement(
        "beforebegin",
        button
      );

    } else if (sound) {

      sound.insertAdjacentElement(
        "afterend",
        button
      );

    }
  }

  async function api(path, options = {}) {

    const response = await fetch(
      API + path,
      {
        credentials: "same-origin",
        cache: "no-store",
        ...options
      }
    );

    let data;

    try {

      data = await response.json();

    } catch {

      throw new Error(
        "Нет соединения с чатом"
      );
    }

    if (!response.ok) {

      throw new Error(
        data.error ||
        "Чат временно недоступен"
      );
    }

    return data;
  }

  function openChat() {

    if (
      document.getElementById("ab26-chat")
    ) return;

    const modal = document.createElement(
      "dialog"
    );

    modal.id = "ab26-chat";

    modal.setAttribute(
      "aria-label",
      "Общий чат игроков"
    );

    modal.innerHTML = `

      <div class="chat26app">

        <div class="chat26head">

          <div>

            <div class="chat26title">
              💬 ТРИБУНА
            </div>

            <div class="chat26online">
              🟢 Подключение...
            </div>

          </div>

          <button
            type="button"
            class="chat26close"
            aria-label="Закрыть чат"
          >×</button>

        </div>

        <div class="chat26rules">

          💚 Уважайте друг друга.
          Без оскорблений, спама и рекламы.
          Не публикуйте личные данные.

        </div>

        <div
          class="chat26messages"
          aria-label="Сообщения игроков"
        >

          <div class="chat26empty">
            🏒 Загружаем сообщения...
          </div>

        </div>

        <div class="chat26bottom">

          <form class="chat26form">

            <input
              class="chat26input"
              type="text"
              maxlength="300"
              autocomplete="off"
              placeholder="Напишите сообщение..."
              aria-label="Сообщение"
            >

            <button
              class="chat26send"
              type="submit"
              aria-label="Отправить"
            >➤</button>

          </form>

          <div class="chat26info">

            <span
              class="chat26status"
              role="status"
            >
              Общий чат игроков
            </span>

            <span class="chat26counter">
              0/300
            </span>

          </div>

          <button
            type="button"
            class="chat26restore"
            hidden
          >
            Показать скрытых игроков
          </button>

        </div>

      </div>
    `;

    document.body.appendChild(modal);

    const list = modal.querySelector(
      ".chat26messages"
    );

    const online = modal.querySelector(
      ".chat26online"
    );

    const input = modal.querySelector(
      ".chat26input"
    );

    const form = modal.querySelector(
      ".chat26form"
    );

    const send = modal.querySelector(
      ".chat26send"
    );

    const status = modal.querySelector(
      ".chat26status"
    );

    const counter = modal.querySelector(
      ".chat26counter"
    );

    const restoreButton = modal.querySelector(
      ".chat26restore"
    );

    let closed = false;

    let sending = false;

    let loading = false;

    let firstLoad = true;

    let forceBottom = false;

    let lastHeartbeat = 0;

    let lastSignature = "";

    let messages = [];

    let hiddenUsers = new Set();

    let storageKey = "";

    let statusTimer;

    let pendingRefresh = false;

    const controller = new AbortController();

    function showStatus(text, error = false) {

      if (closed) return;

      status.textContent = text;

      status.style.color = error
        ? "#ffaaaa"
        : "#79ffc0";

      clearTimeout(statusTimer);

      statusTimer = setTimeout(() => {

        if (closed) return;

        status.textContent =
          "Общий чат игроков";

        status.style.color = "";

      }, 4000);
    }

    function loadHidden(memberNo) {

      const key = "ab26_hidden_" + memberNo;

      if (storageKey === key) return;

      storageKey = key;

      try {

        const values = JSON.parse(
          localStorage.getItem(key) || "[]"
        );

        hiddenUsers = new Set(
          Array.isArray(values)
            ? values.map(String)
            : []
        );

      } catch {

        hiddenUsers = new Set();
      }
    }

    function saveHidden() {

      try {

        localStorage.setItem(
          storageKey,
          JSON.stringify([...hiddenUsers])
        );

      } catch {}
    }

    function formatTime(date) {

      return new Date(date)
        .toLocaleTimeString("ru-RU", {
          hour: "2-digit",
          minute: "2-digit"
        });
    }

    function element(tag, className, text) {

      const node =
        document.createElement(tag);

      node.className = className;

      if (text !== undefined) {
        node.textContent = text;
      }

      return node;
    }

    function render(force = false) {

      const visible = messages.filter(m =>

        m.mine ||
        !hiddenUsers.has(
          String(m.member_no)
        )

      );

      const signature = JSON.stringify(
        visible
      );

      restoreButton.hidden =
        hiddenUsers.size === 0;

      if (
        !force &&
        signature === lastSignature &&
        !forceBottom
      ) return;

      lastSignature = signature;

      const nearBottom =

        list.scrollHeight -
        list.scrollTop -
        list.clientHeight < 80;

      const oldScroll = list.scrollTop;

      const fragment =
        document.createDocumentFragment();

      if (!visible.length) {

        const empty = element(
          "div",
          "chat26empty",
          "🏒 Пока здесь тихо. Напишите первое сообщение!"
        );

        fragment.appendChild(empty);
      }

      for (const message of visible) {

        const bubble = element(
          "div",
          "chat26message" +
            (message.mine ? " mine" : "")
        );

        const author = element(
          "div",
          "chat26author",

          message.mine
            ? "Вы • #" + message.member_no
            : message.nickname +
              " • #" +
              message.member_no
        );

        const text = element(
          "div",
          "chat26text",
          message.message
        );

        const meta = element(
          "div",
          "chat26meta"
        );

        if (!message.mine) {

          const report = element(
            "button",
            "chat26action",
            message.reported
              ? "⚑ Отправлено"
              : "⚑ Жалоба"
          );

          report.type = "button";

          report.disabled =
            Boolean(message.reported);

          report.addEventListener(
            "click",
            async () => {

              if (
                !confirm(
                  "Пожаловаться на это сообщение?"
                )
              ) return;

              report.disabled = true;

              try {

                await api("/report", {

                  method: "POST",

                  headers: {
                    "Content-Type":
                      "application/json"
                  },

                  body: JSON.stringify({
                    id: message.id
                  }),

                  signal: controller.signal

                });

                message.reported = true;

                report.textContent =
                  "⚑ Отправлено";

                showStatus(
                  "Жалоба отправлена администрации"
                );

              } catch (error) {

                report.disabled = false;

                showStatus(
                  error.message,
                  true
                );
              }
            }
          );

          const hide = element(
            "button",
            "chat26action",
            "Скрыть"
          );

          hide.type = "button";

          hide.addEventListener(
            "click",
            () => {

              hiddenUsers.add(
                String(message.member_no)
              );

              saveHidden();

              render(true);

              showStatus(
                "Сообщения игрока скрыты"
              );

            }
          );

          meta.append(report, hide);
        }

        const time = element(
          "span",
          "chat26time",
          formatTime(message.created_at)
        );

        meta.appendChild(time);

        bubble.append(
          author,
          text,
          meta
        );

        fragment.appendChild(bubble);
      }

      list.replaceChildren(fragment);

      if (
        firstLoad ||
        nearBottom ||
        forceBottom
      ) {

        list.scrollTop =
          list.scrollHeight;

      } else {

        list.scrollTop = oldScroll;

      }

      firstLoad = false;

      forceBottom = false;
    }

    async function refresh() {

      if (closed) return;

      if (loading) {

        pendingRefresh = true;

        return;
      }

      loading = true;

      const heartbeat =

        Date.now() -
        lastHeartbeat > 20000;

      try {

        const data = await api(

          heartbeat
            ? "?heartbeat=1"
            : "",

          {
            signal: controller.signal
          }
        );

        if (closed) return;

        if (heartbeat) {
          lastHeartbeat = Date.now();
        }

        loadHidden(data.memberNo);

        online.textContent =

          "🟢 В чате: " +
          data.online;

        messages = data.messages;

        render();

      } catch (error) {

        if (closed) return;

        online.textContent =
          "🔴 Переподключение...";

        showStatus(
          error.message,
          true
        );

      } finally {

        loading = false;

        if (pendingRefresh && !closed) {

          pendingRefresh = false;

          refresh();
        }
      }
    }

    input.addEventListener(
      "input",
      () => {

        counter.textContent =
          input.value.length + "/300";

      }
    );

    form.addEventListener(
      "submit",
      async event => {

        event.preventDefault();

        if (sending || closed) return;

        const message =
          input.value.trim();

        if (!message) return;

        sending = true;

        send.disabled = true;

        try {

          await api("/send", {

            method: "POST",

            headers: {
              "Content-Type":
                "application/json"
            },

            body: JSON.stringify({
              message
            }),

            signal: controller.signal

          });

          if (closed) return;

          if (input.value.trim() === message) {

            input.value = "";

            counter.textContent = "0/300";

          }

          forceBottom = true;

          await refresh();

          input.focus();

        } catch (error) {

          showStatus(
            error.message,
            true
          );

        } finally {

          sending = false;

          send.disabled = false;

        }
      }
    );

    restoreButton.addEventListener(
      "click",
      () => {

        hiddenUsers.clear();

        saveHidden();

        render(true);

        showStatus(
          "Все игроки снова отображаются"
        );

      }
    );

    modal.querySelector(".chat26close")
      .addEventListener(
        "click",
        () => modal.close()
      );

    modal.showModal();

    refresh();

    const timer = setInterval(() => {

      if (
        !document.hidden &&
        !closed
      ) {

        refresh();

      }

    }, 3000);

    modal.addEventListener(
      "close",
      () => {

        closed = true;

        clearInterval(timer);

        clearTimeout(statusTimer);

        controller.abort();

        modal.remove();

      },
      { once: true }
    );

  }

  function start() {

    const screen =
      document.getElementById("screen");

    if (!screen) return;

    mountChatButton();

    const observer =
      new MutationObserver(
        mountChatButton
      );

    observer.observe(screen, {
      childList: true,
      subtree: true
    });
  }

  if (
    document.readyState === "loading"
  ) {

    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );

  } else {

    start();

  }

})();
