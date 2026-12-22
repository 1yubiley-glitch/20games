import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

const GREEN = 0x007a49;
const DARK = 0x032b23;
const WHITE = 0xf1fffb;
const RED = 0xc92739;

export function createArena(scene, low = false) {
  const arena = new THREE.Group();
  scene.add(arena);

  const materials = new Map();

  function mat(color) {
    if (!materials.has(color)) {
      materials.set(
        color,
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.72,
          metalness: 0.04
        })
      );
    }

    return materials.get(color);
  }

  function mesh(geometry, material, x, y, z) {
    const obj = new THREE.Mesh(geometry, material);
    obj.position.set(x, y, z);
    arena.add(obj);
    return obj;
  }

  function box(x, y, z, w, h, d, color) {
    return mesh(
      new THREE.BoxGeometry(w, h, d),
      mat(color),
      x, y, z
    );
  }

  function tube(a, b, radius, color) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const delta = end.clone().sub(start);

    const obj = mesh(
      new THREE.CylinderGeometry(
        radius,
        radius,
        delta.length(),
        low ? 8 : 16
      ),
      mat(color),
      0, 0, 0
    );

    obj.position.copy(start).add(end).multiplyScalar(0.5);

    obj.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      delta.normalize()
    );

    return obj;
  }

  scene.background = new THREE.Color(0x071c20);
  scene.fog = new THREE.Fog(0x193b3c, 34, 90);

  const ambient = new THREE.HemisphereLight(
    0xe9ffff,
    0x61777b,
    2.1
  );

  arena.add(ambient);

  const sunlight = new THREE.DirectionalLight(0xffffff, 1.8);
  sunlight.position.set(7, 22, 8);
  arena.add(sunlight);

  // Лёд и разметка

  const canvas = document.createElement("canvas");

  canvas.width = low ? 1024 : 2048;
  canvas.height = low ? 2048 : 4096;

  const c = canvas.getContext("2d");

  const sx = canvas.width / 30;
  const sz = canvas.height / 60;

  c.fillStyle = "#dcecf0";
  c.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < (low ? 4500 : 13000); i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;

    c.strokeStyle =
      Math.random() > 0.5
        ? "rgba(255,255,255,.24)"
        : "rgba(105,151,168,.09)";

    c.lineWidth = 0.6 + Math.random() * 1.3;

    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(
      x + Math.random() * 80 - 40,
      y + Math.random() * 100 - 50
    );
    c.stroke();
  }

  function X(x) {
    return (x + 15) * sx;
  }

  function Z(z) {
    return (z + 4) * sz;
  }

  function line(z, width, color) {
    c.fillStyle = color;

    c.fillRect(
      0,
      Z(z) - width * sz / 2,
      canvas.width,
      width * sz
    );
  }

  function circle(x, z, radius, color) {
    c.beginPath();
    c.ellipse(
      X(x),
      Z(z),
      radius * sx,
      radius * sz,
      0,
      0,
      Math.PI * 2
    );

    c.strokeStyle = color;
    c.lineWidth = sx * 0.065;
    c.stroke();
  }

  function dot(x, z, radius, color) {
    c.beginPath();
    c.ellipse(
      X(x),
      Z(z),
      radius * sx,
      radius * sz,
      0,
      0,
      Math.PI * 2
    );

    c.fillStyle = color;
    c.fill();
  }

  line(0, 0.06, "#bd4657");
  line(52, 0.06, "#bd4657");

  line(13, 0.3, "#3374b8");
  line(39, 0.3, "#3374b8");

  line(26, 0.28, "#c45263");

  circle(0, 26, 4.5, "#3374b8");
  dot(0, 26, 0.2, "#3374b8");

  for (const z of [6, 46]) {
    for (const x of [-7, 7]) {
      circle(x, z, 4.5, "#bf5060");
      dot(x, z, 0.25, "#bf5060");
    }
  }

  for (const z of [16, 36]) {
    for (const x of [-7, 7]) {
      dot(x, z, 0.25, "#bf5060");
    }
  }

  // Вратарская область

  c.beginPath();

  c.ellipse(
    X(0),
    Z(0),
    1.8 * sx,
    1.8 * sz,
    0,
    0,
    Math.PI
  );

  c.closePath();
  c.fillStyle = "#99cde0";
  c.fill();
  c.strokeStyle = "#c34455";
  c.lineWidth = sx * 0.065;
  c.stroke();

  c.save();

  c.translate(X(0), Z(26));

  c.fillStyle = "rgba(0,102,67,.78)";
  c.font = `900 ${Math.floor(sx * 1.04)}px Arial`;
  c.textAlign = "center";
  c.fillText("АК БАРС", 0, -sx * 0.65);

  c.font = `900 ${Math.floor(sx * 0.55)}px Arial`;
  c.fillText("ПОСТ №20", 0, sx * 1.1);

  c.restore();

  const iceTexture = new THREE.CanvasTexture(canvas);
  iceTexture.colorSpace = THREE.SRGBColorSpace;
  iceTexture.anisotropy = low ? 2 : 4;

  const ice = mesh(
    new THREE.PlaneGeometry(30, 60),
    new THREE.MeshStandardMaterial({
      map: iceTexture,
      roughness: 0.34,
      metalness: 0.08
    }),
    0, 0, 26
  );

  ice.rotation.x = -Math.PI / 2;

  // Борты

  const glass = new THREE.MeshStandardMaterial({
    color: 0xb6e7ef,
    transparent: true,
    opacity: low ? 0.1 : 0.18,
    roughness: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  for (const side of [-1, 1]) {
    const x = side * 15.08;

    box(x, 0.56, 26, 0.16, 1.12, 60, WHITE);
    box(x, 0.1, 26, 0.18, 0.2, 60, 0xe4b531);
    box(x, 1.12, 26, 0.21, 0.085, 60, GREEN);

    mesh(
      new THREE.BoxGeometry(0.035, 1.65, 60),
      glass,
      x, 1.97, 26
    );

    if (!low) {
      for (let z = -4; z <= 56; z += 3) {
        box(x, 1.95, z, 0.05, 1.65, 0.05, 0x839fa6);
      }
    }
  }

  for (const z of [-4.08, 56.08]) {
    box(0, 0.56, z, 30, 1.12, 0.16, WHITE);
    box(0, 0.1, z, 30, 0.2, 0.18, 0xe4b531);
    box(0, 1.12, z, 30, 0.085, 0.2, GREEN);

    mesh(
      new THREE.BoxGeometry(30, 1.65, 0.035),
      glass,
      0, 1.97, z
    );
  }

  // Хоккейные ворота

  function createGoal(z, direction) {
    const half = 0.915;
    const height = 1.22;
    const back = z - direction * 1.05;

    for (const side of [-1, 1]) {
      tube(
        [side * half, 0, z],
        [side * half, height, z],
        0.03,
        RED
      );

      tube(
        [side * half, 0.035, z],
        [side * half, 0.035, back],
        0.03,
        WHITE
      );

      tube(
        [side * half, height, z],
        [side * half, height, back],
        0.025,
        WHITE
      );

      tube(
        [side * half, 0, back],
        [side * half, height, back],
        0.025,
        WHITE
      );
    }

    tube(
      [-half, height, z],
      [half, height, z],
      0.03,
      RED
    );

    tube(
      [-half, 0.035, back],
      [half, 0.035, back],
      0.03,
      WHITE
    );

    tube(
      [-half, height, back],
      [half, height, back],
      0.025,
      WHITE
    );

    const netCanvas = document.createElement("canvas");

    netCanvas.width = 64;
    netCanvas.height = 64;

    const nc = netCanvas.getContext("2d");

    nc.strokeStyle = "rgba(245,255,255,.95)";
    nc.lineWidth = 3;

    nc.strokeRect(0, 0, 64, 64);

    function net(w, h, x, y, zz, ry = 0, rx = 0) {
      const tex = new THREE.CanvasTexture(netCanvas);

      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(w * 12, h * 12);

      const m = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false
      });

      const panel = mesh(
        new THREE.PlaneGeometry(w, h),
        m,
        x, y, zz
      );

      panel.rotation.y = ry;
      panel.rotation.x = rx;
    }

    net(1.83, 1.22, 0, 0.61, back);

    net(
      1.05, 1.22,
      -half, 0.61,
      (z + back) / 2,
      Math.PI / 2
    );

    net(
      1.05, 1.22,
      half, 0.61,
      (z + back) / 2,
      Math.PI / 2
    );

    net(
      1.83, 1.05,
      0, height,
      (z + back) / 2,
      0, Math.PI / 2
    );
  }

  createGoal(0, 1);
  createGoal(52, -1);

  // Трибуны

  const rows = low ? 6 : 10;

  const crowdPositions = [];

  for (let row = 0; row < rows; row++) {
    const y = 1.25 + row * 0.66;
    const offset = row * 0.85;

    for (const side of [-1, 1]) {
      const x = side * (17 + offset);

      box(
        x, y, 26,
        1.6, 0.75, 64,
        row % 2 ? DARK : 0x09523f
      );

      for (let z = -4; z < 56; z += low ? 1.6 : 0.85) {
        crowdPositions.push([
          x,
          y + 0.82,
          z + Math.random() * 0.25
        ]);
      }
    }

    for (const side of [-1, 1]) {
      const z = side === -1
        ? -6 - offset
        : 58 + offset;

      box(
        0, y, z,
        33, 0.75, 1.6,
        row % 2 ? DARK : 0x09523f
      );

      for (let x = -15; x <= 15; x += low ? 1.6 : 0.85) {
        crowdPositions.push([
          x + Math.random() * 0.25,
          y + 0.82,
          z
        ]);
      }
    }
  }

  const crowd = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.42, 0.66, 0.34),
    new THREE.MeshStandardMaterial({
      roughness: 1
    }),
    crowdPositions.length
  );

  const heads = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.16, 6, 5),
    mat(0xd5ae91),
    crowdPositions.length
  );

  const dummy = new THREE.Object3D();

  const fanColors = [
    0x006a43,
    0x009556,
    0xeafbf6,
    0x123e34,
    0x00ac68,
    0xcccccc
  ];

  crowdPositions.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.updateMatrix();

    crowd.setMatrixAt(i, dummy.matrix);

    crowd.setColorAt(
      i,
      new THREE.Color(
        fanColors[Math.floor(Math.random() * fanColors.length)]
      )
    );

    dummy.position.y += 0.45;
    dummy.updateMatrix();

    heads.setMatrixAt(i, dummy.matrix);
  });

  crowd.instanceMatrix.needsUpdate = true;
  heads.instanceMatrix.needsUpdate = true;

  if (crowd.instanceColor) {
    crowd.instanceColor.needsUpdate = true;
  }

  arena.add(crowd, heads);

  // Потолок и прожекторы

  box(0, 17, 26, 65, 0.6, 95, 0x13282c);

  const lampMaterial = new THREE.MeshBasicMaterial({
    color: 0xefffff
  });

  for (const x of [-11, -4, 4, 11]) {
    for (let z = 0; z <= 52; z += 8) {
      mesh(
        new THREE.BoxGeometry(4.2, 0.12, 0.68),
        lampMaterial,
        x, 14.8, z
      );
    }
  }

  // Баннеры

  function banner(text, x, y, z, rotation, width) {
    const canvas = document.createElement("canvas");

    canvas.width = 1024;
    canvas.height = 128;

    const context = canvas.getContext("2d");

    const gradient = context.createLinearGradient(0, 0, 1024, 0);

    gradient.addColorStop(0, "#003c2c");
    gradient.addColorStop(0.5, "#008955");
    gradient.addColorStop(1, "#003c2c");

    context.fillStyle = gradient;
    context.fillRect(0, 0, 1024, 128);

    context.fillStyle = "#ffffff";
    context.font = "900 66px Arial";
    context.textAlign = "center";
    context.textBaseline = "middle";

    context.fillText(text, 512, 64, 980);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const obj = mesh(
      new THREE.PlaneGeometry(width, width / 8),
      new THREE.MeshBasicMaterial({
        map: texture,
        side: THREE.DoubleSide
      }),
      x, y, z
    );

    obj.rotation.y = rotation;

    return obj;
  }

  banner("АК БАРС • ВПЕРЁД К ПОБЕДЕ!", 0, 6, -5.9, 0, 18);
  banner("КАЗАНЬ • ПОСТ №20", 0, 6, 57.9, Math.PI, 18);

  for (const side of [-1, 1]) {
    for (const z of [4, 18, 32, 46]) {
      banner(
        "АК БАРС • ПОСТ №20",
        side * 14.98,
        0.65,
        z,
        side === 1 ? -Math.PI / 2 : Math.PI / 2,
        6.5
      );
    }
  }

  let cheer = 0;

  return {
    group: arena,

    celebrate() {
      cheer = 2.4;
    },

    update(dt, time) {
      cheer = Math.max(0, cheer - dt);

      const movement = cheer > 0
        ? Math.abs(Math.sin(time * 11)) * 0.22
        : Math.sin(time * 2) * 0.015;

      crowd.position.y = movement;
      heads.position.y = movement;
    }
  };
}
