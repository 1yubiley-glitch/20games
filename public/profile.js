// ================================================
// АК БАРС АЭРОХОККЕЙ
// By Arefyev | Пост №20
// ОБНОВЛЕНИЕ 2.2
// СИСТЕМА ПЕРСОНАЛИЗАЦИИ ПРОФИЛЯ
// ================================================

const AKProfile = (() => {

  // ==============================================
  // КЛУБЫ КХЛ
  // ==============================================

  const clubs = [

    // ВОСТОК

    ["akbars", "Ак Барс", "Казань",
      "#00c477", "#ffffff", "АБ", "Восток"],

    ["avangard", "Авангард", "Омск",
      "#ef3045", "#17191e", "АВ", "Восток"],

    ["avtomobilist", "Автомобилист", "Екатеринбург",
      "#f02b40", "#ffffff", "А", "Восток"],

    ["admiral", "Адмирал", "Владивосток",
      "#254773", "#e9c886", "АД", "Восток"],

    ["amur", "Амур", "Хабаровск",
      "#ff781e", "#172744", "АМ", "Восток"],

    ["barys", "Барыс", "Астана",
      "#008fe5", "#ffffff", "Б", "Восток"],

    ["metallurg", "Металлург Мг", "Магнитогорск",
      "#1553a5", "#ff782c", "МГ", "Восток"],

    ["neftekhimik", "Нефтехимик", "Нижнекамск",
      "#145bb1", "#b9e6ff", "НХ", "Восток"],

    ["salavat", "Салават Юлаев", "Уфа",
      "#00bf71", "#1584ff", "СЮ", "Восток"],

    ["sibir", "Сибирь", "Новосибирск",
      "#458cd6", "#ffffff", "СБ", "Восток"],

    ["traktor", "Трактор", "Челябинск",
      "#202126", "#ffffff", "Т", "Восток"],

    // ЗАПАД

    ["dynamo_moscow", "Динамо М", "Москва",
      "#135bd5", "#ffffff", "ДМ", "Запад"],

    ["dynamo_minsk", "Динамо Мн", "Минск",
      "#43b5ff", "#ffffff", "ДН", "Запад"],

    ["shanghai", "Драконы", "Шанхай",
      "#ff5b19", "#ffdc63", "ДР", "Запад"],

    ["lada", "Лада", "Тольятти",
      "#1652ad", "#ffffff", "Л", "Запад"],

    ["lokomotiv", "Локомотив", "Ярославль",
      "#ed203e", "#164185", "ЛК", "Запад"],

    ["ska", "СКА", "Санкт-Петербург",
      "#1655c6", "#ff3148", "СКА", "Запад"],

    ["severstal", "Северсталь", "Череповец",
      "#ffce27", "#17191b", "СВ", "Запад"],

    ["spartak", "Спартак", "Москва",
      "#f1223e", "#ffffff", "С", "Запад"],

    ["torpedo", "Торпедо", "Нижний Новгород",
      "#2458cf", "#ed344a", "ТР", "Запад"],

    ["sochi", "ХК Сочи", "Сочи",
      "#174f8f", "#f4bc41", "СО", "Запад"],

    ["cska", "ЦСКА", "Москва",
      "#e52542", "#235ccc", "ЦСКА", "Запад"]

  ].map(c => ({
    id: c[0],
    name: c[1],
    city: c[2],
    color: c[3],
    second: c[4],
    short: c[5],
    conference: c[6]
  }));

  const noClub = {
    id: "",
    name: "Без любимого клуба",
    city: "",
    color: "#00df83",
    second: "#c6ffe4",
    short: "20",
    conference: ""
  };

  function getClub(id) {
    return clubs.find(c => c.id === id) || noClub;
  }

  // ==============================================
  // КАТАЛОГ АВАТАРОК
  // ==============================================

  const avatars = [

    ["Белый барс", "#dafff2", "#00df83", "cat"],
    ["Чёрная пантера", "#51506b", "#cb79ff", "cat"],
    ["Золотой лев", "#ffce5b", "#ff8a25", "lion"],
    ["Красный тигр", "#ff693b", "#ffcf55", "tiger"],
    ["Ледяной волк", "#9ae3ff", "#33aaff", "wolf"],
    ["Бурый медведь", "#bc8259", "#ffd490", "bear"],
    ["Ястреб", "#f34c4c", "#ffb536", "bird"],
    ["Орёл", "#f5f9ff", "#ffc34d", "bird"],
    ["Рысь", "#ffad59", "#fff0b8", "lynx"],
    ["Акула", "#6bb8ed", "#c6f7ff", "shark"],

    ["Зелёный хоккеист", "#00d37c", "#9dffca", "player"],
    ["Красный хоккеист", "#ff354f", "#ffb5ba", "player"],
    ["Синий хоккеист", "#398cff", "#b8e9ff", "player"],
    ["Чёрный хоккеист", "#465065", "#e3edff", "player"],
    ["Белый хоккеист", "#f2f7ff", "#55c6ff", "player"],
    ["Вратарская маска", "#e9fbff", "#5affac", "mask"],
    ["Золотая шайба", "#ffcb45", "#fff2a4", "puck"],
    ["Скрещённые клюшки", "#ddf7ff", "#35ffa2", "sticks"],
    ["Хоккейный шлем", "#00c978", "#edfff5", "helmet"],
    ["Кубок чемпиона", "#ffc63f", "#fff5b5", "cup"],

    ["Самурай", "#e7394e", "#ffd15c", "samurai"],
    ["Спартанец", "#e7b34a", "#ff3948", "spartan"],
    ["Викинг", "#a6c2d8", "#ffe3a3", "viking"],
    ["Рыцарь", "#c1d2ed", "#6ca9ff", "knight"],
    ["Ниндзя", "#48506f", "#e149ff", "ninja"],
    ["Гладиатор", "#d39a56", "#ffcd63", "gladiator"],
    ["Ледяной воин", "#83eaff", "#e0ffff", "ice"],
    ["Огненный воин", "#ff5d31", "#ffdc55", "fire"],
    ["Кибервоин", "#0acccb", "#a8ffff", "cyber"],
    ["Тёмный рыцарь", "#454961", "#bc77ff", "dark"],

    ["Зелёный дракон", "#00dc83", "#c5ff68", "dragon"],
    ["Огненный дракон", "#ff5536", "#ffdb4c", "dragon"],
    ["Феникс", "#ff781d", "#ffe46b", "phoenix"],
    ["Ледяной череп", "#a3edff", "#35baff", "skull"],
    ["Золотая корона", "#ffce38", "#fff5ae", "crown"],
    ["Космонавт", "#e5eeff", "#78bfff", "space"],
    ["Робот", "#a4b5cf", "#00ffde", "robot"],
    ["Неоновая молния", "#d8ff4c", "#68ff9c", "bolt"],
    ["Изумрудный щит", "#00d986", "#d4ffec", "shield"],
    ["Золотой барс", "#ffd052", "#fff2ae", "goldcat"]

  ].map((a, i) => ({
    id: i + 1,
    name: a[0],
    color: a[1],
    accent: a[2],
    type: a[3],
    category: Math.floor(i / 10)
  }));

  const categories = [
    "ХИЩНИКИ",
    "ХОККЕЙ",
    "ВОИНЫ",
    "ОСОБЫЕ"
  ];

  function getAvatar(id) {
    if (Number(id) === 99) {
      return {
        id: 99,
        name: "Радель Замальдинов",
        color: "#f5c451",
        accent: "#00df83",
        type: "onlyyou",
        category: 3
      };
    }
    return avatars.find(a => a.id === Number(id))
      || avatars[0];
  }

  // ==============================================
  // SVG — ГРАФИЧЕСКИЕ АВАТАРКИ
  // ==============================================

  function artwork(id) {

    const a = getAvatar(id);

    const c = a.color;
    const b = a.accent;
    const t = a.type;

    const dark = "#0a1723";
    const white = "#ffffff";

    const path = (d, fill, stroke = "none", width = 0) =>
      `<path d="${d}" fill="${fill}"
        stroke="${stroke}" stroke-width="${width}"
        stroke-linejoin="round"
        stroke-linecap="round"/>`;

    const circle = (x, y, r, fill) =>
      `<circle cx="${x}" cy="${y}" r="${r}"
        fill="${fill}"/>`;

    const rect = (x, y, w, h, r, fill) =>
      `<rect x="${x}" y="${y}" width="${w}"
        height="${h}" rx="${r}" fill="${fill}"/>`;

    const line = (x1, y1, x2, y2, color, width) =>
      `<line x1="${x1}" y1="${y1}"
        x2="${x2}" y2="${y2}"
        stroke="${color}" stroke-width="${width}"
        stroke-linecap="round"/>`;

    const mirror = html =>
      html + `<g transform="translate(100 0) scale(-1 1)">
        ${html}
      </g>`;

    let art = "";

    // ХИЩНИКИ

    if ([
      "cat", "lion", "tiger", "wolf",
      "bear", "lynx", "goldcat"
    ].includes(t)) {

      if (t === "lion") {
        art += path(
          "M50 8 L62 15 77 13 82 28 93 40 86 55 89 70 72 76 63 90 50 94 37 90 28 76 11 70 14 55 7 40 18 28 23 13 38 15Z",
          b, dark, 3
        );
      }

      if (t === "bear") {
        art += mirror(
          circle(25, 26, 14, c)
          + circle(25, 26, 8, dark)
        );
      } else {
        art += mirror(
          path(
            t === "wolf" || t === "lynx"
              ? "M17 41 L14 8 40 26Z"
              : "M18 43 L16 16 42 29Z",
            c, dark, 3
          )
          + path("M23 33 L22 25 33 31Z", b)
        );
      }

      art += path(
        "M50 19 L68 24 82 39 80 60 69 76 50 88 31 76 20 60 18 39 32 24Z",
        c, dark, 3
      );

      art += path(
        "M50 20 L68 25 80 40 79 59 68 75 50 87 58 57Z",
        "#00000024"
      );

      art += mirror(
        path("M24 39 L45 46 40 55 28 50Z", dark)
        + path("M29 44 L41 48 36 50Z", b)
        + path("M23 55 L34 61 27 66Z", dark)
      );

      art += path(
        "M50 51 L67 61 61 74 50 80 39 74 33 61Z",
        "#ffffffad"
      );

      art += path(
        "M41 60 L59 60 50 68Z",
        dark
      );

      art += path(
        "M40 70 Q45 75 50 69 Q55 75 60 70",
        "none", dark, 2.5
      );

      if (t === "tiger") {
        art += mirror(
          path("M25 30 L43 38 35 24Z", dark)
          + path("M20 48 L35 55 21 57Z", dark)
        );

        art += path("M44 21 L56 21 50 40Z", dark);
      }

      if (t === "cat" || t === "goldcat") {
        art += mirror(
          circle(34, 32, 2.6, dark)
          + circle(40, 28, 2, dark)
          + circle(28, 37, 1.8, dark)
          + circle(30, 57, 1.8, dark)
        );
      }

      if (t === "wolf") {
        art += path(
          "M32 25 L50 40 68 25 58 52 50 60 42 52Z",
          "#ffffffaa"
        );
      }

      if (t === "lynx") {
        art += mirror(
          path("M12 9 L17 24 20 16Z", dark)
          + path("M19 52 L11 65 29 68Z", c)
        );
      }

      if (t === "goldcat") {
        art += path(
          "M32 22 L29 10 42 17 50 5 58 17 71 10 68 22Z",
          b, dark, 2
        );
      }
    }

    // ПТИЦЫ И ФЕНИКС

    else if (t === "bird" || t === "phoenix") {

      if (t === "phoenix") {
        art += mirror(
          path(
            "M49 48 L9 14 17 45 7 39 21 63 40 76Z",
            c, dark, 2
          )
          + path("M16 28 L39 51 24 47Z", b)
        );

        art += path(
          "M39 65 L32 92 50 80 68 92 61 65Z",
          b
        );
      }

      art += path(
        "M23 31 L15 12 42 22 55 13 73 25 83 48 72 67 50 87 28 69 17 51Z",
        c, dark, 3
      );

      art += mirror(
        path("M21 34 L47 44 39 53 26 48Z", dark)
        + path("M28 40 L41 45 34 47Z", b)
        + path("M20 51 L35 60 23 63Z", "#00000044")
      );

      art += path(
        "M50 44 L64 57 50 76 36 57Z",
        b, dark, 2
      );

      art += path("M50 46 L50 72 61 57Z", "#00000033");

      if (t === "phoenix") {
        art += path(
          "M39 24 Q29 10 46 4 L48 15 61 4 59 23Z",
          b
        );
      }
    }

    // АКУЛА

    else if (t === "shark") {

      art += path(
        "M29 35 L34 8 57 28 76 32 91 51 75 74 50 84 25 74 9 51Z",
        c, dark, 3
      );

      art += path(
        "M19 55 Q50 82 81 55 L70 77 50 86 30 77Z",
        white
      );

      art += mirror(
        path("M22 40 L44 47 33 53Z", dark)
        + circle(33, 47, 2, b)
      );

      art += path(
        "M25 57 Q50 67 75 57 Q50 87 25 57Z",
        dark
      );

      for (let i = 0; i < 5; i++) {
        const x = 30 + i * 8;

        art += path(
          `M${x} 61 l4 7 4 -7Z`,
          white
        );
      }
    }

    // ХОККЕИСТЫ, ШЛЕМ И МАСКА

    else if (["player", "mask", "helmet"].includes(t)) {

      if (t === "player") {
        art += path(
          "M8 95 L13 73 35 62 65 62 87 73 92 95Z",
          c, dark, 3
        );

        art += mirror(
          path("M12 78 L31 69 35 76 10 87Z", b)
        );
      }

      art += rect(23, 25, 54, 48, 19, "#e4b793");

      art += path(
        "M15 46 L17 30 Q21 10 50 10 Q79 10 83 30 L85 46 72 47 67 36 33 36 28 47Z",
        c, dark, 3
      );

      art += path(
        "M22 29 Q28 16 50 16 L50 22 29 32Z",
        "#ffffff66"
      );

      art += rect(19, 33, 62, 7, 3, b);

      art += rect(24, 40, 52, 17, 6, dark);

      art += mirror(
        path("M28 43 L45 43 35 52 28 52Z", "#8beaff88")
      );

      if (t === "mask" || t === "helmet") {

        art += path(
          "M21 49 L29 55 36 69 50 76 64 69 71 55 79 49 75 72 50 88 25 72Z",
          c, dark, 3
        );

        for (let i = 0; i < 5; i++) {
          art += line(
            30 + i * 10, 42,
            34 + i * 8, 66,
            "#bdcfda", 2
          );
        }

        art += line(26, 48, 74, 48, "#e0f5ff", 2);
        art += line(30, 56, 70, 56, "#e0f5ff", 2);
        art += line(34, 64, 66, 64, "#e0f5ff", 2);

        if (t === "mask") {
          art += mirror(
            circle(33, 70, 2.5, dark)
            + circle(39, 75, 2.5, dark)
          );
        }

      } else {

        art += line(43, 64, 57, 64, dark, 2.5);

        art += path(
          "M35 70 L50 78 65 70 59 86 41 86Z",
          dark
        );

        art += `
          <text x="50" y="92"
            text-anchor="middle"
            font-family="Arial"
            font-size="16"
            font-weight="900"
            fill="${b}"
            stroke="${dark}"
            stroke-width=".8">20</text>
        `;
      }
    }

    // ЗОЛОТАЯ ШАЙБА

    else if (t === "puck") {

      art += `
        <ellipse cx="50" cy="65"
          rx="37" ry="17"
          fill="${c}" stroke="${dark}" stroke-width="3"/>
      `;

      art += rect(13, 40, 74, 25, 2, c);

      for (let i = 0; i < 9; i++) {
        art += line(
          20 + i * 7, 53,
          20 + i * 7, 66,
          "#9f6500", 2
        );
      }

      art += `
        <ellipse cx="50" cy="40"
          rx="37" ry="18"
          fill="${b}" stroke="${dark}" stroke-width="3"/>

        <text x="50" y="46"
          text-anchor="middle"
          font-family="Arial"
          font-size="19"
          font-weight="900"
          fill="#9c5d00">20</text>
      `;
    }

    // КЛЮШКИ

    else if (t === "sticks") {

      art += mirror(
        line(23, 16, 69, 76, c, 8)
        + line(69, 76, 89, 72, b, 10)
        + line(23, 16, 33, 29, b, 9)
      );

      art += rect(35, 77, 30, 10, 5, "#4a6071");
      art += rect(35, 74, 30, 7, 5, dark);
    }

    // КУБОК

    else if (t === "cup") {

      art += mirror(
        path(
          "M30 24 H14 Q10 49 36 56",
          "none", c, 7
        )
      );

      art += path(
        "M25 16 H75 V37 Q75 60 50 65 Q25 60 25 37Z",
        c, dark, 2
      );

      art += path(
        "M31 23 H42 V48 Q33 43 31 23Z",
        b
      );

      art += rect(44, 62, 12, 14, 3, c);
      art += rect(29, 74, 42, 7, 3, b);
      art += rect(23, 81, 54, 8, 3, c);

      art += path(
        "M50 27 L54 36 64 36 56 43 59 53 50 47 41 53 44 43 36 36 46 36Z",
        b
      );
    }

    // ВОИНЫ

    else if (a.category === 2) {

      if (t === "viking") {
        art += mirror(
          path(
            "M31 34 Q7 31 11 8 Q22 23 36 19Z",
            b, dark, 3
          )
        );
      }

      if (t === "samurai") {
        art += mirror(
          path(
            "M47 30 Q13 25 12 8 Q25 17 50 18Z",
            b, dark, 2
          )
        );
      }

      if (t === "spartan" || t === "gladiator") {
        art += path(
          "M33 31 Q27 3 58 7 Q78 9 79 31 L64 25 47 24Z",
          b, dark, 3
        );
      }

      if (t === "fire" || t === "ice" || t === "dark") {
        art += path(
          "M21 39 L15 9 37 22 50 5 63 22 85 9 79 39Z",
          b, dark, 3
        );
      }

      art += path(
        "M19 44 Q19 18 50 17 Q81 18 81 44 L76 70 50 89 24 70Z",
        c, dark, 3
      );

      art += path(
        "M50 19 Q79 21 79 44 L74 69 50 87Z",
        "#00000033"
      );

      art += path(
        "M21 38 L50 45 79 38 73 58 50 62 27 58Z",
        dark
      );

      art += mirror(
        path("M29 44 L45 48 39 53 31 50Z", b)
      );

      if (t === "ninja") {

        art += path(
          "M19 51 L50 60 81 51 74 73 50 89 26 73Z",
          dark
        );

        art += line(35, 65, 65, 72, c, 3);
        art += line(35, 73, 57, 79, c, 3);

      } else if (t === "cyber") {

        art += rect(14, 37, 9, 28, 3, b);
        art += rect(77, 37, 9, 28, 3, b);

        art += mirror(
          path("M28 61 H39 L45 74", "none", b, 3)
        );

        art += rect(43, 67, 14, 11, 3, dark);

      } else {

        art += path(
          "M45 30 H55 L57 65 50 83 43 65Z",
          c, dark, 2
        );

        art += mirror(
          path(
            "M25 57 L40 61 43 77 31 69Z",
            dark
          )
        );

        art += path(
          "M48 24 H52 V46 H48Z",
          b
        );
      }

      if (t === "samurai" || t === "gladiator") {
        art += mirror(
          path(
            "M21 42 L13 65 31 76 26 56Z",
            c, dark, 2
          )
        );
      }

      if (t === "knight") {
        art += mirror(
          circle(30, 32, 2.5, b)
          + circle(39, 27, 2.5, b)
        );
      }
    }

    // ДРАКОНЫ

    else if (t === "dragon") {

      art += mirror(
        path(
          "M35 32 L13 7 19 37 8 49 26 61Z",
          c, dark, 3
        )
        + path("M24 32 L25 10 41 27Z", b)
      );

      art += path(
        "M50 12 L77 36 73 63 59 82 50 91 41 82 27 63 23 36Z",
        c, dark, 3
      );

      art += mirror(
        path("M24 35 L46 43 39 53 29 48Z", dark)
        + path("M30 40 L42 44 36 47Z", b)
        + path("M29 51 L13 57 31 65Z", c, dark, 2)
      );

      art += path(
        "M35 58 L50 50 65 58 68 73 50 84 32 73Z",
        "#00000044"
      );

      art += mirror(
        circle(42, 65, 3, dark)
        + path("M35 72 L40 83 44 73Z", white)
      );

      art += path(
        "M43 24 L50 8 57 24 50 37Z",
        b
      );
    }

    // ЧЕРЕП

    else if (t === "skull") {

      art += path(
        "M50 12 Q85 12 85 46 L76 64 65 67 64 84 H36 L35 67 24 64 15 46 Q15 12 50 12Z",
        c, dark, 3
      );

      art += mirror(
        path("M24 38 L45 44 40 57 27 56Z", dark)
        + circle(35, 49, 3, b)
      );

      art += path("M50 53 L56 66 H44Z", dark);

      for (let i = 0; i < 5; i++) {
        art += line(
          40 + i * 5, 74,
          40 + i * 5, 83,
          dark, 2
        );
      }
    }

    // КОРОНА

    else if (t === "crown") {

      art += path(
        "M12 28 L33 44 50 14 67 44 88 28 77 71 H23Z",
        c, dark, 3
      );

      art += rect(23, 72, 54, 10, 4, b);

      art += mirror(
        circle(14, 27, 5, b)
        + circle(35, 58, 5, "#ff4c66")
      );

      art += circle(50, 14, 6, b);

      art += path(
        "M50 42 L58 54 50 66 42 54Z",
        "#00ba87"
      );
    }

    // КОСМОНАВТ

    else if (t === "space") {

      art += rect(12, 35, 76, 38, 12, b);
      art += circle(50, 46, 37, c);
      art += circle(50, 46, 30, dark);
      art += circle(50, 46, 25, "#15487c");

      art += path(
        "M29 39 Q39 18 62 28 Q42 26 32 52Z",
        "#b7f1ff"
      );

      art += circle(64, 53, 3, white);

      art += rect(28, 76, 44, 12, 5, c);
      art += rect(37, 80, 26, 4, 2, b);
    }

    // РОБОТ

    else if (t === "robot") {

      art += line(50, 13, 50, 29, c, 5);
      art += circle(50, 12, 6, b);

      art += rect(10, 37, 80, 30, 7, "#627b91");
      art += rect(17, 22, 66, 59, 15, c);
      art += rect(23, 32, 54, 27, 8, dark);

      art += mirror(
        circle(37, 45, 7, b)
        + circle(35, 43, 2, white)
      );

      art += rect(33, 65, 34, 8, 3, dark);

      for (let i = 0; i < 5; i++) {
        art += line(
          38 + i * 6, 67,
          38 + i * 6, 71,
          b, 2
        );
      }
    }

    // МОЛНИЯ

    else if (t === "bolt") {

      art += path(
        "M54 7 L18 57 H42 L35 93 83 38 H56 L68 7Z",
        c, dark, 4
      );

      art += path(
        "M56 15 L29 51 H49 L44 75 69 44 H48Z",
        b
      );
    }

    // ЩИТ №20

    else if (t === "shield") {

      art += path(
        "M50 8 L85 20 80 65 50 91 20 65 15 20Z",
        c, b, 4
      );

      art += path(
        "M50 17 L76 26 72 61 50 80 28 61 24 26Z",
        "#073d32"
      );

      art += `
        <text x="50" y="60"
          text-anchor="middle"
          font-family="Arial"
          font-size="30"
          font-weight="900"
          font-style="italic"
          fill="${b}">20</text>
      `;
    }

    return `
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        role="img"
        aria-label="${a.name}"
        class="ap-svg">

        <circle cx="50" cy="50"
          r="50" fill="#071c25"/>

        <circle cx="50" cy="50"
          r="46" fill="${c}" opacity=".16"/>

        <path
          d="M0 68 L68 0 H86 L0 86Z"
          fill="${b}" opacity=".09"/>

        <path
          d="M22 100 L100 22 V32 L32 100Z"
          fill="${b}" opacity=".08"/>

        <circle cx="50" cy="50"
          r="43" fill="none"
          stroke="${c}" stroke-width=".8"
          opacity=".45"/>

        <g transform="translate(5 5) scale(.9)">
          ${art}
        </g>

      </svg>
    `;
  }

  // ==============================================
  // АВАТАРКА С КЛУБНОЙ РАМКОЙ
  // ==============================================

   function avatar(id, clubId, size = "") {
    const club = getClub(clubId);
    return `
      <div
        class="ap-avatar ${size}"
        style="
          --ap-color:${Number(id) === 99 ? "#f5c451" : club.color};
          --ap-second:${Number(id) === 99 ? "#00df83" : club.second};
        ">
        <div class="ap-avatar-inside">
          ${Number(id) === 99 ? '<img src="/api/only-you/photo" alt="Радель Замальдинов" style="width:100%;height:100%;object-fit:cover;object-position:center 15%;border-radius:50%;display:block;">' : artwork(id)}
        </div>
      </div>
    `;
  }

  function badge(club) {

    return `
      <span
        class="ap-badge"
        style="
          --ap-color:${club.color};
          --ap-second:${club.second};
        ">
        <span>${club.short}</span>
      </span>
    `;
  }

  // ==============================================
  // ШАПКА ПРОФИЛЯ
  // ==============================================

  function header(user) {

    const club = getClub(user.favorite_club);
    const a = getAvatar(user.avatar_id);

    return `
      <section class="panel ap-profile">

        <div class="ap-profile-top">

          ${avatar(a.id, club.id, "ap-large")}

          <div class="ap-player-info">

            <div class="ap-kicker">
              ПРОФИЛЬ ИГРОКА
            </div>

            <h2>${escapeHTML(user.nick)}</h2>

            <div class="ap-id">
              ID: ${Number(user.id)}
            </div>

            <div class="ap-club-label">

              ${club.id ? badge(club) : ""}

              <div>

                <b>
                  ${club.id
                    ? club.name
                    : "Клуб не выбран"}
                </b>

                ${club.id
                  ? `<small>${club.city}</small>`
                  : ""}

              </div>

            </div>

            <div class="ap-registration">
              Регистрация: ${date(user.created)}
            </div>

          </div>

        </div>

        <div class="ap-buttons">

          <button
            type="button"
            class="primary"
            data-ap="avatars">
            ВЫБРАТЬ АВАТАРКУ
          </button>

          <button
            type="button"
            class="ap-club-button"
            data-ap="clubs">
            ЛЮБИМЫЙ КЛУБ
          </button>

        </div>

        <div class="ap-free">
          Все варианты доступны бесплатно
        </div>

      </section>
    `;
  }

  // ==============================================
  // СОСТОЯНИЕ ВЫБОРА
  // ==============================================

  let selectedAvatar = 1;
  let selectedClub = "";
  let category = -1;
  let conference = "Все";
  let saving = false;

  // ==============================================
  // ЭКРАН АВАТАРОК
  // ==============================================

  function openAvatars() {

    selectedAvatar = getAvatar(me.avatar_id).id;
    selectedClub = getClub(me.favorite_club).id;
    category = -1;

    show("ap-avatars", `

      <section class="ap-editor">

        <div class="ap-topline">

          <h2>ВЫБОР АВАТАРКИ</h2>

          <span class="ap-count">
            ${avatars.length}
          </span>

        </div>

        <div
          class="panel ap-preview"
          id="apPreview">
        </div>

        <div
          class="ap-tabs"
          id="apTabs">
        </div>

        <div
          class="ap-avatar-grid"
          id="apAvatarGrid">
        </div>

        <div class="ap-savebar">

          <button
            type="button"
            class="primary"
            data-ap="save-avatar">
            СОХРАНИТЬ АВАТАРКУ
          </button>

          <button type="button" data-ap="cancel">
            ← ОТМЕНА
          </button>

        </div>

      </section>

    `);

    renderAvatars();
  }

  function renderPreview() {

    const preview = $("apPreview");

    if (!preview) return;

    const a = getAvatar(selectedAvatar);
    const club = getClub(selectedClub);

    preview.innerHTML = `

      ${avatar(a.id, club.id, "ap-preview-avatar")}

      <div class="ap-preview-info">

        <span class="ap-kicker">
          ПРЕДВАРИТЕЛЬНЫЙ ПРОСМОТР
        </span>

        <h3>${a.name}</h3>

        <div class="ap-preview-nick">
          ${escapeHTML(me.nick)}
        </div>

        <div class="ap-preview-club">
          ${club.name}
          ${club.city ? " · " + club.city : ""}
        </div>

      </div>

    `;
  }

  function renderAvatars() {

    renderPreview();

    const tabs = $("apTabs");
    const grid = $("apAvatarGrid");

    if (!tabs || !grid) return;

    tabs.innerHTML = [
      "ВСЕ",
      ...categories
    ].map((name, i) => `

      <button
        type="button"
        data-ap="category"
        data-value="${i - 1}"
        class="${category === i - 1
          ? "ap-active"
          : ""}">
        ${name}
      </button>

    `).join("");

    const list = (typeof oyState !== "undefined" && oyState && (oyState.received || oyState.author))
      ? [getAvatar(99), ...avatars]
      : avatars;

    grid.innerHTML = list
      .filter(a =>
        category === -1 ||
        a.category === category
      )
      .map(a => `

        <button
          type="button"
          class="ap-option ${
            selectedAvatar === a.id
              ? "ap-selected"
              : ""
          }"
          data-ap="choose-avatar"
          data-value="${a.id}"
          aria-pressed="${selectedAvatar === a.id}">

          ${a.id === 99
            ? '<img src="/api/only-you/photo" alt="Радель Замальдинов" class="ap-svg" style="object-fit:cover;object-position:center 15%;border-radius:50%;border:2px solid #f5c451;">'
            : artwork(a.id)}

          <span class="ap-option-name">
            ${a.name}
          </span>

          ${selectedAvatar === a.id
            ? `<span class="ap-check">✓</span>`
            : ""}

        </button>

      `).join("");
  }

  // ==============================================
  // ЭКРАН ЛЮБИМОГО КЛУБА
  // ==============================================

  function openClubs() {

    selectedAvatar = getAvatar(me.avatar_id).id;
    selectedClub = getClub(me.favorite_club).id;
    conference = "Все";

    show("ap-clubs", `

      <section class="ap-editor">

        <div class="ap-topline">

          <h2>ЛЮБИМЫЙ КЛУБ</h2>

          <span class="ap-count">
            ${clubs.length}
          </span>

        </div>

        <div
          class="panel ap-preview"
          id="apPreview">
        </div>

        <input
          type="search"
          id="apSearch"
          autocomplete="off"
          placeholder="Поиск клуба или города..."
          aria-label="Поиск клуба или города">

        <div
          class="ap-tabs"
          id="apClubTabs">
        </div>

        <div id="apNoClub"></div>

        <div
          class="ap-club-grid"
          id="apClubGrid">
        </div>

        <div class="ap-savebar">

          <button
            type="button"
            class="primary"
            data-ap="save-club">
            СОХРАНИТЬ ВЫБОР
          </button>

          <button type="button" data-ap="cancel">
            ← ОТМЕНА
          </button>

        </div>

      </section>

    `);

    $("apSearch").addEventListener(
      "input",
      renderClubs
    );

    renderClubs();
  }

  function clubOption(club) {

    const active = selectedClub === club.id;

    return `

      <button
        type="button"
        class="ap-club-option ${
          active ? "ap-selected" : ""
        }"
        data-ap="choose-club"
        data-value="${club.id}"
        aria-pressed="${active}">

        ${badge(club)}

        <span class="ap-club-info">

          <b>${club.name}</b>

          <small>
            ${club.city
              ? club.city + " · " + club.conference
              : "Стандартная зелёная рамка"}
          </small>

        </span>

        ${active
          ? `<span class="ap-club-check">✓</span>`
          : ""}

      </button>

    `;
  }

  function renderClubs() {

    renderPreview();

    const input = $("apSearch");
    const list = $("apClubGrid");
    const tabs = $("apClubTabs");

    if (!input || !list || !tabs) return;

    tabs.innerHTML = [
      "Все",
      "Запад",
      "Восток"
    ].map(name => `

      <button
        type="button"
        data-ap="conference"
        data-value="${name}"
        class="${conference === name
          ? "ap-active"
          : ""}">

        ${name.toUpperCase()}

      </button>

    `).join("");

    $("apNoClub").innerHTML = clubOption(noClub);

    const query = input.value
      .toLowerCase()
      .replace(/ё/g, "е")
      .trim();

    const filtered = clubs
      .filter(club => {

        const text = (
          club.name + " " + club.city
        ).toLowerCase().replace(/ё/g, "е");

        return (
          conference === "Все" ||
          conference === club.conference
        ) && text.includes(query);

      })
      .sort((a, b) =>
        a.name.localeCompare(b.name, "ru")
      );

    list.innerHTML = filtered.length
      ? filtered.map(clubOption).join("")
      : `
        <div class="panel ap-empty">
          Клуб не найден
        </div>
      `;
  }

  // ==============================================
  // СОХРАНЕНИЕ В SUPABASE ЧЕРЕЗ СЕРВЕР
  // ==============================================

  async function save(type) {

    if (saving || !me) return;

    const userId = me.id;
    const originalPage = page;

    saving = true;

    const buttons = document.querySelectorAll(
      ".ap-editor button, .ap-editor input"
    );

    buttons.forEach(button => {
      button.disabled = true;
    });

    try {

           const result = type === "avatar"
        ? (selectedAvatar === 99
            ? await api("only-you/avatar", {})
            : await api("profile/avatar", {
                avatar_id: selectedAvatar
              }))
        : await api("profile/club", {
            favorite_club: selectedClub
          });

      if (!me || me.id !== userId) return;

      me.avatar_id = result.avatar_id;
      if ("favorite_club" in result) me.favorite_club = result.favorite_club;
      if (page !== originalPage) return;

      sound("award");

      notify(
        "ИЗМЕНЕНИЯ СОХРАНЕНЫ",
        type === "avatar"
          ? "Аватарка успешно изменена!"
          : result.favorite_club
            ? "Любимый клуб успешно выбран!"
            : "Любимый клуб убран."
      );

      await profile();

    } catch (error) {

      notify(
        "Ошибка",
        error.message || "Не удалось сохранить профиль."
      );

    } finally {

      saving = false;

      buttons.forEach(button => {
        button.disabled = false;
      });
    }
  }

  // ==============================================
  // ОБРАБОТКА НАЖАТИЙ
  // ==============================================

  document.addEventListener("click", async event => {

    const button = event.target.closest("[data-ap]");

    if (!button || !me || saving) return;

    const action = button.dataset.ap;
    const value = button.dataset.value;

    unlockAudio();

    try {

      switch (action) {

        case "avatars":
          openAvatars();
          break;

        case "clubs":
          openClubs();
          break;

        case "category":
          category = Number(value);
          renderAvatars();
          break;

        case "choose-avatar":
          selectedAvatar = getAvatar(value).id;
          renderAvatars();
          break;

        case "choose-club":
          selectedClub = getClub(value).id;
          renderClubs();
          break;

        case "conference":
          conference = value;
          renderClubs();
          break;

        case "save-avatar":
          await save("avatar");
          break;

        case "save-club":
          await save("club");
          break;

        case "cancel":
          await profile();
          break;
      }

    } catch (error) {

      notify("Ошибка", error.message);
    }
  });

  // ==============================================
  // ДОСТУП ИЗ game.js
  // ==============================================

  return {
    avatar,
    header,
    getClub,
    getAvatar,
    openAvatars,
    openClubs
  };

})();
