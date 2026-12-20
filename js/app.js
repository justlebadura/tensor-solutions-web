/* Tensor Solutions S.A.S. — Shared Interactive Controller */
(() => {
  'use strict';

  const EMAIL = 'tensorsolutionssas@gmail.com';
  const PAGE_OUTCOMES = {
    es: {
      defaultTab: 'facturas',
      tabs: {
        facturas: [
          {
            cls: 'before',
            label: ['HOY EN TU EMPRESA', 'TRABAJO MANUAL'],
            title: 'Horas enteras digitando facturas de proveedores',
            text: 'Tu equipo copia a mano cada soporte en Siigo o Alegra, corrige errores de cierre y pierde días valiosos cada mes.'
          },
          {
            cls: 'verified',
            label: ['EN 7 DÍAS CON TENSOR', 'OPERACIÓN AUTOMÁTICA'],
            title: 'Tus facturas quedan causadas solas y cuadradas',
            text: 'Cada factura que llega entra directo a tu contabilidad revisada, para que tu equipo se enfoque en analizar y cobrar.',
            impact: 'Resultado: horas administrativas libres cada semana'
          }
        ],
        cartera: [
          {
            cls: 'before',
            label: ['HOY EN TU EMPRESA', 'DINERO QUIETO'],
            title: 'Cotizaciones enviadas y saldos pendientes sin seguimiento',
            text: 'Cientos de clientes que ya pidieron precio quedan olvidados porque tu equipo comercial no alcanza a escribirles uno por uno.'
          },
          {
            cls: 'verified',
            label: ['EN 7 DÍAS CON TENSOR', 'CAJA RECUPERADA'],
            title: 'Reactivación continua y aviso inmediato a tus vendedores',
            text: 'Retomamos tu base de los últimos 6 a 12 meses y le avisamos a tu asesor justo cuando el cliente responde listo para cerrar.',
            impact: 'Pago alineado a caja: inicial + porcentaje sobre lo recuperado'
          }
        ],
        ventas: [
          {
            cls: 'before',
            label: ['HOY EN TU EMPRESA', 'VENTAS PERDIDAS'],
            title: 'Mensajes sin respuesta después de las 7 p. m.',
            text: 'Quien pregunta por WhatsApp fuera de horario busca una respuesta rápida. Si contestas al otro día, ya agendó con tu competencia.'
          },
          {
            cls: 'verified',
            label: ['EN 7 DÍAS CON TENSOR', 'AGENDA LLENA 24/7'],
            title: 'Respuestas en segundos y citas confirmadas en tu calendario',
            text: 'Cada interesado recibe tus precios reales, agenda su horario al instante y pasa a una persona apenas pide hablar con un asesor.',
            impact: 'Resultado: amanece con citas confirmadas sin contratar otro turno'
          }
        ]
      },
      mailSubjectPrefix: 'Diagnóstico Tensor Solutions: ',
      mailBody: (name, topic, msg) =>
        `Hola equipo de Tensor Solutions,\n\nNombre / Empresa: ${name}\nPrioridad: ${topic}\nSituación actual: ${msg || 'Por definir en diagnóstico'}\n`,
      copiedLabel: 'Correo copiado',
      copyLabel: 'Copiar correo'
    },
    en: {
      defaultTab: 'launch',
      tabs: {
        launch: [
          {
            cls: 'before',
            label: ['TODAY', 'STUCK IN PROTOTYPE'],
            title: 'Your MVP works in demos, breaks with real users',
            text: 'Customers hit random errors, accounts see the wrong data, and every small edit breaks another screen.'
          },
          {
            cls: 'verified',
            label: ['AFTER 7 DAYS', 'READY FOR PAYING USERS'],
            title: 'Stable app you can onboard customers to with confidence',
            text: 'We fix the fragile parts inside your own repository so your team can ship features instead of fighting fires.',
            impact: 'Fixed 7-day delivery + 14-day bug-fix warranty'
          }
        ],
        billing: [
          {
            cls: 'before',
            label: ['TODAY', 'REVENUE LEAKS'],
            title: 'Payments succeed, user access stays out of sync',
            text: 'Failed upgrades, double credits, and manual support tickets slow down growth every time someone subscribes or cancels.'
          },
          {
            cls: 'verified',
            label: ['AFTER 7 DAYS', 'RELIABLE BILLING'],
            title: 'Checkout, upgrades, and cancellations work automatically',
            text: 'Subscriptions and account permissions stay accurate around the clock so you collect revenue without manual fixes.',
            impact: 'Tested end-to-end before go-live'
          }
        ],
        ai: [
          {
            cls: 'before',
            label: ['TODAY', 'UNPREDICTABLE AI'],
            title: 'Inconsistent answers and surprise monthly API bills',
            text: 'Your AI feature stalls under real traffic, returns messy outputs, and costs more every time usage grows.'
          },
          {
            cls: 'verified',
            label: ['AFTER 10–14 DAYS', 'PREDICTABLE AI FEATURE'],
            title: 'Fast, consistent outputs with capped operating costs',
            text: 'Your product delivers reliable results at predictable cost, with clear documentation and 100% code ownership.',
            impact: 'Direct UTC-5 engineering handoff to your team'
          }
        ]
      },
      mailSubjectPrefix: 'Sprint Inquiry: ',
      mailBody: (name, topic, msg) =>
        `Hi Tensor Solutions team,\n\nName / Company: ${name}\nSelected sprint: ${topic}\nWhat is blocking launch: ${msg || 'Will share details'}\n`,
      copiedLabel: 'Copied',
      copyLabel: 'Copy email'
    }
  };

  const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
  const cfg = PAGE_OUTCOMES[lang];

  // 1. Before / After Outcome Tabs
  const specView = document.getElementById('spec-view');
  const tabs = Array.from(document.querySelectorAll('.spec-tab'));
  function renderOutcome(key) {
    if (!specView || !cfg.tabs[key]) return;
    specView.innerHTML = cfg.tabs[key]
      .map(
        (s) => `
      <div class="spec-stage ${s.cls}">
        <div class="spec-label"><span>${s.label[0]}</span><span>${s.label[1]}</span></div>
        <strong>${s.title}</strong>
        <p>${s.text}</p>
        ${s.impact ? `<div class="spec-impact">${s.impact}</div>` : ''}
      </div>`
      )
      .join('');
  }
  function selectTab(btn) {
    tabs.forEach((b) => {
      b.setAttribute('aria-selected', String(b === btn));
      b.setAttribute('tabindex', b === btn ? '0' : '-1');
    });
    renderOutcome(btn.dataset.tab);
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
  if (tabs.length) renderOutcome(cfg.defaultTab);

  // 2. ROI Estimator (Colombia ES page)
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

  // 3. Topic pre-selection from CTAs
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
})();
