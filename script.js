// Minimalist Developer Portfolio - Theme Toggle & Mobile Responsive Engine

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileMenu();
  initWorkflowInspector();
  initLLMPlayground();
});

// --- 1. LIGHT / NIGHT MODE TOGGLE (DESKTOP & MOBILE) ---
function initThemeToggle() {
  const themeBtns = document.querySelectorAll('.theme-toggle-btn');

  // Check saved theme preference or system preference
  const savedTheme = localStorage.getItem('portfolio-theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  let currentTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
  applyTheme(currentTheme);

  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentTheme = currentTheme === 'light' ? 'dark' : 'light';
      applyTheme(currentTheme);
      localStorage.setItem('portfolio-theme', currentTheme);
    });
  });

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeBtns.forEach(btn => {
        const iconSpan = btn.querySelector('.theme-icon');
        const textSpan = btn.querySelector('.theme-text');
        if (iconSpan) iconSpan.textContent = '☀️';
        if (textSpan) textSpan.textContent = 'Light mode';
      });
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      themeBtns.forEach(btn => {
        const iconSpan = btn.querySelector('.theme-icon');
        const textSpan = btn.querySelector('.theme-text');
        if (iconSpan) iconSpan.textContent = '🌙';
        if (textSpan) textSpan.textContent = 'Night mode';
      });
    }
  }
}

// --- 2. MOBILE MENU DRAWER ---
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-nav-drawer');

  menuBtn?.addEventListener('click', () => {
    drawer?.classList.toggle('open');
  });

  drawer?.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      drawer.classList.remove('open');
    });
  });
}

// --- 3. INTERACTIVE WORKFLOW STEP INSPECTOR ---
const workflowPayloads = {
  'rx-step-1': `{\n  "step": "Gemini Vision OCR",\n  "extracted_drug": "Amoxicillin 500mg",\n  "frequency": "TID (Three times daily)",\n  "confidence": 0.984\n}`,
  'rx-step-2': `{\n  "step": "Clinical Knowledge RAG",\n  "status": "APPROVED",\n  "contraindications": [],\n  "patient_warning": "Take with food"\n}`,
  'rx-step-3': `{\n  "step": "Urdu Audio TTS",\n  "audio_payload": "/v1/stream/urdu_rx.mp3",\n  "language": "Urdu (PK)"\n}`,

  'cv-step-1': `{\n  "source": "RTSP Camera Stream #04",\n  "fps": 30,\n  "resolution": "1920x1080"\n}`,
  'cv-step-2': `{\n  "model": "YOLOv8x + X3D",\n  "detection": "Suspicious Concealment",\n  "confidence": 0.941\n}`,
  'cv-step-3': `{\n  "action": "Security Dispatch Alert",\n  "webhook_status": 200,\n  "latency": "38ms"\n}`,

  'ref-step-1': `{\n  "claim_id": "REF-8849",\n  "order_item": "GPU Cooler",\n  "claim_price": 45.00\n}`,
  'ref-step-2': `{\n  "orchestrator": "n8n Agent",\n  "reasoning_model": "OpenAI / Gemini",\n  "rule_match": "Auto-Approve Under $50"\n}`,
  'ref-step-3': `{\n  "stripe_refund_id": "re_3M9281a942",\n  "customer_notified": true\n}`
};

