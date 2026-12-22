// ============================================
// АК БАРС АЭРОХОККЕЙ
// ОБНОВЛЕНИЕ 3.0 — БУЛЛИТЫ 2.0
// ПОДКЛЮЧЕНИЕ К ОСНОВНОМУ САЙТУ
// ============================================

let module3 = null;
let loading3 = null;

let opening3 = false;

let pendingState3 = null;

let generation3 = 0;

let activeTraining3 = false;

let rankedRequested3 = false;

let rankedTimeout3 = null;

let rankedConfirmed3 = false;

function clearRankedTimeout3() {
  if (rankedTimeout3 !== null) {
    clearTimeout(rankedTimeout3);
    rankedTimeout3 = null;
  }
}

async function loadBullits3() {
  if (module3) {
    return module3;
  }

  if (!loading3) {
    loading3 = import("/bullits/main.js?v=3.0.0")
      .then(module => {
        if (
          typeof module.openBullits !== "function" ||
          typeof module.closeBullits !== "function"
        ) {
          throw new Error(
            "Установлена несовместимая версия main.js"
          );
        }

        module3 = module;

        return module;
      })
      .catch(error => {
        loading3 = null;
        throw error;
      });
  }

  return loading3;
}

function closeBullits3() {
  generation3++;

  clearRankedTimeout3();

  module3?.closeBullits();

  opening3 = false;
  activeTraining3 = false;

  rankedRequested3 = false;
  rankedConfirmed3 = false;

  pendingState3 = null;
}

function bullitsMenu3() {
  closeBullits3();

  game = null;

  KHL.reset();
  AK23.reset();

  window.AB24Match?.reset();

  show("bullitsMenu", `
    <section class="b3-menu">

      <div class="b3-version">
        ОБНОВЛЕНИЕ 3.0 • 3D
      </div>

      <h1>
        🏒 БУЛЛИТЫ 2.0
      </h1>

      <p>
        Выйди на лёд.
        Обыграй вратаря.
        Защити свои ворота.
        Стань героем матча!
      </p>

      <div style="
        display:grid;
        grid-template-columns:repeat(3,1fr);
        gap:8px;
        margin:20px 0;
      ">

        <div style="
          padding:13px 5px;
          background:#001e183f;
          border-radius:15px;
          text-align:center;
        ">
          <strong style="
            color:#65ffad;
            font-size:25px;
          ">
            5
          </strong>

          <div style="
            font-size:11px;
            margin-top:5px;
          ">
            ПОПЫТОК
          </div>
        </div>

        <div style="
          padding:13px 5px;
          background:#001e183f;
          border-radius:15px;
          text-align:center;
        ">
          <strong style="
            color:#65ffad;
            font-size:25px;
          ">
            3D
          </strong>

          <div style="
            font-size:11px;
            margin-top:5px;
          ">
            АРЕНА
          </div>
        </div>

        <div style="
          padding:13px 5px;
          background:#001e183f;
          border-radius:15px;
          text-align:center;
        ">
          <strong style="
            color:#65ffad;
            font-size:25px;
          ">
            2
          </strong>

          <div style="
            font-size:11px;
            margin-top:5px;
          ">
            РОЛИ
          </div>
        </div>
      </div>

      <div class="panel">
        <strong>
          🏆 РЕЙТИНГОВЫЙ МАТЧ
        </strong>

        <p style="font-size:13px">
          Поочерёдно играй за нападающего
          и вратаря против бота.
          При ничьей назначаются
          дополнительные буллиты.
        </p>

        <button
          class="primary"
          data-action="shoot"
        >
          🏒 ИГРАТЬ ПРОТИВ БОТА
        </button>
      </div>

      <button data-action="bullitsTraining">
        🎯 ТРЕНИРОВКА
      </button>

      <p style="
        font-size:12px;
        text-align:center;
        margin:9px 0;
      ">
        Без изменения рейтинга и наград
      </p>

      <button
        class="b3-soon"
        data-action="bullitsFriend"
      >
        🔒 ИГРАТЬ С ДРУГОМ
        <span style="
          margin-left:8px;
          padding:4px 8px;
          color:#9bffca;
          background:#ffffff12;
          border-radius:8px;
          font-size:11px;
        ">
          SOON
        </span>
      </button>

      <button data-action="bullitsHelp">
        📖 КАК ИГРАТЬ
      </button>

      ${back()}

      <div style="
        margin-top:20px;
        font-size:12px;
        line-height:1.6;
        color:#a5c8bc;
        text-align:center;
      ">
        📱 Для комфортной игры рекомендуем
        повернуть телефон горизонтально.
      </div>

      <div style="
        margin-top:15px;
        font-size:11px;
        opacity:.55;
        text-align:center;
      ">
        АК БАРС • БУЛЛИТЫ 2.0
        <br>
        By Arefyev | Пост №20
      </div>

    </section>
  `);
}

