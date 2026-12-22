/* АК БАРС 2.4 — ТВОЙ СТИЛЬ
   Графический модуль персонализации */

(() => {
  "use strict";

  const TAU = Math.PI * 2;

  function circle(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fillStyle = color;
    c.fill();
  }

  function ring(c, r, color, width) {
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  function line(c, x1, y1, x2, y2, color, width) {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  function texture(c, key, t) {
    switch (key) {

      case "carbon":
        for (let x = -32; x < 32; x += 6) {
          for (let y = -32; y < 32; y += 6) {
            c.fillStyle =
              (x + y + 64) % 12 === 0
                ? "#ffffff22"
                : "#00000055";

            c.fillRect(x, y, 6, 6);

            line(
              c, x, y,
              x + 5, y + 5,
              "#ffffff18", 1
            );
          }
        }
        break;

      case "magma":
      case "lava":
        for (let i = 0; i < 9; i++) {
          c.save();
          c.rotate(i * TAU / 9);

          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(5, 8);
          c.lineTo(-3, 17);
          c.lineTo(7, 33);

          c.strokeStyle = "#ffdc46";
          c.lineWidth = 1.5 + Math.sin(t * 3 + i) * .6;
          c.shadowColor = "#ff3700";
          c.shadowBlur = 5;
          c.stroke();
          c.restore();
        }
        break;

      case "ice":
      case "diamond":
        for (let i = 0; i < 12; i++) {
          c.save();
          c.rotate(i * TAU / 12);

          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(-9, -29);
          c.lineTo(10, -25);
          c.closePath();

          c.fillStyle =
            i % 2 ? "#ffffff40" : "#006eff35";

          c.fill();
          c.strokeStyle = "#ffffff77";
          c.lineWidth = .7;
          c.stroke();
          c.restore();
        }
        break;

      case "gold":
      case "champion": {
        const g = c.createLinearGradient(
          -25, -25, 25, 25
        );

        g.addColorStop(0, "#956000");
        g.addColorStop(.25, "#ffdb58");
        g.addColorStop(.45, "#fff8bb");
        g.addColorStop(.65, "#ffbd19");
        g.addColorStop(1, "#8b5200");

        circle(c, 0, 0, 30, g);

        ring(c, 24, "#fff4a8", 1.5);
        ring(c, 21, "#8c5500", 1);

        if (key === "champion") {
          ring(c, 18, "#007e52", 5);
        }

        break;
      }

      case "bars":
        for (let i = -1; i <= 1; i++) {
          c.beginPath();
          c.moveTo(-15 + i * 8, 17);

          c.quadraticCurveTo(
            3 + i * 8, 3,
            11 + i * 8, -21
          );

          c.strokeStyle = "#ffffff";
          c.lineWidth = 3;
          c.stroke();
        }
        break;

      case "neon":
      case "plasma":
        c.save();
        c.shadowColor = "#eb45ff";
        c.shadowBlur = 12;

        ring(
          c,
          21 + Math.sin(t * 4) * 2,
          "#f6c6ff",
          2
        );

        ring(c, 26, "#ff42fe", 2);
        c.restore();
        break;

      case "galaxy":
        for (let i = 0; i < 35; i++) {
          const a = i * 2.4 + t * .12;
          const d = Math.sqrt(i / 35) * 28;

          circle(
            c,
            Math.cos(a) * d,
            Math.sin(a) * d,
            .4 + i % 3 * .35,
            i % 2 ? "#ffffff" : "#ff9bff"
          );
        }
        break;

      case "electric":
        for (let i = 0; i < 6; i++) {
          c.save();
          c.rotate(i * TAU / 6 + t * .3);

          c.beginPath();
          c.moveTo(0, -27);
          c.lineTo(6, -17);
          c.lineTo(-2, -14);
          c.lineTo(5, -4);
          c.strokeStyle = "#e2ffff";
          c.lineWidth = 2;
          c.stroke();
          c.restore();
        }
        break;

      case "ruby":
      case "sapphire":
      case "emerald":
        ring(c, 23, "#ffffff70", 2);
        ring(c, 19, "#00000033", 2);
        break;

      case "pearl":
      case "white":
        ring(c, 24, "#b3cfff", 2);
        ring(c, 19, "#ffffff", 2);
        break;
    }
  }

  function disk(c, x, y, r, item, paddle, time = 0) {
    if (!item || item.key === "classic") return false;
    if (!Number.isFinite(r) || r <= 0) return false;

    const t = time / 1000;

    c.save();

    try {
      c.translate(x, y);
      c.scale(r / 30, r / 30);

      circle(c, 0, 2, 30, "#00000055");

      c.beginPath();
      c.arc(0, 0, 30, 0, TAU);
      c.clip();

      const g = c.createRadialGradient(
        -10, -12, 2,
        0, 0, 33
      );

      g.addColorStop(0, "#ffffff");
      g.addColorStop(.27, item.color);
      g.addColorStop(.73, item.color);
      g.addColorStop(1, "#10151e");

      circle(c, 0, 0, 30, g);

      texture(c, item.key, t);

      ring(c, 28, "#ffffff88", 1.5);

      if (paddle) {
        ring(c, 17, "#00000066", 4);
        ring(c, 15, "#ffffff99", 1.5);

        circle(c, 0, 0, 13, "#00000022");

        c.beginPath();
        c.arc(0, 0, 12, Math.PI, Math.PI * 1.7);
        c.strokeStyle = "#ffffff88";
        c.lineWidth = 2;
        c.stroke();
      } else {
        ring(c, 24, "#00000044", 2);
      }

      return true;
    } finally {
      c.restore();
    }
  }

  function glow(c, x, y, r, item, time = 0, impact = 0) {
    if (!item || item.key === "none") return;

    if (item.key === "impact" && impact <= 0) return;

    const t = time / 1000;

    c.save();

    let size = r + 7;

    if (item.key === "pulse") {
      size += Math.sin(t * 5) * 4;
    }

    if (item.key === "fire") {
      size += Math.sin(t * 9) * 2;
    }

    const g = c.createRadialGradient(
      x, y, r * .65,
      x, y, size + 9
    );

    g.addColorStop(0, item.color + "00");
    g.addColorStop(.5, item.color + "99");
    g.addColorStop(1, item.color + "00");

    circle(c, x, y, size + 9, g);

    if (item.key === "neon" || item.key === "electric") {
      c.translate(x, y);

      c.shadowColor = item.color;
      c.shadowBlur = 8;

      ring(c, r + 3, item.color, 2);
    }

    c.restore();
  }

  function trail(c, points, item, r, time = 0) {
    if (!item || item.key === "none") return;
    if (!Array.isArray(points)) return;

    const count = Math.min(16, points.length);

    c.save();

    for (let i = count - 1; i >= 0; i--) {
      const p = points[i];

      if (!p) continue;

      const k = 1 - i / count;

      c.globalAlpha = k * .55;

      const color = item.key === "rainbow"
        ? `hsl(${(time / 8 + i * 18) % 360},100%,65%)`
        : item.color;

      if (item.key === "electric" && i > 0) {
        const previous = points[i - 1];

        if (previous) {
          line(
            c,
            p.x, p.y,
            previous.x, previous.y,
            color,
            Math.max(1, k * 4)
          );
        }
      } else {
        circle(c, p.x, p.y, r * k, color);
      }
    }

    c.restore();
  }

  function goal(c, x, y, item, progress) {
    if (!item || item.key === "none") return;
    if (progress < 0 || progress >= 1) return;

    c.save();

    c.globalAlpha = 1 - progress;

    if (item.key === "claws") {
      for (let i = -1; i <= 1; i++) {
        line(
          c,
          x - 35 + i * 17,
          y + 35,
          x + 35 + i * 17,
          y - 35,
          item.color,
          5
        );
      }

      c.restore();
      return;
    }

    if (item.key === "wave") {
      c.translate(x, y);
      ring(c, 8 + progress * 105, item.color, 5);
      c.restore();
      return;
    }

    for (let i = 0; i < 36; i++) {
      const a = i * TAU / 36;
      const d = progress * (45 + i % 7 * 10);

      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d;

      let color = item.color;

      if (item.key === "confetti") {
        color = ["#00ef91", "#ffffff", "#ff3045"][i % 3];
      }

      if (item.key === "fireworks") {
        color = `hsl(${i * 33},100%,65%)`;
      }

      if (item.key === "lightning") {
        line(c, x, y, px, py, color, 1.5);
      } else if (item.key === "crystal") {
        c.fillStyle = color;
        c.fillRect(px, py, 4, 7);
      } else {
        circle(c, px, py, 2 + i % 4, color);
      }
    }

    c.restore();
  }

  window.AB24Render = Object.freeze({
    disk,
    glow,
    trail,
    goal
  });
})();
