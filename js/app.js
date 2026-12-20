/* Tensor Solutions S.A.S. — Shared Interactive Controller */
(() => {
  'use strict';

  const EMAIL = 'tensorsolutionssas@gmail.com';
  const PAGE_SPECS = {
    es: {
      defaultTab: 'erp',
      specs: {
        erp: [
          { cls: '', label: ['01 ENTRADA', 'PDF / XML DIAN'], title: 'Factura de proveedor adjunta por correo', code: 'proveedor: "Distribuidora XYZ" · total_bruto: 2.450.000' },
          { cls: '', label: ['02 VALIDACIÓN', 'PYTHON + JSON'], title: 'Cruce aritmético y dígito de verificación', code: '{ nit: "900123456-1", iva_19: 465500, retefuente: 61250, ok: true }' },
          { cls: 'verified', label: ['03 SALIDA ERP', 'SIIGO / ALEGRA'], title: 'Causación contable lista sin digitación manual', code: 'POST /v1/purchases -> 201 Created · Doc #FC-4821' }
        ],
        cartera: [
          { cls: '', label: ['01 HISTÓRICO', 'BASE 6–12 MESES'], title: 'Cotizaciones abiertas y cartera vencida', code: 'registros_elegibles: 142 · filtro: "opt-out=false"' },
          { cls: '', label: ['02 SECUENCIA', 'LEY 2300 BOGOTÁ'], title: 'Envío por plantilla aprobada (lun–vie 7–19 h)', code: 'estado: "enviado" · ventana_legal: "America/Bogota"' },
          { cls: 'verified', label: ['03 ESCALAMIENTO', 'CRM + ASESOR'], title: 'Alerta al vendedor apenas responde el cliente', code: 'handoff: true · resumen_contexto -> asesor asignado' }
        ],
        wa: [
          { cls: '', label: ['01 CANAL', 'API OFICIAL META'], title: 'Consulta entrante fuera de horario (8:42 p. m.)', code: 'cliente: "¿Tienen valoración mañana en la tarde?"' },
          { cls: '', label: ['02 MOTOR', 'AGENDA EN VIVO'], title: 'Consulta de disponibilidad real y pase a humano', code: 'slots: ["15:00", "16:30"] · trigger_humano: ["asesor","queja"]' },
          { cls: 'verified', label: ['03 RESERVA', 'GOOGLE CALENDAR'], title: 'Cita confirmada + recordatorio automático 3 h antes', code: 'event_status: "confirmed" · ley_1581: "consentimiento_ok"' }
        ]
      },
      mailSubjectPrefix: 'Diagnóstico Tensor Solutions: ',
      mailBody: (name, topic, msg) =>
        `Hola equipo de Tensor Solutions,\n\nNombre / Empresa: ${name}\nInterés: ${topic}\nContexto: ${msg || 'Por definir'}\n`,
      copiedLabel: 'Correo copiado',
      copyLabel: 'Copiar correo'
    },
    en: {
      defaultTab: 'rls',
      specs: {
        rls: [
          { cls: '', label: ['01 PROTOTYPE RISK', 'EXPOSED DATA'], title: 'Public table reads & client-side keys', code: 'SELECT * FROM invoices; -- missing tenant_id = auth.uid() policy' },
          { cls: '', label: ['02 HARDENING', 'POSTGRES + RLS'], title: 'Strict row policies & server boundaries', code: 'CREATE POLICY tenant_iso ON invoices USING (org_id = jwt_org());' },
          { cls: 'verified', label: ['03 VERIFIED', 'CI SMOKE CHECK'], title: 'Cross-tenant access tests pass in CI', code: 'PASS rls_isolation_spec (0 leaks, 14/14 assertions green)' }
        ],
        stripe: [
          { cls: '', label: ['01 PROTOTYPE RISK', 'RACE CONDITION'], title: 'Duplicate credits on webhook retries', code: 'POST /api/stripe -> 500 timeout -> credits added twice' },
          { cls: '', label: ['02 HARDENING', 'IDEMPOTENCY'], title: 'Signed events + transactional ledger lock', code: 'INSERT INTO stripe_events(id) ON CONFLICT DO NOTHING;' },
          { cls: 'verified', label: ['03 VERIFIED', 'RECONCILED'], title: 'Checkout, upgrade & cancel stay in sync', code: 'PASS stripe_webhook_replay -> 200 OK (idempotent)' }
        ],
        llm: [
          { cls: '', label: ['01 PROTOTYPE RISK', 'UNBOUNDED CALLS'], title: 'Broken JSON & runaway token bills', code: 'SyntaxError: Unexpected token in LLM response (no schema check)' },
          { cls: '', label: ['02 HARDENING', 'SCHEMA + CAPS'], title: 'Pydantic/Zod validation + cached prompts', code: 'OutputSchema.parse(res) · max_tokens=800 · fallback_model=ready' },
          { cls: 'verified', label: ['03 VERIFIED', 'EVAL SUITE'], title: 'Deterministic regression suite before deploy', code: 'PASS eval_suite (48/50 cases valid JSON, latency p95: 1.4s)' }
        ]
      },
      mailSubjectPrefix: 'Sprint Inquiry: ',
      mailBody: (name, topic, msg) =>
        `Hi Tensor Solutions team,\n\nName / Company: ${name}\nSprint: ${topic}\nStack & blocker: ${msg || 'Will share on call'}\n`,
      copiedLabel: 'Copied',
      copyLabel: 'Copy email'
    }
  };

  const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
  const cfg = PAGE_SPECS[lang];

  // 1. Interactive Technical Spec Panel (with keyboard support)
  const specView = document.getElementById('spec-view');
  const tabs = Array.from(document.querySelectorAll('.spec-tab'));
  function renderSpec(key) {
    if (!specView || !cfg.specs[key]) return;
    specView.innerHTML = cfg.specs[key]
      .map(
        (s) => `
      <div class="spec-stage ${s.cls}">
        <div class="spec-label"><span>${s.label[0]}</span><span>${s.label[1]}</span></div>
        <strong>${s.title}</strong>
        <code>${s.code}</code>
      </div>`
      )
      .join('');
  }
  function selectTab(btn) {
    tabs.forEach((b) => {
      b.setAttribute('aria-selected', String(b === btn));
      b.setAttribute('tabindex', b === btn ? '0' : '-1');
    });
    renderSpec(btn.dataset.tab);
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
  if (tabs.length) renderSpec(cfg.defaultTab);

  // 2. ROI Calculator (Colombia ES page)
  const hoursInput = document.getElementById('hours-week');
  const ticketInput = document.getElementById('ticket-cop');
  if (hoursInput && ticketInput) {
    const hoursVal = document.getElementById('hours-val');
    const ticketVal = document.getElementById('ticket-val');
    const roiOutput = document.getElementById('roi-output');
    const fmtCOP = (n) => '$' + Math.round(n).toLocaleString('es-CO') + ' COP';

    const updateROI = () => {
      const hrs = Number(hoursInput.value);
      const ticket = Number(ticketInput.value);
      hoursVal.textContent = `${hrs} h / sem`;
      ticketVal.textContent = fmtCOP(ticket);
      roiOutput.textContent = fmtCOP(hrs * 4 * 35000 + 3 * ticket);
    };
    hoursInput.addEventListener('input', updateROI);
    ticketInput.addEventListener('input', updateROI);
    updateROI();
  }

  // 3. Topic pre-selection from pricing / solution CTAs
  const topicSelect = document.querySelector('[data-lead-topic]');
  if (topicSelect) {
    document.querySelectorAll('[data-topic]').forEach((el) => {
      el.addEventListener('click', () => {
        topicSelect.value = el.getAttribute('data-topic');
      });
    });
  }

  // 4. Lead Form mailto builder
  const form = document.querySelector('[data-lead-form]');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('[data-lead-name]').value.trim();
      const topic = topicSelect ? topicSelect.value : '';
      const msg = form.querySelector('[data-lead-msg]').value.trim();
      const subject = encodeURIComponent(cfg.mailSubjectPrefix + topic);
      const body = encodeURIComponent(cfg.mailBody(name, topic, msg));
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    });
  }

  // 5. Copy email button
  const copyBtn = document.querySelector('[data-copy-email]');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
        copyBtn.textContent = cfg.copiedLabel;
        setTimeout(() => { copyBtn.textContent = cfg.copyLabel; }, 2200);
      } catch (_) {
        copyBtn.textContent = EMAIL;
      }
    });
  }

  // 6. Register offline PWA Service Worker on HTTPS / localhost
  const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || isLocal)) {
    const swUrl = lang === 'en' ? '../sw.js' : './sw.js';
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(swUrl).catch(() => {});
    });
  }
})();
