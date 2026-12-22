/* АК БАРС АЭРОХОККЕЙ 2.4 — ТВОЙ СТИЛЬ */

const cosmeticsCatalog = (() => {
  "use strict";

  const PRICE = 120;

  const categories = {
    paddle: {
      title: "Битки",
      icon: "🏒",
      items: [
        ["classic", "Классическая", "#009b65", true],
        ["ruby", "Рубин", "#ff2445"],
        ["sapphire", "Сапфир", "#247aff"],
        ["carbon", "Карбон", "#282c34"],
        ["pearl", "Жемчуг", "#eaf5ff"],
        ["gold", "Золото", "#ffbd21"],
        ["neon", "Неон", "#b72fff"],
        ["ice", "Абсолютный лёд", "#74edff"],
        ["magma", "Магма", "#ff4900"],
        ["diamond", "Алмаз", "#b5ffff"],
        ["bars", "Снежный барс", "#00cc89"],
        ["champion", "Чемпион", "#ffdb55"]
      ]
    },

    puck: {
      title: "Шайбы",
      icon: "⚫",
      items: [
        ["classic", "Классическая", "#15191f", true],
        ["white", "Белая", "#ffffff"],
        ["gold", "Золотая", "#ffc400"],
        ["ruby", "Рубиновая", "#ff1744"],
        ["emerald", "Изумрудная", "#00e676"],
        ["ice", "Ледяная", "#81efff"],
        ["plasma", "Плазменная", "#bf45ff"],
        ["galaxy", "Галактика", "#635bff"],
        ["lava", "Лава", "#ff5400"],
        ["electric", "Электро", "#00cfff"]
      ]
    },

    trail: {
      title: "След шайбы",
      icon: "💫",
      items: [
        ["none", "Без следа", "#888888", true],
        ["classic", "Классический", "#b8dfff", true],
        ["ice", "Ледяной", "#76eaff"],
        ["fire", "Огненный", "#ff6200"],
        ["electric", "Электрический", "#00bfff"],
        ["neon", "Неоновый", "#e040fb"],
        ["rainbow", "Радужный", "#ff4081"],
        ["gold", "Золотая пыль", "#ffd700"],
        ["space", "Космический", "#7950ff"],
        ["energy", "Зелёная энергия", "#00ff95"]
      ]
    },

    goal: {
      title: "Эффекты гола",
      icon: "💥",
      items: [
        ["none", "Без эффектов", "#888888", true],
        ["classic", "Классический", "#00ad72", true],
        ["ice", "Ледяной взрыв", "#80edff"],
        ["fire", "Огненный удар", "#ff5900"],
        ["lightning", "Молния", "#00bfff"],
        ["confetti", "Конфетти", "#ff4081"],
        ["claws", "Когти барса", "#00ff9d"],
        ["wave", "Зелёная волна", "#00e676"],
        ["nova", "Сверхновая", "#a855f7"],
        ["gold", "Золотой триумф", "#ffd700"],
        ["fireworks", "Салют", "#ff3377"],
        ["crystal", "Кристалл", "#a7ffff"]
      ]
    },

    glow: {
      title: "Свечение битки",
      icon: "✨",
      items: [
        ["none", "Без свечения", "#888888", true],
        ["soft", "Мягкое свечение", "#aaffdd"],
        ["neon", "Неоновое кольцо", "#c244ff"],
        ["pulse", "Пульсация", "#ff3388"],
        ["electric", "Электрическая аура", "#00cfff"],
        ["ice", "Ледяная аура", "#93efff"],
        ["fire", "Огненная аура", "#ff6500"],
        ["impact", "Вспышка при ударе", "#ffffff"]
      ]
    }
  };

  const catalog = {};
  const allItems = [];

  for (const [category, group] of Object.entries(categories)) {
    const items = group.items.map(
      ([key, name, color, free = false]) => {
        const item = Object.freeze({
          id: `${category}_${key}`,
          category,
          key,
          name,
          color,
          free,
          price: free ? 0 : PRICE
        });

        allItems.push(item);
        return item;
      }
    );

    catalog[category] = Object.freeze({
      title: group.title,
      icon: group.icon,
      items: Object.freeze(items)
    });
  }

  const defaults = Object.freeze({
    paddle: "paddle_classic",
    botPaddle: "paddle_classic",
    puck: "puck_classic",
    trail: "trail_classic",
    goal: "goal_classic",
    glow: "glow_none"
  });

  const itemsById = new Map(
    allItems.map(item => [item.id, item])
  );

  const api = Object.freeze({
    version: "2.4",
    price: PRICE,
    categories: Object.freeze(catalog),
    items: Object.freeze(allItems),
    defaults,

    getItem(id) {
      return itemsById.get(id) || null;
    },

    getCategory(category) {
      return catalog[category]?.items || [];
    },

    getPaidItems() {
      return allItems.filter(item => !item.free);
    },

    getFreeItems() {
      return allItems.filter(item => item.free);
    },

    isValidSelection(slot, id) {
      const item = itemsById.get(id);

      if (!item) return false;

      const category =
        slot === "botPaddle" ? "paddle" : slot;

      return item.category === category;
    },

    getTotalPrice() {
      return allItems.reduce(
        (sum, item) => sum + item.price, 0
      );
    }
  });

  if (typeof window !== "undefined") {
    window.ABCosmeticsCatalog = api;
  }

  return api;
})();

export default cosmeticsCatalog;
