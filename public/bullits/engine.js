// ============================================
// АК БАРС АЭРОХОККЕЙ — ОБНОВЛЕНИЕ 3.0.3
// БУЛЛИТЫ 2.0 — БАЛЛИСТИЧЕСКИЙ ДВИЖОК БРОСКА
// By Arefyev | Пост №20
// ============================================

export const RULES = Object.freeze({
  attempts: 5,
  attackTime: 15,
  readyTime: 1.8,
  outcomeTime: 2.1,
  goalWidth: 1.83,
  goalHeight: 1.22,
  puckRadius: 0.0381,
  postRadius: 0.03,
  playerSpeed: 8.5,
  goalieSpeed: 4.5,
  gravity: 9.81,
  rinkHalfWidth: 15,
  startDistance: 26,
  fixedStep: 1 / 120
});

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function approach(current, target, amount) {
  if (current < target) return Math.min(target, current + amount);
  return Math.max(target, current - amount);
}

function emptyInput() {
  return {
    x: 0,
    z: 0,
    yaw: 0,
    pitch: 0.045,
    charge: false,
    shoot: false,
    save: false,
    rush: false,
    stick: 0
  };
}

function body(x, z) {
  return {
    x,
    z,
    vx: 0,
    vz: 0,
    yaw: 0,
    speed: 0
  };
}

export class BullitsEngine {
  constructor(options = {}) {
    this.random = options.random || Math.random;
    this.events = [];
    this.accumulator = 0;

    this.score = { player: 0, bot: 0 };
    this.attempts = { player: [], bot: [] };
    this.turn = "attack";
    this.finished = false;
    this.input = emptyInput();
    this.time = 0;
    this.attemptId = 0;

    this.resetAttempt();
  }

  emit(type, value = null) {
    this.events.push({ type, value });
  }

  takeEvents() {
    return this.events.splice(0);
  }

  resetAttempt() {
    this.attemptId++;
    this.phase = "ready";
    this.timer = RULES.readyTime;
    this.attemptTime = 0;
    this.flightTime = 0;
    this.message = "";

    this.attacker = body(0, RULES.startDistance);
    this.goalie = body(0, 0.72);

    this.puck = {
      x: 0.25,
      y: RULES.puckRadius,
      z: RULES.startDistance - 1.2,
      vx: 0,
      vy: 0,
      vz: 0
    };

    this.possession = true;
    this.charge = 0;
    this.wasCharging = false;
    this.saveTime = 0;
    this.saveCooldown = 0;
    this.stickSide = 0.25;
    this.looseTime = 0;
    this.lastSave = false;
    this.input = emptyInput();

    const side = this.random() < 0.5 ? -1 : 1;

    this.ai = {
      side,
      targetX: 0,
      targetZ: 0.9,
      nextThink: 0,
      shotDistance: 4.2 + this.random() * 3.2,
      laneWidth: 1.2 + this.random() * 1.8,
      dekeDistance: 7 + this.random() * 3,
      reactedToShot: false,
      reactionDelay: 0.16 + this.random() * 0.12,
      highTarget: this.random() < 0.45
    };

    this.emit("attempt", {
      turn: this.turn,
      attempt: this.attemptId
    });
  }

  setInput(input) {
    if (!input || this.finished) return;

    const read = (value, min, max, fallback = 0) =>
      Number.isFinite(value) ? clamp(value, min, max) : fallback;

    this.input = {
      x: read(input.x, -1, 1),
      z: read(input.z, -1, 1),
      yaw: read(input.yaw, -1.35, 1.35),
      pitch: read(input.pitch, -0.2, 0.5, 0.045),
      charge: input.charge === true,
      shoot: this.input.shoot || input.shoot === true,
      save: input.save === true,
      rush: input.rush === true,
      stick: read(input.stick, -1, 1)
    };
  }

