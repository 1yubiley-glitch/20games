// ============================================
// АК БАРС АЭРОХОККЕЙ — ОБНОВЛЕНИЕ 3.0.2
// УПРАВЛЕНИЕ: МЫШЬ (POINTER LOCK), КЛАВИАТУРА, СЕНСОР
// By Arefyev | Пост №20
// ============================================

export function createControls(root) {
  const abort = new AbortController();
  const signal = abort.signal;

  const canvas = root.querySelector("canvas");
  const joystick = root.querySelector("#bStick");
  const knob = root.querySelector("#bKnob");

  const shot = root.querySelector("#bShot");
  const save = root.querySelector("#bSave");
  const rush = root.querySelector("#bRush");

  const left = root.querySelector("#bLeft");
  const right = root.querySelector("#bRight");

  const keys = new Set();

  let joystickId = null;
  let lookId = null;

  let lastX = 0;
  let lastY = 0;

  let joyX = 0;
  let joyZ = 0;

  let yaw = 0;
  let pitch = 0.045;

  let charge = false;
  let shootPulse = false;

  let saving = false;
  let savePulse = false;

  let rushing = false;
  let stickSide = 0;

  let role = "attack";
  let isPointerLocked = false;

  const clamp = (v, min, max) =>
    Math.max(min, Math.min(max, v));

  function on(target, event, handler, options = {}) {
    target.addEventListener(event, handler, {
      signal,
      passive: false,
      ...options
    });
  }

  function look(dx, dy, sensitivity = 1) {
    yaw = clamp(yaw + dx * 0.0026 * sensitivity, -1.35, 1.35);
    pitch = clamp(pitch - dy * 0.0018 * sensitivity, -0.2, 0.5);
  }

  // --- Pointer Lock для ПК ---
  function requestLock() {
    if (
      !isPointerLocked &&
      document.pointerLockElement !== canvas &&
      window.matchMedia("(pointer: fine)").matches
    ) {
      canvas.requestPointerLock?.();
    }
  }

  on(document, "pointerlockchange", () => {
    isPointerLocked = document.pointerLockElement === canvas;
  });

  on(document, "mousemove", e => {
    if (isPointerLocked) {
      look(e.movementX || 0, e.movementY || 0, 1.0);
    }
  });

  // --- Мобильный джойстик ---
  function moveJoystick(e) {
    const rect = joystick.getBoundingClientRect();
    const radius = rect.width * 0.37;

    let dx = e.clientX - rect.left - rect.width / 2;
    let dy = e.clientY - rect.top - rect.height / 2;

    const length = Math.hypot(dx, dy);

    if (length > radius) {
      dx *= radius / length;
      dy *= radius / length;
    }

    joyX = dx / radius;
    joyZ = -dy / radius;

    if (Math.hypot(joyX, joyZ) < 0.08) {
      joyX = 0;
      joyZ = 0;
    }

    knob.style.transform = `translate(${dx}px,${dy}px)`;
  }

  function resetJoystick() {
    joystickId = null;
    joyX = 0;
    joyZ = 0;
    knob.style.transform = "translate(0,0)";
  }

  on(joystick, "pointerdown", e => {
    e.preventDefault();
    if (joystickId !== null) return;
    joystickId = e.pointerId;
    joystick.setPointerCapture(e.pointerId);
    moveJoystick(e);
  });

  on(joystick, "pointermove", e => {
    if (e.pointerId !== joystickId) return;
    e.preventDefault();
    moveJoystick(e);
  });

  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
    on(joystick, name, e => {
      if (e.pointerId === joystickId) {
        resetJoystick();
      }
    });
  }

  // --- Экранные кнопки действий ---
  function bindHold(element, down, up) {
    let id = null;

    on(element, "pointerdown", e => {
      e.preventDefault();
      e.stopPropagation();

      if (id !== null) return;
      id = e.pointerId;

      element.setPointerCapture(id);
      element.classList.add("pressed");

      down();
    });

    for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
      on(element, name, e => {
        if (e.pointerId !== id) return;
        id = null;
        element.classList.remove("pressed");
        up(name === "pointerup");
      });
    }
  }

  bindHold(
    shot,
    () => { charge = true; },
    released => {
      if (charge && released) shootPulse = true;
      charge = false;
    }
  );

  bindHold(
    save,
    () => { saving = true; savePulse = true; },
    () => { saving = false; }
  );

  bindHold(
    rush,
    () => { rushing = true; },
    () => { rushing = false; }
  );

  bindHold(
    left,
    () => { stickSide = -1; },
    () => { stickSide = 0; }
  );

  bindHold(
    right,
    () => { stickSide = 1; },
    () => { stickSide = 0; }
  );

  // --- Обработка нажатий по Canvas ---
  on(canvas, "pointerdown", e => {
    e.preventDefault();

    if (e.pointerType === "mouse") {
      requestLock();

      if (e.button !== 0) return;

      if (role === "attack") {
        charge = true;
      } else {
        saving = true;
        savePulse = true;
      }
      return;
    }

    if (lookId !== null) return;
    lookId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  on(canvas, "pointermove", e => {
    if (e.pointerType === "mouse") {
      if (!isPointerLocked) {
        look(e.movementX || 0, e.movementY || 0, 1.0);
      }
      return;
    }

    if (e.pointerId !== lookId) return;
    e.preventDefault();

    look(e.clientX - lastX, e.clientY - lastY, 1.2);

    lastX = e.clientX;
    lastY = e.clientY;
  });

  function stopPointer(e) {
    if (e.pointerType === "mouse") {
      if (charge && role === "attack" && e.type === "pointerup") {
        shootPulse = true;
      }
      charge = false;
      saving = false;
    }

    if (e.pointerId === lookId) {
      lookId = null;
    }
  }

  on(canvas, "pointerup", stopPointer);
  on(canvas, "pointercancel", stopPointer);
  on(canvas, "lostpointercapture", stopPointer);

  on(root, "contextmenu", e => e.preventDefault());

  // --- Клавиатура (WASD, Пробел, Q, E, R, Shift) ---
  on(window, "keydown", e => {
    const allowed = [
      "KeyW", "KeyA", "KeyS", "KeyD",
      "KeyQ", "KeyE", "KeyR",
      "ShiftLeft", "ShiftRight",
      "Space",
      "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"
    ];

    if (!allowed.includes(e.code)) return;
    e.preventDefault();

    keys.add(e.code);

    if (e.repeat) return;

    if (e.code === "Space") {
      if (role === "attack") {
        charge = true;
      } else {
        saving = true;
        savePulse = true;
      }
    }

    if (e.code === "KeyR") {
      yaw = 0;
      pitch = 0.045;
    }
  });

  on(window, "keyup", e => {
    keys.delete(e.code);

    if (e.code === "Space") {
      if (role === "attack" && charge) {
        shootPulse = true;
      }
      charge = false;
      saving = false;
    }
  });

  function reset() {
    keys.clear();
    resetJoystick();

    charge = false;
    shootPulse = false;
    saving = false;
    savePulse = false;
    rushing = false;
    stickSide = 0;
    lookId = null;

    yaw = 0;
    pitch = 0.045;

    root.querySelectorAll(".pressed").forEach(el => {
      el.classList.remove("pressed");
    });
  }

  on(window, "blur", reset);
  on(document, "visibilitychange", () => {
    if (document.hidden) reset();
  });

  return {
    reset,

    role(value) {
      if (role !== value) {
        role = value;
        reset();
      }
    },

    aim() {
      return { yaw, pitch };
    },

    read(dt = 0) {
      const has = code => (keys.has(code) ? 1 : 0);

      yaw = clamp(
        yaw + (has("ArrowRight") - has("ArrowLeft")) * dt * 1.55,
        -1.35,
        1.35
      );

      pitch = clamp(
        pitch + (has("ArrowUp") - has("ArrowDown")) * dt * 0.45,
        -0.2,
        0.5
      );

      let x = joyX + has("KeyD") - has("KeyA");
      let z = joyZ + has("KeyW") - has("KeyS");

      const length = Math.max(1, Math.hypot(x, z));
      x /= length;
      z /= length;

      const input = {
        x,
        z,
        yaw,
        pitch,
        charge: role === "attack" && charge,
        shoot: role === "attack" && shootPulse,
        save: role === "defense" && (saving || savePulse),
        rush: role === "defense" && (
          rushing || keys.has("ShiftLeft") || keys.has("ShiftRight")
        ),
        stick: clamp(stickSide + has("KeyE") - has("KeyQ"), -1, 1)
      };

      shootPulse = false;
      savePulse = false;

      return input;
    },

    destroy() {
      if (document.pointerLockElement === canvas) {
        document.exitPointerLock?.();
      }
      reset();
      abort.abort();
    }
  };
}
