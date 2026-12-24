/* Tensor Solutions S.A.S. — Dark-Luxury Monochrome Motion & Interactive Engine */
(() => {
  'use strict';

  const CONFIG = {
    EMAIL: 'hello@besttensor.tech',
    WHATSAPP_NUMBER: '', // Digits only when ready, e.g. '573001234567'
    HOURLY_COST_COP: 18000,
    RECOVERED_CLOSES_MONTHLY: 3,
    STARTER_MONTHLY_COP: 350000,
    SYSTEM_MONTHLY_COP: 590000
  };

  const I18N = {
    es: {
      mailSubjectPrefix: 'Diagnóstico Tensor Solutions: ',
      mailBody: (name, contact, topic, msg) =>
        `Hola equipo de Tensor Solutions,\n\nNombre / Empresa: ${name}\nContacto: ${contact || 'Responder a este correo'}\nInterés principal: ${topic}\nERP / Situación actual: ${msg || 'Por definir en diagnóstico'}\n`,
      copiedLabel: 'Correo copiado',
      copyLabel: 'Copiar correo',
      copiedDraftLabel: 'Mensaje copiado',
      copyDraftLabel: 'Copiar mensaje completo',
      waText: (topic) =>
        `Hola Tensor Solutions, me interesa ${topic || 'automatizar mi operación'}. Quiero un diagnóstico sin costo.`
    },
    en: {
      mailSubjectPrefix: 'Sprint Inquiry: ',
      mailBody: (name, contact, topic, msg) =>
        `Hi Tensor Solutions team,\n\nName / Company: ${name}\nReply email / App URL: ${contact || 'Reply to this email'}\nSelected sprint: ${topic}\nWhat is blocking launch: ${msg || 'Will share details'}\n`,
      copiedLabel: 'Copied',
      copyLabel: 'Copy email',
      copiedDraftLabel: 'Message copied',
      copyDraftLabel: 'Copy full message',
      waText: (topic) =>
        `Hi Tensor Solutions, I am interested in ${topic || 'a production engineering sprint'}.`
    }
  };

  const isEn = document.documentElement.lang.toLowerCase().startsWith('en');
  const cfg = I18N[isEn ? 'en' : 'es'];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmtCOP = (n) => '$' + Math.round(n).toLocaleString('es-CO') + ' COP';

  // =========================================================================
  // 1. AMBIENT FULL-VIEWPORT ASCII MATRIX CANVAS (#bg) + EMBLEM HOVER WINGS
  // =========================================================================
  const bgCanvas = document.getElementById('bg');
  const emblemBtn = document.querySelector('[data-emblem]');
  const hintEl = document.querySelector('.hint');
  let emblemActive = false;
  let emblemIntensity = 0;

  if (emblemBtn) {
    const activate = () => {
      emblemActive = true;
      emblemBtn.classList.add('on');
      if (hintEl) hintEl.classList.add('is-faded');
    };
    const deactivate = () => {
      emblemActive = false;
      emblemBtn.classList.remove('on');
    };
    emblemBtn.addEventListener('mouseenter', activate);
    emblemBtn.addEventListener('mouseleave', deactivate);
    emblemBtn.addEventListener('focus', activate);
    emblemBtn.addEventListener('blur', deactivate);
    emblemBtn.addEventListener('click', () => {
      emblemActive = !emblemActive;
      emblemBtn.classList.toggle('on', emblemActive);
      if (hintEl) hintEl.classList.add('is-faded');
    });
  }

  if (bgCanvas && bgCanvas.getContext) {
    const ctx = bgCanvas.getContext('2d');
    const glyphs = ['·', '·', '·', '+', ':', '·', '·', '.'];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let mx = -9999;
    let my = -9999;

    const resizeBg = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      bgCanvas.width = Math.floor(w * dpr);
      bgCanvas.height = Math.floor(h * dpr);
      bgCanvas.style.width = `${w}px`;
      bgCanvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeBg();
    window.addEventListener('resize', resizeBg, { passive: true });
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
    }, { passive: true });

    const drawBg = (t) => {
      ctx.clearRect(0, 0, w, h);
      const step = w < 600 ? 34 : 30;
      const cols = Math.ceil(w / step) + 1;
      const rows = Math.ceil(h / step) + 1;
      const target = emblemActive ? 1 : 0;
      emblemIntensity += (target - emblemIntensity) * 0.08;

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const cx = w * 0.5;
      const cy = Math.min(h * 0.24, 210);

      for (let r = 0; r < rows; r++) {
        const y = r * step + 14;
        for (let c = 0; c < cols; c++) {
          const x = c * step + 14;
          const seed = (r * 73 + c * 31) % glyphs.length;
          const wave = Math.sin(c * 0.22 + r * 0.16 + t * 0.0009) * 0.5 + 0.5;
          let alpha = 0.055 + wave * 0.065;
          let emeraldMix = 0;
          let ch = glyphs[seed];

          // Subtle cursor field illumination
          const dx = x - mx;
          const dy = y - my;
          const dist = Math.hypot(dx, dy);
          if (dist < 160) {
            const p = 1 - dist / 160;
            alpha += p * 0.22;
            if (p > 0.55) {
              ch = '+';
              emeraldMix = Math.max(emeraldMix, p * 0.45);
            }
          }

          // Interactive ASCII Tensor Wings reaching inward on emblem hover
          if (emblemIntensity > 0.02) {
            const rx = Math.abs(x - cx) / Math.max(cx, 1);
            const ry = Math.abs(y - cy) / 145;
            const wingEnvelope = Math.exp(-ry * ry * 2.2) * (rx > 0.14 && rx < 0.92 ? 1 : 0);
            const ripple = Math.sin(rx * 18 - t * 0.006) * 0.5 + 0.5;
            const wingVal = wingEnvelope * (0.35 + ripple * 0.65) * emblemIntensity;
            if (wingVal > 0.12) {
              alpha = Math.min(0.85, alpha + wingVal * 0.65);
              ch = wingVal > 0.52 ? (c % 2 === 0 ? '1' : '0') : wingVal > 0.28 ? '+' : ':';
              if (rx < 0.34) emeraldMix = Math.max(emeraldMix, wingVal * 0.95);
            }
          }

          if (emeraldMix > 0.22) {
            ctx.fillStyle = `rgba(0, 200, 150, ${Math.min(0.85, alpha * 1.15).toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(236, 236, 236, ${alpha.toFixed(3)})`;
          }
          ctx.fillText(ch, x, y);
        }
      }

      if (!prefersReducedMotion) {
        requestAnimationFrame(drawBg);
      }
    };

    if (prefersReducedMotion) {
      drawBg(0);
    } else {
      requestAnimationFrame(drawBg);
    }
  }

  // =========================================================================
  // 2. CARD GENERATIVE MONOCHROME + EMERALD CANVASES (3D GLOBE, LEDGER, ETC.)
  // =========================================================================
  const sceneCanvases = Array.from(document.querySelectorAll('[data-canvas-scene]'));
  const visibleScenes = new Set();

  if (sceneCanvases.length && 'IntersectionObserver' in window) {
    const scObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) visibleScenes.add(e.target);
        else visibleScenes.delete(e.target);
      });
    }, { rootMargin: '120px 0px' });
    sceneCanvases.forEach((c) => scObs.observe(c));
  } else {
    sceneCanvases.forEach((c) => visibleScenes.add(c));
  }

  // Precompute Fibonacci sphere points for the 3D binary globe
  const spherePts = [];
  const N_SPHERE = 210;
  for (let i = 0; i < N_SPHERE; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / N_SPHERE);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    spherePts.push({
      x: Math.sin(phi) * Math.cos(theta),
      y: Math.cos(phi),
      z: Math.sin(phi) * Math.sin(theta),
      bit: i % 2 === 0 ? '1' : '0',
      accent: i % 13 === 0
    });
  }

  // Precompute 3D cube vertices & edges
  const cubeVerts = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
  ];
  const cubeEdges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7]
  ];

  const renderers = {
    globe(ctx, w, h, t) {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const rad = Math.min(w, h) * 0.37;
      const angY = t * 0.00045;
      const angX = 0.28;
      const cosY = Math.cos(angY);
      const sinY = Math.sin(angY);
      const cosX = Math.cos(angX);
      const sinX = Math.sin(angX);

      // Subtle latitude ring
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad * 1.18, rad * 0.34, -0.18, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const projected = [];
      for (const p of spherePts) {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const scale = 2.2 / (2.2 - z2 * 0.65);
        const sx = cx + x1 * rad * scale;
        const sy = cy + y2 * rad * scale;
        const alpha = Math.max(0.08, (z2 + 1) * 0.48);
        projected.push({ sx, sy, z2, alpha, bit: p.bit, accent: p.accent });
      }
      projected.sort((a, b) => a.z2 - b.z2);

      // Emerald signal arcs between front accent nodes
      const frontAccents = projected.filter((p) => p.accent && p.z2 > 0.1);
      ctx.strokeStyle = 'rgba(0, 200, 150, 0.35)';
      ctx.lineWidth = 1;
      for (let i = 0; i < frontAccents.length - 1; i++) {
        const a = frontAccents[i];
        const b = frontAccents[i + 1];
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.quadraticCurveTo(cx, cy - rad * 0.45, b.sx, b.sy);
        ctx.stroke();
      }

      for (const p of projected) {
        if (p.accent && p.z2 > 0) {
          ctx.fillStyle = `rgba(0, 224, 168, ${Math.min(1, p.alpha * 1.25).toFixed(2)})`;
          ctx.fillText('●', p.sx, p.sy);
        } else {
          ctx.fillStyle = `rgba(236, 236, 236, ${p.alpha.toFixed(2)})`;
          ctx.fillText(p.bit, p.sx, p.sy);
        }
      }
    },

    ledger(ctx, w, h, t) {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);
      const rows = [
        { src: 'BANCOLOMBIA', ref: 'FE-1042', amt: '$2.450.000', st: 'OK · SIIGO', ok: true },
        { src: 'WOMPI      ', ref: 'FE-1045', amt: '-$14.200  ', st: 'EXC · 1-CLIC', ok: false },
        { src: 'DAVIVIENDA ', ref: 'FE-1038+', amt: '$3.920.000', st: 'OK · GRUPO', ok: true },
        { src: 'BANCOLOMBIA', ref: 'FE-1046', amt: '$1.680.000', st: 'OK · SIIGO', ok: true },
        { src: 'PAYU       ', ref: 'FE-1049', amt: '$890.000  ', st: 'OK · SIIGO', ok: true },
        { src: 'BBVA       ', ref: 'FE-1052', amt: '$4.120.000', st: 'OK · ALEGRA', ok: true }
      ];
      const padX = Math.max(20, w * 0.08);
      const rowH = Math.max(26, (h - 48) / rows.length);
      const activeIdx = Math.floor((t * 0.0014) % rows.length);

      ctx.font = `${w < 360 ? 9.5 : 11}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';

      rows.forEach((r, i) => {
        const y = 28 + i * rowH;
        const isScan = i === activeIdx;
        if (isScan) {
          ctx.fillStyle = r.ok ? 'rgba(0, 200, 150, 0.09)' : 'rgba(246, 185, 107, 0.11)';
          ctx.fillRect(padX - 8, y - rowH * 0.42, w - padX * 2 + 16, rowH * 0.84);
        }
        ctx.fillStyle = isScan ? '#f4f4f4' : 'rgba(236,236,236,0.42)';
        ctx.fillText(`${r.src}  ${r.ref}  ${r.amt}`, padX, y);

        ctx.textAlign = 'right';
        ctx.fillStyle = r.ok
          ? (isScan ? '#00E0A8' : 'rgba(0, 200, 150, 0.65)')
          : (isScan ? '#f6b96b' : 'rgba(246, 185, 107, 0.72)');
        ctx.fillText(r.st, w - padX, y);
        ctx.textAlign = 'left';
      });
    },

    cube(ctx, w, h, t) {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const size = Math.min(w, h) * 0.25;
      const ax = t * 0.0005 + 0.4;
      const ay = t * 0.0007;

      // Subtle dot grid behind cube
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let gx = 24; gx < w; gx += 26) {
        for (let gy = 20; gy < h; gy += 26) {
          ctx.fillRect(gx, gy, 1.5, 1.5);
        }
      }

      const proj = cubeVerts.map(([x, y, z]) => {
        const x1 = x * Math.cos(ay) - z * Math.sin(ay);
        const z1 = x * Math.sin(ay) + z * Math.cos(ay);
        const y2 = y * Math.cos(ax) - z1 * Math.sin(ax);
        const z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
        const s = 3.2 / (3.2 - z2 * 0.7);
        return { x: cx + x1 * size * s, y: cy + y2 * size * s, z: z2 };
      });

      ctx.strokeStyle = 'rgba(236, 236, 236, 0.34)';
      ctx.lineWidth = 1.2;
      cubeEdges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(proj[a].x, proj[a].y);
        ctx.lineTo(proj[b].x, proj[b].y);
        ctx.stroke();
      });

      proj.forEach((p, idx) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, idx % 3 === 0 ? 3.5 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = idx % 3 === 0 ? '#00C896' : '#ececec';
        ctx.fill();
      });

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(236,236,236,0.5)';
      ctx.textAlign = 'left';
      ctx.fillText('SKU_STOCK: SYNC', 18, h - 18);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#00C896';
      ctx.fillText('LISTO_PARA_ORDEN', w - 18, h - 18);
    },

    wave(ctx, w, h, t) {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);
      const bars = Math.max(18, Math.floor((w - 40) / 14));
      const padX = 22;
      const bw = (w - padX * 2) / bars;
      const baseY = h * 0.76;

      // Baseline rule
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.beginPath();
      ctx.moveTo(padX, baseY);
      ctx.lineTo(w - padX, baseY);
      ctx.stroke();

      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';

      for (let i = 0; i < bars; i++) {
        const nx = i / bars;
        const v = Math.sin(nx * 5.2 + t * 0.0018) * 0.35 + Math.cos(nx * 11 - t * 0.0011) * 0.2 + 0.45;
        const bh = Math.max(12, v * h * 0.52);
        const x = padX + i * bw + bw * 0.5;
        const isPeak = i === Math.floor(((t * 0.006) % bars));
        ctx.fillStyle = isPeak ? '#00C896' : 'rgba(236, 236, 236, 0.24)';
        ctx.fillRect(x - 3, baseY - bh, 6, bh);
        if (isPeak) {
          ctx.fillStyle = '#00E0A8';
          ctx.fillText('▲', x, baseY - bh - 10);
        }
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(236,236,236,0.48)';
      ctx.fillText('CAJA_HOY · CARTERA · VENTAS', padX, 24);
    },

    pipeline(ctx, w, h, t) {
      ctx.fillStyle = '#0e0e10';
      ctx.fillRect(0, 0, w, h);
      const nodes = w < 520
        ? ['ERP', 'TENSOR CORE', 'PORTAL']
        : ['SIIGO / WORLD OFFICE', 'BANCOS + WOMPI', 'TENSOR CORE', 'APP / PORTAL'];
      const y = h * 0.5;
      const pad = w < 520 ? 54 : 110;
      const xs = nodes.map((_, i) => pad + (i * (w - pad * 2)) / (nodes.length - 1));

      // Horizontal rails
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(xs[0], y);
      ctx.lineTo(xs[xs.length - 1], y);
      ctx.stroke();

      // Moving emerald packets
      const progress = (t * 0.00035) % 1;
      const px = xs[0] + progress * (xs[xs.length - 1] - xs[0]);
      ctx.fillStyle = '#00C896';
      ctx.beginPath();
      ctx.arc(px, y, 4, 0, Math.PI * 2);
      ctx.fill();

      // Node pills
      ctx.font = `${w < 520 ? 9.5 : 10.5}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      nodes.forEach((label, idx) => {
        const x = xs[idx];
        const tw = ctx.measureText(label).width + 24;
        const th = 30;
        const isCore = label === 'TENSOR CORE';
        ctx.fillStyle = isCore ? 'rgba(0, 200, 150, 0.14)' : '#070707';
        ctx.strokeStyle = isCore ? 'rgba(0, 200, 150, 0.55)' : 'rgba(255,255,255,0.18)';
        ctx.beginPath();
        ctx.roundRect(x - tw / 2, y - th / 2, tw, th, 999);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isCore ? '#00E0A8' : '#ececec';
        ctx.fillText(label, x, y);
      });
    },

    audit(ctx, w, h, t) {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);
      const checks = [
        { k: 'SUPABASE_RLS_POLICIES', v: 'LOCKED' },
        { k: 'STRIPE_WEBHOOK_HMAC  ', v: 'VERIFIED' },
        { k: 'SQL_TENANT_ISOLATION ', v: 'PASS' },
        { k: 'LLM_JSON_SCHEMA_EVAL ', v: '100% VALID' },
        { k: 'GITHUB_PR_DEPLOY     ', v: 'MERGED' }
      ];
      const padX = Math.max(18, w * 0.07);
      const rowH = Math.max(26, (h - 44) / checks.length);
      const activeIdx = Math.floor((t * 0.0014) % checks.length);

      ctx.font = `${w < 360 ? 9.5 : 11}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'middle';

      checks.forEach((c, i) => {
        const y = 26 + i * rowH;
        const isScan = i === activeIdx;
        if (isScan) {
          ctx.fillStyle = 'rgba(0, 200, 150, 0.09)';
          ctx.fillRect(padX - 6, y - rowH * 0.4, w - padX * 2 + 12, rowH * 0.8);
        }
        ctx.textAlign = 'left';
        ctx.fillStyle = isScan ? '#f4f4f4' : 'rgba(236,236,236,0.45)';
        ctx.fillText(c.k, padX, y);
        ctx.textAlign = 'right';
        ctx.fillStyle = isScan ? '#00E0A8' : 'rgba(0, 200, 150, 0.65)';
        ctx.fillText(`✓ ${c.v}`, w - padX, y);
      });
    }
  };

  const sizeSceneCanvas = (canvas) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.floor(rect.width * dpr);
    const targetH = Math.floor(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  };

  if (sceneCanvases.length) {
    const tickScenes = (t) => {
      visibleScenes.forEach((canvas) => {
        const kind = canvas.getAttribute('data-canvas-scene');
        const fn = renderers[kind];
        if (!fn) return;
        const sized = sizeSceneCanvas(canvas);
        if (sized) fn(sized.ctx, sized.w, sized.h, t);
      });
      if (!prefersReducedMotion) requestAnimationFrame(tickScenes);
    };
    if (prefersReducedMotion) {
      requestAnimationFrame(() => tickScenes(1200));
    } else {
      requestAnimationFrame(tickScenes);
    }
  }

  // =========================================================================
  // 3. PROGRESSIVE ENTRANCE STAGGER & SCROLL-LINKED SATURATION (--cor)
  // =========================================================================
  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealNodes.length) {
    document.documentElement.classList.add('js-motion');
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.04 }
    );
    revealNodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        node.classList.add('is-visible');
      } else {
        revealObs.observe(node);
      }
    });
  }

  const cards = Array.from(document.querySelectorAll('.cartao'));
  if (!prefersReducedMotion && cards.length) {
    let rafCor = false;
    const syncSaturation = () => {
      rafCor = false;
      const vh = window.innerHeight || 800;
      cards.forEach((card) => {
        const r = card.getBoundingClientRect();
        const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
        const ratio = Math.max(0, Math.min(1, visible / Math.min(r.height || 1, vh * 0.55)));
        const cor = 0.35 + ratio * 0.65;
        card.style.setProperty('--cor', cor.toFixed(3));
      });
    };
    const onScrollCor = () => {
      if (rafCor) return;
      rafCor = true;
      requestAnimationFrame(syncSaturation);
    };
    window.addEventListener('scroll', onScrollCor, { passive: true });
    window.addEventListener('resize', onScrollCor, { passive: true });
    syncSaturation();
  }

  // =========================================================================
  // 4. INTERACTIVE DEMO WORKBENCH (CONCILIADOR + COTIZADOR B2B)
  // =========================================================================
  const activeRolls = new WeakMap();
  function animateCOP(el, targetValue) {
    const prev = activeRolls.get(el);
    if (prev && prev.raf) cancelAnimationFrame(prev.raf);
    const startValue = prev ? prev.current : targetValue;
    if (prefersReducedMotion || Math.abs(targetValue - startValue) < 1) {
      el.textContent = fmtCOP(targetValue);
      activeRolls.set(el, { current: targetValue, raf: null });
      return;
    }
    const duration = 220;
    const startTime = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = startValue + (targetValue - startValue) * eased;
      el.textContent = fmtCOP(val);
      if (t < 1) {
        activeRolls.set(el, { current: val, raf: requestAnimationFrame(step) });
      } else {
        el.textContent = fmtCOP(targetValue);
        activeRolls.set(el, { current: targetValue, raf: null });
      }
    };
    activeRolls.set(el, { current: startValue, raf: requestAnimationFrame(step) });
  }

  const demoTablist = document.querySelector('.demo-tabs');
  const demoTabs = Array.from(document.querySelectorAll('[data-demo-tab]'));
  const demoPanels = Array.from(document.querySelectorAll('[data-demo-panel]'));
  const syncTabIndicator = (activeBtn) => {
    const indicator = demoTablist ? demoTablist.querySelector('.tab-indicator') : null;
    if (!indicator || !activeBtn) return;
    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  };

  demoTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-demo-tab');
      demoTabs.forEach((b) => {
        const active = b === btn;
        b.setAttribute('aria-selected', String(active));
        b.setAttribute('tabindex', active ? '0' : '-1');
      });
      demoPanels.forEach((p) => {
        p.hidden = p.getAttribute('data-demo-panel') !== target;
      });
      syncTabIndicator(btn);
    });
  });
  const syncDemoActive = () => {
    const activeDemo = demoTabs.find((b) => b.getAttribute('aria-selected') === 'true');
    if (activeDemo) syncTabIndicator(activeDemo);
  };
  window.addEventListener('resize', syncDemoActive, { passive: true });
  requestAnimationFrame(syncDemoActive);

  // Demo 1: Bank Reconciliation Engine
  const reconcileBody = document.querySelector('[data-reconcile-body]');
  const reconcileSummary = document.querySelector('[data-reconcile-summary]');
  const runReconcileBtn = document.querySelector('[data-run-reconcile]');
  const resetReconcileBtn = document.querySelector('[data-reset-reconcile]');
  if (reconcileBody && reconcileSummary && runReconcileBtn && resetReconcileBtn) {
    let runToken = 0;

    const resetReconcile = () => {
      runToken += 1;
      reconcileBody.querySelectorAll('tr').forEach((tr) => {
        tr.classList.remove('row-scanning', 'row-ok', 'row-warn');
        const cell = tr.lastElementChild;
        if (cell) cell.innerHTML = '<span class="pill pill-pending">Pendiente</span>';
      });
      reconcileSummary.classList.remove('is-done');
      reconcileSummary.innerHTML =
        'Haz clic en <strong>Ejecutar conciliación</strong> para ver cómo el motor cuadra pagos exactos y agrupados y aísla la comisión de Wompi para aprobación en 1 clic.';
    };

    const finalizeRow = (tr) => {
      const rowId = tr.getAttribute('data-row');
      const cell = tr.lastElementChild;
      if (!cell) return;
      tr.classList.remove('row-scanning');
      if (rowId === '2') {
        tr.classList.add('row-warn');
        cell.innerHTML =
          '<span class="pill pill-warn">Excepción -$14.200</span>' +
          '<button type="button" class="btn-approve" data-approve-exc>Aprobar comisión</button>';
      } else {
        tr.classList.add('row-ok');
        cell.innerHTML = '<span class="pill pill-ok">✓ Cuadrado en Siigo</span>';
      }
    };

    const bindApproveButton = () => {
      const approveBtn = reconcileBody.querySelector('[data-approve-exc]');
      if (!approveBtn) return;
      approveBtn.addEventListener('click', () => {
        const row2 = reconcileBody.querySelector('tr[data-row="2"]');
        if (row2 && row2.lastElementChild) {
          row2.classList.remove('row-warn');
          row2.classList.add('row-ok');
          row2.lastElementChild.innerHTML = '<span class="pill pill-ok">✓ Aprobado (Gasto 5305)</span>';
        }
        reconcileSummary.classList.add('is-done');
        reconcileSummary.innerHTML =
          '<strong>Cierre completo (4/4):</strong> $9.235.800 COP conciliados + comisión bancaria de $14.200 COP contabilizada en cuenta 5305 con registro auditable.';
      });
    };

    runReconcileBtn.addEventListener('click', () => {
      const token = ++runToken;
      const rows = Array.from(reconcileBody.querySelectorAll('tr'));
      reconcileSummary.classList.remove('is-done');

      if (prefersReducedMotion) {
        rows.forEach(finalizeRow);
        bindApproveButton();
        reconcileSummary.innerHTML =
          '<strong>Resultado (0,4 s):</strong> 3 de 4 movimientos cuadrados automáticamente ($8.050.000 COP, incluyendo pago agrupado de 2 facturas). <strong>1 excepción real</strong> aislada por comisión Wompi (-$14.200 COP) lista para aprobar.';
        return;
      }

      reconcileSummary.innerHTML = '<strong>Ejecutando validación determinista...</strong> cruzando NIT, montos y facturas contra Siigo.';
      rows.forEach((tr) => {
        tr.classList.remove('row-ok', 'row-warn', 'row-scanning');
        if (tr.lastElementChild) tr.lastElementChild.innerHTML = '<span class="pill pill-pending">En cola</span>';
      });

      rows.forEach((tr, idx) => {
        setTimeout(() => {
          if (token !== runToken) return;
          tr.classList.add('row-scanning');
          if (tr.lastElementChild) tr.lastElementChild.innerHTML = '<span class="pill pill-scan">Validando...</span>';
        }, idx * 170);

        setTimeout(() => {
          if (token !== runToken) return;
          finalizeRow(tr);
          if (idx === rows.length - 1) {
            bindApproveButton();
            reconcileSummary.innerHTML =
              '<strong>Resultado (0,4 s):</strong> 3 de 4 movimientos cuadrados automáticamente ($8.050.000 COP, incluyendo pago agrupado de 2 facturas). <strong>1 excepción real</strong> aislada por comisión Wompi (-$14.200 COP) lista para aprobar.';
          }
        }, idx * 170 + 140);
      });
    });

    resetReconcileBtn.addEventListener('click', resetReconcile);
  }

  // Demo 2: Interactive B2B Quoter
  const tierSelect = document.querySelector('[data-quote-tier]');
  const skuInputs = Array.from(document.querySelectorAll('[data-sku-qty]'));
  const quoteTotalEl = document.querySelector('[data-quote-total]');
  const quoteStatusEl = document.querySelector('[data-quote-status]');
  const quoteJsonEl = document.querySelector('[data-quote-json]');
  const quoteBoxEl = document.querySelector('.demo-quote-box');
  if (tierSelect && skuInputs.length && quoteTotalEl && quoteStatusEl && quoteJsonEl) {
    const CREDIT_LIMIT = 8500000;
    const recalcQuote = (instant = false) => {
      const mult = Number(tierSelect.value) || 1;
      const tierLabel = tierSelect.options[tierSelect.selectedIndex].text;
      let subtotal = 0;
      let activeItems = 0;
      const warnings = [];
      skuInputs.forEach((inp) => {
        const qty = Math.max(0, Number(inp.value) || 0);
        const price = Number(inp.getAttribute('data-sku-price')) || 0;
        const stock = Number(inp.getAttribute('data-sku-stock')) || 0;
        const name = inp.getAttribute('data-sku-name') || 'SKU';
        if (qty > 0) activeItems += 1;
        if (qty > stock) warnings.push(`${name}: excede stock (${stock} uds)`);
        subtotal += qty * price * mult;
      });
      const iva = Math.round(subtotal * 0.19);
      const total = Math.round(subtotal) + iva;
      if (total > CREDIT_LIMIT) warnings.push(`Total con IVA supera cupo (${fmtCOP(CREDIT_LIMIT)})`);

      if (instant) {
        quoteTotalEl.textContent = fmtCOP(subtotal);
        activeRolls.set(quoteTotalEl, { current: subtotal, raf: null });
      } else {
        animateCOP(quoteTotalEl, subtotal);
        if (quoteBoxEl) {
          quoteBoxEl.classList.add('is-pulse');
          setTimeout(() => quoteBoxEl.classList.remove('is-pulse'), 280);
        }
      }

      if (warnings.length) {
        quoteStatusEl.textContent = '⚠ Revisión requerida: ' + warnings.join(' · ');
        quoteStatusEl.classList.add('is-warn');
      } else {
        quoteStatusEl.textContent = `✓ Stock disponible y dentro del cupo de cartera (${fmtCOP(CREDIT_LIMIT)}).`;
        quoteStatusEl.classList.remove('is-warn');
      }
      quoteJsonEl.textContent = JSON.stringify(
        {
          cliente_lista: tierLabel,
          items: activeItems,
          subtotal_cop: Math.round(subtotal),
          iva_19_cop: iva,
          total_cop: total,
          estado_erp: warnings.length ? 'REQUIERE_APROBACION' : 'LISTO_PARA_ORDEN'
        },
        null,
        2
      );
    };
    tierSelect.addEventListener('change', () => recalcQuote(false));
    skuInputs.forEach((inp) => inp.addEventListener('input', () => recalcQuote(false)));
    recalcQuote(true);
  }

  // =========================================================================
  // 5. ROI CALCULATOR
  // =========================================================================
  const hoursInput = document.getElementById('hours-week');
  const ticketInput = document.getElementById('ticket-cop');
  const paintRange = (input) => {
    const min = Number(input.min) || 0;
    const max = Number(input.max) || 100;
    const val = Number(input.value) || 0;
    const pct = ((val - min) / (max - min)) * 100;
    input.style.background = `linear-gradient(to right, #00C896 0%, #f4f4f4 ${pct}%, rgba(255,255,255,0.14) ${pct}%, rgba(255,255,255,0.14) 100%)`;
  };
  if (hoursInput && ticketInput) {
    const hoursVal = document.getElementById('hours-val');
    const ticketVal = document.getElementById('ticket-val');
    const roiOutput = document.getElementById('roi-output');
    const roiMultiple = document.getElementById('roi-multiple');
    const roiPayback = document.getElementById('roi-payback');

    const updateROI = (instant = false) => {
      const hrs = Number(hoursInput.value);
      const ticket = Number(ticketInput.value);
      const monthlyImpact = hrs * 4 * CONFIG.HOURLY_COST_COP + CONFIG.RECOVERED_CLOSES_MONTHLY * ticket;
      hoursVal.textContent = `${hrs} h / sem`;
      ticketVal.textContent = fmtCOP(ticket);
      paintRange(hoursInput);
      paintRange(ticketInput);
      if (instant) {
        roiOutput.textContent = fmtCOP(monthlyImpact);
        activeRolls.set(roiOutput, { current: monthlyImpact, raf: null });
      } else {
        animateCOP(roiOutput, monthlyImpact);
      }
      const multStarter = (monthlyImpact / CONFIG.STARTER_MONTHLY_COP).toFixed(1).replace('.', ',');
      const multSystem = (monthlyImpact / CONFIG.SYSTEM_MONTHLY_COP).toFixed(1).replace('.', ',');
      if (roiMultiple) roiMultiple.textContent = `${multSystem}×`;
      if (roiPayback) {
        roiPayback.textContent = `Frente a Sistema Operativo ($590k/mes) o ${multStarter}× frente a Arranque Rápido ($350k/mes).`;
      }
    };
    hoursInput.addEventListener('input', () => updateROI(false));
    ticketInput.addEventListener('input', () => updateROI(false));
    updateROI(true);
  }

  // =========================================================================
  // 6. FAQ ACCORDION
  // =========================================================================
  document.querySelectorAll('[data-faq-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const willOpen = !item.classList.contains('is-open');
      const parent = item.parentElement;
      if (parent) {
        parent.querySelectorAll('.faq-item.is-open').forEach((openItem) => {
          openItem.classList.remove('is-open');
          const t = openItem.querySelector('[data-faq-trigger]');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
      }
      item.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });

  // =========================================================================
  // 7. CONTACT RADIO CHIPS, MAILTO + GMAIL FALLBACK & OPTIONAL WHATSAPP HOOK
  // =========================================================================
  const topicField = document.querySelector('[data-lead-topic]');
  const topicChips = Array.from(document.querySelectorAll('[data-topic-chip]'));
  const waLinks = Array.from(document.querySelectorAll('[data-whatsapp-cta]'));

  const syncWhatsAppLinks = () => {
    const num = (CONFIG.WHATSAPP_NUMBER || '').replace(/\D/g, '');
    if (!num) return;
    const topic = topicField ? topicField.value : '';
    const url = `https://wa.me/${num}?text=${encodeURIComponent(cfg.waText(topic))}`;
    waLinks.forEach((a) => {
      a.href = url;
      a.hidden = false;
    });
  };

  const setSelectedTopic = (val) => {
    if (!val) return;
    if (topicField) topicField.value = val;
    topicChips.forEach((chip) => {
      const match = chip.getAttribute('data-topic-chip') === val;
      chip.classList.toggle('is-selected', match);
      chip.setAttribute('aria-pressed', String(match));
    });
    syncWhatsAppLinks();
  };

  topicChips.forEach((chip) => {
    chip.addEventListener('click', () => setSelectedTopic(chip.getAttribute('data-topic-chip')));
  });
  document.querySelectorAll('[data-topic]').forEach((el) => {
    el.addEventListener('click', () => setSelectedTopic(el.getAttribute('data-topic')));
  });
  syncWhatsAppLinks();

  const form = document.querySelector('[data-lead-form]');
  if (form) {
    const fallbackBox = form.querySelector('[data-form-fallback]');
    const gmailLink = form.querySelector('[data-gmail-link]');
    const copyDraftBtn = form.querySelector('[data-copy-draft]');
    let lastDraftText = '';

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('[data-lead-name]').value.trim();
      const contactEl = form.querySelector('[data-lead-contact]');
      const contact = contactEl ? contactEl.value.trim() : '';
      const topic = topicField ? topicField.value : '';
      const msgEl = form.querySelector('[data-lead-msg]');
      const msg = msgEl ? msgEl.value.trim() : '';

      const rawSubject = cfg.mailSubjectPrefix + topic;
      const rawBody = cfg.mailBody(name, contact, topic, msg);
      lastDraftText = `Para: ${CONFIG.EMAIL}\nAsunto: ${rawSubject}\n\n${rawBody}`;

      const encSubject = encodeURIComponent(rawSubject);
      const encBody = encodeURIComponent(rawBody);

      if (gmailLink) {
        gmailLink.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONFIG.EMAIL)}&su=${encSubject}&body=${encBody}`;
      }
      if (fallbackBox) fallbackBox.hidden = false;
      window.location.href = `mailto:${CONFIG.EMAIL}?subject=${encSubject}&body=${encBody}`;
    });

    if (copyDraftBtn) {
      copyDraftBtn.addEventListener('click', async () => {
        if (!lastDraftText) return;
        try {
          await navigator.clipboard.writeText(lastDraftText);
          copyDraftBtn.textContent = cfg.copiedDraftLabel;
          setTimeout(() => { copyDraftBtn.textContent = cfg.copyDraftLabel; }, 2200);
        } catch (_) {
          copyDraftBtn.textContent = CONFIG.EMAIL;
        }
      });
    }
  }

  const copyBtn = document.querySelector('[data-copy-email]');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(CONFIG.EMAIL);
        copyBtn.textContent = cfg.copiedLabel;
        setTimeout(() => { copyBtn.textContent = cfg.copyLabel; }, 2200);
      } catch (_) {
        copyBtn.textContent = CONFIG.EMAIL;
      }
    });
  }
})();