function initWorkflowInspector() {
  const wfTabs = document.querySelectorAll('.wf-tab');
  const wfPipeline = document.getElementById('wf-pipeline');
  const jsonBody = document.getElementById('json-body');

  const workflows = {
    'prescription': [
      { id: 'rx-step-1', type: 'Input & OCR', title: 'Gemini Vision OCR' },
      { id: 'rx-step-2', type: 'Reasoning', title: 'Clinical RAG' },
      { id: 'rx-step-3', type: 'Output', title: 'Urdu Audio TTS' }
    ],
    'shoplifting': [
      { id: 'cv-step-1', type: 'Input', title: 'RTSP CCTV 30FPS' },
      { id: 'cv-step-2', type: 'CV Model', title: 'YOLO + X3D CNN' },
      { id: 'cv-step-3', type: 'Action', title: 'Alert Dispatch' }
    ],
    'refund': [
      { id: 'ref-step-1', type: 'Input Payload', title: 'Return Request' },
      { id: 'ref-step-2', type: 'Orchestration', title: 'n8n Policy Agent' },
      { id: 'ref-step-3', type: 'Action', title: 'Stripe Refund API' }
    ]
  };

  function renderPipeline(wfKey) {
    const steps = workflows[wfKey] || workflows['prescription'];
    let html = '';
    steps.forEach((step, idx) => {
      html += `
        <div class="wf-step ${idx === 0 ? 'active' : ''}" data-step-id="${step.id}">
          <span class="wf-step-type">${step.type}</span>
          <div class="wf-step-title">${step.title}</div>
        </div>
      `;
      if (idx < steps.length - 1) {
        html += `<div class="wf-arrow">→</div>`;
      }
    });

    if (wfPipeline) wfPipeline.innerHTML = html;
    updateJson(steps[0].id);

    document.querySelectorAll('.wf-step').forEach(stepEl => {
      stepEl.addEventListener('click', () => {
        document.querySelectorAll('.wf-step').forEach(s => s.classList.remove('active'));
        stepEl.classList.add('active');
        updateJson(stepEl.getAttribute('data-step-id'));
      });
    });
  }

  function updateJson(stepId) {
    if (workflowPayloads[stepId] && jsonBody) {
      jsonBody.textContent = workflowPayloads[stepId];
    }
  }

  wfTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      wfTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderPipeline(tab.getAttribute('data-wf'));
    });
  });

  renderPipeline('prescription');
}

// --- 4. LLM STREAMING PLAYGROUND ---
const presetStreamOutputs = {
  'pg-1': `[Gemini 1.5 Pro Flash - Clinical OCR]
Processing prescription 'sample_rx_04.png'...
✓ Extracted Drug: Amoxicillin Trihydrate 500mg
✓ Prescribed Frequency: 1 Capsule every 8 hours
✓ Clinical Safety Check: 0 Drug Interactions Found.
Synthesizing Urdu audio instructions stream... Done (142ms).`,

  'pg-2': `[n8n Autonomous Agent - Refund Resolver]
Evaluating claim #REF-8849...
Order Item: High-Performance GPU Cooler ($45.00)
Claim Reason: Item defective on arrival
Policy Rule Match: Auto-Approve Returns under $50 with verified defect.
✓ Issued Stripe Refund ID re_3M9281. Email notification sent.`,

  'pg-3': `[YOLOv8 + X3D Real-Time Video Stream Analytics]
Ingesting RTSP Feed (Camera 02 @ 30 FPS)...
Frame 1420: Bounding Box [Person: 0.98]
Frame 1425: Suspicious Motion Gesture Detected [Confidence: 0.94]
✓ Dispatched Instant Alarm Alert to Security Desk.`
};

function initLLMPlayground() {
  const presetBtns = document.querySelectorAll('.pg-preset-btn');
  const inputPrompt = document.getElementById('pg-input-prompt');
  const streamText = document.getElementById('pg-stream-text');
  const runBtn = document.getElementById('pg-run-btn');

  let isTyping = false;

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const pid = btn.getAttribute('data-pg');
      if (pid === 'pg-1' && inputPrompt) {
        inputPrompt.value = "Parse prescription scan and check drug interaction safety.";
      } else if (pid === 'pg-2' && inputPrompt) {
        inputPrompt.value = "Evaluate customer return claim for $45.00 defective product.";
      } else if (pid === 'pg-3' && inputPrompt) {
        inputPrompt.value = "Analyze RTSP surveillance stream for shoplifting concealment gestures.";
      }
    });
  });

  runBtn?.addEventListener('click', () => {
    if (isTyping || !streamText) return;
    const activePreset = document.querySelector('.pg-preset-btn.active')?.getAttribute('data-pg') || 'pg-1';
    const textToStream = presetStreamOutputs[activePreset] || presetStreamOutputs['pg-1'];

    streamText.textContent = '';
    isTyping = true;
    let idx = 0;

    const timer = setInterval(() => {
      if (idx < textToStream.length) {
        streamText.textContent += textToStream.charAt(idx);
        idx++;
      } else {
        clearInterval(timer);
        isTyping = false;
      }
    }, 15);
  });
}
