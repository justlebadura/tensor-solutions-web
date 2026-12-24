/* Tensor Solutions S.A.S. — Editorial Interactive & Motion Controller */
(() => {
  'use strict';

  // Active corporate forwarding email + optional external WhatsApp button (digits only, e.g. '573001234567')
  const CONFIG = {
    EMAIL: 'hello@besttensor.tech',
    WHATSAPP_NUMBER: '',
    HOURLY_COST_COP: 18000,
    RECOVERED_CLOSES_MONTHLY: 3,
    STARTER_MONTHLY_COP: 350000,
    SYSTEM_MONTHLY_COP: 590000
  };

  const I18N = {
    es: {
      mailSubjectPrefix: 'Diagnóstico Tensor Solutions: ',
      mailBody: (name, contact, topic, msg) =>
        `Hola equipo de Tensor Solutions,\n\nNombre / Empresa: ${name}\nContacto: ${contact || 'Responder a este correo'}\nInterés principal: ${topic}\nSituación actual: ${msg || 'Por definir en diagnóstico'}\n`,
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

  // Smooth numeric interpolation helper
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

  function syncTabIndicator(tablist, activeBtn) {
    const indicator = tablist ? tablist.querySelector('.tab-indicator') : null;
    if (!indicator || !activeBtn) return;
    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  }

  // 0. Scroll Progress, Sticky Header & Active Section Nav
  const headerEl = document.querySelector('header');
  const progressBar = document.querySelector('[data-scroll-progress]');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .mobile-strip a[href^="#"]'));
  const observedSections = Array.from(document.querySelectorAll('main > section[id]'));

  const updateScrollChrome = () => {
    const y = window.scrollY || 0;
    if (headerEl) headerEl.classList.toggle('is-scrolled', y > 16);
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
  };
  window.addEventListener('scroll', updateScrollChrome, { passive: true });
  updateScrollChrome();

  if ('IntersectionObserver' in window && observedSections.length && navAnchors.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = '#' + entry.target.id;
          navAnchors.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
        });
      },
      { rootMargin: '-30% 0px -58% 0px', threshold: 0 }
    );
    observedSections.forEach((s) => navObserver.observe(s));
  }

  // Progressive Scroll Reveal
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
      { rootMargin: '0px 0px -5% 0px', threshold: 0.06 }
    );
    revealNodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        node.classList.add('is-visible');
      } else {
        revealObs.observe(node);
      }
    });
  }

  // 0b. Scroll-Scrubbed Word-by-Word Manifesto Reveal & Subtle Organic Parallax
  const wordRevealEls = Array.from(document.querySelectorAll('[data-word-reveal]'));
  const wordGroups = wordRevealEls.map((el) => {
    const words = [];
    const wrapTextNode = (textNode, extraClass) => {
      const parts = textNode.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const span = document.createElement('span');
          span.className = extraClass ? `w ${extraClass}` : 'w';
          span.textContent = part;
          if (prefersReducedMotion) span.classList.add('is-lit');
          words.push(span);
          frag.appendChild(span);
        }
      });
      return frag;
    };
    Array.from(el.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.replaceWith(wrapTextNode(node, ''));
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const cls = node.classList.contains('is-accent') ? 'is-accent' : '';
        node.replaceWith(wrapTextNode(node, cls));
      }
    });
    return { el, words };
  });

  const parallaxLayers = prefersReducedMotion
    ? []
    : Array.from(document.querySelectorAll('.art-bg-layer'));

  if (!prefersReducedMotion && (wordGroups.length || parallaxLayers.length)) {
    let rafPending = false;
    const syncScrollMotion = () => {
      rafPending = false;
      const vh = window.innerHeight || 800;

      wordGroups.forEach(({ el, words }) => {
        if (!words.length) return;
        const rect = el.getBoundingClientRect();
        const start = vh * 0.90;
        const end = vh * 0.34;
        const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
        const litCount = Math.round(progress * words.length);
        for (let i = 0; i < words.length; i += 1) {
          words[i].classList.toggle('is-lit', i < litCount);
        }
      });

      parallaxLayers.forEach((layer) => {
        const host = layer.parentElement;
        if (!host) return;
        const rect = host.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const py = Math.max(-22, Math.min(22, centerOffset * -28));
        layer.style.setProperty('--py', `${py.toFixed(1)}px`);
      });
    };

    const scheduleMotion = () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(syncScrollMotion);
    };
    window.addEventListener('scroll', scheduleMotion, { passive: true });
    window.addEventListener('resize', scheduleMotion, { passive: true });
    syncScrollMotion();
  }

  // 1. Interactive 01-05 Products / Services Showcase Tabs
  const showcaseTabs = Array.from(document.querySelectorAll('[data-showcase-tab]'));
  const showcasePanels = Array.from(document.querySelectorAll('[data-showcase-panel]'));
  showcaseTabs.forEach((btn, idx) => {
    const activate = (targetBtn) => {
      const key = targetBtn.getAttribute('data-showcase-tab');
      showcaseTabs.forEach((b) => {
        const active = b === targetBtn;
        b.setAttribute('aria-selected', String(active));
        b.setAttribute('tabindex', active ? '0' : '-1');
      });
      showcasePanels.forEach((p) => {
        p.hidden = p.getAttribute('data-showcase-panel') !== key;
      });
    };
    btn.addEventListener('click', () => activate(btn));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next = showcaseTabs[(idx + (e.key === 'ArrowDown' ? 1 : -1) + showcaseTabs.length) % showcaseTabs.length];
        activate(next);
        next.focus();
      }
    });
  });

  // 2. Claura Interactive FAQ Accordion (+ rotating 45deg to ×)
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

  // 3. ROI Calculator (Tensor Carbon -> Quantum Emerald Slider Track)
  const hoursInput = document.getElementById('hours-week');
  const ticketInput = document.getElementById('ticket-cop');
  const paintRangeTrack = (input) => {
    const min = Number(input.min) || 0;
    const max = Number(input.max) || 100;
    const val = Number(input.value) || 0;
    const pct = ((val - min) / (max - min)) * 100;
    input.style.background = `linear-gradient(to right, #090B0E 0%, #00C896 ${pct}%, #E8EEEC ${pct}%, #E8EEEC 100%)`;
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
      paintRangeTrack(hoursInput);
      paintRangeTrack(ticketInput);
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

  // 4. Claura Radio Pill Chips + CTA Topic Pre-Selection + External wa.me Hook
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

  // 5. Contact Form mailto + Gmail Web & Copy-Message Fallback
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
      const msg = form.querySelector('[data-lead-msg]').value.trim();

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

  // 6. Copy Email Button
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

  // 7. Interactive Frosted-Glass Live Workbench Demos
  const demoTablist = document.querySelector('.demo-tabs');
  const demoTabs = Array.from(document.querySelectorAll('[data-demo-tab]'));
  const demoPanels = Array.from(document.querySelectorAll('[data-demo-panel]'));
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
      syncTabIndicator(demoTablist, btn);
    });
  });

  const syncDemoIndicator = () => {
    const activeDemo = demoTabs.find((b) => b.getAttribute('aria-selected') === 'true');
    if (activeDemo) syncTabIndicator(demoTablist, activeDemo);
  };
  window.addEventListener('resize', syncDemoIndicator, { passive: true });
  requestAnimationFrame(syncDemoIndicator);

  // Demo 1: Sequential Deterministic Scan Choreography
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
        }, idx * 180);

        setTimeout(() => {
          if (token !== runToken) return;
          finalizeRow(tr);
          if (idx === rows.length - 1) {
            bindApproveButton();
            reconcileSummary.innerHTML =
              '<strong>Resultado (0,4 s):</strong> 3 de 4 movimientos cuadrados automáticamente ($8.050.000 COP, incluyendo pago agrupado de 2 facturas). <strong>1 excepción real</strong> aislada por comisión Wompi (-$14.200 COP) lista para aprobar.';
          }
        }, idx * 180 + 150);
      });
    });

    resetReconcileBtn.addEventListener('click', resetReconcile);
  }

  // Demo 2: Interactive B2B Quoter + Smooth Number Roll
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
})();