function bullitsDialog3(type) {
  document.getElementById("bullitsDialog3")?.remove();

  const dialog = document.createElement("dialog");

  dialog.id = "bullitsDialog3";

  dialog.className = "b3-dialog";

  if (type === "friend") {
    dialog.innerHTML = `
      <div style="
        font-size:60px;
        margin-bottom:10px;
      ">
        🔒
      </div>

      <h2>
        ИГРА С ДРУГОМ
      </h2>

      <h1>
        SOON
      </h1>

      <p>
        Возможность сыграть в буллиты
        против своего друга появится
        в одном из следующих обновлений.
      </p>

      <button class="primary">
        ПОНЯТНО
      </button>
    `;
  } else {
    dialog.innerHTML = `
      <h2>📖 КАК ИГРАТЬ</h2>

      <h3 style="color:#6effb1">
        🏒 НАПАДАЮЩИЙ
      </h3>

      <p>
        Используй левый джойстик,
        чтобы передвигаться по льду.
      </p>

      <p>
        Проводи пальцем по свободной
        области экрана для управления
        направлением и высотой броска.
      </p>

      <p>
        Зажми кнопку БРОСОК,
        чтобы увеличить силу.
        Отпусти кнопку для броска.
      </p>

      <p>
        Используй стрелки возле кнопки
        броска для обводки.
      </p>

      <h3 style="color:#6effb1">
        🥅 ВРАТАРЬ
      </h3>

      <p>
        Перемещайся вдоль ворот.
        Выезжай навстречу сопернику.
        Попробуй перекрыть угол броска.
      </p>

      <p>
        Нажимай ОТРАЗИТЬ перед броском
        соперника.
      </p>

      <h3 style="color:#6effb1">
        💻 КОМПЬЮТЕР
      </h3>

      <p>
        WASD — передвижение.<br>
        Мышь — направление взгляда.<br>
        ЛКМ — бросок или сейв.<br>
        Пробел — бросок или сейв.<br>
        Q/E — обводка.<br>
        Shift — выход вратаря.<br>
        R — сброс прицела.
      </p>

      <h3 style="color:#6effb1">
        🏆 ПРАВИЛА
      </h3>

      <p>
        Каждый выполняет 5 попыток.
        Один гол — одно очко.
      </p>

      <p>
        При ничьей выполняются
        дополнительные парные попытки
        до определения победителя.
      </p>

      <p>
        Тренировка не изменяет рейтинг,
        монеты и прогресс карточек.
      </p>

      <button class="primary">
        ПОНЯТНО
      </button>
    `;
  }

  document.body.append(dialog);

  dialog.querySelector("button").onclick = () => {
    dialog.close();
  };

  dialog.addEventListener("close", () => {
    dialog.remove();
  }, { once: true });

  dialog.showModal();
}

function bullitsError3(error) {
  console.error("Bullits 3.0:", error);

  closeBullits3();

  show("bullitsError", `
    <section class="b3-menu">
      <h2>
        ⚠️ Не удалось запустить игру
      </h2>

      <p>
        ${escapeHTML(
          String(
            error?.message ||
            "Ошибка загрузки трёхмерной арены."
          )
        )}
      </p>

      <p>
        Проверьте подключение к интернету
        и поддержку WebGL 2 в браузере.
      </p>

      <button
        class="primary"
        data-action="bullitsMenu"
      >
        ВЕРНУТЬСЯ К БУЛЛИТАМ
      </button>

      ${back()}
    </section>
  `);
}

