import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

import { BullitsEngine } from "./engine.js";
import { createArena } from "./arena.js";

import {
  createHockeyPlayer,
  createFirstPersonGear,
  createPuck
} from "./players.js";

import { createControls } from "./controls.js";
import { createBullitsAudio } from "./audio.js";

let active = null;

export function closeBullits() {
  if (active) {
    active.destroy();
    active = null;
  }
}

export function updateBullits(state) {
  active?.receive(state);
}

export function bullitsEvent(event) {
  active?.event(event);
}

export function isBullitsOpen() {
  return Boolean(active);
}

export function openBullits(options = {}) {
  closeBullits();

  const training = Boolean(options.training);
  const socket = options.socket;

  const mobile = window.matchMedia("(pointer: coarse)").matches;

  const low =
    mobile ||
    (navigator.hardwareConcurrency || 4) <= 4 ||
    (navigator.deviceMemory || 8) <= 4;

  const root = document.createElement("div");
  root.id = "bullits3";

  root.innerHTML = `
    <div class="b-score">
      <div class="b-team">
        ВЫ
        <div class="b-attempts" id="bPlayerDots"></div>
      </div>

      <div class="b-number" id="bScore">0 : 0</div>

      <div class="b-team">
        БОТ
        <div class="b-attempts" id="bBotDots"></div>
      </div>
    </div>

    <div id="bInfo">ПОДГОТОВКА</div>
    <div id="bMessage"></div>
    <div id="bCrosshair"></div>

    <div id="bStick">
      <div id="bKnob"></div>
    </div>

    <div class="b-actions">
      <button id="bLeft">‹</button>
      <button id="bRight">›</button>
      <button id="bShot">БРОСОК</button>
      <button id="bRush" hidden>ПРИБЛИЗИТЬСЯ</button>
      <button id="bSave" hidden>ОТРАЗИТЬ</button>
    </div>

    <div id="bPower">
      <div id="bPowerFill"></div>
    </div>

    <div class="b-top">
      <button id="bExit" aria-label="Выход">✕</button>
      <button id="bFullscreen" aria-label="На весь экран">⛶</button>
    </div>

    <div id="bNetwork">
      ${training ? "ТРЕНИРОВКА" : "РЕЙТИНГ"}
    </div>

    <div id="bOverlay">
      <div class="b-overlay-panel">
        <h2 id="bOverlayTitle">БУЛЛИТЫ 2.0</h2>
        <p id="bOverlayText">
          Для лучшей игры поверните телефон горизонтально.
        </p>
        <button id="bContinue">НАЧАТЬ</button>
        <button id="bLeave">ВЕРНУТЬСЯ</button>
      </div>
    </div>
  `;

  const testCanvas = document.createElement("canvas");
  if (!testCanvas.getContext("webgl2")) {
    throw new Error(
      "Для Буллитов 2.0 требуется WebGL 2. Обновите браузер."
    );
  }

  const renderer = new THREE.WebGLRenderer({
    antialias: !low,
    alpha: false,
    powerPreference: "high-performance"
  });

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, low ? 1 : 1.5)
  );

  renderer.domElement.setAttribute(
    "aria-label",
    "Трёхмерная хоккейная арена"
  );

  root.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(82, 1, 0.035, 110);
  camera.rotation.order = "YXZ";
  scene.add(camera);

  const arena = createArena(scene, low);

  const attacker = createHockeyPlayer(false);
  const goalie = createHockeyPlayer(true);
  scene.add(attacker.root, goalie.root);

  const puck = createPuck(scene);
  const gear = createFirstPersonGear(camera);

  document.body.append(root);

  const oldOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  const controls = createControls(root);
  const audio = createBullitsAudio(options.settings || {});

  const engine = training ? new BullitsEngine() : null;

  const $ = id => root.querySelector("#" + id);
  const abort = new AbortController();

  let state = training ? engine.snapshot() : null;
  let displayState = null;

  let lastAttempt = -1;
  let lastFrame = performance.now();
  let lastInputSent = 0;
  let lastStateTime = performance.now();
  let lastHud = 0;
  let lastDots = "";

  let running = Boolean(options.reconnect);
  let destroyed = false;
  let completed = false;
  let awaitingExit = false;

  let raf = 0;
  let cameraYaw = 0;
  let cameraPitch = 0;
  let transition = 0;
  let seq = 0;

  let frames = 0;
  let fpsTime = performance.now();
  let fps = 0;

  let messageUntil = 0;
  let messageText = "";

  function listen(element, name, handler) {
    element.addEventListener(name, handler, { signal: abort.signal });
  }

  function resize() {
    const width = Math.max(1, root.clientWidth);
    const height = Math.max(1, root.clientHeight);

    const maxPixels = low ? 850000 : 2000000;
    const maxRatio = Math.sqrt(maxPixels / (width * height));

    const pixelRatio = Math.max(
      0.5,
      Math.min(window.devicePixelRatio || 1, low ? 1.15 : 1.6, maxRatio)
    );

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);

    camera.aspect = width / height;
    camera.fov = height > width ? 91 : 82;
    camera.updateProjectionMatrix();
  }

  listen(window, "resize", resize);
  if (window.visualViewport) {
    listen(window.visualViewport, "resize", resize);
  }
  resize();

  function message(text, seconds = 1) {
    messageText = text;
    messageUntil = performance.now() + seconds * 1000;
  }

  function event(e) {
    if (!e) return;
    audio.play(e.type, e.value);

    switch (e.type) {
      case "shot":
        if (state?.turn === "attack") {
          gear.shot();
        }
        break;

      case "save":
        if (state?.turn === "defense") {
          message("СЕЙВ!", 0.85);
        }
        break;

      case "post":
        message("ШТАНГА!", 0.7);
        break;

      case "loosePuck":
        message("ПОТЕРЯ ШАЙБЫ", 0.7);
        break;

      case "goal":
        if (e.value?.player) {
          arena.celebrate();
          message("ГООООЛ!", 1.8);
        } else {
          message("ГОЛ СОПЕРНИКА", 1.6);
        }
        break;

      case "outcome":
        if (performance.now() > messageUntil) {
          message(
            e.value?.message ||
            (e.value?.scored ? "ГОЛ!" : "НЕТ ГОЛА"),
            1.4
          );
        }
        break;
    }
  }

  function receive(snapshot) {
    if (!snapshot || training || destroyed) return;
    if (!snapshot.attacker || !snapshot.goalie) return;

    state = snapshot;
    lastStateTime = performance.now();
  }

  function copyState(s) {
    return {
      ...s,
      attacker: { ...s.attacker },
      goalie: { ...s.goalie },
      puck: { ...s.puck }
    };
  }

  function smoothBody(target, source, dt, rate) {
    for (const key of ["x", "y", "z"]) {
      if (!Number.isFinite(source[key])) continue;

      if (
        !Number.isFinite(target[key]) ||
        Math.abs(target[key] - source[key]) > 2.4
      ) {
        target[key] = source[key];
      } else {
        target[key] = THREE.MathUtils.damp(target[key], source[key], rate, dt);
      }
    }

    target.vx = source.vx;
    target.vy = source.vy;
    target.vz = source.vz;
    target.yaw = source.yaw;
  }

  function updateDisplay(dt) {
    if (!state) return;

    if (!displayState || lastAttempt !== state.attemptId) {
      lastAttempt = state.attemptId;
      displayState = copyState(state);

      controls.reset();
      controls.role(state.turn);

      cameraYaw = 0;
      cameraPitch = 0;
      transition = 0.32;
      return;
    }

    if (training) {
      displayState = copyState(state);
      return;
    }

    const a = displayState.attacker;
    const g = displayState.goalie;
    const p = displayState.puck;

    Object.assign(displayState, state);

    displayState.attacker = a;
    displayState.goalie = g;
    displayState.puck = p;

    smoothBody(a, state.attacker, dt, 31);
    smoothBody(g, state.goalie, dt, 31);
    smoothBody(p, state.puck, dt, 48);
  }

  function drawDots(element, attempts) {
    element.replaceChildren();
    const visible = attempts.slice(-8);
    const count = Math.max(5, visible.length);

    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = "b-dot";

      if (visible[i] === true) span.classList.add("goal");
      if (visible[i] === false) span.classList.add("miss");

      element.append(span);
    }
  }

  function hud(now) {
    if (!state || now - lastHud < 45) return;
    lastHud = now;

    const attack = state.turn === "attack";

    $("bScore").textContent = `${state.score.player} : ${state.score.bot}`;

    const dotsKey = JSON.stringify(state.attempts);
    if (dotsKey !== lastDots) {
      lastDots = dotsKey;
      drawDots($("bPlayerDots"), state.attempts.player);
      drawDots($("bBotDots"), state.attempts.bot);
    }

    const completedAttempts = attack
      ? state.attempts.player.length
      : state.attempts.bot.length;

    const attempt =
      state.phase === "outcome" || state.phase === "finished"
        ? Math.max(1, completedAttempts)
        : completedAttempts + 1;

    const attemptText = attempt > 5 ? `ДОП. ${attempt - 5}` : `${attempt}/5`;
    const remaining = Math.max(0, Math.ceil(state.remaining || 0));

    $("bInfo").textContent =
      `${attack ? "АТАКА" : "ВРАТАРЬ"} • ${attemptText} • ${remaining} СЕК`;

    $("bShot").hidden = !attack;
    $("bLeft").hidden = !attack;
    $("bRight").hidden = !attack;

    $("bSave").hidden = attack;
    $("bRush").hidden = attack;

    $("bPower").hidden = !attack;
    $("bPowerFill").style.width = `${Math.min(100, (state.charge || 0) * 100)}%`;

    $("bSave").style.opacity = state.saveCooldown > 0 ? "0.55" : "1";

    if (now < messageUntil) {
      $("bMessage").textContent = messageText;
    } else if (state.phase === "ready") {
      $("bMessage").textContent = attack ? "ВАША АТАКА" : "ЗАЩИТИТЕ ВОРОТА";
    } else if (state.phase === "outcome") {
      $("bMessage").textContent = state.message || "";
    } else {
      $("bMessage").textContent = "";
    }

    const warning =
      !training && (!socket?.connected || now - lastStateTime > 1800);

    $("bNetwork").textContent = warning
      ? "НЕТ СВЯЗИ"
      : `${training ? "ТРЕНИРОВКА" : "РЕЙТИНГ"} • ${fps} FPS`;
  }

  function cameraUpdate(s, dt, time) {
    const attack = s.turn === "attack";
    const player = attack ? s.attacker : s.goalie;
    const aim = controls.aim();

    cameraYaw = THREE.MathUtils.damp(cameraYaw, aim.yaw, 32, dt);
    cameraPitch = THREE.MathUtils.damp(cameraPitch, aim.pitch, 28, dt);

    const speed = Math.hypot(player.vx || 0, player.vz || 0);
    const movement = Math.min(1, speed / 6);

    const bob = Math.sin(time * 11) * 0.015 * movement;
    const crouch = !attack && s.saveTime > 0 ? 0.23 : 0;
    const eyeHeight = attack ? 1.51 : 1.38;

    camera.position.set(player.x, eyeHeight + bob - crouch, player.z);

    camera.rotation.y = attack ? -cameraYaw : Math.PI - cameraYaw;
    camera.rotation.x = attack
      ? -0.36 + cameraPitch * 0.77
      : -0.17 + cameraPitch * 0.7;
    camera.rotation.z = Math.sin(time * 5) * movement * 0.006;

    camera.updateMatrixWorld();

    // Расчёт точной точки прицеливания (поддерживает любую высоту)
    if (attack) {
      const distToGoal = Math.max(1.0, s.puck.z);
      const targetY = THREE.MathUtils.clamp(
        s.puck.y + Math.tan(aim.pitch) * distToGoal,
        0.04,
        2.4
      );

      const aimPoint = new THREE.Vector3(
        s.puck.x + Math.sin(aim.yaw) * distToGoal,
        targetY,
        0
      );

      aimPoint.project(camera);

      const px = THREE.MathUtils.clamp((aimPoint.x + 1) * 50, 5, 95);
      const py = THREE.MathUtils.clamp((1 - aimPoint.y) * 50, 5, 95);

      $("bCrosshair").style.left = `${px}%`;
      $("bCrosshair").style.top = `${py}%`;
    } else {
      $("bCrosshair").style.left = "50%";
      $("bCrosshair").style.top = "50%";
    }

    audio.update(dt, speed);
  }

  function finishTraining() {
    if (completed || destroyed) return;

    completed = true;
    running = false;

    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }

    $("bOverlay").hidden = false;

    const win = state.score.player > state.score.bot;

    $("bOverlayTitle").textContent = win ? "ПОБЕДА!" : "ПОРАЖЕНИЕ";
    $("bOverlayText").textContent =
      `${state.score.player} : ${state.score.bot}. ` +
      "Тренировка завершена. Рейтинг и награды не изменены.";

    $("bContinue").textContent = "ЕЩЁ РАЗ";
    $("bLeave").textContent = "В МЕНЮ";
  }

  function frame(now) {
    if (destroyed) return;

    raf = requestAnimationFrame(frame);

    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;

    const time = now / 1000;
    frames++;

    if (now - fpsTime >= 1000) {
      fps = Math.round((frames * 1000) / (now - fpsTime));
      frames = 0;
      fpsTime = now;
    }

    if (running && !completed) {
      if (training) {
        const input = controls.read(dt);
        engine.setInput(input);
        engine.update(dt);

        state = engine.snapshot();

        for (const e of engine.takeEvents()) {
          event(e);
        }

        if (state.finished) {
          finishTraining();
        }
      } else if (
        state &&
        socket?.connected &&
        now - lastInputSent >= 1000 / 40
      ) {
        const input = controls.read(
          Math.min(0.1, (now - lastInputSent) / 1000)
        );

        lastInputSent = now;

        socket.emit("bullitsInput", {
          ...input,
          attemptId: state.attemptId,
          seq: ++seq
        });
      }
    }

    if (state) {
      updateDisplay(dt);
      const s = displayState;

      attacker.root.visible = s.turn === "defense";
      goalie.root.visible = s.turn === "attack";

      attacker.update(s.attacker, s, dt, time);
      goalie.update(s.goalie, s, dt, time);

      puck.update(s.puck, dt);
      cameraUpdate(s, dt, time);
      gear.update(s, dt, time);

      hud(now);

      transition = Math.max(0, transition - dt);
      renderer.domElement.style.opacity = String(1 - transition / 0.38);
    } else {
      camera.position.set(0, 1.51, 26);
      camera.rotation.set(-0.36, 0, 0);

      attacker.root.visible = false;
      goalie.root.visible = true;
      goalie.root.position.set(0, 0, 0.72);

      puck.update({ x: 0.25, y: 0.0381, z: 24.8 }, dt);
    }

    arena.update(dt, time);
    renderer.render(scene, camera);
  }

  function leave() {
    const rankedStarted = !training && running && !completed;

    if (rankedStarted) {
      socket?.emit("bullitsLeave");
    }

    closeBullits();
    options.onExit?.();
  }

  listen($("bContinue"), "click", () => {
    audio.unlock();

    if (completed && training) {
      openBullits({ ...options, training: true });
      return;
    }

    if (awaitingExit) {
      awaitingExit = false;
      $("bOverlay").hidden = true;
      running = true;
      return;
    }

    if (!training && !socket?.connected) {
      $("bOverlayText").textContent =
        "Нет подключения к серверу. Подождите восстановления связи.";
      return;
    }

    $("bOverlay").hidden = true;
    running = true;
    lastFrame = performance.now();

    if (!training && !options.reconnect) {
      socket.emit("start", "shoot");
    }
  });

  listen($("bLeave"), "click", leave);

  listen($("bExit"), "click", () => {
    if (completed || !running) {
      leave();
      return;
    }

    awaitingExit = true;

    if (training) {
      running = false;
    }

    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }

    controls.reset();
    $("bOverlay").hidden = false;
    $("bOverlayTitle").textContent = "ВЫЙТИ ИЗ МАТЧА?";
    $("bOverlayText").textContent = training
      ? "Тренировка будет остановлена."
      : "Рейтинговый матч не ставится на паузу. При выходе будет засчитано техническое поражение.";

    $("bContinue").textContent = "ПРОДОЛЖИТЬ";
    $("bLeave").textContent = "ВЫЙТИ";
  });

  listen($("bFullscreen"), "click", async () => {
    try {
      if (!document.fullscreenElement) {
        await root.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      message("Полный экран недоступен", 1.4);
    }
  });

  listen(root, "pointerdown", () => {
    audio.unlock();
  });

  listen(renderer.domElement, "webglcontextlost", e => {
    e.preventDefault();
    message("Потеряно соединение с графическим процессором", 5);
  });

  if (options.reconnect) {
    $("bOverlay").hidden = true;
  }

  const api = {
    receive,
    event,

    destroy() {
      if (destroyed) return;
      destroyed = true;

      cancelAnimationFrame(raf);
      abort.abort();

      controls.destroy();
      audio.destroy();

      const geometries = new Set();
      const materials = new Set();
      const textures = new Set();

      scene.traverse(obj => {
        if (obj.geometry) geometries.add(obj.geometry);

        const list = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];

        for (const m of list) {
          if (!m) continue;
          materials.add(m);
          if (m.map) textures.add(m.map);
        }

        if (obj.isInstancedMesh) obj.dispose();
      });

      for (const item of textures) item.dispose();
      for (const item of geometries) item.dispose();
      for (const item of materials) item.dispose();

      renderer.dispose();

      if (document.fullscreenElement === root) {
        document.exitFullscreen?.().catch(() => {});
      }

      root.remove();
      document.body.style.overflow = oldOverflow;

      if (active === api) {
        active = null;
      }
    }
  };

  active = api;
  raf = requestAnimationFrame(frame);

  return api;
}
