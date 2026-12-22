import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

const GREEN = 0x008652;
const DARK = 0x052e25;
const WHITE = 0xf3fffb;
const BLACK = 0x161b20;
const SILVER = 0xaab9c0;
const RED = 0xb52537;
const SKIN = 0xd5a47d;

const matCache = new Map();

function material(color) {
  if (!matCache.has(color)) {
    matCache.set(
      color,
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.63,
        metalness: color === SILVER ? 0.55 : 0.05
      })
    );
  }

  return matCache.get(color);
}

function part(parent, geometry, color, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material(color));

  mesh.position.set(x, y, z);
  parent.add(mesh);

  return mesh;
}

function box(parent, color, x, y, z, w, h, d) {
  return part(
    parent,
    new THREE.BoxGeometry(w, h, d),
    color,
    x, y, z
  );
}

function ball(parent, color, x, y, z, radius) {
  return part(
    parent,
    new THREE.SphereGeometry(radius, 12, 9),
    color,
    x, y, z
  );
}

function limb(parent, color, x, y, z, radius, length) {
  return part(
    parent,
    new THREE.CapsuleGeometry(radius, length, 4, 9),
    color,
    x, y, z
  );
}

function stick(parent, goalie = false) {
  const object = new THREE.Group();

  const shaft = box(
    object,
    BLACK,
    0, 0.63, 0,
    goalie ? 0.07 : 0.035,
    1.26,
    0.045
  );

  shaft.rotation.z = -0.18;

  box(
    object,
    WHITE,
    0.104, 1.19, 0,
    0.05, 0.2, 0.055
  ).rotation.z = -0.18;

  if (goalie) {
    box(
      object,
      WHITE,
      -0.07, 0.3, 0,
      0.15, 0.55, 0.05
    ).rotation.z = -0.18;
  }

  box(
    object,
    goalie ? WHITE : BLACK,
    -0.235, 0.045, 0,
    goalie ? 0.48 : 0.36,
    goalie ? 0.095 : 0.07,
    0.038
  );

  parent.add(object);
  return object;
}

function makeShadow(parent, width, depth) {
  const object = new THREE.Mesh(
    new THREE.CircleGeometry(1, 24),
    new THREE.MeshBasicMaterial({
      color: 0x1c424a,
      transparent: true,
      opacity: 0.19,
      depthWrite: false
    })
  );

  object.rotation.x = -Math.PI / 2;
  object.scale.set(width, depth, 1);
  object.position.y = 0.008;

  parent.add(object);

  return object;
}

