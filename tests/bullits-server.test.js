import test from "node:test";

import assert from "node:assert/strict";

import {
  initBullitsGame,
  getBullitsState,
  handleBullitsInput,
  resetBullitsConnection,
  stepBullitsGame,
  forfeitBullitsGame
} from "../bullits-server.js";

function create() {
  const game = {
    uid: 123,
    id: "test-game",
    mode: "shoot",

    a: 0,
    b: 0,

    created: Date.now(),
    finished: false
  };

  initBullitsGame(game);

  return game;
}

function packet(game, seq, data = {}) {
  return {
    attemptId: game.bullits.attemptId,
    seq,
    ...data
  };
}

function callbacks() {
  const results = [];
  const events = [];
  const awards = [];

  return {
    results,
    events,
    awards,

    emit(uid, event, data) {
      events.push({ uid, event, data });
    },

    async achievement(uid, code) {
      awards.push({ uid, code });
    },

    async finish(game) {
      if (game.finished) return;

      game.finished = true;

      results.push({
        a: game.a,
        b: game.b,
        id: game.id
      });
    }
  };
}

test("Создание матча", () => {
  const game = create();

  assert.ok(game.bullits);

  assert.equal(game.a, 0);
  assert.equal(game.b, 0);

  assert.equal(game.finished, false);
});

test("Версия состояния 3D", () => {
  const game = create();

  const state = getBullitsState(game);

  assert.equal(state.mode, "shoot");
  assert.equal(state.version, 3);

  assert.equal(state.matchId, "test-game");

  assert.ok(state.attacker);
  assert.ok(state.goalie);
  assert.ok(state.puck);

  assert.ok(state.attempts);
});

test("Игрок не может назначить себе голы", () => {
  const game = create();

  handleBullitsInput(
    game,

    packet(game, 1, {
      a: 999,
      b: 0,

      score: {
        player: 999,
        bot: 0
      },

      finished: true,

      points: 99999
    }),

    "socket-a"
  );

  assert.equal(game.a, 0);
  assert.equal(game.b, 0);

  assert.equal(game.bullits.score.player, 0);

  assert.equal(game.finished, false);
});

test("Игнорирование чужой попытки", () => {
  const game = create();

  handleBullitsInput(
    game,
    {
      attemptId: game.bullits.attemptId + 100,

      seq: 1,
      x: 1
    },
    "socket-a"
  );

  assert.equal(game.bullitsLastSeq, -1);
});

test("Повторный пакет не меняет состояние", () => {
  const game = create();

  handleBullitsInput(
    game,
    packet(game, 10, { x: 1 }),
    "socket-a"
  );

  handleBullitsInput(
    game,
    packet(game, 7, { x: -1 }),
    "socket-a"
  );

  assert.equal(game.bullitsLastSeq, 10);
});

test("Вторая вкладка не перехватывает активное управление", () => {
  const game = create();

  handleBullitsInput(
    game,
    packet(game, 1, { x: 1 }),
    "socket-a"
  );

  handleBullitsInput(
    game,
    packet(game, 2, { x: -1 }),
    "socket-b"
  );

  assert.equal(
    game.bullitsController,
    "socket-a"
  );
});

test("Переподключение", () => {
  const game = create();

  handleBullitsInput(
    game,
    packet(game, 1, { z: 1 }),
    "socket-a"
  );

  resetBullitsConnection(
    game,
    "socket-a"
  );

  assert.equal(
    game.bullitsController,
    null
  );

  assert.equal(
    game.bullitsLastSeq,
    -1
  );

  handleBullitsInput(
    game,
    packet(game, 1, { z: 1 }),
    "socket-b"
  );

  assert.equal(
    game.bullitsController,
    "socket-b"
  );
});

test("Техническое поражение", async () => {
  const game = create();

  const cb = callbacks();

  forfeitBullitsGame(
    game,
    cb.finish
  );

  assert.equal(cb.results.length, 1);

  assert.ok(
    cb.results[0].b > cb.results[0].a
  );
});

