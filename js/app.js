/* Tensor Solutions S.A.S. — Shared Interactive & Motion Controller */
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
        `Hola equipo de Tensor Solutions,\n\nNombre / Empresa: ${name}\nContacto: ${contact || 'Responder a este correo'}\nPrioridad: ${topic}\nSituación actual: ${msg || 'Por definir en diagnóstico'}\n`,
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

  // Helper: smooth numeric counter interpolation (instant when reduced-motion)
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

  // Helper: sliding tab underline indicator
  function syncTabIndicator(tablist, activeBtn) {
    const indicator = tablist ? tablist.querySelector('.tab-indicator') : null;
    if (!indicator || !activeBtn) return;
    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  }

  // 0. Scroll Progress Hairline, Sticky Header Elevation & Active Nav Spy
  const headerEl = document.querySelector('header');
  const progressBar = document.querySelector('[data-scroll-progress]');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"], .mobile-strip a[href^="#"]'));
  const observedSections = Array.from(document.querySelectorAll('main > section[id]'));

  const updateScrollChrome = () => {
    const y = window.scrollY || 0;
    if (headerEl) headerEl.classList.toggle('is-scrolled', y > 12);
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
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );
    observedSections.forEach((s) => navObserver.observe(s));
  }

  // Progressive Scroll-Reveal Choreography (capped stagger, safe fallback)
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
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    );
    revealNodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        node.classList.add('is-visible');
      } else {
        revealObs.observe(node);
      }
    });
  }

  // 1. Hero Before / After Outcome Tabs + Sliding Indicator
  const specTablist = document.querySelector('.spec-tabs');
  const tabs = Array.from(document.querySelectorAll('.spec-tab'));
  const panels = Array.from(document.querySelectorAll('[data-panel]'));
  function selectTab(btn) {
    const target = btn.dataset.tab;
    tabs.forEach((b) => {
      const active = b === btn;
      b.setAttribute('aria-selected', String(active));
      b.setAttribute('tabindex', active ? '0' : '-1');
    });
    panels.forEach((p) => {
      p.hidden = p.dataset.panel !== target;
    });
    syncTabIndicator(specTablist, btn);
  }
  tabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => selectTab(btn));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        selectTab(next);
        next.focus();
      }
    });
  });

  // 2. ROI Estimator with Dynamic Emerald Slider Track Fill & Number Roll
  const hoursInput = document.getElementById('hours-week');
  const ticketInput = document.getElementById('ticket-cop');
  const paintRangeTrack = (input) => {
    const min = Number(input.min) || 0;
    const max = Number(input.max) || 100;
    const val = Number(input.value) || 0;
    const pct = ((val - min) / (max - min)) * 100;
    input.style.background = `linear-gradient(to right, #007A5B 0%, #00C896 ${pct}%, #CBD5E1 ${pct}%, #CBD5E1 100%)`;
  };
  if (hoursInput && ticketInput) {
    const hoursVal = document.getElementById('hours-val');
    const ticketVal = document.getElementById('ticket-val');
    const roiOutput = document.getElementById('roi-output');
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
      if (roiPayback) {
        const multStarter = (monthlyImpact / CONFIG.STARTER_MONTHLY_COP).toFixed(1).replace('.', ',');
        const multSystem = (monthlyImpact / CONFIG.SYSTEM_MONTHLY_COP).toFixed(1).replace('.', ',');
        roiPayback.textContent = `Equivale a ${multStarter}× Arranque Rápido ($350k/mes) o ${multSystem}× Sistema Operativo ($590k/mes).`;
      }
    };
    hoursInput.addEventListener('input', () => updateROI(false));
    ticketInput.addEventListener('input', () => updateROI(false));
    updateROI(true);
  }

  // 3. Topic Pre-Selection from CTAs + External wa.me Link Sync
  const topicSelect = document.querySelector('[data-lead-topic]');
  const waLinks = Array.from(document.querySelectorAll('[data-whatsapp-cta]'));
  const syncWhatsAppLinks = () => {
    const num = (CONFIG.WHATSAPP_NUMBER || '').replace(/\D/g, '');
    if (!num) return;
    const topic = topicSelect ? topicSelect.value : '';
    const url = `https://wa.me/${num}?text=${encodeURIComponent(cfg.waText(topic))}`;
    waLinks.forEach((a) => {
      a.href = url;
      a.hidden = false;
    });
  };
  if (topicSelect) {
    topicSelect.addEventListener('change', syncWhatsAppLinks);
    document.querySelectorAll('[data-topic]').forEach((el) => {
      el.addEventListener('click', () => {
        const val = el.getAttribute('data-topic');
        if (val) {
          topicSelect.value = val;
          syncWhatsAppLinks();
        }
      });
    });
  }
  syncWhatsAppLinks();

  // 4. Lead Form mailto + Gmail Web & Copy-Message Fallback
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
      const topic = topicSelect ? topicSelect.value : '';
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

  // 5. Copy Email Button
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

  // 6. Interactive Live Product Demos (Dark Workbench)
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

  // Sync sliding tab indicators on initial paint & resize
  const syncAllIndicators = () => {
    const activeSpec = tabs.find((b) => b.getAttribute('aria-selected') === 'true');
    if (activeSpec) syncTabIndicator(specTablist, activeSpec);
    const activeDemo = demoTabs.find((b) => b.getAttribute('aria-selected') === 'true');
    if (activeDemo) syncTabIndicator(demoTablist, activeDemo);
  };
  window.addEventListener('resize', syncAllIndicators, { passive: true });
  requestAnimationFrame(syncAllIndicators);

  // Demo 1: Sequential Deterministic Scan Choreography (interrupt-safe)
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

  // Demo 2: Interactive B2B Quoter + Smooth Number Roll & Pulse Feedback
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