  update(seconds) {
    if (this.finished || !Number.isFinite(seconds) || seconds <= 0) return;

    this.accumulator += Math.min(seconds, 0.1);

    while (this.accumulator >= RULES.fixedStep && !this.finished) {
      this.step(RULES.fixedStep);
      this.accumulator -= RULES.fixedStep;
    }
  }

  step(dt) {
    this.time += dt;
    this.timer = Math.max(0, this.timer - dt);

    if (this.phase === "ready") {
      this.input.shoot = false;
      if (this.timer <= 0) {
        this.phase = "play";
        this.timer = RULES.attackTime;
        this.emit("whistle");
      }
      return;
    }

    if (this.phase === "outcome") {
      if (this.timer <= 0) {
        this.nextAttempt();
      }
      return;
    }

    this.attemptTime += dt;
    this.saveTime = Math.max(0, this.saveTime - dt);
    this.saveCooldown = Math.max(0, this.saveCooldown - dt);

    if (this.phase === "play") {
      if (this.turn === "attack") {
        this.controlAttacker(dt);
        this.botGoalie(dt);
      } else {
        this.botAttacker(dt);
        this.controlGoalie(dt);
      }

      this.resolveBodies();

      if (this.possession) {
        this.movePuckWithStick(dt);
        this.checkSteal();
      } else {
        this.moveLoosePuck(dt);
      }

      if (this.phase === "play" && this.possession) {
        if (this.turn === "attack") {
          this.playerShot(dt);
        } else {
          this.botShot();
        }
      }

      if (this.phase === "play" && this.timer <= 0) {
        this.endAttempt(false, "ВРЕМЯ ВЫШЛО");
      }
    } else if (this.phase === "flight") {
      this.flightTime += dt;

      if (this.turn === "attack") {
        this.botGoalie(dt);
      } else {
        this.controlGoalie(dt);
      }

      this.flyPuck(dt);

      if (this.phase === "flight" && this.timer <= 0) {
        this.endAttempt(false, "ПРОМАХ");
      }
    }

    this.input.shoot = false;
  }

  moveBody(entity, x, z, speed, acceleration, dt, limits) {
    const length = Math.max(1, Math.hypot(x, z));
    const targetX = (x / length) * speed;
    const targetZ = (z / length) * speed;

    const dx = targetX - entity.vx;
    const dz = targetZ - entity.vz;
    const change = Math.hypot(dx, dz);

    const k = change > 0 ? Math.min(1, (acceleration * dt) / change) : 0;

    entity.vx += dx * k;
    entity.vz += dz * k;

    entity.x += entity.vx * dt;
    entity.z += entity.vz * dt;

    const oldX = entity.x;
    const oldZ = entity.z;

    entity.x = clamp(entity.x, limits.minX, limits.maxX);
    entity.z = clamp(entity.z, limits.minZ, limits.maxZ);

    if (oldX !== entity.x) entity.vx = 0;
    if (oldZ !== entity.z) entity.vz = 0;

    entity.speed = Math.hypot(entity.vx, entity.vz);
  }

  moveAttacker(x, z, dt) {
    this.moveBody(this.attacker, x, z, RULES.playerSpeed, 14.5, dt, {
      minX: -14.4,
      maxX: 14.4,
      minZ: 1.36,
      maxZ: 28
    });
  }

  moveGoalie(x, z, dt) {
    const speed = this.saveTime > 0 ? 2.2 : RULES.goalieSpeed;
    this.moveBody(this.goalie, x, z, speed, 18, dt, {
      minX: -2.6,
      maxX: 2.6,
      minZ: 0.24,
      maxZ: 5.2
    });
  }

  controlAttacker(dt) {
    const input = this.input;
    const yaw = input.yaw;

    this.attacker.yaw = yaw;

    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);

    const x = input.x * cos + input.z * sin;
    const z = input.x * sin - input.z * cos;

    this.moveAttacker(x, z, dt);