test("Нет повторного завершения", () => {
  const game = create();

  const cb = callbacks();

  forfeitBullitsGame(game, cb.finish);

  forfeitBullitsGame(game, cb.finish);

  assert.equal(cb.results.length, 1);
});

test("Серверная симуляция без NaN", () => {
  const game = create();

  const cb = callbacks();

  for (
    let i = 0;
    i < 3600 && !game.finished;
    i++
  ) {
    if (i % 3 === 0) {
      game.bullitsInputWindow = 0;

      handleBullitsInput(
        game,

        packet(game, i + 1, {
          x: Math.sin(i / 60),

          z: 0.8,

          pitch: 0.09,

          yaw: Math.sin(i / 90) * 0.3,

          charge: i % 180 > 120,

          shoot: i % 180 === 0,

          save: i % 130 < 5,

          stick: Math.sin(i / 50)
        }),

        "socket-a"
      );
    }

    stepBullitsGame(
      game,
      1 / 60,
      Date.now(),
      cb
    );

    const state = getBullitsState(game);

    for (const body of [
      state.attacker,
      state.goalie,
      state.puck
    ]) {
      assert.ok(Number.isFinite(body.x));

      assert.ok(Number.isFinite(body.z));
    }

    assert.ok(
      Number.isFinite(state.puck.y)
    );

    assert.ok(state.score.player >= 0);

    assert.ok(state.score.bot >= 0);
  }
});

test("Обычное завершение матча", () => {
  const game = create();

  const cb = callbacks();

  game.bullits.score.player = 5;

  game.bullits.score.bot = 3;

  game.bullits.finished = true;

  game.bullits.phase = "finished";

  stepBullitsGame(
    game,
    1 / 60,
    Date.now(),
    cb
  );

  stepBullitsGame(
    game,
    1 / 60,
    Date.now(),
    cb
  );

  assert.equal(cb.results.length, 1);

  assert.equal(cb.results[0].a, 5);

  assert.equal(cb.results[0].b, 3);
});
// ============================================================
// АК БАРС АЭРОХОККЕЙ 3.0
// ПРОВЕРКА НАСЛЕДОВАНИЯ ДОСТИЖЕНИЙ
// By Arefyev | Пост №20
// ============================================================

test(
  "Гол игрока вызывает старое достижение shoot",
  () => {
    const game = create();

    const cb = callbacks();

    game.bullits.turn = "attack";

    game.bullits.phase = "play";

    game.bullits.endAttempt(
      true,
      "ГОООЛ!"
    );

    stepBullitsGame(
      game,
      1 / 60,
      Date.now(),
      cb
    );

    assert.equal(game.a, 1);
    assert.equal(game.b, 0);

    assert.deepEqual(cb.awards, [
      {
        uid: 123,
        code: "shoot"
      }
    ]);
  }
);

test(
  "Гол бота не выдаёт игроку достижение shoot",
  () => {
    const game = create();

    const cb = callbacks();

    game.bullits.turn = "defense";

    game.bullits.phase = "play";

    game.bullits.endAttempt(
      true,
      "ПРОПУЩЕНА ШАЙБА"
    );

    stepBullitsGame(
      game,
      1 / 60,
      Date.now(),
      cb
    );

    assert.equal(game.a, 0);
    assert.equal(game.b, 1);

    assert.equal(cb.awards.length, 0);
  }
);

test(
  "Промах игрока не выдаёт достижение shoot",
  () => {
    const game = create();

    const cb = callbacks();

    game.bullits.turn = "attack";

    game.bullits.phase = "play";

    game.bullits.endAttempt(
      false,
      "ПРОМАХ!"
    );

    stepBullitsGame(
      game,
      1 / 60,
      Date.now(),
      cb
    );

    assert.equal(game.a, 0);
    assert.equal(game.b, 0);

    assert.equal(cb.awards.length, 0);
  }
);

test(
  "Сейв игрока не выдаёт достижение за гол",
  () => {
    const game = create();

    const cb = callbacks();

    game.bullits.turn = "defense";

    game.bullits.phase = "play";

    game.bullits.endAttempt(
      false,
      "СЕЙВ!"
    );

    stepBullitsGame(
      game,
      1 / 60,
      Date.now(),
      cb
    );

    assert.equal(cb.awards.length, 0);
  }
);

