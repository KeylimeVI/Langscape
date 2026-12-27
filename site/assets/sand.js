(() => {
  const canvas = document.querySelector("canvas.sand-drift");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const intensity = Math.max(0.25, Math.min(1.5, Number(canvas.dataset.sandIntensity) || 1));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  // Darker House Atreides mineral sand & desert dust tones (deep umber, dark silt, dusky ochre).
  // Kept deliberately low-luminance so grains blend into a dark desert atmosphere rather than popping out.
  const PALETTE = [
    [92, 78, 56],   // deep shadow umber
    [114, 97, 69],  // dark desert silt
    [136, 116, 82], // muted bronze sand
    [154, 132, 94], // dusky champagne-ochre
  ];

  // Prevailing desert breeze: left-to-right with a subtle upward drift (~ -7.5 deg).
  const WIND_ANGLE = -0.13;
  const WIND_COS = Math.cos(WIND_ANGLE);
  const WIND_SIN = Math.sin(WIND_ANGLE);

  function makeCloudSprite([r, g, b]) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const gctx = c.getContext("2d");
    if (gctx) {
      const grad = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, `rgba(${r},${g},${b},0.85)`);
      grad.addColorStop(0.35, `rgba(${r},${g},${b},0.36)`);
      grad.addColorStop(0.7, `rgba(${r},${g},${b},0.08)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 128, 128);
    }
    return c;
  }

  function makeGrainSprite([r, g, b]) {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 16;
    const gctx = c.getContext("2d");
    if (gctx) {
      const grad = gctx.createRadialGradient(8, 8, 0, 8, 8, 8);
      grad.addColorStop(0, `rgba(${r},${g},${b},0.92)`);
      grad.addColorStop(0.4, `rgba(${r},${g},${b},0.32)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 16, 16);
    }
    return c;
  }

  function makeStreakSprite([r, g, b]) {
    const c = document.createElement("canvas");
    c.width = 96;
    c.height = 24;
    const gctx = c.getContext("2d");
    if (gctx) {
      gctx.save();
      gctx.translate(48, 12);
      gctx.scale(4, 1);
      const grad = gctx.createRadialGradient(0, 0, 0, 0, 0, 12);
      grad.addColorStop(0, `rgba(${r},${g},${b},0.9)`);
      grad.addColorStop(0.45, `rgba(${r},${g},${b},0.32)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      gctx.fillStyle = grad;
      gctx.beginPath();
      gctx.arc(0, 0, 12, 0, Math.PI * 2);
      gctx.fill();
      gctx.restore();
    }
    return c;
  }

  const cloudSprites = PALETTE.slice(0, 3).map(makeCloudSprite);
  const streakSprites = PALETTE.slice(1, 4).map(makeStreakSprite);
  const grainSprites = PALETTE.map(makeGrainSprite);

  let width = 0;
  let height = 0;
  let dpr = 1;
  let clouds = [];
  let wisps = [];
  let grains = [];
  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;
  let scrollY = window.scrollY || 0;

  const rand = (min, max) => min + Math.random() * (max - min);

  // Slightly weight vertical spawning toward the lower two-thirds like windblown ground sand
  // while keeping fine suspended dust across the full canvas.
  function biasedY(pad) {
    const u = Math.random();
    const yNorm = u < 0.6 ? Math.pow(Math.random(), 0.74) : Math.random();
    return -pad + yNorm * (height + pad * 2);
  }

  function makeCloud(pad) {
    return {
      x: rand(-pad, width + pad),
      y: biasedY(pad),
      rx: rand(75, 190),
      ry: rand(36, 92),
      speed: rand(6, 15),
      alpha: rand(0.022, 0.05) * intensity,
      phase: rand(0, Math.PI * 2),
      pulseFreq: rand(0.11, 0.24),
      waveFreq: rand(0.09, 0.2),
      waveAmp: rand(1.8, 4.5),
      parallax: 0.09,
      sprite: (Math.random() * cloudSprites.length) | 0,
    };
  }

  function makeWisp(pad) {
    const life = rand(7.5, 14);
    return {
      x: rand(-pad, width + pad),
      y: biasedY(pad),
      len: rand(64, 165),
      thickness: rand(5, 13),
      speed: rand(22, 46),
      alpha: rand(0.024, 0.056) * intensity,
      age: rand(0, life),
      life,
      tilt: WIND_ANGLE + rand(-0.04, 0.04),
      waveFreq: rand(0.18, 0.36),
      waveAmp: rand(3, 7.5),
      phase: rand(0, Math.PI * 2),
      parallax: 0.14,
      sprite: (Math.random() * streakSprites.length) | 0,
    };
  }

  function makeGrain(pad) {
    const mid = Math.random() < 0.36;
    return {
      x: rand(-pad, width + pad),
      y: biasedY(pad),
      r: mid ? rand(0.95, 1.55) : rand(0.6, 1.1),
      stretch: mid ? rand(1.25, 1.75) : rand(1.0, 1.25),
      speed: mid ? rand(13, 27) : rand(5, 12.5),
      alpha: (mid ? rand(0.048, 0.098) : rand(0.026, 0.066)) * intensity,
      phase: rand(0, Math.PI * 2),
      twinkleFreq: rand(0.22, 0.62),
      waveFreq: rand(0.16, 0.4),
      waveAmp: mid ? rand(2.2, 5.8) : rand(0.9, 2.4),
      parallax: mid ? 0.13 : 0.06,
      sprite: mid ? (1 + ((Math.random() * 3) | 0)) : ((Math.random() * 3) | 0),
    };
  }

  function populate() {
    const area = Math.max(1, width * height);
    const cloudCount = Math.round(Math.min(44, Math.max(18, area / 40000)));
    const wispCount = Math.round(Math.min(36, Math.max(14, width / 46)));
    const grainCount = Math.round(Math.min(420, Math.max(160, area / 4500)));
    clouds = Array.from({ length: cloudCount }, () => makeCloud(160));
    wisps = Array.from({ length: wispCount }, () => makeWisp(140));
    grains = Array.from({ length: grainCount }, () => makeGrain(40));
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    populate();
    if (motion.matches) draw(0);
  }

  function wrap(value, min, max) {
    const span = max - min;
    if (value > max) return min + ((value - max) % span);
    if (value < min) return max - ((min - value) % span);
    return value;
  }

  function draw(dt) {
    elapsed += dt;
    ctx.clearRect(0, 0, width, height);

    // Slow desert wind swell (~28s breathing envelope).
    const gust = 1 + 0.3 * Math.sin(elapsed * 0.22) + 0.16 * Math.sin(elapsed * 0.095 + 1.8);
    const wispBoost = 0.85 + 0.25 * gust;

    // 1. Soft wind-sheared dark dust clouds / plumes.
    const cloudPad = 160;
    for (let i = 0; i < clouds.length; i++) {
      const m = clouds[i];
      if (dt > 0) {
        const vx = m.speed * (0.72 + 0.28 * gust);
        m.x = wrap(m.x + vx * WIND_COS * dt, -cloudPad, width + cloudPad);
        m.y = wrap(
          m.y + (vx * WIND_SIN + Math.sin(elapsed * m.waveFreq + m.phase) * m.waveAmp) * dt,
          -cloudPad,
          height + cloudPad,
        );
      }
      const py = wrap(m.y - scrollY * m.parallax, -cloudPad, height + cloudPad);
      const pulse = 0.72 + 0.28 * Math.sin(elapsed * m.pulseFreq + m.phase);
      ctx.save();
      ctx.globalAlpha = m.alpha * pulse;
      ctx.translate(m.x, py);
      ctx.rotate(WIND_ANGLE);
      ctx.drawImage(cloudSprites[m.sprite], -m.rx, -m.ry, m.rx * 2, m.ry * 2);
      ctx.restore();
    }

    // 2. Soft diffuse windblown sand sheets / wisps.
    const wispPad = 140;
    for (let i = 0; i < wisps.length; i++) {
      const w = wisps[i];
      if (dt > 0) {
        w.age += dt;
        if (w.age >= w.life) {
          w.age = 0;
          w.x = rand(-wispPad, width * 0.65);
          w.y = biasedY(wispPad);
        } else {
          const v = w.speed * gust;
          w.x = wrap(w.x + v * Math.cos(w.tilt) * dt, -wispPad, width + wispPad);
          w.y = wrap(
            w.y + (v * Math.sin(w.tilt) + Math.sin(elapsed * w.waveFreq + w.phase) * w.waveAmp) * dt,
            -wispPad,
            height + wispPad,
          );
        }
      }
      const lifeEnv = Math.sin((w.age / w.life) * Math.PI);
      const alpha = w.alpha * lifeEnv * wispBoost;
      if (alpha < 0.003) continue;

      const py = wrap(w.y - scrollY * w.parallax, -wispPad, height + wispPad);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(w.x, py);
      ctx.rotate(w.tilt);
      ctx.drawImage(streakSprites[w.sprite], -w.len * 0.5, -w.thickness * 0.5, w.len, w.thickness);
      ctx.restore();
    }

    // 3. Dense, low-contrast soft silt & fine sand grains.
    const grainPad = 40;
    for (let i = 0; i < grains.length; i++) {
      const p = grains[i];
      if (dt > 0) {
        const v = p.speed * gust;
        p.x = wrap(p.x + v * WIND_COS * dt, -grainPad, width + grainPad);
        p.y = wrap(
          p.y + (v * WIND_SIN + Math.sin(elapsed * p.waveFreq + p.phase) * p.waveAmp) * dt,
          -grainPad,
          height + grainPad,
        );
      }
      const py = wrap(p.y - scrollY * p.parallax, -grainPad, height + grainPad);
      const wave = 0.68 + 0.32 * Math.sin(elapsed * p.twinkleFreq + p.phase);
      ctx.globalAlpha = p.alpha * wave;
      const rw = p.r * p.stretch;
      const rh = p.r;
      ctx.drawImage(grainSprites[p.sprite], p.x - rw, py - rh, rw * 2, rh * 2);
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    if (document.hidden || motion.matches) {
      rafId = 0;
      return;
    }
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
    lastTime = now;
    draw(dt);
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (motion.matches) {
      stop();
      draw(0);
      return;
    }
    if (!rafId && !document.hidden) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  let resizeTimer = 0;
  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 160);
    },
    { passive: true },
  );

  window.addEventListener(
    "scroll",
    () => {
      scrollY = window.scrollY || 0;
      if (motion.matches) draw(0);
    },
    { passive: true },
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  motion.addEventListener("change", start);

  resize();
  start();
})();
