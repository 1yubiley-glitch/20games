/* АК БАРС 2.4 — оформление матча */

(() => {
  "use strict";

  let oldA = null;
  let oldB = null;

  let goalTime = -10000;
  let goalY = 0;

  let points = [];
  let lastTime = 0;

  const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  function reset() {
    oldA = null;
    oldB = null;
    goalTime = -10000;
    points = [];
    lastTime = 0;
  }

  function paddle(ctx, p, slot, time) {
    const renderer = window.AB24Render;
    const account = window.AB24Account;

    if (!renderer || !account) return false;

    if (slot !== "paddle" && slot !== "botPaddle") {
      return false;
    }

    const item = account.get(slot);

    if (!item) return false;

    if (slot === "paddle") {
      const glow = account.get("glow");

      if (glow && glow.key !== "none") {
        renderer.glow(
          ctx,
          p.x,
          p.y,
          24,
          glow,
          reduced.matches ? 0 : time
        );
      }
    }

    return renderer.disk(
      ctx,
      p.x,
      p.y,
      24,
      item,
      true,
      reduced.matches ? 0 : time
    );
  }

  function puck(ctx, x, y, radius, time) {
    const renderer = window.AB24Render;
    const account = window.AB24Account;

    if (!renderer || !account) return false;

    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Number.isFinite(radius)
    ) {
      return false;
    }

    const item = account.get("puck");
    const trail = account.get("trail");

    if (time - lastTime > 150) {
      points = [];
    }

    const previous = points[0];

    if (
      previous &&
      Math.hypot(previous.x - x, previous.y - y) > 90
    ) {
      points = [];
    }

      // Динамический след, зависящий от движения

    points = points.filter(
      point => time - point.time < 220
    );

    const lastPoint = points[0];

    const distance = lastPoint
      ? Math.hypot(
          x - lastPoint.x,
          y - lastPoint.y
        )
      : 100;

    if (
      time - lastTime >= 12 &&
      distance >= 1.2
    ) {
      points.unshift({ x, y, time });

      if (points.length > 16) {
        points.length = 16;
      }

      lastTime = time;
    }

    if (
      trail &&
      trail.key !== "classic" &&
      trail.key !== "none" &&
      !reduced.matches
    ) {
      renderer.trail(
        ctx,
        points,
        trail,
        radius,
        time
      );
    }

    return renderer.disk(
      ctx,
      x,
      y,
      radius,
      item,
      false,
      reduced.matches ? 0 : time
    );
  }

  function goal(ctx, game, time) {
    const renderer = window.AB24Render;
    const account = window.AB24Account;

    if (!renderer || !account) return;

    const a = Number(game.a);
    const b = Number(game.b);

    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      return;
    }

    if (oldA !== null && oldB !== null) {
      if (a > oldA || b > oldB) {
        goalTime = time;
        goalY = a > oldA ? 55 : 585;
        points = [];
      }
    }

    oldA = a;
    oldB = b;

    const effect = account.get("goal");

    if (
      !effect ||
      effect.key === "none" ||
      effect.key === "classic" ||
      reduced.matches
    ) {
      return;
    }

    const progress = (time - goalTime) / 750;

    if (progress >= 0 && progress < 1) {
      renderer.goal(
        ctx,
        200,
        goalY,
        effect,
        progress
      );
    }
  }

  window.AB24Match = Object.freeze({
    reset,
    paddle,
    puck,
    goal
  });
})();