test(
  "Повторные шаги не обрабатывают один гол повторно",
  () => {
    const game = create();

    const cb = callbacks();

    game.bullits.turn = "attack";

    game.bullits.phase = "play";

    game.bullits.endAttempt(
      true,
      "ГОООЛ!"
    );

    for (let i = 0; i < 30; i++) {
      stepBullitsGame(
        game,
        1 / 60,
        Date.now(),
        cb
      );
    }

    assert.equal(game.a, 1);

    assert.equal(cb.awards.length, 1);

    assert.equal(
      cb.awards[0].code,
      "shoot"
    );
  }
);

test(
  "Победа 5:0 передаёт старой finish правильный счёт",
  () => {
    const game = create();

    const cb = callbacks();

    game.bullits.score.player = 5;

    game.bullits.score.bot = 0;

    game.bullits.finished = true;

    game.bullits.phase = "finished";

    stepBullitsGame(
      game,
      1 / 60,
      Date.now(),
      cb
    );

    assert.equal(game.mode, "shoot");

    assert.equal(cb.results.length, 1);

    assert.deepEqual(
      cb.results[0],
      {
        a: 5,
        b: 0,
        id: "test-game"
      }
    );
  }
);

test(
  "Поражение 2:5 передаёт старой finish правильный счёт",
  () => {
    const game = create();

    const cb = callbacks();

    game.bullits.score.player = 2;

    game.bullits.score.bot = 5;

    game.bullits.finished = true;

    game.bullits.phase = "finished";

    stepBullitsGame(
      game,
      1 / 60,
      Date.now(),
      cb
    );

    assert.equal(game.mode, "shoot");

    assert.equal(cb.results.length, 1);

    assert.deepEqual(
      cb.results[0],
      {
        a: 2,
        b: 5,
        id: "test-game"
      }
    );
  }
);

test(
  "Идентификатор матча сохраняется для системы XP",
  () => {
    const game = create();

    const originalId = game.id;

    const cb = callbacks();

    const initialState =
      getBullitsState(game);

    assert.equal(
      initialState.matchId,
      originalId
    );

    game.bullits.score.player = 4;
    game.bullits.score.bot = 3;

    game.bullits.finished = true;
    game.bullits.phase = "finished";

    stepBullitsGame(
      game,
      1 / 60,
      Date.now(),
      cb
    );

    assert.equal(
      cb.results[0].id,
      originalId
    );

    assert.equal(game.id, originalId);
  }
);

test(
  "Повторная инициализация не обнуляет счёт матча",
  () => {
    const game = create();

    const cb = callbacks();

    game.bullits.score.player = 3;

    game.bullits.score.bot = 2;

    stepBullitsGame(
      game,
      1 / 60,
      Date.now(),
      cb
    );

    initBullitsGame(game);

    const state = getBullitsState(game);

    assert.equal(state.score.player, 3);

    assert.equal(state.score.bot, 2);

    assert.equal(state.mode, "shoot");

    assert.equal(
      state.matchId,
      "test-game"
    );
  }
);

test(
  "Асинхронная finish не вызывается дважды",
  async () => {
    const game = create();

    let calls = 0;

    let resolveFinish;

    const pending = new Promise(resolve => {
      resolveFinish = resolve;
    });

    const cb = {
      emit() {},

      async finish(g) {
        calls++;

        await pending;

        g.finished = true;
      }
    };

    game.bullits.score.player = 5;

    game.bullits.score.bot = 2;

    game.bullits.finished = true;

    game.bullits.phase = "finished";

    for (let i = 0; i < 10; i++) {
      stepBullitsGame(
        game,
        1 / 60,
        Date.now(),
        cb
      );
    }

    assert.equal(calls, 1);

    resolveFinish();

    await pending;

    assert.equal(calls, 1);

    assert.equal(game.finished, true);
  }
);
