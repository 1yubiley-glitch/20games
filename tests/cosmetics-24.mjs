import assert from "node:assert/strict";
import { cosmeticsServer } from "../cosmetics-server.js";

function createPool(initialCoins) {
  let coins = initialCoins;
  let owned = new Set();
  let equipped = {};
  let backup = null;

  const db = {
    release() {},

    async query(sql, args = []) {
      const q = sql.replace(/\s+/g, " ").trim();

      if (q === "BEGIN") {
        backup = {
          coins,
          owned: new Set(owned),
          equipped: { ...equipped }
        };

        return { rows: [] };
      }

      if (q === "COMMIT") {
        backup = null;
        return { rows: [] };
      }

      if (q === "ROLLBACK") {
        coins = backup.coins;
        owned = backup.owned;
        equipped = backup.equipped;
        backup = null;

        return { rows: [] };
      }

      if (q.startsWith("SELECT coins")) {
        return { rows: [{ coins }] };
      }

      if (
        q.startsWith("SELECT item_id") &&
        q.includes("item_id = $2")
      ) {
        return {
          rows: owned.has(args[1])
            ? [{ item_id: args[1] }]
            : []
        };
      }

      if (q.startsWith("SELECT item_id")) {
        return {
          rows: [...owned].map(
            item_id => ({ item_id })
          )
        };
      }

      if (q.startsWith("SELECT slot")) {
        return {
          rows: Object.entries(equipped).map(
            ([slot, item_id]) => ({ slot, item_id })
          )
        };
      }

      if (
        q.startsWith(
          "INSERT INTO hockey.cosmetic_items"
        )
      ) {
        if (owned.has(args[1])) {
          return { rows: [] };
        }

        owned.add(args[1]);

        return {
          rows: [{ item_id: args[1] }]
        };
      }

      if (
        q.startsWith("UPDATE hockey.card_wallets")
      ) {
        if (coins < args[1]) {
          return { rows: [] };
        }

        coins -= args[1];

        return { rows: [{ coins }] };
      }

      if (
        q.startsWith(
          "INSERT INTO hockey.cosmetic_equipped"
        )
      ) {
        equipped[args[1]] = args[2];

        return { rows: [] };
      }

      throw new Error("Неизвестный запрос теста: " + q);
    }
  };

  return {
    async connect() {
      return db;
    }
  };
}

const pool = createPool(500);
const uid = "test-player";

let state = await cosmeticsServer.state(pool, uid);

assert.equal(state.coins, 500);

console.log("✅ Начальный баланс");

state = await cosmeticsServer.buy(
  pool,
  uid,
  "paddle_gold"
);

assert.equal(state.coins, 380);
assert.ok(state.owned.includes("paddle_gold"));

console.log("✅ Покупка золотой битки за 120");

state = await cosmeticsServer.buy(
  pool,
  uid,
  "paddle_gold"
);

assert.equal(state.coins, 380);

console.log("✅ Повторного списания нет");

state = await cosmeticsServer.equip(
  pool,
  uid,
  "paddle",
  "paddle_gold"
);

assert.equal(
  state.equipped.paddle,
  "paddle_gold"
);

console.log("✅ Экипировка игрока");

state = await cosmeticsServer.equip(
  pool,
  uid,
  "botPaddle",
  "paddle_gold"
);

assert.equal(
  state.equipped.botPaddle,
  "paddle_gold"
);

assert.equal(state.coins, 380);

console.log("✅ Битка бота без повторной оплаты");

await assert.rejects(
  cosmeticsServer.equip(
    pool,
    uid,
    "puck",
    "puck_gold"
  )
);

console.log("✅ Нельзя установить некупленную шайбу");

await assert.rejects(
  cosmeticsServer.equip(
    pool,
    uid,
    "puck",
    "paddle_gold"
  )
);

console.log("✅ Проверка категории предмета");

await assert.rejects(
  cosmeticsServer.buy(
    pool,
    uid,
    "unknown_item"
  )
);

console.log("✅ Несуществующий предмет отклонён");

const poorPool = createPool(119);

await assert.rejects(
  cosmeticsServer.buy(
    poorPool,
    uid,
    "paddle_gold"
  )
);

const poorState = await cosmeticsServer.state(
  poorPool,
  uid
);

assert.equal(poorState.coins, 119);

assert.equal(
  poorState.owned.includes("paddle_gold"),
  false
);

console.log("✅ При нехватке монеты сохранены");

state = await cosmeticsServer.reset(pool, uid);

assert.equal(
  state.equipped.paddle,
  "paddle_classic"
);

assert.ok(state.owned.includes("paddle_gold"));
assert.equal(state.coins, 380);

console.log("✅ Сброс не удаляет покупки");
console.log("🏆 Проверки магазина 2.4 завершены");