    const targetStick = 0.24 + input.stick * 0.72;
    this.stickSide = approach(this.stickSide, targetStick, 5.2 * dt);
  }

  controlGoalie(dt) {
    const input = this.input;
    let x = -input.x;
    let z = input.z;

    if (input.rush) z = 1;

    this.goalie.yaw = input.yaw;
    this.moveGoalie(x, z, dt);

    if (input.save && !this.lastSave) {
      this.activateSave();
    }

    this.lastSave = input.save;
  }

  activateSave() {
    if (this.saveCooldown > 0) return;
    this.saveTime = 0.46;
    this.saveCooldown = 0.86;
    this.emit("saveAction");
  }

  movePuckWithStick(dt) {
    const a = this.attacker;
    const p = this.puck;

    const sin = Math.sin(a.yaw);
    const cos = Math.cos(a.yaw);
    const reach = 1.12;

    const targetX = a.x + sin * reach + cos * this.stickSide;
    const targetZ = a.z - cos * reach + sin * this.stickSide;

    const dx = targetX - p.x;
    const dz = targetZ - p.z;
    const strength = 1 - Math.exp(-dt * 36);

    p.x += dx * strength;
    p.z += dz * strength;
    p.y = RULES.puckRadius;

    p.vx = (dx * strength) / dt;
    p.vz = (dz * strength) / dt;

    p.x = clamp(p.x, -14.95, 14.95);
    p.z = Math.max(0.07, p.z);

    if (Math.hypot(p.x - a.x, p.z - a.z) > 2.15) {
      this.losePuck(false);
    }
  }

  resolveBodies() {
    const a = this.attacker;
    const k = this.goalie;

    const dx = a.x - k.x;
    const dz = a.z - k.z;
    const d = Math.hypot(dx, dz);
    const minDistance = 0.83;

    if (d >= minDistance) return;

    const nx = d > 0 ? dx / d : 0;
    const nz = d > 0 ? dz / d : 1;
    const overlap = minDistance - d;

    a.x += nx * overlap * 0.65;
    a.z += nz * overlap * 0.65;
    k.x -= nx * overlap * 0.35;
    k.z -= nz * overlap * 0.35;

    const impact = (a.vx - k.vx) * nx + (a.vz - k.vz) * nz;

    if (impact < 0) {
      a.vx -= impact * nx * 0.8;
      a.vz -= impact * nz * 0.8;
      k.vx += impact * nx * 0.2;
      k.vz += impact * nz * 0.2;
    }

    if (this.possession && (impact < -2.3 || this.saveTime > 0)) {
      this.losePuck(true);
    }
  }

  checkSteal() {
    const p = this.puck;
    const k = this.goalie;
    const dx = Math.abs(p.x - k.x);
    const dz = p.z - k.z;

    const active = this.saveTime > 0;
    const reach = active ? 1.15 : 0.40;
    const width = active ? 0.8 : 0.36;

    if (dx <= width && dz >= -0.18 && dz <= reach) {
      this.losePuck(true);
    }
  }

  losePuck(hit) {
    if (!this.possession) return;
    this.possession = false;
    this.looseTime = 0;

    const p = this.puck;

    if (hit) {
      const side = p.x >= this.goalie.x ? 1 : -1;
      p.vx = side * 3.8;
      p.vz = 4.2;
    } else {
      p.vx *= 0.72;
      p.vz *= 0.72;
    }

    this.charge = 0;
    this.emit("loosePuck");
  }

  moveLoosePuck(dt) {
    const p = this.puck;
    this.looseTime += dt;

    p.x += p.vx * dt;
    p.z += p.vz * dt;

    const friction = Math.exp(-1.5 * dt);
    p.vx *= friction;
    p.vz *= friction;

    if (Math.abs(p.x) > 14.95) {
      p.x = clamp(p.x, -14.95, 14.95);
      p.vx *= -0.58;
    }

    if (p.z <= 0.05) {
      this.endAttempt(false, "ПОТЕРЯ ШАЙБЫ");
      return;
    }

    if (
      this.looseTime > 0.24 &&
      distance(p, this.attacker) < 1.05 &&
      distance(p, this.goalie) > 1
    ) {
      this.possession = true;
      this.emit("recovered");
      return;
    }

    if (this.looseTime >= 1.25) {
      this.endAttempt(
        false,
        this.turn === "attack" ? "ПОТЕРЯ ШАЙБЫ" : "ШАЙБА ВЫБИТА!"
      );
    }
  }

  playerShot(dt) {
    const input = this.input;

    if (input.charge) {
      this.charge = Math.min(1, this.charge + dt / 0.75);
    }

    if (input.shoot || (this.wasCharging && !input.charge)) {
      // Скорость броска: от 19 м/с (быстрый клик) до 35 м/с (полная зарядка)
      const speed = 19 + this.charge * 16;
      const p = this.puck;

      const distZ = Math.max(0.4, p.z);
      const cosYaw = Math.max(0.25, Math.cos(input.yaw));

      // Расчёт точного времени полёта до ворот
      const flightTime = Math.min(1.4, distZ / (speed * cosYaw));

      // Высота, на которую целится игрок углом прицела pitch
      const targetLift = Math.tan(input.pitch) * distZ;
      const targetY = Math.max(RULES.puckRadius, p.y + targetLift);

      // Баллистическая вертикальная скорость: нейтрализует гравитацию,
      // шайба прилетает РОВНО на ту высоту, куда направлен прицел!
      const vy = (targetY - p.y + (RULES.gravity * flightTime * flightTime) / 2) / flightTime;

      this.launch(input.yaw, input.pitch, speed, vy);
    }

    this.wasCharging = input.charge;
  }

  launch(yaw, pitch, speed, customVy = null) {
    if (!this.possession || this.phase !== "play") return;

    const p = this.puck;
    const horizontal = Math.cos(pitch) * speed;

    p.vx = Math.sin(yaw) * horizontal;
    p.vz = -Math.cos(yaw) * horizontal;

    if (customVy !== null && Number.isFinite(customVy)) {
      p.vy = customVy;
    } else {
      p.vy = Math.sin(pitch) * speed;
    }

    this.possession = false;
    this.phase = "flight";
    this.timer = 2.8;
    this.flightTime = 0;

    this.emit("shot", { speed });
  }

  botGoalie(dt) {
    const ai = this.ai;
    const k = this.goalie;
    const p = this.puck;

    ai.nextThink -= dt;

    if (ai.nextThink <= 0) {
      ai.nextThink = 0.11;

      if (this.phase === "play") {
        const desiredZ = clamp(1.65 - p.z * 0.045, 0.68, 1.65);
        const angle = Math.atan2(p.x, Math.max(0.3, p.z));

        ai.targetX = clamp(Math.tan(angle) * desiredZ, -1.02, 1.02);
        ai.targetZ = desiredZ;

        if (p.z < 3.5 && Math.abs(p.x - k.x) < 0.9) {
          ai.targetZ = Math.min(2.8, p.z - 0.35);
        }
      }

      if (
        this.phase === "flight" &&
        this.flightTime >= ai.reactionDelay &&
        p.vz < -0.1
      ) {
        const t = (k.z - p.z) / p.vz;

        if (t > 0 && t < 0.8) {
          ai.targetX = clamp(p.x + p.vx * t, -1.3, 1.3);

          if (t < 0.25) {
            this.activateSave();
          }
        }
      }
    }

    if (this.phase === "play" && distance(k, p) < 1.2) {
      this.activateSave();
    }

    this.moveGoalie(
      clamp((ai.targetX - k.x) * 3, -1, 1),
      clamp((ai.targetZ - k.z) * 3, -1, 1),
      dt
    );
  }

  botAttacker(dt) {
    const a = this.attacker;
    const k = this.goalie;
    const ai = this.ai;

    let targetX = ai.side * ai.laneWidth;

    if (a.z < ai.dekeDistance) {
      targetX = k.x > 0 ? -1.4 : 1.4;
    }

    if (k.z > 2.2) {
      targetX = k.x >= a.x ? k.x - 1.75 : k.x + 1.75;
    }

    if (!this.possession) {
      targetX = this.puck.x;
    }

    const x = clamp((targetX - a.x) * 0.65, -1, 1);
    const z = this.possession
      ? -0.72
      : clamp((this.puck.z - a.z) * 0.7, -1, 1);

    this.moveAttacker(x, z, dt);

    a.yaw = Math.atan2(-a.x, Math.max(0.6, a.z));

    this.stickSide = approach(
      this.stickSide,
      targetX > a.x ? 0.43 : -0.43,
      2.5 * dt
    );
  }

  botShot() {
    const ai = this.ai;
    const p = this.puck;
    const k = this.goalie;

    if (p.z > ai.shotDistance && this.timer > 2.2) return;

    const speed = 21 + this.random() * 7;
    const leftSpace = Math.abs(k.x + 0.67);
    const rightSpace = Math.abs(k.x - 0.67);

    let targetX = leftSpace > rightSpace ? -0.67 : 0.67;
    targetX += (this.random() - 0.5) * 0.24;

    const targetY = ai.highTarget ? 0.9 : 0.18;
    const dx = targetX - p.x;
    const horizontalDistance = Math.hypot(dx, p.z);
    const duration = horizontalDistance / speed;

    const yaw = Math.atan2(dx, p.z);
    const verticalSpeed =
      (targetY - p.y + (RULES.gravity * duration * duration) / 2) /
      Math.max(0.05, duration);

    const pitch = Math.atan2(verticalSpeed, speed);

    this.launch(yaw, pitch, Math.hypot(speed, verticalSpeed));
  }

  goalkeeperCollision(p) {
    const k = this.goalie;
    const x = p.x - k.x;
    const z = p.z - k.z;
    const y = p.y;
    const r = RULES.puckRadius;
    const active = this.saveTime > 0;

    // Корпус
    if (
      Math.abs(x) < 0.28 + r &&
      Math.abs(z) < 0.22 + r &&
      y > 0.34 - r &&
      y < 1.31 + r
    ) {
      return "body";
    }

    // Маска
    if (Math.hypot(x, y - 1.43, z) < 0.16 + r) {
      return "mask";
    }

    // Щитки
    const padX = active ? 0.32 : 0.19;
    const padWidth = active ? 0.34 : 0.155;

    if (
      Math.abs(Math.abs(x) - padX) < padWidth + r &&
      Math.abs(z) < 0.25 + r &&
      y < (active ? 0.43 : 0.58) + r
    ) {
      return "pads";
    }

    // Ловушка и блин
    const handX = active ? 0.62 : 0.41;
    const handY = active ? 0.83 : 0.72;
    const handRadius = active ? 0.22 : 0.16;

    if (Math.hypot(Math.abs(x) - handX, y - handY, z - 0.12) < handRadius + r) {
      return x < 0 ? "glove" : "blocker";
    }

    // Клюшка вратаря
    if (
      Math.abs(x) < 0.38 + r &&
      Math.abs(z - 0.36) < 0.11 + r &&
      y < 0.09 + r
    ) {
      return "stick";
    }

    return null;
  }

  flyPuck(dt) {
    const p = this.puck;
    const speed = Math.hypot(p.vx, p.vy, p.vz);

    const steps = Math.max(1, Math.ceil((speed * dt) / 0.025));
    const h = dt / steps;
    const half = RULES.goalWidth / 2;
    const r = RULES.puckRadius;

    for (let i = 0; i < steps; i++) {
      const previousZ = p.z;

      p.x += p.vx * h;
      p.z += p.vz * h;
      p.vy -= RULES.gravity * h;
      p.y += p.vy * h;

      if (p.y < r) {
        p.y = r;
        p.vy = Math.abs(p.vy) * 0.24;
        if (p.vy < 0.25) p.vy = 0;

        const drag = Math.exp(-0.22 * h);
        p.vx *= drag;
        p.vz *= drag;
      }

      const hit = this.goalkeeperCollision(p);
      if (hit) {
        p.vz = Math.abs(p.vz) * 0.54;
        p.vx *= 0.63;

        this.emit("save", hit);
        this.endAttempt(
          false,
          this.turn === "attack" ? "ВРАТАРЬ ОТБИЛ!" : "СЕЙВ!"
        );
        return;
      }

      const post =
        Math.hypot(Math.abs(p.x) - half, p.z) < RULES.postRadius + r &&
        p.y <= RULES.goalHeight + r;

      const crossbar =
        Math.abs(p.x) <= half + r &&
        Math.hypot(p.y - RULES.goalHeight, p.z) < RULES.postRadius + r;

      if (post || crossbar) {
        p.vz = Math.abs(p.vz) * 0.7;
        this.emit("post");
        this.endAttempt(false, crossbar ? "ПЕРЕКЛАДИНА!" : "ШТАНГА!");
        return;
      }

      if (previousZ > -r && p.z <= -r) {
        const goal =
          Math.abs(p.x) + r < half && p.y + r < RULES.goalHeight;

        this.endAttempt(
          goal,
          goal
            ? this.turn === "attack"
              ? "ГООООЛ!"
              : "ПРОПУЩЕНА ШАЙБА"
            : "ПРОМАХ!"
        );
        return;
      }

      if (Math.abs(p.x) >= RULES.rinkHalfWidth - r) {
        p.vx *= -0.62;
        this.emit("board");
        this.endAttempt(false, "ПРОМАХ!");
        return;
      }

      if (p.y > 6) {
        this.endAttempt(false, "ВЫШЕ ВОРОТ!");
        return;
      }
    }
  }

  endAttempt(scored, message) {
    if (this.phase === "outcome" || this.finished) return;

    const attacker = this.turn === "attack" ? "player" : "bot";
    this.attempts[attacker].push(scored);

    if (scored) {
      this.score[attacker]++;
      this.emit("goal", { player: attacker === "player" });
    }

    this.message = message;
    this.phase = "outcome";
    this.timer = RULES.outcomeTime;

    this.emit("outcome", {
      scored,
      attacker,
      message
    });
  }

  nextAttempt() {
    const playerCount = this.attempts.player.length;
    const botCount = this.attempts.bot.length;
    const equalAttempts = playerCount === botCount;
    const complete =
      playerCount >= RULES.attempts && botCount >= RULES.attempts;

    if (equalAttempts && complete && this.score.player !== this.score.bot) {
      this.finished = true;
      this.phase = "finished";

      this.emit("finished", {
        a: this.score.player,
        b: this.score.bot,
        win: this.score.player > this.score.bot
      });
      return;
    }

    this.turn = this.turn === "attack" ? "defense" : "attack";
    this.resetAttempt();
  }

  snapshot() {
    return {
      attemptId: this.attemptId,
      phase: this.phase,
      turn: this.turn,
      remaining: Math.max(0, this.timer),
      score: { ...this.score },
      attempts: {
        player: [...this.attempts.player],
        bot: [...this.attempts.bot]
      },
      attacker: { ...this.attacker },
      goalie: { ...this.goalie },
      puck: { ...this.puck },
      charge: this.charge,
      saveTime: this.saveTime,
      saveCooldown: this.saveCooldown,
      possession: this.possession,
      stickSide: this.stickSide,
      message: this.message,
      finished: this.finished
    };
  }
}