export function createHockeyPlayer(goalie = false) {
  const root = new THREE.Group();
  const body = new THREE.Group();

  root.add(body);

  makeShadow(root, 0.52, 0.4);

  const shirt = goalie ? GREEN : RED;

  const torso = limb(
    body,
    shirt,
    0,
    1.01,
    0,
    goalie ? 0.3 : 0.25,
    0.29
  );

  torso.scale.z = 0.76;

  box(
    body,
    WHITE,
    0, 0.91, 0,
    goalie ? 0.57 : 0.49,
    0.07,
    0.4
  );

  box(
    body,
    DARK,
    0, 0.69, 0,
    0.48, 0.27, 0.38
  );

  const head = new THREE.Group();

  body.add(head);

  head.position.set(
    0,
    goalie ? 1.43 : 1.48,
    0.04
  );

  ball(head, SKIN, 0, 0, 0, 0.145);

  const helmet = ball(
    head,
    goalie ? WHITE : shirt,
    0, 0.065, 0,
    0.174
  );

  helmet.scale.y = 0.84;

  box(head, BLACK, 0, 0.021, 0.138, 0.27, 0.045, 0.055);

  if (goalie) {
    for (let i = -2; i <= 2; i++) {
      box(
        head,
        SILVER,
        i * 0.049,
        -0.035,
        0.155,
        0.009,
        0.19,
        0.016
      );
    }

    for (let i = 0; i < 3; i++) {
      box(
        head,
        SILVER,
        0,
        0.02 - i * 0.063,
        0.16,
        0.26,
        0.01,
        0.016
      );
    }
  }

  const legs = [];
  const arms = [];

  for (const side of [-1, 1]) {
    const leg = new THREE.Group();

    leg.position.set(
      side * (goalie ? 0.19 : 0.145),
      0.61,
      0
    );

    body.add(leg);

    limb(
      leg,
      DARK,
      0, -0.12, 0,
      0.105,
      0.16
    );

    if (goalie) {
      box(
        leg,
        WHITE,
        0, -0.32, 0.09,
        0.305, 0.52, 0.21
      );

      box(
        leg,
        GREEN,
        0, -0.32, 0.202,
        0.047, 0.48, 0.018
      );

      box(
        leg,
        DARK,
        side * 0.115,
        -0.32,
        0.205,
        0.04,
        0.5,
        0.02
      );
    } else {
      limb(
        leg,
        WHITE,
        0, -0.345, 0,
        0.085,
        0.21
      );

      box(
        leg,
        shirt,
        0, -0.32, 0,
        0.177,
        0.065,
        0.175
      );
    }

    box(
      leg,
      BLACK,
      0, -0.52, 0.04,
      0.16, 0.12, 0.3
    );

    box(
      leg,
      SILVER,
      0, -0.596, 0.04,
      0.025, 0.045, 0.28
    );

    legs.push(leg);

    const arm = new THREE.Group();

    arm.position.set(
      side * 0.29,
      1.17,
      0
    );

    body.add(arm);

    limb(
      arm,
      shirt,
      0, -0.15, 0.035,
      0.105, 0.18
    );

    limb(
      arm,
      WHITE,
      0, -0.305, 0.11,
      0.086, 0.1
    );

    if (goalie && side === -1) {
      const glove = ball(
        arm,
        WHITE,
        0, -0.44, 0.19,
        0.18
      );

      glove.scale.z = 0.65;

      ball(
        arm,
        DARK,
        0, -0.44, 0.25,
        0.105
      ).scale.z = 0.5;
    } else if (goalie) {
      box(
        arm,
        WHITE,
        0, -0.43, 0.2,
        0.28, 0.34, 0.15
      );

      box(
        arm,
        GREEN,
        0, -0.43, 0.279,
        0.1, 0.31, 0.016
      );
    } else {
      ball(
        arm,
        BLACK,
        0, -0.43, 0.15,
        0.112
      );
    }

    arm.rotation.z = side * 0.26;
    arms.push(arm);
  }

  const hockeyStick = stick(body, goalie);

  hockeyStick.position.set(
    goalie ? 0.3 : 0.45,
    0.035,
    goalie ? 0.35 : 0.78
  );

  hockeyStick.rotation.x = -0.28;

  let saveAmount = 0;
  let shotAmount = 0;

  return {
    root,

    update(player, state, dt, time) {
      if (!player) return;

      root.position.set(player.x, 0, player.z);

      root.rotation.y = goalie
        ? 0
        : Math.PI - (player.yaw || 0);

      const velocity = Math.hypot(
        player.vx || 0,
        player.vz || 0
      );

      const skating = Math.min(1, velocity / 5);
      const stride = Math.sin(time * 10) * skating;

      saveAmount = THREE.MathUtils.damp(
        saveAmount,
        goalie && state.saveTime > 0 ? 1 : 0,
        18,
        dt
      );

      shotAmount = THREE.MathUtils.damp(
        shotAmount,
        !goalie && state.phase === "flight" ? 1 : 0,
        15,
        dt
      );

      body.position.y =
        Math.abs(stride) * 0.025 - saveAmount * 0.21;

      torso.rotation.x = goalie
        ? 0.12
        : 0.2 + skating * 0.12;

      for (let i = 0; i < 2; i++) {
        const side = i === 0 ? -1 : 1;

        legs[i].rotation.x = goalie
          ? 0
          : stride * side * 0.48;

        legs[i].rotation.z = goalie
          ? side * saveAmount * 0.94
          : side * 0.11;

        legs[i].position.x = side * (
          goalie
            ? 0.19 + saveAmount * 0.15
            : 0.145
        );

        arms[i].rotation.z = side * (
          goalie
            ? 0.27 + saveAmount * 0.65
            : 0.22
        );

        arms[i].rotation.x = goalie
          ? -0.18 - saveAmount * 0.42
          : -0.35 - shotAmount * 0.85;
      }

      if (!goalie) {
        hockeyStick.position.x =
          0.23 - (state.stickSide || 0) * 0.6;

        hockeyStick.rotation.x =
          -0.38 + shotAmount * 0.95;
      } else {
        hockeyStick.rotation.z = saveAmount * 0.42;
      }
    }
  };
}

