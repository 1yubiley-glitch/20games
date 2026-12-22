/* АК БАРС 2.4 — аккаунт персонализации */

(() => {
  "use strict";

  let state = null;
  let busy = false;
  let generation = 0;

  async function request(path, data) {
    const options = {
      method: data === undefined ? "GET" : "POST",
      credentials: "same-origin",
      cache: "no-store"
    };

    if (data !== undefined) {
      options.headers = {
        "Content-Type": "application/json"
      };

      options.body = JSON.stringify(data);
    }

    const response = await fetch(
      "/api/cosmetics" + path,
      options
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || "Ошибка магазина"
      );
    }

    if (
      !Array.isArray(result.owned) ||
      !result.equipped ||
      !Number.isFinite(result.coins)
    ) {
      throw new Error("Некорректный ответ магазина");
    }

    return result;
  }

  async function load() {
    const id = ++generation;

    try {
      const result = await request("");

      if (id === generation) {
        state = result;
      }

      return state;
    } catch (error) {
      if (id === generation) state = null;
      throw error;
    }
  }

  async function perform(path, data) {
    if (busy) {
      throw new Error("Подождите завершения операции");
    }

    busy = true;

    const id = ++generation;

    try {
      const result = await request(path, data);

      if (id !== generation) {
        throw new Error("Аккаунт изменился");
      }

      state = result;

      return state;
    } finally {
      busy = false;
    }
  }

  function get(slot) {
    const catalog = window.ABCosmeticsCatalog;

    if (!catalog) return null;

    const id = state?.equipped?.[slot];

    if (
      id &&
      catalog.isValidSelection(slot, id) &&
      state.owned.includes(id)
    ) {
      return catalog.getItem(id);
    }

    return catalog.getItem(catalog.defaults[slot]);
  }

  function clear() {
    generation++;
    state = null;
  }

  window.AB24Account = Object.freeze({
    load,
    get,
    clear,

    state: () => state,

    buy: itemId =>
      perform("/buy", { itemId }),

    equip: (slot, itemId) =>
      perform("/equip", { slot, itemId }),

    reset: () =>
      perform("/reset", {})
  });
})();
