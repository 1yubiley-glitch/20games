// =====================================================
// АК БАРС АЭРОХОККЕЙ 2.3
// ПУТЬ ЧЕМПИОНА
// By Arefyev | Пост №20
// =====================================================

const AK23 = (() => {

    let state = null;
    let owner = null;
    let showcase = null;
    let selected = [null, null, null];
    let busy = false;
    let timer = null;
    let generation = 0;
    let returnPage = "menu";
    let selectedSlot = 0;
    let clockOffset = 0;

    const rarityNames = {
        common: "Обычная",
        rare: "Редкая",
        epic: "Эпическая",
        legendary: "Легендарная",
        exclusive: "Эксклюзивная"
    };

    const rarityIcons = {
        common: "⚪",
        rare: "🔵",
        epic: "🟣",
        legendary: "🟡",
        exclusive: "🌈"
    };

    // =================================================
    // ОФОРМЛЕНИЕ 2.3
    // =================================================

    const style = document.createElement("style");

    style.textContent = `

    .ak23-box {
        position: relative;
        overflow: hidden;
        border-radius: 23px;
        border: 1px solid rgba(99,255,175,.23);
        background:
            radial-gradient(
                circle at 95% 0%,
                rgba(0,223,131,.16),
                transparent 45%
            ),
            linear-gradient(145deg,#0b4938,#062d25);
        padding: 20px;
        margin: 14px 0;
        box-shadow: 0 12px 30px #0002;
        color: #f3fff9;
    }

    .ak23-box * {
        box-sizing: border-box;
    }

    .ak23-heading {
        font-size: 12px;
        letter-spacing: 2px;
        font-weight: 900;
        color: #8afbbc;
        margin-bottom: 15px;
    }

    .ak23-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
    }

    .ak23-level {
        display: flex;
        align-items: center;
        gap: 15px;
    }

    .ak23-badge {
        width: 72px;
        height: 72px;
        flex: 0 0 72px;
        display: grid;
        place-items: center;
        border-radius: 22px;
        font-size: 31px;
        font-weight: 1000;
        background: linear-gradient(145deg,#096e4a,#073326);
        border: 2px solid #66ffae;
        color: white;
        box-shadow:
            0 0 24px #00df8326,
            inset 0 0 16px #00df8325;
        transform: rotate(-3deg);
    }

    .ak23-max {
        border-color: #ffdb55;
        background: linear-gradient(145deg,#997014,#4b3006);
        color: #ffe68c;
        box-shadow: 0 0 25px #ffcf5240;
    }

    .ak23-grow {
        flex: 1;
        min-width: 0;
    }

    .ak23-title {
        font-size: 21px;
        font-weight: 1000;
        overflow-wrap: anywhere;
        margin: 5px 0;
    }

    .ak23-small {
        color: #a1cbb5;
        font-size: 13px;
        line-height: 1.5;
    }

    .ak23-progress {
        height: 13px;
        border-radius: 20px;
        overflow: hidden;
        background: #001f19;
        border: 1px solid #ffffff12;
        margin: 13px 0 8px;
    }

    .ak23-fill {
        height: 100%;
        border-radius: inherit;
        background: linear-gradient(
            90deg,#00b86d,#7dffb6
        );
        box-shadow: 0 0 15px #00df83;
        transition: width .7s ease;
    }

    .ak23-xp {
        color: #8bffc1;
        font-weight: 900;
        font-size: 15px;
    }

    .ak23-btn {
        width: 100%;
        margin-top: 13px;
        border-radius: 15px;
        min-height: 52px;
        font-size: 14px;
        font-weight: 900;
        cursor: pointer;
        padding: 12px;
        border: 1px solid #6bffb351;
        background: #0c543e;
        color: #edfff5;
    }

    .ak23-btn:hover {
        filter: brightness(1.12);
    }

    .ak23-btn:disabled {
        opacity: .55;
        cursor: default;
    }

    .ak23-primary {
        color: #032f21;
        background: linear-gradient(
            135deg,#7dffb6,#00df83
        );
    }

    .ak23-gold {
        background: linear-gradient(
            135deg,#ffe490,#ffb32b
        );
        color: #422600;
        border-color: #ffde77;
        box-shadow: 0 5px 22px #ffb52a22;
    }

    .ak23-daily {
        background:
            radial-gradient(
                circle at 90% 10%,
                #ffd84b26,
                transparent 50%
            ),
            linear-gradient(140deg,#423713,#193c28);
        border-color: #ffdb554d;
    }

    .ak23-gift {
        font-size: 42px;
        line-height: 1;
        animation: ak23Float 3s ease-in-out infinite;
    }

    @keyframes ak23Float {
        0%,100% {
            transform: translateY(0);
        }

        50% {
            transform: translateY(-5px);
        }
    }

    .ak23-calendar {
        display: grid;
        grid-template-columns: repeat(3,minmax(0,1fr));
        gap: 10px;
        margin-top: 18px;
    }

    .ak23-day {
        padding: 15px 5px;
        text-align: center;
        border-radius: 17px;
        background: #031f19;
        border: 1px solid #ffffff15;
        min-width: 0;
    }

    .ak23-day.available {
        border-color: #ffdb55;
        background: #514318;
        box-shadow: 0 0 16px #ffdb5530;
    }

    .ak23-day.claimed {
        background: #0a593c;
        border-color: #00df83;
    }

    .ak23-day.locked {
        opacity: .65;
    }

    .ak23-day7 {
        grid-column: 1 / -1;
        background: linear-gradient(135deg,#452968,#1b433b);
        border-color: #b97cff;
        padding: 22px 10px;
    }

    .ak23-day-icon {
        font-size: 33px;
        margin: 12px 0;
    }

    .ak23-day-reward {
        font-size: 13px;
        font-weight: 900;
        line-height: 1.5;
        overflow-wrap: anywhere;
    }

    .ak23-day-status {
        font-size: 11px;
        font-weight: 900;
        margin-top: 10px;
    }

    .ak23-reward-row {
        display: flex;
        align-items: center;
        gap: 14px;
        margin: 10px 0;
        padding: 15px;
        border-radius: 17px;
        background: #092f27;
        border: 1px solid #ffffff15;
    }

    .ak23-reward-row.special {
        border-color: #ffcf5260;
        background: linear-gradient(120deg,#453813,#0c352c);
    }

    .ak23-reward-row.available {
        border-color: #00df83;
    }

    .ak23-reward-row.locked {
        opacity: .63;
    }

    .ak23-reward-row.current {
        box-shadow: 0 0 0 2px #79ffb6;
    }

    .ak23-number {
        display: grid;
        place-items: center;
        width: 49px;
        height: 49px;
        flex: 0 0 49px;
        font-weight: 1000;
        font-size: 20px;
        border-radius: 15px;
        background: #ffffff0f;
    }

    .ak23-claim {
        color: #00301d;
        font-weight: 900;
        background: #7dffb6;
        border-radius: 12px;
        padding: 10px 13px;
        min-height: 42px;
        width: auto;
        font-size: 12px;
    }

    .ak23-positive {
        color: #7dffb6;
        font-weight: 900;
    }

    .ak23-big-xp {
        font-size: 39px;
        color: #7dffb6;
        text-align: center;
        font-weight: 1000;
        margin: 15px 0;
        text-shadow: 0 0 25px #00df8340;
    }

    .ak23-line {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 0;
        border-bottom: 1px solid #ffffff10;
        font-size: 14px;
    }

    .ak23-slots {
        display: grid;
        grid-template-columns: repeat(3,minmax(0,1fr));
        gap: 12px;
        margin: 18px 0;
    }

    .ak23-slot {
        position: relative;
        display: block;
        min-width: 0;
        width: 100%;
        padding: 0;
        border-radius: 15px;
        border: 1px solid #74ffae42;
        overflow: hidden;
        background: #001e17;
        cursor: pointer;
        aspect-ratio: .7;
    }

    .ak23-slot .kc-card {
        width: 100%;
        max-width: 100%;
        margin: 0;
    }

    .ak23-empty {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        color: #7dffb6;
        font-size: 40px;
        border: 2px dashed #7dffb63d;
        border-radius: inherit;
    }

    .ak23-empty small {
        font-size: 11px;
        color: #9bbeb0;
        margin-top: 6px;
    }

    .ak23-active-slot {
        border: 3px solid #ffcf52;
        box-shadow: 0 0 20px #ffcf5233;
    }

    .ak23-choice-grid {
        display: grid;
        grid-template-columns: repeat(4,minmax(0,1fr));
        gap: 13px;
        margin: 20px 0;
    }

    .ak23-choice {
        position: relative;
        min-width: 0;
        border: 2px solid transparent;
        border-radius: 15px;
        background: transparent;
        padding: 0;
        cursor: pointer;
        overflow: hidden;
    }

    .ak23-choice .kc-card {
        width: 100%;
        margin: 0;
    }

    .ak23-selected {
        border-color: #7dffb6;
    }

    .ak23-selected-label {
        position: absolute;
        right: 5px;
        top: 5px;
        background: #7dffb6;
        color: #023322;
        border-radius: 12px;
        font-size: 13px;
        font-weight: 1000;
        padding: 6px 9px;
        z-index: 4;
    }

    .ak23-dialog {
        color: white;
        width: min(92vw,440px);
        max-height: 90dvh;
        overflow: auto;
        border: 1px solid #7dffb653;
        background: linear-gradient(150deg,#0b4b38,#03251d);
        padding: 25px;
        border-radius: 25px;
        margin: auto;
        text-align: center;
        box-shadow: 0 0 80px #0009;
    }

    .ak23-dialog::backdrop {
        background: #00130fe8;
        backdrop-filter: blur(6px);
    }

    .ak23-dialog[open] {
        animation: ak23Pop .35s ease;
    }

    @keyframes ak23Pop {
        from {
            transform: scale(.85);
            opacity: 0;
        }

        to {
            transform: scale(1);
            opacity: 1;
        }
    }

    .ak23-dialog h2 {
        color: #ffda60;
        font-size: 24px;
        margin: 8px 0 18px;
    }

    .ak23-dialog-icon {
        font-size: 65px;
        margin: 8px 0;
    }

    .ak23-dialog-level {
        font-size: 65px;
        font-weight: 1000;
        color: #7dffb6;
        line-height: 1.2;
    }

    .ak23-dialog-card {
        display: flex;
        justify-content: center;
        margin: 18px auto;
    }

    .ak23-pack {
        font-size: 93px;
        margin: 25px 0;
        animation: ak23Pack 1s ease infinite;
    }

    @keyframes ak23Pack {
        0%,100% {
            transform: rotate(-5deg) scale(1);
        }

        50% {
            transform: rotate(5deg) scale(1.12);
        }
    }

    .ak23-center {
        text-align: center;
    }

    .ak23-pills {
        display: flex;
        gap: 8px;
        margin: 12px 0;
        flex-wrap: wrap;
    }

    .ak23-pills button {
        min-height: 40px;
        padding: 9px 12px;
        font-weight: 800;
        font-size: 12px;
        width: auto;
        flex: 1;
    }

    @media(max-width:680px) {

        .ak23-choice-grid {
            grid-template-columns: repeat(3,minmax(0,1fr));
        }

        .ak23-box {
            padding: 16px;
        }

        .ak23-title {
            font-size: 18px;
        }

        .ak23-slots {
            gap: 7px;
        }

        .ak23-reward-row {
            gap: 9px;
            padding: 12px;
        }

        .ak23-number {
            width: 40px;
            height: 40px;
            flex-basis: 40px;
            font-size: 17px;
        }
    }

    @media(max-width:480px) {

        .ak23-choice-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
        }

        .ak23-slots .kc-card {
            font-size: 10px;
        }

        .ak23-reward-row {
            flex-wrap: wrap;
        }

        .ak23-reward-row .ak23-claim {
            width: 100%;
        }

        .ak23-calendar {
            gap: 6px;
        }

        .ak23-day-reward {
            font-size: 11px;
        }

        .ak23-badge {
            width: 58px;
            height: 58px;
            flex-basis: 58px;
            font-size: 25px;
        }
    }

    @media(prefers-reduced-motion:reduce) {

        .ak23-gift,
        .ak23-pack,
        .ak23-dialog[open] {
            animation: none;
        }

        .ak23-fill {
            transition: none;
        }
    }

    `;

    document.head.appendChild(style);

    // =================================================
    // ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
    // =================================================

    function esc(value) {
        return escapeHTML(String(value ?? ""));
    }

    function number(value) {
        return Number(value || 0).toLocaleString("ru-RU");
    }

    function button(label, action, extra = "") {
        return `
            <button
                type="button"
                class="ak23-btn ${extra}"
                data-ak23="${action}">
                ${label}
            </button>
        `;
    }

    function rewardText(reward) {

        if (!reward) return "Начало пути";

        const parts = [];

        if (reward.coins) {
            parts.push(
                `🪙 ${number(reward.coins)} Барс-коинов`
            );
        }

        if (reward.packs) {
            parts.push(
                `📦 Бесплатный пак ×${reward.packs}`
            );
        }

        if (reward.cards?.length) {

            const counts = {};

            for (const rarity of reward.cards) {
                counts[rarity] =
                    (counts[rarity] || 0) + 1;
            }

            for (const [rarity, count] of Object.entries(counts)) {

                parts.push(
                    `${rarityIcons[rarity]}
                    ${rarityNames[rarity]} карточка
                    ${count > 1 ? "×" + count : ""}`
                );
            }
        }

        if (reward.premiumCard) {
            parts.push("💎 Эпическая или выше");
        }

        return parts.join(" + ");
    }

    function clearTimer() {
        if (timer) clearInterval(timer);
        timer = null;
    }

    function closeDialog() {

        const dialog = document.getElementById(
            "ak23Dialog"
        );

        if (dialog) {
            dialog.close();
            dialog.remove();
        }
    }

    function dialog(html) {

        closeDialog();

        const element = document.createElement("dialog");

        element.id = "ak23Dialog";
        element.className = "ak23-dialog";
        element.innerHTML = html;

        element.addEventListener("close", () => {
            element.remove();
        });

        document.body.appendChild(element);

        element.showModal();

        return element;
    }

    function valid(uid) {
        return me && String(me.id) === String(uid);
    }

    function reset() {

        generation++;

        clearTimer();
        closeDialog();

        state = null;
        showcase = null;
        owner = null;
        selected = [null, null, null];
        selectedSlot = 0;

        busy = false;
    }

    async function load() {

        const uid = me?.id;

        if (uid == null) return false;

        if (
            owner !== null &&
            String(owner) !== String(uid)
        ) {
            reset();
        }

        const token = ++generation;

        owner = uid;

        const result = await api("progression");

        if (
            !valid(uid) ||
            token !== generation
        ) {
            return false;
        }

        state = result;

        clockOffset =
            Number(result.daily.serverTime) -
            Date.now();

        return true;
    }

    // =================================================
    // ПРОГРЕСС АККАУНТА
    // =================================================

    function progressHTML(p, rewardButton = true) {

        const title = p.title;

        return `
            <section class="ak23-box">

                <div class="ak23-heading">
                    🏆 ПУТЬ ЧЕМПИОНА
                </div>

                <div class="ak23-level">

                    <div class="ak23-badge
                        ${p.maxLevel ? "ak23-max" : ""}">
                        ${p.level}
                    </div>

                    <div class="ak23-grow">

                        <div class="ak23-small">
                            УРОВЕНЬ ${p.level} ИЗ 100
                        </div>

                        <div
                            class="ak23-title"
                            style="color:${esc(title.color)}">
                            ${esc(title.icon)}
                            ${esc(title.name)}
                        </div>

                        <div class="ak23-small">
                            Всего заработано:
                            ${number(p.totalXP)} XP
                        </div>

                    </div>

                </div>

                <div class="ak23-progress">

                    <div
                        class="ak23-fill"
                        style="width:${p.percent}%">
                    </div>

                </div>

                <div class="ak23-row">

                    <span class="ak23-xp">
                        ${
                            p.maxLevel
                            ? "👑 МАКСИМАЛЬНЫЙ УРОВЕНЬ"
                            : `${number(p.currentXP)} / ${number(p.requiredXP)} XP`
                        }
                    </span>

                    <span class="ak23-small">

                        ${
                            p.maxLevel
                            ? ""
                            : `Ещё ${number(p.remainingXP)} XP`
                        }

                    </span>

                </div>

                ${
                    rewardButton
                    ? button(
                        `🏆 ПОСМОТРЕТЬ НАГРАДЫ УРОВНЕЙ
                        ${
                            state?.availableRewards
                            ? ` (${state.availableRewards})`
                            : ""
                        }`,
                        "levels"
                    )
                    : ""
                }

            </section>
        `;
    }

    // =================================================
    // ТАЙМЕР МОСКОВСКОГО ДНЯ
    // =================================================

    function countdown() {

        if (!state) return "";

        const remaining = Math.max(
            0,
            state.daily.nextReset -
            (Date.now() + clockOffset)
        );

        const seconds = Math.ceil(remaining / 1000);

        const h = Math.floor(seconds / 3600);

        const m = Math.floor(
            (seconds % 3600) / 60
        );

        const s = seconds % 60;

        return [h,m,s]
            .map(x => String(x).padStart(2,"0"))
            .join(":");
    }

    function startTimer() {

        clearTimer();

        if (!state) return;

        timer = setInterval(async () => {

            if (!["menu","ak23daily"].includes(page)) {
                clearTimer();
                return;
            }

            document.querySelectorAll(
                "[data-ak23-clock]"
            ).forEach(element => {
                element.textContent = countdown();
            });

            if (
                Date.now() + clockOffset >=
                state.daily.nextReset
            ) {

                clearTimer();

                try {

                    const currentPage = page;

                    if (!await load()) return;

                    if (page !== currentPage) return;

                    if (page === "menu") {
                        paintMenu();
                    }

                    if (page === "ak23daily") {
                        dailyScreen();
                    }

                } catch (error) {
                    console.error(error);
                }
            }

        },1000);
    }

    // =================================================
    // ГЛАВНОЕ МЕНЮ
    // =================================================

    function dailyPreview() {

        const d = state.daily;

        return `
            <section class="ak23-box ak23-daily">

                <div class="ak23-row">

                    <div>

                        <div class="ak23-heading">
                            ЕЖЕДНЕВНАЯ НАГРАДА
                        </div>

                        <b>День ${d.day} из 7</b>

                        <div class="ak23-small">
                            ${rewardText(
                                d.calendar[d.day - 1].reward
                            )}
                        </div>

                    </div>

                    <div class="ak23-gift">🎁</div>

                </div>

                ${
                    d.available
                    ? button(
                        "🎁 ЕЖЕДНЕВНАЯ НАГРАДА — ЗАБРАТЬ",
                        "daily",
                        "ak23-gold"
                    )
                    : button(
                        `✅ ПОЛУЧЕНО ·
                        <span data-ak23-clock>
                            ${countdown()}
                        </span>`,
                        "daily"
                    )
                }

            </section>
        `;
    }

    function paintMenu() {

        const target = document.getElementById(
            "ak23Menu"
        );

        if (!target || !state || page !== "menu") {
            return;
        }

        target.innerHTML =
            progressHTML(state.progress) +
            dailyPreview();

        startTimer();
    }

    async function menuMount() {

        clearTimer();

        const target = document.getElementById(
            "ak23Menu"
        );

        if (!target) return;

        target.innerHTML = `
            <div class="ak23-small ak23-center">
                Загрузка прогресса...
            </div>
        `;

        try {

            if (!await load()) return;

            paintMenu();

        } catch (error) {

            console.error(error);

            if (target.isConnected) {

                target.innerHTML = button(
                    "↻ ЗАГРУЗИТЬ ПРОГРЕСС",
                    "reload-menu"
                );
            }
        }
    }

    // =================================================
    // ВСЕ 100 УРОВНЕЙ
    // =================================================

    function levelsScreen(onlyAvailable = false) {

        clearTimer();

        if (!state) return;

        const rows = state.levels.filter(item =>
            !onlyAvailable ||
            item.status === "available"
        );

        show("ak23levels", `

            <h2>🏆 ПУТЬ ЧЕМПИОНА</h2>

            ${progressHTML(state.progress,false)}

            <section class="ak23-box">

                <div class="ak23-heading">
                    НАГРАДЫ УРОВНЕЙ
                </div>

                <div class="ak23-small">
                    Получай опыт за матчи, повышай
                    уровень и забирай бесплатные награды.
                </div>

                <div class="ak23-pills">

                    <button data-ak23="all-levels">
                        ВСЕ 100
                    </button>

                    <button data-ak23="available-levels">
                        ДОСТУПНО:
                        ${state.availableRewards}
                    </button>

                </div>

                <div class="ak23-pills">

                    <button data-ak23="current-level">
                        📍 МОЙ УРОВЕНЬ
                    </button>

                </div>

                ${button("← НАЗАД","levels-back")}

            </section>

            ${
                rows.length
                ? rows.map(item => `

                    <div
                        id="ak23Level${item.level}"
                        class="ak23-reward-row
                            ${item.special ? "special" : ""}
                            ${item.status}
                            ${
                                item.level === state.progress.level
                                ? "current"
                                : ""
                            }">

                        <div class="ak23-number">
                            ${item.level}
                        </div>

                        <div class="ak23-grow">

                            <b style="color:${esc(item.title.color)}">
                                ${esc(item.title.icon)}
                                ${esc(item.title.name)}
                            </b>

                            <div class="ak23-small">
                                ${number(item.totalXP)} XP
                            </div>

                            <div style="margin-top:6px">
                                ${rewardText(item.reward)}
                            </div>

                        </div>

                        ${
                            item.status === "available"
                            ? `
                                <button
                                    class="ak23-claim"
                                    data-ak23="claim-level"
                                    data-level="${item.level}">
                                    ЗАБРАТЬ
                                </button>
                            `
                            : item.status === "claimed"
                            ? `
                                <span class="ak23-positive">
                                    ✅ Получено
                                </span>
                            `
                            : item.status === "start"
                            ? "🏒"
                            : "🔒"
                        }

                    </div>

                `).join("")
                : `
                    <div class="ak23-box ak23-center">
                        Все доступные награды получены!
                    </div>
                `
            }

            ${button("← НАЗАД","levels-back")}

        `);
    }

    // =================================================
    // КАЛЕНДАРЬ ЕЖЕДНЕВНЫХ НАГРАД
    // =================================================

    function dailyScreen() {

        if (!state) return;

        const d = state.daily;

        show("ak23daily", `

            <h2>🎁 ЕЖЕДНЕВНЫЕ НАГРАДЫ</h2>

            <section class="ak23-box">

                <div class="ak23-row">

                    <div>

                        <div class="ak23-heading">
                            СЕРИЯ ВХОДОВ
                        </div>

                        <div class="ak23-title">
                            🔥 ${d.streak} / 7
                        </div>

                    </div>

                    <div class="ak23-gift">🎁</div>

                </div>

                <div class="ak23-small">
                    Забирай награды каждый день.
                    Пропустишь день — серия начнётся сначала.
                </div>

                <div class="ak23-calendar">

                    ${d.calendar.map(item => `

                        <div class="
                            ak23-day
                            ${item.status}
                            ${item.day === 7 ? "ak23-day7" : ""}
                        ">

                            <b>ДЕНЬ ${item.day}</b>

                            <div class="ak23-day-icon">

                                ${
                                    item.reward.coins
                                    ? "🪙"
                                    : item.reward.packs
                                    ? "📦"
                                    : "💎"
                                }

                            </div>

                            <div class="ak23-day-reward">
                                ${rewardText(item.reward)}
                            </div>

                            <div class="ak23-day-status">

                                ${
                                    item.status === "claimed"
                                    ? "✅ ПОЛУЧЕНО"
                                    : item.status === "available"
                                    ? "🎁 ДОСТУПНО"
                                    : "🔒 ЗАКРЫТО"
                                }

                            </div>

                        </div>

                    `).join("")}

                </div>

                ${
                    d.available
                    ? button(
                        "🎁 ЗАБРАТЬ НАГРАДУ",
                        "claim-daily",
                        "ak23-gold"
                    )
                    : `
                        <div class="ak23-box ak23-center">

                            <b class="ak23-positive">
                                ✅ НАГРАДА ПОЛУЧЕНА
                            </b>

                            <div class="ak23-small">
                                Следующая награда через
                            </div>

                            <div
                                data-ak23-clock
                                class="ak23-title">
                                ${countdown()}
                            </div>

                        </div>
                    `
                }

                <div class="ak23-small ak23-center"
                     style="margin-top:18px">

                    Обновление в 00:00 по Москве

                </div>

            </section>

            <section class="ak23-box">

                <div class="ak23-heading">
                    💎 ОСОБАЯ НАГРАДА 7 ДНЯ
                </div>

                <div class="ak23-line">
                    <span>🟣 Эпическая</span>
                    <b>75%</b>
                </div>

                <div class="ak23-line">
                    <span>🟡 Легендарная</span>
                    <b>20%</b>
                </div>

                <div class="ak23-line">
                    <span>🌈 Эксклюзивная</span>
                    <b>5%</b>
                </div>

                <p class="ak23-small">
                    За полный цикл: 250 Барс-коинов,
                    2 бесплатных пака и гарантированная
                    карточка высокой редкости.
                </p>

            </section>

            ${button("← ГЛАВНОЕ МЕНЮ","menu")}

        `);

        startTimer();
    }

    // =================================================
    // ОТОБРАЖЕНИЕ КАРТОЧКИ
    // =================================================

    function cardHTML(card,big = false) {

        if (typeof KHL.cardMarkup !== "function") {
            return `
                <div class="ak23-box">
                    ${esc(card.name)}
                </div>
            `;
        }

        return KHL.cardMarkup(card,big);
    }

    function rewardCards(cards,index = 0) {

        if (!cards[index]) {
            closeDialog();
            return;
        }

        const card = cards[index];

        const element = dialog(`

            <h2>📦 НАГРАДА</h2>

            <div class="ak23-small">
                Карточка ${index + 1} из ${cards.length}
            </div>

            <div class="ak23-pack">📦</div>

            <button
                class="ak23-btn ak23-gold"
                id="ak23OpenCard">
                ОТКРЫТЬ
            </button>

        `);

        element.querySelector(
            "#ak23OpenCard"
        ).onclick = () => {

            if (!element.isConnected) return;

            sound("award");

            element.innerHTML = `

                <h2>
                    ${
                        card.isNew
                        ? "✨ НОВАЯ КАРТОЧКА!"
                        : "🏒 КАРТОЧКА ПОЛУЧЕНА!"
                    }
                </h2>

                <div class="ak23-dialog-card">
                    ${cardHTML(card,true)}
                </div>

                <b>
                    ${rarityIcons[card.rarity] || ""}
                    ${esc(rarityNames[card.rarity])}
                </b>

                <p class="ak23-small">

                    ${
                        card.isNew
                        ? "Добавлена в твою коллекцию"
                        : `Повторок: ${card.duplicates}`
                    }

                </p>

                <button
                    id="ak23NextCard"
                    class="ak23-btn ak23-primary">

                    ${
                        index + 1 < cards.length
                        ? "СЛЕДУЮЩАЯ КАРТОЧКА"
                        : "ОТЛИЧНО!"
                    }

                </button>
            `;

            element.querySelector(
                "#ak23NextCard"
            ).onclick = () => {
                rewardCards(cards,index + 1);
            };
        };
    }

    function rewardDialog(result) {

        const reward = result.reward;

        if (result.alreadyClaimed) {
            notify(
                "✅ Награда уже получена",
                "Повторное начисление не требуется"
            );
            return;
        }

        sound("award");

        const element = dialog(`

            <div class="ak23-dialog-icon">🎁</div>

            <h2>НАГРАДА ПОЛУЧЕНА!</h2>

            ${
                reward.coins
                ? `
                    <div class="ak23-title">
                        🪙 +${number(reward.coins)}
                        Барс-коинов
                    </div>
                `
                : ""
            }

            ${
                reward.cards?.length
                ? `
                    <div class="ak23-title">
                        🏒 Карточек: ${reward.cards.length}
                    </div>
                `
                : ""
            }

            <p class="ak23-small">
                Баланс после выдачи:
                ${number(reward.balance)} монет
            </p>

            <button
                id="ak23RewardContinue"
                class="ak23-btn ak23-primary">

                ${
                    reward.cards?.length
                    ? "📦 ПОСМОТРЕТЬ КАРТОЧКИ"
                    : "ОТЛИЧНО!"
                }

            </button>

        `);

        element.querySelector(
            "#ak23RewardContinue"
        ).onclick = () => {

            if (reward.cards?.length) {
                rewardCards(reward.cards);
            } else {
                closeDialog();
            }
        };
    }

    // =================================================
    // ПОЛУЧЕНИЕ НАГРАД
    // =================================================

    async function claimLevel(level) {

        if (busy || !state) return;

        const uid = me.id;

        busy = true;

        try {

            const result = await api(
                "progression/level",
                { level }
            );

            if (!valid(uid)) return;

            if (page !== "ak23levels") return;

            const item = state.levels.find(
                row => row.level === level
            );

            if (item) item.status = "claimed";

            state.availableRewards =
                state.levels.filter(
                    row => row.status === "available"
                ).length;

            const scroll = window.scrollY;

            levelsScreen();

            window.scrollTo(0,scroll);

            rewardDialog(result);

        } finally {
            busy = false;
        }
    }

    async function claimDaily() {

        if (busy || !state) return;

        const uid = me.id;

        busy = true;

        try {

            const result = await api(
                "progression/daily",
                { date: state.daily.today }
            );

            if (!valid(uid)) return;

            if (page !== "ak23daily") return;

            state.daily.claimed = true;
            state.daily.available = false;
            state.daily.streak = state.daily.day;

            const item = state.daily.calendar[
                state.daily.day - 1
            ];

            if (item) {
                item.status = "claimed";
            }

            dailyScreen();

            rewardDialog(result);

        } finally {
            busy = false;
        }
    }

    // =================================================
    // ВИТРИНА
    // =================================================

    function slotHTML(card,index,edit = false) {

        return `

            <div
                role="button"
                tabindex="0"
                class="ak23-slot
                    ${
                        edit && selectedSlot === index
                        ? "ak23-active-slot"
                        : ""
                    }"
                data-ak23="${
                    edit
                    ? "select-slot"
                    : card
                    ? "view-card"
                    : "empty-slot"
                }"
                data-index="${index}"
                data-id="${card?.id || ""}">

                ${
                    card
                    ? cardHTML(card)
                    : `
                        <div class="ak23-empty">
                            +
                            <small>СЛОТ ${index + 1}</small>
                        </div>
                    `
                }

            </div>

        `;
    }

    function showcaseHTML() {

        if (!showcase) return "";

        return `

            <section class="ak23-box">

                <div class="ak23-row">

                    <div class="ak23-heading">
                        ⭐ ВИТРИНА ЛЮБИМЫХ КАРТОЧЕК
                    </div>

                    <b class="ak23-positive">
                        ${showcase.count}/3
                    </b>

                </div>

                <div class="ak23-slots">

                    ${showcase.slots.map(
                        (card,index) =>
                            slotHTML(card,index)
                    ).join("")}

                </div>

                <div class="ak23-small">
                    Выставляй любимых хоккеистов.
                    Карточки остаются в коллекции.
                </div>

                ${button(
                    showcase.count
                    ? "⭐ ИЗМЕНИТЬ ВИТРИНУ"
                    : "⭐ НАСТРОИТЬ ВИТРИНУ",
                    "edit-showcase"
                )}

            </section>

        `;
    }

    async function profileMount() {

        clearTimer();

        const target = document.getElementById(
            "ak23Profile"
        );

        if (!target) return;

        const uid = me.id;

        target.innerHTML = `
            <div class="ak23-small">
                Загрузка прогресса и витрины...
            </div>
        `;

        const results = await Promise.allSettled([
            load(),
            api("progression/showcase")
        ]);

        if (
            !valid(uid) ||
            !target.isConnected ||
            page !== "profile"
        ) {
            return;
        }

        let html = "";

        if (
            results[0].status === "fulfilled" &&
            results[0].value &&
            state
        ) {
            html += progressHTML(state.progress);
        }

        if (results[1].status === "fulfilled") {

            showcase = results[1].value;
            html += showcaseHTML();

        } else {

            html += button(
                "↻ ЗАГРУЗИТЬ ВИТРИНУ",
                "reload-profile"
            );
        }

        target.innerHTML = html;
    }

    function editShowcase(index = 0) {

        if (!showcase) return;

        selectedSlot = index;

        selected = showcase.slots.map(
            card => card?.id ?? null
        );

        paintEditor();
    }

    function paintEditor() {

        const cards = showcase.cards;

        const selectedCards = selected.map(id =>
            cards.find(card =>
                Number(card.id) === Number(id)
            ) || null
        );

        const count = selected.filter(
            id => id !== null
        ).length;

        show("ak23showcase", `

            <h2>⭐ МОЯ ВИТРИНА</h2>

            <section class="ak23-box">

                <div class="ak23-row">

                    <b>Выбрано карточек</b>

                    <b class="ak23-positive">
                        ${count}/3
                    </b>

                </div>

                <div class="ak23-slots">

                    ${selectedCards.map(
                        (card,index) =>
                            slotHTML(card,index,true)
                    ).join("")}

                </div>

                <div class="ak23-small">

                    Выбран слот №${selectedSlot + 1}.
                    Нажми на другой слот или выбери
                    карточку из своей коллекции.

                </div>

                <div class="ak23-pills">

                    <button data-ak23="move-left">
                        ← ВЛЕВО
                    </button>

                    <button data-ak23="remove-slot">
                        УБРАТЬ
                    </button>

                    <button data-ak23="move-right">
                        ВПРАВО →
                    </button>

                </div>

                ${button(
                    "✅ СОХРАНИТЬ ВИТРИНУ",
                    "save-showcase",
                    "ak23-primary"
                )}

                ${button(
                    "← НАЗАД В ПРОФИЛЬ",
                    "profile"
                )}

            </section>

            <section class="ak23-box">

                <div class="ak23-heading">
                    МОИ КАРТОЧКИ · ${cards.length}
                </div>

                ${
                    !cards.length
                    ? `
                        <div class="ak23-small">
                            Пока нет карточек.
                            Открой свой первый пак!
                        </div>
                    `
                    : ""
                }

                <div class="ak23-choice-grid">

                    ${cards.map(card => {

                        const index = selected.indexOf(
                            Number(card.id)
                        );

                        return `

                            <div
                                role="button"
                                tabindex="0"
                                class="ak23-choice
                                    ${
                                        index >= 0
                                        ? "ak23-selected"
                                        : ""
                                    }"
                                data-ak23="choose-card"
                                data-id="${card.id}">

                                ${cardHTML(card)}

                                ${
                                    index >= 0
                                    ? `
                                        <span class="ak23-selected-label">
                                            ✓ ${index + 1}
                                        </span>
                                    `
                                    : ""
                                }

                            </div>

                        `;

                    }).join("")}

                </div>

                ${button(
                    "✅ СОХРАНИТЬ ВИТРИНУ",
                    "save-showcase",
                    "ak23-primary"
                )}

                ${button(
                    "← НАЗАД В ПРОФИЛЬ",
                    "profile"
                )}

            </section>

        `);
    }

    function chooseCard(id) {

        const card = showcase.cards.find(
            item => Number(item.id) === id
        );

        if (!card) return;

        const oldIndex = selected.indexOf(id);

        if (oldIndex === selectedSlot) {

            selected[selectedSlot] = null;

        } else {

            if (oldIndex >= 0) {

                const old = selected[selectedSlot];

                selected[oldIndex] = old;
            }

            selected[selectedSlot] = id;

            const next = selected.indexOf(null);

            if (next >= 0) {
                selectedSlot = next;
            }
        }

        paintEditor();
    }

    function moveSlot(direction) {

        const next = selectedSlot + direction;

        if (next < 0 || next > 2) {
            return;
        }

        [
            selected[selectedSlot],
            selected[next]
        ] = [
            selected[next],
            selected[selectedSlot]
        ];

        selectedSlot = next;

        paintEditor();
    }

    async function saveShowcase() {

        if (busy) return;

        busy = true;

        const uid = me.id;

        try {

            const result = await api(
                "progression/showcase",
                { slots: [...selected] }
            );

            if (!valid(uid)) return;

            showcase = result;

            if (page !== "ak23showcase") return;

            notify(
                "⭐ Витрина сохранена!",
                "Карточки остались в коллекции"
            );

            await profile();

        } finally {
            busy = false;
        }
    }

    function viewCard(id) {

        const card = showcase?.cards.find(
            item => Number(item.id) === id
        );

        if (!card) return;

        dialog(`

            <h2>⭐ ЛЮБИМАЯ КАРТОЧКА</h2>

            <div class="ak23-dialog-card">
                ${cardHTML(card,true)}
            </div>

            <div class="ak23-title">
                ${esc(card.name)}
            </div>

            <p>

                ${rarityIcons[card.rarity] || ""}
                ${esc(rarityNames[card.rarity])}

            </p>

            <div class="ak23-small">
                В коллекции: ${card.quantity}
            </div>

            ${button(
                "ЗАКРЫТЬ",
                "close",
                "ak23-primary"
            )}

        `);
    }

    // =================================================
    // РЕЗУЛЬТАТ МАТЧА
    // =================================================

    async function match(result) {

        clearTimer();

        const target = document.getElementById(
            "ak23Match"
        );

        if (
            !target ||
            !result.matchId ||
            !me
        ) {
            return;
        }

        const uid = me.id;

        try {

            const xp = await api(
                "progression/match/" +
                encodeURIComponent(result.matchId)
            );

            if (
                !valid(uid) ||
                page !== "result" ||
                !target.isConnected
            ) {
                return;
            }

            target.innerHTML = `

                <section class="ak23-box">

                    <div class="ak23-heading">
                        🏆 ОПЫТ ЗА МАТЧ
                    </div>

                    <div class="ak23-big-xp">
                        +${number(xp.gainedXP)} XP
                    </div>

                    <div class="ak23-line">

                        <span>
                            ${result.win ? "🏆 Победа" : "🏒 Поражение"}
                        </span>

                        <b>+${xp.baseXP} XP</b>

                    </div>

                    ${
                        xp.cleanXP
                        ? `
                            <div class="ak23-line">

                                <span>
                                    🛡 Победа всухую
                                </span>

                                <b>+${xp.cleanXP} XP</b>

                            </div>
                        `
                        : ""
                    }

                    ${
                        xp.firstXP
                        ? `
                            <div class="ak23-line">

                                <span>
                                    ☀️ Первая победа дня
                                </span>

                                <b>+${xp.firstXP} XP</b>

                            </div>
                        `
                        : ""
                    }

                    ${
                        xp.newLevels.length
                        ? `
                            <div class="ak23-positive"
                                 style="margin-top:15px">

                                🎉 Уровень
                                ${xp.before.level}
                                → ${xp.after.level}

                            </div>
                        `
                        : ""
                    }

                </section>

                ${progressHTML(xp.after,false)}

                ${
                    xp.newLevels.length
                    ? button(
                        "🎁 ЗАБРАТЬ НАГРАДУ УРОВНЯ",
                        "match-levels",
                        "ak23-gold"
                    )
                    : ""
                }

            `;

            if (xp.newLevels.length) {

                const item = xp.newLevels[
                    xp.newLevels.length - 1
                ];

                sound("award");

                dialog(`

                    <div class="ak23-dialog-icon">
                        🏆
                    </div>

                    <h2>НОВЫЙ УРОВЕНЬ!</h2>

                    <div class="ak23-dialog-level">
                        ${item.level}
                    </div>

                    <div
                        class="ak23-title"
                        style="color:${esc(item.title.color)}">

                        ${esc(item.title.icon)}
                        ${esc(item.title.name)}

                    </div>

                    <p>Твоя награда:</p>

                    <div class="ak23-title">

                        ${xp.newLevels.map(
                            row => rewardText(row.reward)
                        ).join("<br>")}

                    </div>

                    ${button(
                        "🎁 К НАГРАДАМ",
                        "match-levels",
                        "ak23-gold"
                    )}

                    ${button(
                        "ПРОДОЛЖИТЬ",
                        "close"
                    )}

                `);
            }

        } catch (error) {

            console.error(error);

            if (target.isConnected) {

                target.innerHTML = `
                    <div class="ak23-small">
                        Не удалось загрузить опыт матча.
                        Проверь прогресс в главном меню.
                    </div>
                `;
            }
        }
    }

    // =================================================
    // ОБРАБОТЧИК КНОПОК
    // =================================================

    document.addEventListener("click",async event => {

        const element = event.target.closest(
            "[data-ak23]"
        );

        if (!element) return;

        event.preventDefault();

        const action = element.dataset.ak23;

        if (busy && !["close"].includes(action)) {
            return;
        }

        try {

            switch (action) {

                case "reload-menu":

                    await menuMount();
                    break;

                case "reload-profile":

                    await profileMount();
                    break;

                case "levels":

                    returnPage =
                        page === "profile"
                        ? "profile"
                        : "menu";

                    if (await load()) {
                        levelsScreen();
                    }

                    break;

                case "match-levels":

                    closeDialog();

                    returnPage = "menu";

                    if (await load()) {
                        levelsScreen(true);
                    }

                    break;

                case "all-levels":

                    levelsScreen();
                    break;

                case "available-levels":

                    levelsScreen(true);
                    break;

                case "current-level":

                    levelsScreen();

                    document.getElementById(
                        "ak23Level" + state.progress.level
                    )?.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                    break;

                case "levels-back":

                    if (returnPage === "profile") {
                        await profile();
                    } else {
                        await menu();
                    }

                    break;

                case "daily":

                    if (await load()) {
                        dailyScreen();
                    }

                    break;

                case "claim-level":

                    await claimLevel(
                        Number(element.dataset.level)
                    );

                    break;

                case "claim-daily":

                    await claimDaily();
                    break;

                case "edit-showcase":

                    editShowcase();
                    break;

                case "empty-slot":

                    editShowcase(
                        Number(element.dataset.index)
                    );

                    break;

                case "select-slot":

                    selectedSlot = Number(
                        element.dataset.index
                    );

                    paintEditor();

                    break;

                case "choose-card":

                    chooseCard(
                        Number(element.dataset.id)
                    );

                    break;

                case "remove-slot":

                    selected[selectedSlot] = null;

                    paintEditor();

                    break;

                case "move-left":

                    moveSlot(-1);
                    break;

                case "move-right":

                    moveSlot(1);
                    break;

                case "save-showcase":

                    await saveShowcase();
                    break;

                case "view-card":

                    viewCard(
                        Number(element.dataset.id)
                    );

                    break;

                case "profile":

                    await profile();
                    break;

                case "menu":

                    clearTimer();

                    await menu();

                    break;

                case "close":

                    closeDialog();
                    break;
            }

        } catch (error) {

            console.error(error);

            notify(
                "Не удалось выполнить действие",
                error.message || "Попробуй ещё раз"
            );
        }

    });

    document.addEventListener("keydown",event => {

        if (
            event.key !== "Enter" &&
            event.key !== " "
        ) {
            return;
        }

        const element = event.target.closest(
            '[data-ak23][role="button"]'
        );

        if (!element) return;

        event.preventDefault();

        element.click();
    });

    return {
        menuMount,
        profileMount,
        match,
        reset
    };

})();