export function createPuck(scene) {
  const group = new THREE.Group();

  const puck = part(
    group,
    new THREE.CylinderGeometry(
      0.0381,
      0.0381,
      0.0254,
      24
    ),
    0x101416,
    0, 0, 0
  );

  const shadow = makeShadow(scene, 0.065, 0.055);

  scene.add(group);

  return {
    update(position, dt) {
      if (!position) return;

      group.position.set(
        position.x,
        Math.max(0.014, position.y - 0.024),
        position.z
      );

      puck.rotation.y += dt * Math.hypot(
        position.vx || 0,
        position.vz || 0
      );

      shadow.position.x = position.x;
      shadow.position.z = position.z;

      shadow.material.opacity = Math.max(
        0.03,
        0.28 - position.y * 0.11
      );
    }
  };
}

export function createFirstPersonGear(camera) {
  const attack = new THREE.Group();
  const defense = new THREE.Group();

  camera.add(attack);
  camera.add(defense);

  for (const side of [-1, 1]) {
    const sleeve = limb(
      attack,
      GREEN,
      side * 0.28,
      -0.35,
      -0.47,
      0.075,
      0.28
    );

    sleeve.rotation.x = -0.95;

    ball(
      attack,
      DARK,
      side * 0.245,
      -0.25,
      -0.57,
      0.093
    );

    const glove = ball(
      defense,
      WHITE,
      side * 0.41,
      -0.27,
      -0.59,
      0.15
    );

    glove.scale.z = 0.72;

    if (side < 0) {
      ball(
        defense,
        DARK,
        side * 0.41,
        -0.27,
        -0.555,
        0.1
      );
    } else {
      box(
        defense,
        GREEN,
        side * 0.41,
        -0.27,
        -0.49,
        0.2, 0.25, 0.06
      );
    }

    box(
      defense,
      WHITE,
      side * 0.235,
      -0.56,
      -0.72,
      0.25, 0.39, 0.19
    );
  }

  const attackStick = stick(attack, false);

  attackStick.position.set(0.4, -0.72, -1.15);
  attackStick.rotation.x = 0.62;
  attackStick.rotation.z = 0.15;
  attackStick.scale.setScalar(0.75);

  const goalieStick = stick(defense, true);

  goalieStick.position.set(0.38, -0.74, -1.01);
  goalieStick.rotation.x = 0.55;
  goalieStick.scale.setScalar(0.78);

  let kick = 0;
  let save = 0;

  return {
    shot() {
      kick = 1;
    },

    update(state, dt, time) {
      attack.visible = state.turn === "attack";
      defense.visible = !attack.visible;

      kick = Math.max(0, kick - dt * 3.1);

      save = THREE.MathUtils.damp(
        save,
        state.saveTime > 0 ? 1 : 0,
        20,
        dt
      );

      const charge = state.charge || 0;
      const side = state.stickSide || 0;

      attack.position.y = Math.sin(time * 3.4) * 0.008;

      attackStick.position.x = 0.36 + side * 0.19;

      attackStick.rotation.x =
        0.62 - charge * 0.32 + kick * 0.65;

      attack.rotation.z =
        -charge * 0.13 + kick * 0.16;

      defense.position.y =
        -save * 0.07 + Math.sin(time * 3) * 0.006;

      defense.position.z = -save * 0.09;
      defense.scale.x = 1 + save * 0.24;

      goalieStick.rotation.z = save * 0.45;
    }
  };
}
