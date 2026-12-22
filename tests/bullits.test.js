import test from "node:test";

import assert from "node:assert/strict";

import {
  BullitsEngine,
  RULES
} from "../public/bullits/engine.js";

function create() {
  return new BullitsEngine({
    random: () => 0.5
  });
}

test("В начале матча счёт 0:0", () => {
  const g = create();

  assert.equal(g.score.player, 0);
  assert.equal(g.score.bot, 0);
  assert.equal(g.turn, "attack");
});

test("В серии пять попыток", () => {
  assert.equal(RULES.attempts, 5);
});

test("Движение происходит плавно", () => {
  const g = create();

  g.phase = "play";
  g.timer = 15;

  const start = g.attacker.z;

  g.setInput({
    x: 0,
    z: 1
  });

  g.update(0.05);

  assert.ok(g.attacker.z < start);

  assert.ok(
    start - g.attacker.z < 0.5
  );
});

test("Игрок не может задать бесконечную скорость", () => {
  const g = create();

  g.setInput({
    x: Infinity,
    z: 999999,
    yaw: NaN
  });

  assert.equal(g.input.x, 0);
  assert.equal(g.input.z, 1);
  assert.equal(g.input.yaw, 0);
});

test("Нападающий может потерять шайбу", () => {
  const g = create();

  g.phase = "play";

  g.losePuck(true);

  assert.equal(g.possession, false);
});

test("Попадание в корпус вратаря", () => {
  const g = create();

  const hit = g.goalkeeperCollision({
    x: g.goalie.x,
    y: 0.85,
    z: g.goalie.z
  });

  assert.equal(hit, "body");
});

test("Вратарь не отражает далёкую шайбу", () => {
  const g = create();

  const hit = g.goalkeeperCollision({
    x: 4,
    y: 0.8,
    z: 0.7
  });

  assert.equal(hit, null);
});

test("Активное отражение имеет перезарядку", () => {
  const g = create();

  g.activateSave();

  const cooldown = g.saveCooldown;

  g.activateSave();

  assert.equal(
    g.saveCooldown,
    cooldown
  );

  assert.ok(g.saveTime > 0);
});

test("Гол в пустые ворота", () => {
  const g = create();

  g.goalie.x = 2.5;

  g.phase = "flight";

  g.puck = {
    x: 0,
    y: 0.5,
    z: 0.1,
    vx: 0,
    vy: 0,
    vz: -25
  };

  g.flyPuck(0.01);

  assert.equal(g.score.player, 1);
});

test("Бросок мимо ворот", () => {
  const g = create();

  g.phase = "flight";

  g.puck = {
    x: 2,
    y: 0.5,
    z: 0.1,
    vx: 0,
    vy: 0,
    vz: -25
  };

  g.flyPuck(0.01);

  assert.equal(g.score.player, 0);

  assert.equal(g.phase, "outcome");
});

test("Бросок выше перекладины", () => {
  const g = create();

  g.phase = "flight";

  g.puck = {
    x: 0,
    y: 2,
    z: 0.1,
    vx: 0,
    vy: 0,
    vz: -25
  };

  g.flyPuck(0.01);

  assert.equal(g.score.player, 0);
});

test("Нельзя начислить два гола за одну попытку", () => {
  const g = create();

  g.phase = "play";

  g.endAttempt(true, "ГОЛ");
  g.endAttempt(true, "ГОЛ");

  assert.equal(g.score.player, 1);

  assert.equal(g.attempts.player.length, 1);
});

test("После пяти попыток каждого определяется победитель", () => {
  const g = create();

  for (let i = 0; i < 5; i++) {
    g.phase = "play";
    g.endAttempt(true, "ГОЛ");
    g.nextAttempt();

    assert.equal(g.finished, false);

    g.phase = "play";
    g.endAttempt(false, "СЕЙВ");
    g.nextAttempt();
  }

  assert.equal(g.finished, true);

  assert.equal(g.score.player, 5);
  assert.equal(g.score.bot, 0);
});

test("При ничьей начинается дополнительная серия", () => {
  const g = create();

  for (let i = 0; i < 5; i++) {
    g.phase = "play";
    g.endAttempt(true, "ГОЛ");
    g.nextAttempt();

    g.phase = "play";
    g.endAttempt(true, "ГОЛ");
    g.nextAttempt();
  }

  assert.equal(g.finished, false);

  g.phase = "play";
  g.endAttempt(true, "ГОЛ");
  g.nextAttempt();

  assert.equal(g.finished, false);

  g.phase = "play";
  g.endAttempt(false, "СЕЙВ");
  g.nextAttempt();

  assert.equal(g.finished, true);

  assert.equal(g.score.player, 6);
  assert.equal(g.score.bot, 5);
});
