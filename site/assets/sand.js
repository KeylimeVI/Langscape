(() => {
  const canvas = document.querySelector("canvas.sand-drift");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const intensity = Math.max(0.25, Math.min(1.5, Number(canvas.dataset.sandIntensity) || 1));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  // Warm House Atreides mineral sand & desert dust tones (muted champagne gold, silt, antique umber).
  const PALETTE = [
    [154, 136, 104], // muted umber-sand
    [180, 160, 124], // warm silt
    [196, 176, 139], // burnished champagne gold (--gold)
    [216, 202, 173], // fine pale quartz dust
    [201, 170, 88],  // subtle deeper gold (--gold-companion)
    [228, 215, 188], // bright mica glint (--gold-bright)
  ];

  // Prevailing desert breeze: left-to-right with a subtle upward drift (~ -7.5 deg).
  const WIND_ANGLE = -0.13;
  const WIND_COS = Math.cos(WIND_ANGLE);
  const WIND_SIN = Math.sin(WIND_ANGLE);

  // Pre-render one soft warm dust bokeh sprite for fast blitting.
  const bokehSprite = document.createElement("canvas");
  bokehSprite.width = 32;
  bokehSprite.height = 32;
  const bctx = bokehSprite.getContext("2d");
  if (bctx) {
    const grad = bctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, "rgba(214, 198, 166, 1)");
    grad.addColorStop(0.42, "rgba(196, 176, 139, 0.36)");
    grad.addColorStop(1, "rgba(196, 176, 139, 0)");
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, 32, 32);
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let grains = [];
  let wisps = [];
  let motes = [];
  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;
  let scrollY = window.scrollY || 0;

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  // Slightly weight vertical spawning toward the lower two-thirds like windblown ground sand
  // while still leaving calm suspended dust across the upper sky.
  function biasedY(pad) {
    const u = Math.random();
    const yNorm = u < 0.62 ? Math.pow(Math.random(), 0.72) : Math.random();
    return -pad + yNorm * (height + pad * 2);
  }

  function makeGrain(pad) {
    const mid = Math.random() < 0.46;
    const glint = mid && Math.random() < 0.18;
    const rgb = glint ? PALETTE[5] : mid ? pick(PALETTE.slice(1, 5)) : pick(PALETTE.slice(0, 3));
    return {
      x: rand(-pad, width + pad),
      y: biasedY(pad),
      r: mid ? rand(0.7, 1.35) : rand(0.42, 0.82),
      speed: mid ? rand(11, 24) : rand(4.5, 10.5),
      alpha: (mid ? rand(0.11, 0.23) : rand(0.055, 0.13)) * intensity,
      glint,
      phase: rand(0, Math.PI * 2),
      twinkleFreq: glint ? rand(0.9, 1.8) : rand(0.25, 0.65),
      waveFreq: rand(0.18, 0.45),
      waveAmp: mid ? rand(2.2, 6.2) : rand(0.9, 2.6),
      parallax: mid ? 0.14 : 0.06,
      elongated: mid && Math.random() < 0.55,
      rgb,
    };
  }

  function makeWisp(pad) {
    const rgb = Math.random() < 0.35 ? PALETTE[4] : PALETTE[2];
    const life = rand(7, 13);
    return {
      x: rand(-pad, width + pad),
      y: biasedY(pad),
      len: rand(26, 76),
      width: rand(0.6, 0.95),
      speed: rand(26, 54),
      alpha: rand(0.045, 0.1) * intensity,
      age: rand(0, life),
      life,
      tilt: WIND_ANGLE + rand(-0.045, 0.045),
      waveFreq: rand(0.22, 0.42),
      waveAmp: rand(3.5, 8.5),
      phase: rand(0, Math.PI * 2),
      parallax: 0.18,
      rgb,
    };
  }

  function makeMote(pad) {
    return {
      x: rand(-pad, width + pad),
      y: rand(-pad, height + pad),
      r: rand(2.4, 5.2),
      speed: rand(3.2, 7.6),
      alpha: rand(0.025, 0.055) * intensity,
      phase: rand(0, Math.PI * 2),
      pulseFreq: rand(0.16, 0.36),
      waveFreq: rand(0.12, 0.28),
      waveAmp: rand(2.5, 6),
      parallax: 0.22,
    };
  }

  function populate() {
    const area = Math.max(1, width * height);
    const grainCount = Math.round(Math.min(135, Math.max(46, area / 14200)));
    const wispCount = Math.round(Math.min(16, Math.max(6, width / 110)));
    const moteCount = Math.round(Math.min(14, Math.max(6, area / 145000)));
    grains = Array.from({ length: grainCount }, () => makeGrain(40));
    wisps = Array.from({ length: wispCount }, () => makeWisp(90));
    motes = Array.from({ length: moteCount }, () => makeMote(50));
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
    const wispBoost = 0.82 + 0.28 * gust;

    // 1. Soft background dust bokeh motes.
    const motePad = 50;
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      if (dt > 0) {
        const vx = m.speed * (0.7 + 0.3 * gust);
        m.x = wrap(m.x + vx * WIND_COS * dt, -motePad, width + motePad);
        m.y = wrap(
          m.y + (vx * WIND_SIN + Math.sin(elapsed * m.waveFreq + m.phase) * m.waveAmp) * dt,
          -motePad,
          height + motePad,
        );
      }
      const py = wrap(m.y - scrollY * m.parallax, -motePad, height + motePad);
      const pulse = 0.62 + 0.38 * Math.sin(elapsed * m.pulseFreq + m.phase);
      ctx.globalAlpha = m.alpha * pulse;
      const size = m.r * 2;
      ctx.drawImage(bokehSprite, m.x - m.r, py - m.r, size, size);
    }
    ctx.globalAlpha = 1;

    // 2. Whisper-thin windblown sand streaks.
    const wispPad = 90;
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
      if (alpha < 0.004) continue;

      const py = wrap(w.y - scrollY * w.parallax, -wispPad, height + wispPad);
      const dx = Math.cos(w.tilt) * w.len;
      const dy = Math.sin(w.tilt) * w.len;
      const x0 = w.x - dx * 0.5;
      const y0 = py - dy * 0.5;
      const x1 = w.x + dx * 0.5;
      const y1 = py + dy * 0.5;

      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      const [r, g, b] = w.rgb;
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
      grad.addColorStop(0.5, `rgba(${r},${g},${b},${alpha.toFixed(4)})`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = w.width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    // 3. Fine windblown sand grains & suspended silt.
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
      const wave = 0.5 + 0.5 * Math.sin(elapsed * p.twinkleFreq + p.phase);
      const alpha = p.glint ? p.alpha * (0.28 + 0.98 * wave * wave) : p.alpha * (0.6 + 0.4 * wave);
      const [r, g, b] = p.rgb;
      ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(4)})`;

      if (p.elongated) {
        ctx.beginPath();
        ctx.ellipse(p.x, py, p.r * 1.4, p.r * 0.82, WIND_ANGLE, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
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
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 160);
  }, { passive: true });
  window.addEventListener("scroll", () => { scrollY = window.scrollY || 0; }, { passive: true });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  motion.addEventListener("change", start);

  resize();
  start();
})();