async function openBullits3(
  training = false,
  reconnect = false
) {
  if (opening3) return;

  if (module3?.isBullitsOpen()) {
    return;
  }

  if (!training && !socket?.connected) {
    throw new Error(
      "Нет подключения к серверу."
    );
  }

  opening3 = true;

  activeTraining3 = training;

  const generation = ++generation3;

  try {
    show("bullitsLoading", `
      <section class="b3-menu">
        <div class="b3-version">
          ОБНОВЛЕНИЕ 3.0
        </div>

        <h1>
          🏒 ЗАГРУЗКА АРЕНЫ
        </h1>

        <div style="
          height:8px;
          overflow:hidden;
          background:#ffffff15;
          border-radius:20px;
          margin:22px 0;
        ">
          <div style="
            width:65%;
            height:100%;
            background:#00ed8d;
            border-radius:20px;
          "></div>
        </div>

        <p>
          Подготавливаем лёд,
          хоккеистов и трёхмерную графику.
        </p>

        <button data-action="bullitsMenu">
          НАЗАД
        </button>
      </section>
    `);

    const module = await loadBullits3();

    if (generation !== generation3) {
      return;
    }

    KHL.reset();
    AK23.reset();

    window.AB24Match?.reset();

    game = null;

    cancelAnimationFrame(animation);

    page = "bullits3";

        // ============================================
    // АК БАРС 3.0
    // Подключение рейтингового матча
    // ============================================

    const gameSocket = {
      get connected() {
        return Boolean(
          generation === generation3 &&
          socket?.connected
        );
      },

      emit(name, data) {
        if (generation !== generation3) {
          return;
        }

        if (training) {
          return;
        }

        const starting =
          name === "start" &&
          data === "shoot";

        if (!socket?.connected) {
          if (starting) {
            queueMicrotask(() => {
              if (
                generation === generation3 &&
                !activeTraining3 &&
                !rankedConfirmed3
              ) {
                bullitsError3(
                  new Error(
                    "Соединение с сервером потеряно. Проверь интернет и попробуй снова."
                  )
                );
              }
            });
          }

          return;
        }

        if (starting) {
          if (
            rankedRequested3 ||
            rankedConfirmed3
          ) {
            return;
          }

          rankedRequested3 = true;

          clearRankedTimeout3();

          rankedTimeout3 = setTimeout(() => {
            if (
              generation === generation3 &&
              !rankedConfirmed3 &&
              !activeTraining3
            ) {
              bullitsError3(
                new Error(
                  "Сервер не подтвердил начало матча. Проверь подключение к интернету."
                )
              );
            }
          }, 12000);
        }

        socket.emit(name, data);
      }
    };

    module.openBullits({
      training,

      reconnect,

      socket: gameSocket,

      settings: {
        sound:
          me?.sound !== false &&
          me?.sound !== 0,

        volume: me?.volume ?? 0.65
      },

      onExit() {
        if (generation !== generation3) {
          return;
        }

        bullitsMenu3();
      }
    });

    if (pendingState3 && !training) {
      module.updateBullits(pendingState3);

      pendingState3 = null;
    }

  } catch (error) {
    if (generation === generation3) {
      bullitsError3(error);
    }
  } finally {
    if (generation === generation3) {
      opening3 = false;
    }
  }
}

function bullitsStarted3() {
  rankedConfirmed3 = true;

  clearRankedTimeout3();

  if (activeTraining3) {
    closeBullits3();

    rankedConfirmed3 = true;
  }

  if (
    !module3?.isBullitsOpen() &&
    !opening3
  ) {
    openBullits3(false, true).catch(
      bullitsError3
    );
  }
}

function bullitsState3(state) {
  if (!state) return;

  rankedConfirmed3 = true;

  clearRankedTimeout3();

  if (
    module3?.isBullitsOpen() &&
    !activeTraining3
  ) {
    module3.updateBullits(state);
  } else {
    pendingState3 = state;
  }
}

function bullitsEvent3(event) {
  if (!activeTraining3) {
    module3?.bullitsEvent(event);
  }
}

function bullitsResult3(result) {
  closeBullits3();

  resultScreen(result);
}
