(() => {
  const API_BASE =
    window.SOA_API_BASE ||
    (window.location.port === '8080' ? '' : 'http://localhost:8080');

  function apiUrl(path) {
    if (/^https?:\/\//i.test(path)) return path;
    return `${API_BASE}${path}`;
  }

  const PAGE_META = {
    overview: {
      title: 'Kiến trúc & Luồng tương tác Dịch vụ',
      subtitle: 'Quan sát trực tiếp chu trình Register – Find – Bind & Execute và nhật ký thông điệp'
    },
    provider: {
      title: 'Quản lý Nhà cung cấp (Service Provider)',
      subtitle: 'Vận hành các dịch vụ thực tế, công bố dịch vụ mới và cấu hình Database / Failover / QoS'
    },
    registry: {
      title: 'Danh mục Dịch vụ (Service Registry)',
      subtitle: 'Tra cứu dịch vụ, kiểm tra hợp đồng JSON/WSDL và giám sát trạng thái Endpoint'
    },
    consumer: {
      title: 'Ứng dụng Khách (Service Consumer)',
      subtitle: 'Kết nối và gọi Thanh toán, Thông báo, Vận chuyển, Thời tiết, Hồ sơ & Đặt hàng'
    },
    workflow: {
      title: 'Điều phối Chuỗi Dịch vụ & Sổ Đơn hàng',
      subtitle: 'Ghép nhiều dịch vụ thành quy trình liên hoàn (Orchestration) và theo dõi đơn hàng trên MySQL'
    },
    faultlab: {
      title: 'Giả lập Sự cố & Phục hồi Hệ thống',
      subtitle: 'Kiểm thử các tình huống lỗi vận hành thực tế và đối chiếu giải pháp khắc phục'
    },
    database: {
      title: 'Cơ sở dữ liệu MySQL (soa_service_hub)',
      subtitle: 'Quản lý dữ liệu thực trên MySQL Workbench: Sinh viên, Kho hàng, Thanh toán, Vận đơn, Thông báo & Đơn hàng'
    }
  };

  const ROLE_CONFIG = {
    PROVIDER: {
      code: 'PROVIDER',
      name: 'Nhà cung cấp dịch vụ',
      defaultTab: 'provider',
      demoUsername: 'provider',
      heroTitle: 'Không gian Nhà cung cấp dịch vụ (Service Provider)',
      heroDesc: 'Vận hành 7 dịch vụ lõi, mở rộng dịch vụ mới, chuyển đổi Database SQL/NoSQL và cấu hình Node dự phòng.',
      actions: [
        { label: '⚙ Quản lý Dịch vụ', tab: 'provider', cls: 'btn-primary' },
        { label: '🗄 Cơ sở dữ liệu MySQL', tab: 'database', cls: 'btn-outline' },
        { label: '⛓ Điều phối & Đơn hàng', tab: 'workflow', cls: 'btn-outline' },
        { label: '◫ Danh mục Dịch vụ', tab: 'registry', cls: 'btn-outline' }
      ]
    },
    REGISTRY: {
      code: 'REGISTRY',
      name: 'Quản trị Danh mục',
      defaultTab: 'registry',
      demoUsername: 'registry',
      heroTitle: 'Không gian Quản trị Danh mục (Service Registry)',
      heroDesc: 'Tra cứu dịch vụ, kiểm tra hợp đồng JSON/WSDL, đồng bộ Endpoint lỗi thời và chạy Health Probe.',
      actions: [
        { label: '◫ Danh mục & Hợp đồng', tab: 'registry', cls: 'btn-secondary' },
        { label: '🗄 Cơ sở dữ liệu MySQL', tab: 'database', cls: 'btn-outline' },
        { label: '⛓ Điều phối & Đơn hàng', tab: 'workflow', cls: 'btn-outline' },
        { label: '◈ Theo dõi Register/Find', tab: 'overview', cls: 'btn-outline' }
      ]
    },
    CONSUMER: {
      code: 'CONSUMER',
      name: 'Ứng dụng Khách',
      defaultTab: 'consumer',
      demoUsername: 'consumer',
      heroTitle: 'Không gian Ứng dụng Khách (Service Consumer)',
      heroDesc: 'Gọi trực tiếp các dịch vụ Thanh toán VNPay/MoMo, Thông báo Email/SMS, Vận chuyển GHN/GHTK, Thời tiết & Đặt hàng.',
      actions: [
        { label: '⚡ Gọi dịch vụ ngay', tab: 'consumer', cls: 'btn-accent' },
        { label: '⛓ Điều phối & Đơn hàng', tab: 'workflow', cls: 'btn-outline' },
        { label: '◫ Tra cứu Registry', tab: 'registry', cls: 'btn-outline' },
        { label: '◈ Luồng dịch vụ', tab: 'overview', cls: 'btn-outline' }
      ]
    },
    GOVERNANCE: {
      code: 'OPERATIONS',
      name: 'Giám sát & Kiểm thử',
      defaultTab: 'faultlab',
      demoUsername: 'tester',
      heroTitle: 'Không gian Giám sát & Kiểm thử Hệ thống (Operations & QA)',
      heroDesc: 'Thực nghiệm 6 tình huống sự cố thực tế, theo dõi biểu đồ độ trễ SLA và Live Trace toàn hệ thống.',
      actions: [
        { label: '🛡 Giả lập Sự cố', tab: 'faultlab', cls: 'btn-primary' },
        { label: '🗄 Cơ sở dữ liệu MySQL', tab: 'database', cls: 'btn-outline' },
        { label: '⛓ Điều phối & Đơn hàng', tab: 'workflow', cls: 'btn-outline' },
        { label: '⚙ Điều khiển Provider', tab: 'provider', cls: 'btn-outline' }
      ]
    }
  };

  const state = {
    studioToken: localStorage.getItem('soa_studio_token') || null,
    currentUser: null,
    selectedAuthRole: 'PROVIDER',
    authMode: 'login', // 'login' | 'register'
    services: [],
    providerConfig: {},
    inventory: [],
    orders: [],
    serviceStats: {},
    activeTokensCount: 0,
    dbSummary: null,
    activeDbTable: 'students',
    dbSearch: '',
    highlightTrackingCode: null,
    modalServiceId: null,
    logs: [],
    logFilter: 'ALL',
    logSearch: '',
    traceViewMode: 'table', // 'table' | 'sequence'
    regFilter: 'ALL',
    selectedContractId: null,
    contractMode: 'json',
    token: null,
    tokenUser: null,
    boundService: null,
    backendOnline: false,
    lastCurl: '',
    lastResponseText: '',
    history: [],
    autoRefreshTimer: null,
    tourRunning: false
  };

  const MAX_STOCK = { SP01: 10, SP02: 5, SP03: 15 };

  // =========================================================================
  // 1. THEME, TOASTS & NAVIGATION
  // =========================================================================
  const rootEl = document.documentElement;
  const themeIconEl = document.getElementById('theme-icon');
  const themeLabelEl = document.getElementById('theme-label');

  function applyTheme(theme) {
    rootEl.setAttribute('data-theme', theme);
    localStorage.setItem('soa_theme', theme);
    if (themeIconEl) themeIconEl.textContent = theme === 'dark' ? '☀️' : '🌙';
    if (themeLabelEl) themeLabelEl.textContent = theme === 'dark' ? 'Sáng' : 'Tối';
    const authIcon = document.getElementById('auth-theme-icon');
    if (authIcon) authIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  applyTheme(localStorage.getItem('soa_theme') || 'light');

  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
  document.getElementById('btn-auth-theme-toggle').addEventListener('click', () => {
    const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  const navBtns = document.querySelectorAll('.nav-item[data-tab]');
  const tabPanels = document.querySelectorAll('.tab-panel');

  function switchTab(tabId) {
    navBtns.forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
    tabPanels.forEach((p) => p.classList.toggle('active', p.id === `tab-${tabId}`));
    const meta = PAGE_META[tabId];
    if (meta) {
      document.getElementById('page-title').textContent = meta.title;
      document.getElementById('page-subtitle').textContent = meta.subtitle;
    }
    document.querySelector('.workspace-content')?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  async function apiJson(url, options = {}) {
    try {
      const res = await fetch(apiUrl(url), options);
      const text = await res.text();
      let data = null;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
      return { ok: res.ok, status: res.status, data, rawText: text };
    } catch (err) {
      return { ok: false, status: 0, data: { error: err.message }, rawText: '', networkError: true };
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function statusBadge(status) {
    if (status === 'UP') return '<span class="badge badge-green">UP</span>';
    if (status === 'DEGRADED') return '<span class="badge badge-amber">DEGRADED (Failover)</span>';
    if (status === 'DOWN') return '<span class="badge badge-red">DOWN</span>';
    return `<span class="badge">${escapeHtml(status)}</span>`;
  }

  function logBadge(stepType) {
    const map = {
      REGISTER: 'badge-blue',
      FIND: 'badge-purple',
      BIND_EXECUTE: 'badge-green',
      AUTH: 'badge-amber',
      FAILOVER: 'badge-amber',
      COMPENSATION: 'badge-purple',
      ERROR: 'badge-red'
    };
    return `<span class="badge ${map[stepType] || ''}">${escapeHtml(stepType)}</span>`;
  }

  function updateTokenUI() {
    const pill = document.getElementById('global-auth-pill');
    const tokenDisplay = document.getElementById('consumer-token-display');
    if (state.token) {
      pill.className = 'pill pill-ok';
      pill.textContent = `Token: ${state.tokenUser?.username || 'consumer'} (${state.tokenUser?.role || 'CONSUMER'})`;
      tokenDisplay.textContent = state.token;
    } else {
      pill.className = 'pill pill-warn';
      pill.textContent = 'Chưa có Token xác thực';
      tokenDisplay.textContent = 'Chưa có token (Chọn tài khoản bên cạnh để đăng nhập nhanh)';
    }
  }

  function setBackendHealthUI(online, detail = '') {
    state.backendOnline = online;
    const pill = document.getElementById('global-backend-pill');
    const text = document.getElementById('backend-status-text');
    const banner = document.getElementById('backend-offline-banner');
    const authPill = document.getElementById('auth-backend-pill');
    const authText = document.getElementById('auth-backend-text');
    if (online) {
      pill.className = 'pill pill-online';
      text.textContent = detail || 'Spring Boot 3 (:8080)';
      banner.classList.add('hidden');
      if (authPill && authText) {
        authPill.className = 'pill pill-online';
        authText.textContent = detail || 'Spring Boot 3 Online (:8080)';
      }
    } else {
      pill.className = 'pill pill-offline';
      text.textContent = 'Backend Offline (:8080)';
      banner.classList.remove('hidden');
      if (authPill && authText) {
        authPill.className = 'pill pill-offline';
        authText.textContent = 'Chưa kết nối Spring Boot (:8080)';
      }
    }
  }

  // =========================================================================
  // 2. REFRESH SYSTEM STATE & LOGS
  // =========================================================================
  async function refreshAll() {
    const [healthRes, provRes, logsRes, dbRes] = await Promise.all([
      apiJson('/api/provider/health'),
      apiJson('/api/provider/state'),
      apiJson('/api/logs'),
      apiJson('/api/data/summary')
    ]);

    if (healthRes.networkError || provRes.networkError) {
      setBackendHealthUI(false);
      return false;
    }

    const fw = healthRes.ok && healthRes.data?.framework ? healthRes.data.framework : 'Spring Boot 3';
    setBackendHealthUI(true, `${fw} Online (:8080)`);

    if (provRes.ok) {
      state.services = provRes.data.services || [];
      state.providerConfig = provRes.data.providerConfig || {};
      state.inventory = provRes.data.inventory || [];
      state.orders = provRes.data.orders || [];
      state.serviceStats = provRes.data.serviceStats || {};
      state.activeTokensCount = provRes.data.activeTokensCount ?? 0;
    }
    if (logsRes.ok) {
      state.logs = logsRes.data.logs || [];
    }
    if (dbRes.ok) {
      state.dbSummary = dbRes.data || null;
    }

    renderOverview();
    renderProvider();
    renderRegistry(document.getElementById('registry-search-input').value);
    renderConsumerSelect();
    syncConsumerDynamicOptions();
    renderOrdersLedger();
    renderDatabaseTab();
    renderLogs();
    updateTokenUI();
    return true;
  }

  document.getElementById('btn-retry-backend').addEventListener('click', async () => {
    const ok = await refreshAll();
    showToast(ok ? 'Đã kết nối lại với Spring Boot Backend!' : 'Chưa kết nối được tới cổng 8080.', ok ? 'success' : 'error');
  });

  // =========================================================================
  // 3. OVERVIEW DIAGRAM, ANIMATED SVG PACKET, AUTO TOUR & TRACE
  // =========================================================================
  let packetAnimFrame = null;

  function animatePacket(pathId, reverse = false, packetClass = '') {
    const pathEl = document.getElementById(pathId);
    const dotEl = document.getElementById('svg-packet-dot');
    if (!pathEl || !dotEl || typeof pathEl.getTotalLength !== 'function') return;

    if (packetAnimFrame) cancelAnimationFrame(packetAnimFrame);
    dotEl.setAttribute('class', `svg-packet ${packetClass}`);
    const len = pathEl.getTotalLength();
    const duration = 520;
    const start = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const dist = reverse ? len * (1 - eased) : len * eased;
      const pt = pathEl.getPointAtLength(dist);
      dotEl.setAttribute('cx', pt.x.toFixed(1));
      dotEl.setAttribute('cy', pt.y.toFixed(1));
      if (t < 1) {
        packetAnimFrame = requestAnimationFrame(frame);
      } else {
        setTimeout(() => dotEl.classList.add('hidden'), 180);
      }
    }
    packetAnimFrame = requestAnimationFrame(frame);
  }

  function animateDiagram(step) {
    const reg = document.getElementById('node-registry');
    const con = document.getElementById('node-consumer');
    const pro = document.getElementById('node-provider');
    const fReg = document.getElementById('flow-register');
    const fFind = document.getElementById('flow-find');
    const fBind = document.getElementById('flow-bind');
    const sReg = document.getElementById('svg-path-register');
    const sFind = document.getElementById('svg-path-find');
    const sBind = document.getElementById('svg-path-bind');
    const pills = [
      document.getElementById('step-pill-1'),
      document.getElementById('step-pill-2'),
      document.getElementById('step-pill-3')
    ];

    [reg, con, pro].forEach((n) => n.classList.remove('highlight'));
    [fReg, fFind, fBind].forEach((f) => f.classList.remove('active-flow'));
    [sReg, sFind, sBind].forEach((p) => p && p.classList.remove('active-line'));
    pills.forEach((p) => p && p.classList.remove('active-step'));

    if (step === 'register') {
      pro.classList.add('highlight');
      reg.classList.add('highlight');
      fReg.classList.add('active-flow');
      if (sReg) sReg.classList.add('active-line');
      if (pills[0]) pills[0].classList.add('active-step');
      animatePacket('svg-path-register', false, '');
    } else if (step === 'find') {
      con.classList.add('highlight');
      reg.classList.add('highlight');
      fFind.classList.add('active-flow');
      if (sFind) sFind.classList.add('active-line');
      if (pills[1]) pills[1].classList.add('active-step');
      animatePacket('svg-path-find', false, 'packet-find');
    } else if (step === 'bind') {
      con.classList.add('highlight');
      pro.classList.add('highlight');
      fBind.classList.add('active-flow');
      if (sBind) sBind.classList.add('active-line');
      if (pills[2]) pills[2].classList.add('active-step');
      animatePacket('svg-path-bind', false, 'packet-bind');
    }
  }

  function renderOverview() {
    const total = state.services.length;
    const regList = state.services.filter((s) => s.registered);
    const upCount = regList.filter((s) => s.status === 'UP').length;
    document.getElementById('diag-reg-count').textContent = `${regList.length} dịch vụ đã công bố`;

    const shortLabels = {
      'auth-service': 'Auth',
      'student-service': 'Student',
      'weather-service': 'Weather',
      'order-composite-service': 'Order'
    };
    const dotsHtml = state.services.slice(0, 4).map((s) => {
      const dotCls = s.status === 'UP' ? 'dot-up' : (s.status === 'DEGRADED' ? 'dot-degraded' : 'dot-down');
      return `<span class="mini-svc-dot"><i class="${dotCls}"></i>${escapeHtml(shortLabels[s.id] || s.id)}</span>`;
    }).join('');
    document.getElementById('diag-provider-dots').innerHTML = dotsHtml || 'Auth · Student · Weather · Order';

    document.getElementById('tab-badge-registry').textContent = String(regList.length);
    document.getElementById('tab-badge-logs').textContent = String(state.logs.length);

    const svcPct = total ? Math.round((regList.length / total) * 100) : 0;
    document.getElementById('kpi-services').textContent = `${regList.length} / ${total}`;
    document.getElementById('kpi-services-bar').style.width = `${svcPct}%`;
    document.getElementById('kpi-services-sub').textContent = `${upCount} dịch vụ trạng thái UP`;

    const logsCount = state.logs.length;
    const okLogs = state.logs.filter((l) => l.statusCode < 400).length;
    const successRate = logsCount ? Math.round((okLogs / logsCount) * 100) : 100;
    const avgLatency = logsCount
      ? Math.round(state.logs.reduce((sum, l) => sum + (Number(l.latencyMs) || 0), 0) / logsCount)
      : 0;

    document.getElementById('kpi-requests').textContent = String(logsCount);
    const sBar = document.getElementById('kpi-success-bar');
    sBar.style.width = `${successRate}%`;
    sBar.className = 'kpi-progress-fill ' + (successRate >= 80 ? 'fill-green' : (successRate >= 50 ? 'fill-amber' : 'fill-red'));
    document.getElementById('kpi-requests-sub').textContent = logsCount
      ? `Thành công: ${successRate}% (${okLogs}/${logsCount})`
      : 'Chưa có giao dịch';
    document.getElementById('kpi-latency').textContent = `${avgLatency} ms`;

    const cfg = state.providerConfig;
    document.getElementById('kpi-security').textContent = cfg.authEnforced ? 'Auth ON' : 'Auth OFF';
    document.getElementById('kpi-security-sub').textContent =
      `Self-Heal: ${cfg.weatherSelfHealing ? 'Bật' : 'Tắt'} · RateLimit: ${cfg.rateLimitEnabled ? '5/10s' : 'Tắt'}`;

    renderLatencyChart();
  }

  function renderLatencyChart() {
    const wrap = document.getElementById('latency-chart-wrap');
    const slaBadge = document.getElementById('telemetry-sla-badge');
    if (!wrap) return;
    const recent = state.logs.slice(0, 14).reverse();
    if (!recent.length) {
      wrap.innerHTML = '<div class="muted">Chưa có dữ liệu đo độ trễ. Hãy gọi dịch vụ hoặc chạy Auto Tour.</div>';
      slaBadge.className = 'badge badge-green';
      slaBadge.textContent = 'SLA OK (≤ 150ms)';
      return;
    }

    const maxMs = Math.max(180, ...recent.map((l) => Number(l.latencyMs) || 0));
    const slaPx = Math.round((150 / maxMs) * 72);
    const breaches = recent.filter((l) => (Number(l.latencyMs) || 0) > 150).length;

    slaBadge.className = 'badge ' + (breaches > 0 ? 'badge-amber' : 'badge-green');
    slaBadge.textContent = breaches > 0 ? `Cảnh báo: ${breaches} vượt SLA 150ms` : 'SLA OK (≤ 150ms)';

    wrap.innerHTML = `
      <div class="latency-sla-line" style="bottom: ${22 + slaPx}px">
        <span class="latency-sla-label">SLA 150ms</span>
      </div>
      ${recent.map((l) => {
        const ms = Number(l.latencyMs) || 0;
        const h = Math.max(6, Math.round((ms / maxMs) * 72));
        const barCls = l.statusCode >= 400 ? 'bar-err' : (ms > 150 ? 'bar-warn' : 'bar-ok');
        return `<div class="latency-bar-col" data-chart-log-id="${escapeHtml(l.id)}" title="${escapeHtml(l.target)} · HTTP ${l.statusCode} · ${ms}ms">
          <div class="latency-bar-ms">${ms}</div>
          <div class="latency-bar ${barCls}" style="height: ${h}px"></div>
          <div class="latency-bar-tag">${escapeHtml(l.stepType.slice(0, 5))}</div>
        </div>`;
      }).join('')}
    `;

    wrap.querySelectorAll('[data-chart-log-id]').forEach((col) => {
      col.addEventListener('click', () => openTraceModal(col.dataset.chartLogId));
    });
  }

  function getFilteredLogs() {
    const q = state.logSearch.trim().toLowerCase();
    return state.logs.filter((l) => {
      if (state.logFilter !== 'ALL' && l.stepType !== state.logFilter) return false;
      if (!q) return true;
      return (
        (l.actor || '').toLowerCase().includes(q) ||
        (l.target || '').toLowerCase().includes(q) ||
        (l.summary || '').toLowerCase().includes(q) ||
        String(l.statusCode).includes(q)
      );
    });
  }

  function renderLogs() {
    const filtered = getFilteredLogs();
    const tbody = document.getElementById('overview-logs-tbody');
    const seqEl = document.getElementById('trace-sequence-view');
    const tableWrap = document.getElementById('trace-table-wrap');

    document.getElementById('btn-trace-table').className =
      'btn btn-xs ' + (state.traceViewMode === 'table' ? 'btn-active-choice' : 'btn-outline');
    document.getElementById('btn-trace-seq').className =
      'btn btn-xs ' + (state.traceViewMode === 'sequence' ? 'btn-active-choice' : 'btn-outline');

    if (state.traceViewMode === 'sequence') {
      tableWrap.classList.add('hidden');
      seqEl.classList.remove('hidden');
      if (!filtered.length) {
        seqEl.innerHTML = '<div class="muted">Chưa có thông điệp nào để hiển thị Sequence Flow.</div>';
        return;
      }
      seqEl.innerHTML = filtered
        .map((l) => {
          const codeClass = l.statusCode >= 400 ? 'badge-red' : 'badge-green';
          const time = new Date(l.timestamp).toLocaleTimeString('vi-VN');
          return `<div class="seq-row" data-log-id="${escapeHtml(l.id)}">
            <div class="seq-actor">${escapeHtml(l.actor)}<div class="seq-meta">${escapeHtml(time)}</div></div>
            <div class="seq-arrow-box">
              <div>${logBadge(l.stepType)} <span class="badge ${codeClass}">HTTP ${escapeHtml(l.statusCode)}</span> <span class="seq-meta">${escapeHtml(l.protocol)} · ${l.latencyMs}ms</span></div>
              <div class="seq-line"></div>
              <div class="seq-meta">${escapeHtml(l.summary)}</div>
            </div>
            <div class="seq-target"><code>${escapeHtml(l.target)}</code></div>
          </div>`;
        })
        .join('');
      seqEl.querySelectorAll('.seq-row[data-log-id]').forEach((row) => {
        row.addEventListener('click', () => openTraceModal(row.dataset.logId));
      });
      return;
    }

    tableWrap.classList.remove('hidden');
    seqEl.classList.add('hidden');
    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="muted">Không có thông điệp nào khớp bộ lọc. Hãy thao tác ở các tab để xem log trực tiếp.</td></tr>';
      return;
    }

    tbody.innerHTML = filtered
      .map((l) => {
        const time = new Date(l.timestamp).toLocaleTimeString('vi-VN');
        const codeClass = l.statusCode >= 400 ? 'badge-red' : 'badge-green';
        return `<tr data-log-id="${escapeHtml(l.id)}" title="Nhấn để xem chi tiết Request & Response Payload">
          <td>${escapeHtml(time)}</td>
          <td>${logBadge(l.stepType)}</td>
          <td>${escapeHtml(l.actor)}</td>
          <td><code>${escapeHtml(l.target)}</code></td>
          <td>${escapeHtml(l.protocol)}</td>
          <td><span class="badge ${codeClass}">${escapeHtml(l.statusCode)}</span> <span class="muted">${l.latencyMs}ms</span></td>
          <td>${escapeHtml(l.summary)}</td>
        </tr>`;
      })
      .join('');

    tbody.querySelectorAll('tr[data-log-id]').forEach((row) => {
      row.addEventListener('click', () => openTraceModal(row.dataset.logId));
    });
  }

  document.getElementById('btn-trace-table').addEventListener('click', () => {
    state.traceViewMode = 'table';
    renderLogs();
  });

  document.getElementById('btn-trace-seq').addEventListener('click', () => {
    state.traceViewMode = 'sequence';
    renderLogs();
  });

  document.getElementById('trace-filter-bar').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-pill');
    if (!btn) return;
    state.logFilter = btn.dataset.filter;
    document.querySelectorAll('#trace-filter-bar .filter-pill').forEach((p) => {
      p.classList.toggle('active', p.dataset.filter === state.logFilter);
    });
    renderLogs();
  });

  document.getElementById('trace-search-input').addEventListener('input', (e) => {
    state.logSearch = e.target.value;
    renderLogs();
  });

  document.getElementById('chk-auto-refresh').addEventListener('change', (e) => {
    if (e.target.checked) {
      state.autoRefreshTimer = setInterval(refreshAll, 3000);
      showToast('Đã bật tự động đồng bộ mỗi 3 giây.', 'info');
    } else {
      clearInterval(state.autoRefreshTimer);
      state.autoRefreshTimer = null;
      showToast('Đã tắt tự động đồng bộ.', 'info');
    }
  });

  document.getElementById('btn-export-logs').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soa-trace-logs-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${state.logs.length} dòng trace log ra JSON.`, 'success');
  });

  // Trace Modal
  const traceModal = document.getElementById('trace-modal');
  function openTraceModal(logId) {
    const entry = state.logs.find((l) => l.id === logId);
    if (!entry) return;
    document.getElementById('trace-modal-title').textContent = `[${entry.stepType}] ${entry.target}`;
    document.getElementById('trace-modal-meta').textContent =
      `${new Date(entry.timestamp).toLocaleString('vi-VN')} · ${entry.actor} · ${entry.protocol} · HTTP ${entry.statusCode} (${entry.latencyMs}ms)`;
    document.getElementById('trace-modal-req').textContent = JSON.stringify(entry.requestPayload ?? {}, null, 2);
    document.getElementById('trace-modal-resp').textContent = JSON.stringify(entry.responsePayload ?? {}, null, 2);
    traceModal.classList.remove('hidden');
  }

  document.getElementById('btn-close-trace-modal').addEventListener('click', () => traceModal.classList.add('hidden'));
  traceModal.addEventListener('click', (e) => {
    if (e.target === traceModal) traceModal.classList.add('hidden');
  });

  // Overview clickable diagram nodes, step pills, and KPI cards
  document.querySelectorAll('[data-diagram-nav]').forEach((node) => {
    node.addEventListener('click', () => {
      const target = node.dataset.diagramNav;
      if (target === 'provider') {
        const role = state.currentUser?.role || 'CONSUMER';
        if (role === 'PROVIDER' || role === 'GOVERNANCE') {
          switchTab('provider');
        } else {
          switchTab('registry');
          showToast('Đã chuyển tới Danh mục Dịch vụ của Provider.', 'info');
        }
        return;
      }
      switchTab(target);
    });
  });

  document.getElementById('step-pill-1')?.addEventListener('click', runStep1Register);
  document.getElementById('flow-register')?.addEventListener('click', runStep1Register);
  document.getElementById('step-pill-2')?.addEventListener('click', runStep2Find);
  document.getElementById('flow-find')?.addEventListener('click', runStep2Find);
  document.getElementById('step-pill-3')?.addEventListener('click', runStep3BindExecute);
  document.getElementById('flow-bind')?.addEventListener('click', runStep3BindExecute);

  document.querySelectorAll('[data-kpi-nav]').forEach((card) => {
    card.addEventListener('click', () => {
      const target = card.dataset.kpiNav;
      if (target === 'registry') {
        switchTab('registry');
      } else if (target === 'trace') {
        document.getElementById('trace-filter-bar')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (target === 'latency') {
        document.getElementById('latency-chart-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (target === 'security') {
        const role = state.currentUser?.role || 'CONSUMER';
        if (role === 'GOVERNANCE') switchTab('faultlab');
        else if (role === 'PROVIDER') switchTab('provider');
        else switchTab('registry');
      }
    });
  });

  async function runStep1Register() {
    animateDiagram('register');
    const res = await apiJson('/api/registry/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: 'weather-service', status: 'UP' })
    });
    document.getElementById('diagram-status-box').innerHTML =
      `<strong>Bước 1 (Register):</strong> Service Provider vừa công bố/cập nhật hợp đồng <code>weather-service</code> lên Service Registry (HTTP ${res.status}).`;
    await refreshAll();
  }

  async function runStep2Find() {
    animateDiagram('find');
    const res = await apiJson('/api/registry/services?onlyRegistered=true&logFind=1');
    const names = (res.data.services || []).map((s) => s.id).join(', ');
    document.getElementById('diagram-status-box').innerHTML =
      `<strong>Bước 2 (Find):</strong> Service Consumer tra cứu Registry và nhận được ${res.data.total || 0} dịch vụ khả dụng: <code>${escapeHtml(names)}</code>.`;
    await refreshAll();
  }

  async function runStep3BindExecute() {
    animateDiagram('bind');
    const res = await apiJson('/services/weather/v1/forecast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Consumer-Channel': 'Diagram Quick Demo' },
      body: JSON.stringify({ city: 'Ha Noi' })
    });
    document.getElementById('diagram-status-box').innerHTML =
      `<strong>Bước 3 (Bind &amp; Execute):</strong> Consumer gọi trực tiếp endpoint <code>/services/weather/v1/forecast</code>. Phản hồi: <strong>${escapeHtml(res.data.city)}</strong> ${res.data.temperatureC}°C (${escapeHtml(res.data.servedByNode)}).`;
    await refreshAll();
  }

  document.getElementById('btn-sim-step1').addEventListener('click', runStep1Register);
  document.getElementById('btn-sim-step2').addEventListener('click', runStep2Find);
  document.getElementById('btn-sim-step3').addEventListener('click', runStep3BindExecute);
  document.getElementById('btn-sim-all').addEventListener('click', async () => {
    await runStep1Register();
    await new Promise((r) => setTimeout(r, 650));
    await runStep2Find();
    await new Promise((r) => setTimeout(r, 650));
    await runStep3BindExecute();
    showToast('Đã hoàn thành chu trình Register → Find → Bind & Execute!', 'success');
  });

  // Guided Auto Tour (4 steps across tabs)
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  document.getElementById('btn-auto-tour').addEventListener('click', async () => {
    if (state.tourRunning) {
      state.tourRunning = false;
      document.getElementById('auto-tour-label').textContent = 'Trình diễn tự động (Auto Tour)';
      document.getElementById('tour-banner').classList.add('hidden');
      return;
    }

    state.tourRunning = true;
    const banner = document.getElementById('tour-banner');
    const stepBadge = document.getElementById('tour-step-badge');
    const stepText = document.getElementById('tour-step-text');
    const fill = document.getElementById('tour-progress-fill');
    document.getElementById('auto-tour-label').textContent = '⏹ Dừng trình diễn';
    banner.classList.remove('hidden');

    const updateTour = (idx, text) => {
      stepBadge.textContent = `Bước ${idx}/4`;
      stepText.textContent = text;
      fill.style.width = `${idx * 25}%`;
    };

    try {
      switchTab('overview');
      await apiJson('/api/provider/reset', { method: 'POST' });
      updateTour(1, 'Service Provider công bố hợp đồng dịch vụ lên Service Registry (Register)...');
      await runStep1Register();
      await sleep(1100);
      if (!state.tourRunning) return;

      updateTour(2, 'Service Consumer tra cứu danh mục dịch vụ khả dụng trên Registry (Find)...');
      await runStep2Find();
      await sleep(1100);
      if (!state.tourRunning) return;

      updateTour(3, 'Consumer kết nối trực tiếp tới Weather Provider qua REST/JSON (Bind & Execute)...');
      await runStep3BindExecute();
      await sleep(1100);
      if (!state.tourRunning) return;

      switchTab('consumer');
      updateTour(4, 'Xác thực qua Auth Service lấy Token rồi gọi Student Service...');
      bindServiceInConsumer('auth-service');
      await executeBoundService({ username: 'consumer', password: '123456' }, 'json');
      await sleep(700);
      if (!state.tourRunning) return;
      bindServiceInConsumer('student-service');
      await executeBoundService({ studentId: 'SV003' }, 'json');

      showToast('Hoàn tất Trình diễn tự động chu trình SOA!', 'success');
    } finally {
      state.tourRunning = false;
      document.getElementById('auto-tour-label').textContent = 'Trình diễn tự động (Auto Tour)';
      setTimeout(() => banner.classList.add('hidden'), 1800);
    }
  });

  document.getElementById('btn-clear-logs').addEventListener('click', async () => {
    await apiJson('/api/logs/clear', { method: 'POST' });
    await refreshAll();
    showToast('Đã xóa nhật ký thông điệp.', 'info');
  });

  // =========================================================================
  // 4. PROVIDER TAB
  // =========================================================================
  function renderProvider() {
    const listEl = document.getElementById('provider-services-list');
    listEl.innerHTML = state.services
      .map((s) => {
        const regBadge = s.registered
          ? '<span class="badge badge-green">Đã đăng ký</span>'
          : '<span class="badge badge-amber">Chưa đăng ký</span>';
        const calls = state.serviceStats[s.id] || 0;
        const callsBadge = calls > 0 ? `<span class="badge badge-purple">${calls} lượt gọi</span>` : '';
        const btn = s.registered
          ? `<button class="btn btn-sm btn-outline" data-deregister="${escapeHtml(s.id)}">Hủy đăng ký</button>`
          : `<button class="btn btn-sm btn-primary" data-register="${escapeHtml(s.id)}">Đăng ký</button>`;
        return `<div class="provider-card">
          <div class="provider-card-info">
            <strong>${escapeHtml(s.name)}</strong> ${regBadge} ${statusBadge(s.status)} ${callsBadge}
            <p><code>${escapeHtml(s.endpoint)}</code> · v${escapeHtml(s.version)} · ${escapeHtml(s.providerName)}</p>
          </div>
          <div class="btn-group">
            ${btn}
            <button class="btn btn-sm btn-outline" data-quick-bind="${escapeHtml(s.id)}" title="Mở nhanh ở Service Consumer">Test →</button>
          </div>
        </div>`;
      })
      .join('');

    listEl.querySelectorAll('[data-register]').forEach((b) => {
      b.addEventListener('click', async () => {
        await apiJson('/api/registry/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: b.dataset.register })
        });
        await refreshAll();
        showToast(`Đã đăng ký ${b.dataset.register} lên Registry`, 'success');
      });
    });

    listEl.querySelectorAll('[data-deregister]').forEach((b) => {
      b.addEventListener('click', async () => {
        await apiJson('/api/registry/deregister', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: b.dataset.deregister })
        });
        await refreshAll();
        showToast(`Đã hủy đăng ký ${b.dataset.deregister}`, 'warn');
      });
    });

    listEl.querySelectorAll('[data-quick-bind]').forEach((b) => {
      b.addEventListener('click', () => {
        bindServiceInConsumer(b.dataset.quickBind);
        switchTab('consumer');
      });
    });

    const cfg = state.providerConfig;
    document.getElementById('btn-storage-sql').className =
      'btn btn-sm ' + (cfg.studentStorageEngine === 'SQL_LEGACY_V1' ? 'btn-active-choice' : 'btn-outline');
    document.getElementById('btn-storage-nosql').className =
      'btn btn-sm ' + (cfg.studentStorageEngine === 'NOSQL_CLOUD_V2' ? 'btn-active-choice' : 'btn-outline');
    document.getElementById('chk-breaking-change').checked = Boolean(cfg.studentBreakingChange);
    const stuSvc = state.services.find((s) => s.id === 'student-service');
    document.getElementById('chk-stale-endpoint').checked = Boolean(stuSvc?.staleEndpoint);
    document.getElementById('chk-weather-primary').checked = Boolean(cfg.weatherPrimaryUp);
    document.getElementById('chk-weather-backup').checked = Boolean(cfg.weatherBackupUp);
    document.getElementById('chk-weather-selfheal').checked = Boolean(cfg.weatherSelfHealing);
    document.getElementById('chk-auth-enforced').checked = Boolean(cfg.authEnforced);
    document.getElementById('chk-order-pay-fail').checked = Boolean(cfg.orderPaymentFail);
    document.getElementById('chk-order-comp').checked = Boolean(cfg.orderEnableCompensation);
    document.getElementById('chk-rate-limit').checked = Boolean(cfg.rateLimitEnabled);
    document.getElementById('provider-token-count').textContent = String(state.activeTokensCount);

    const activeLatency = Number(cfg.simulatedLatencyMs || 0);
    document.querySelectorAll('#latency-preset-group [data-latency]').forEach((btn) => {
      const isMatch = Number(btn.dataset.latency) === activeLatency;
      btn.className = 'btn btn-xs ' + (isMatch ? 'btn-active-choice' : 'btn-outline');
    });

    document.getElementById('provider-inventory-bar').innerHTML = state.inventory
      .map((item) => {
        const max = MAX_STOCK[item.productId] || 15;
        const pct = Math.min(100, Math.round((item.stock / max) * 100));
        const fill = pct > 40 ? 'fill-green' : (pct > 0 ? 'fill-amber' : 'fill-red');
        return `<div class="inv-chip">
          <div class="inv-chip-top">
            <code>${escapeHtml(item.productId)}</code>
            <span>${item.stock} / ${max}</span>
          </div>
          <div class="inv-chip-name">${escapeHtml(item.name)}</div>
          <div class="kpi-progress"><div class="kpi-progress-fill ${fill}" style="width: ${pct}%"></div></div>
        </div>`;
      })
      .join('');
  }

  async function updateProviderConfig(patch, toastMsg = null) {
    await apiJson('/api/provider/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch)
    });
    await refreshAll();
    if (toastMsg) showToast(toastMsg, 'info');
  }

  document.getElementById('btn-storage-sql').addEventListener('click', () =>
    updateProviderConfig({ studentStorageEngine: 'SQL_LEGACY_V1' }, 'Chuyển CSDL Student Service sang SQL Legacy v1'));
  document.getElementById('btn-storage-nosql').addEventListener('click', () =>
    updateProviderConfig({ studentStorageEngine: 'NOSQL_CLOUD_V2' }, 'Chuyển CSDL Student Service sang NoSQL Cloud v2'));
  document.getElementById('chk-breaking-change').addEventListener('change', (e) =>
    updateProviderConfig({ studentBreakingChange: e.target.checked }));
  document.getElementById('chk-stale-endpoint').addEventListener('change', (e) =>
    updateProviderConfig({ studentStaleEndpoint: e.target.checked }));
  document.getElementById('chk-weather-primary').addEventListener('change', (e) =>
    updateProviderConfig({ weatherPrimaryUp: e.target.checked }));
  document.getElementById('chk-weather-backup').addEventListener('change', (e) =>
    updateProviderConfig({ weatherBackupUp: e.target.checked }));
  document.getElementById('chk-weather-selfheal').addEventListener('change', (e) =>
    updateProviderConfig({ weatherSelfHealing: e.target.checked }));
  document.getElementById('chk-auth-enforced').addEventListener('change', (e) =>
    updateProviderConfig({ authEnforced: e.target.checked }));
  document.getElementById('chk-order-pay-fail').addEventListener('change', (e) =>
    updateProviderConfig({ orderPaymentFail: e.target.checked }));
  document.getElementById('chk-order-comp').addEventListener('change', (e) =>
    updateProviderConfig({ orderEnableCompensation: e.target.checked }));
  document.getElementById('chk-rate-limit').addEventListener('change', (e) =>
    updateProviderConfig({ rateLimitEnabled: e.target.checked }, e.target.checked ? 'Đã bật Rate Limit (5 req/10s)' : 'Đã tắt Rate Limit'));

  document.getElementById('latency-preset-group').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-latency]');
    if (!btn) return;
    const ms = Number(btn.dataset.latency);
    updateProviderConfig({ simulatedLatencyMs: ms }, `Độ trễ giả lập Gateway: ${ms}ms`);
  });

  document.getElementById('btn-restock').addEventListener('click', async () => {
    await apiJson('/api/provider/restock', { method: 'POST' });
    await refreshAll();
    showToast('Đã nhập lại tồn kho mặc định (SP01: 10, SP02: 5, SP03: 15)!', 'success');
  });

  document.getElementById('btn-preset-library').addEventListener('click', () => {
    document.getElementById('new-svc-id').value = 'crm-service';
    document.getElementById('new-svc-name').value = 'Dịch vụ Chăm sóc Khách hàng (CRM)';
    document.getElementById('new-svc-endpoint').value = '/services/crm/v1/profile';
    document.getElementById('new-svc-provider').value = 'Enterprise CRM Provider';
    document.getElementById('new-svc-desc').value = 'Quản lý hạng thành viên, điểm tích lũy và lịch sử tương tác khách hàng.';
    document.getElementById('new-svc-auth').checked = true;
  });

  document.getElementById('btn-preset-notify').addEventListener('click', () => {
    document.getElementById('new-svc-id').value = 'currency-service';
    document.getElementById('new-svc-name').value = 'Dịch vụ Quy đổi Tỉ giá (Currency FX)';
    document.getElementById('new-svc-endpoint').value = '/services/currency/v1/convert';
    document.getElementById('new-svc-provider').value = 'FinTech FX Provider';
    document.getElementById('new-svc-desc').value = 'Cung cấp tỉ giá quy đổi USD / EUR / JPY sang VND theo thời gian thực.';
    document.getElementById('new-svc-auth').checked = false;
  });

  document.getElementById('form-register-service').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('new-svc-id').value.trim();
    const name = document.getElementById('new-svc-name').value.trim();
    const endpoint = document.getElementById('new-svc-endpoint').value.trim();
    const providerName = document.getElementById('new-svc-provider').value.trim();
    const description = document.getElementById('new-svc-desc').value.trim();
    const requiresAuth = document.getElementById('new-svc-auth').checked;
    const res = await apiJson('/api/registry/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name, endpoint, providerName, description, requiresAuth })
    });
    if (!res.ok) {
      showToast(res.data?.error || 'Lỗi đăng ký dịch vụ', 'error');
      return;
    }
    e.target.reset();
    await refreshAll();
    showToast(`Đã công bố dịch vụ "${name}" lên Registry!`, 'success');
    switchTab('registry');
  });

  // =========================================================================
  // 5. REGISTRY TAB + JSON/WSDL CONTRACT VIEWER
  // =========================================================================
  function renderRegistry(query = '') {
    const staleAlert = document.getElementById('registry-stale-alert');
    const hasStale = state.services.some((s) => s.staleEndpoint);
    if (staleAlert) {
      staleAlert.classList.toggle('hidden', !hasStale);
    }

    const q = query.trim().toLowerCase();
    const list = state.services.filter((s) => {
      if (!s.registered) return false;
      if (state.regFilter === 'UP' && s.status !== 'UP') return false;
      if (state.regFilter === 'ISSUES' && s.status === 'UP') return false;
      if (state.regFilter === 'AUTH' && !s.requiresAuth) return false;
      if (state.regFilter === 'PUBLIC' && s.requiresAuth) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    });

    const tbody = document.getElementById('registry-tbody');
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="muted">Không tìm thấy dịch vụ nào khớp từ khóa/bộ lọc trên Registry.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map((s) => {
        const authBadge = s.requiresAuth
          ? '<span class="badge badge-amber">Bearer Token</span>'
          : '<span class="badge badge-green">Công khai</span>';
        const staleTag = s.staleEndpoint ? ' <span class="badge badge-red">Stale URL!</span>' : '';
        const calls = state.serviceStats[s.id] || 0;
        const callsTag = calls > 0 ? `<br /><span class="muted">Đã phục vụ: <strong>${calls}</strong> lượt</span>` : '';
        return `<tr>
          <td><strong>${escapeHtml(s.name)}</strong><br /><code>${escapeHtml(s.id)}</code> · <span class="muted">${escapeHtml(s.category)}</span></td>
          <td>${escapeHtml(s.providerName)}</td>
          <td>v${escapeHtml(s.version)}</td>
          <td><code>${escapeHtml(s.endpoint)}</code>${staleTag}</td>
          <td>${statusBadge(s.status)}${callsTag}</td>
          <td>${authBadge}</td>
          <td>
            <div class="btn-group">
              <button class="btn btn-sm btn-outline" data-detail-service="${escapeHtml(s.id)}">📄 Chi tiết</button>
              <button class="btn btn-sm btn-outline" data-view-contract="${escapeHtml(s.id)}">Hợp đồng</button>
              <button class="btn btn-sm btn-primary" data-use-service="${escapeHtml(s.id)}">Dùng ở Consumer</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');

    tbody.querySelectorAll('[data-detail-service]').forEach((b) => {
      b.addEventListener('click', () => openServiceDetailModal(b.dataset.detailService));
    });

    tbody.querySelectorAll('[data-view-contract]').forEach((b) => {
      b.addEventListener('click', () => {
        showContractDetails(b.dataset.viewContract);
        document.getElementById('contract-json-view')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    tbody.querySelectorAll('[data-use-service]').forEach((b) => {
      b.addEventListener('click', () => {
        bindServiceInConsumer(b.dataset.useService);
        switchTab('consumer');
      });
    });

    if (state.selectedContractId) {
      showContractDetails(state.selectedContractId);
    }
  }

  async function showContractDetails(serviceId) {
    const svc = state.services.find((s) => s.id === serviceId);
    if (!svc) return;
    state.selectedContractId = serviceId;
    document.getElementById('contract-selected-name').textContent = `${svc.id} (v${svc.version})`;

    document.getElementById('btn-contract-json').className =
      'btn btn-xs ' + (state.contractMode === 'json' ? 'btn-active-choice' : 'btn-outline');
    document.getElementById('btn-contract-wsdl').className =
      'btn btn-xs ' + (state.contractMode === 'wsdl' ? 'btn-active-choice' : 'btn-outline');

    if (state.contractMode === 'wsdl') {
      const res = await fetch(apiUrl(`/api/registry/wsdl/${encodeURIComponent(svc.id)}`)).catch(() => null);
      document.getElementById('contract-json-view').textContent = res && res.ok
        ? await res.text()
        : 'Không tải được WSDL từ Spring Boot Registry.';
    } else {
      document.getElementById('contract-json-view').textContent = JSON.stringify(
        {
          serviceId: svc.id,
          version: svc.version,
          endpoint: svc.endpoint,
          protocols: svc.protocols,
          requiresAuth: svc.requiresAuth,
          costPerCall: svc.costPerCall,
          contract: svc.contract
        },
        null,
        2
      );
    }

    const ev = svc.evaluation || {};
    const criteria = [
      ['1. Chức năng', ev.chucNang || 'Đạt', 95],
      ['2. Hợp đồng', ev.hopDong || 'Rõ ràng', 96],
      ['3. Liên thông', ev.lienThong || 'JSON/XML', 100],
      ['4. Bảo mật', ev.baoMat || 'Theo chính sách', svc.requiresAuth ? 95 : 85],
      ['5. Chất lượng', ev.chatLuong || 'Đáp ứng SLA', svc.status === 'UP' ? 98 : 72],
      ['6. Bảo trì', ev.baoTri || 'Có tài liệu', 94]
    ];
    document.getElementById('evaluation-criteria-view').innerHTML = criteria
      .map(([title, desc, score]) => `
        <div class="eval-item">
          <div class="eval-item-head">
            <strong>${escapeHtml(title)}</strong>
            <span class="eval-score">${score}%</span>
          </div>
          <span>${escapeHtml(desc)}</span>
          <div class="kpi-progress"><div class="kpi-progress-fill fill-blue" style="width:${score}%"></div></div>
        </div>`)
      .join('');
  }

  document.getElementById('btn-contract-json').addEventListener('click', () => {
    state.contractMode = 'json';
    if (state.selectedContractId) showContractDetails(state.selectedContractId);
  });

  document.getElementById('btn-contract-wsdl').addEventListener('click', () => {
    state.contractMode = 'wsdl';
    if (state.selectedContractId) showContractDetails(state.selectedContractId);
  });

  document.getElementById('btn-copy-contract').addEventListener('click', async () => {
    const txt = document.getElementById('contract-json-view').textContent;
    await navigator.clipboard.writeText(txt);
    showToast('Đã sao chép hợp đồng dịch vụ!', 'success');
  });

  document.getElementById('registry-filter-bar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-reg-filter]');
    if (!btn) return;
    state.regFilter = btn.dataset.regFilter;
    document.querySelectorAll('#registry-filter-bar .filter-pill').forEach((p) => {
      p.classList.toggle('active', p.dataset.regFilter === state.regFilter);
    });
    renderRegistry(document.getElementById('registry-search-input').value);
  });

  document.getElementById('registry-search-input').addEventListener('input', (e) => {
    renderRegistry(e.target.value);
  });

  document.getElementById('btn-registry-find').addEventListener('click', async () => {
    const q = document.getElementById('registry-search-input').value;
    await apiJson(`/api/registry/services?onlyRegistered=true&logFind=1&q=${encodeURIComponent(q)}`);
    await refreshAll();
    renderRegistry(q);
    showToast('Đã thực thi Find trên Service Registry.', 'info');
  });

  document.getElementById('btn-sync-stale-endpoint').addEventListener('click', async () => {
    await updateProviderConfig({ studentStaleEndpoint: false }, 'Đã đồng bộ lại Endpoint /services/student/v1/lookup trên Registry!');
  });

  document.getElementById('btn-registry-probe').addEventListener('click', async () => {
    const t0 = performance.now();
    const res = await apiJson('/api/provider/health');
    const rtt = Math.round(performance.now() - t0);
    await refreshAll();
    if (res.ok) {
      const upCount = state.services.filter((s) => s.registered && s.status === 'UP').length;
      showToast(`Health Probe OK (${rtt}ms) · ${upCount}/${state.services.length} dịch vụ UP`, 'success');
    } else {
      showToast('Health Probe thất bại: Backend không phản hồi.', 'error');
    }
  });

  // =========================================================================
  // 6. CONSUMER TAB (EXECUTE + MULTI-CHANNEL + JSON vs SOAP COMPARE)
  // =========================================================================
  function renderConsumerSelect() {
    const sel = document.getElementById('consumer-service-select');
    const prev = sel.value;
    const registered = state.services.filter((s) => s.registered);
    sel.innerHTML = registered
      .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} (${escapeHtml(s.id)})</option>`)
      .join('');
    if (prev && registered.some((s) => s.id === prev)) {
      sel.value = prev;
    }
    if (!state.boundService && registered.length) {
      bindServiceInConsumer(sel.value);
    } else if (state.boundService) {
      const updated = state.services.find((s) => s.id === state.boundService.id);
      if (updated) {
        state.boundService = updated;
        renderBoundInfo();
      }
    }
  }

  function bindServiceInConsumer(serviceId) {
    const svc = state.services.find((s) => s.id === serviceId);
    if (!svc) return;
    document.getElementById('consumer-service-select').value = svc.id;
    state.boundService = svc;
    renderBoundInfo();
    renderDynamicConsumerForm(svc);
  }

  function renderBoundInfo() {
    const svc = state.boundService;
    if (!svc) return;
    document.getElementById('bound-endpoint-info').innerHTML =
      `Đã Bind tới <code>${escapeHtml(svc.endpoint)}</code> · Nhà cung cấp: <strong>${escapeHtml(svc.providerName)}</strong> · Trạng thái: ${statusBadge(svc.status)}`;
  }

  function renderDynamicConsumerForm(svc) {
    const container = document.getElementById('consumer-dynamic-form');
    if (svc.id === 'auth-service') {
      container.innerHTML = `
        <div class="form-grid">
          <div class="form-row">
            <label>Tên đăng nhập (username)</label>
            <input type="text" id="param-username" value="consumer" />
          </div>
          <div class="form-row">
            <label>Mật khẩu (password)</label>
            <input type="text" id="param-password" value="123456" />
          </div>
        </div>
        <p class="muted mt-12">Tài khoản hợp lệ: <code>consumer / 123456</code>, <code>admin / admin123</code> hoặc <code>student / sv123</code>.</p>
      `;
    } else if (svc.id === 'student-service') {
      container.innerHTML = `
        <div class="form-grid">
          <div class="form-row">
            <label>Chọn mã sinh viên (studentId)</label>
            <select id="param-studentId"></select>
          </div>
          <div class="form-row">
            <label>Phiên bản hợp đồng (Versioning)</label>
            <select id="param-student-version">
              <option value="v1">v1.0 (/services/student/v1/lookup)</option>
              <option value="v2">v2.0 (/services/student/v2/lookup - Schema mới)</option>
            </select>
          </div>
        </div>
      `;
      syncConsumerDynamicOptions();
    } else if (svc.id === 'weather-service') {
      container.innerHTML = `
        <div class="form-row">
          <label>Chọn thành phố (city)</label>
          <select id="param-city">
            <option value="Ha Noi">Hà Nội</option>
            <option value="TP.HCM">TP. Hồ Chí Minh</option>
            <option value="Da Nang">Đà Nẵng</option>
            <option value="Can Tho">Cần Thơ</option>
            <option value="Hai Phong">Hải Phòng</option>
          </select>
        </div>
      `;
    } else if (svc.id === 'payment-service') {
      container.innerHTML = `
        <div class="form-grid">
          <div class="form-row">
            <label>Phương thức thanh toán</label>
            <select id="param-pay-method">
              <option value="VNPAY">VNPay QR</option>
              <option value="MOMO">Ví MoMo</option>
              <option value="VISA">Thẻ Visa / Mastercard</option>
              <option value="WALLET">Ví nội bộ</option>
            </select>
          </div>
          <div class="form-row">
            <label>Số tiền (VND)</label>
            <input type="number" id="param-pay-amount" value="550000" min="1000" step="10000" />
          </div>
          <div class="form-row full">
            <label>Mã đơn tham chiếu (orderRef)</label>
            <input type="text" id="param-pay-ref" value="ORD-2026-01" />
          </div>
        </div>
      `;
    } else if (svc.id === 'notification-service') {
      container.innerHTML = `
        <div class="form-grid">
          <div class="form-row">
            <label>Kênh gửi thông báo</label>
            <select id="param-notify-channel">
              <option value="EMAIL">Email</option>
              <option value="SMS">Tin nhắn SMS</option>
              <option value="PUSH">Mobile Push Notification</option>
            </select>
          </div>
          <div class="form-row">
            <label>Người nhận (Email / SĐT)</label>
            <input type="text" id="param-notify-recipient" value="khachhang@example.com" />
          </div>
          <div class="form-row full">
            <label>Tiêu đề</label>
            <input type="text" id="param-notify-title" value="Xác nhận giao dịch thành công" />
          </div>
          <div class="form-row full">
            <label>Nội dung thông báo</label>
            <input type="text" id="param-notify-msg" value="Đơn hàng của bạn đã được xác nhận và bàn giao cho đơn vị vận chuyển." />
          </div>
        </div>
      `;
    } else if (svc.id === 'shipping-service') {
      container.innerHTML = `
        <div class="form-grid">
          <div class="form-row">
            <label>Đơn vị vận chuyển</label>
            <select id="param-ship-carrier">
              <option value="GHN">Giao Hàng Nhanh (GHN)</option>
              <option value="GHTK">Giao Hàng Tiết Kiệm (GHTK)</option>
              <option value="VIETTEL_POST">Viettel Post</option>
            </select>
          </div>
          <div class="form-row">
            <label>Tỉnh / Thành phố nhận</label>
            <select id="param-ship-city">
              <option value="Ha Noi">Hà Nội</option>
              <option value="TP.HCM">TP. Hồ Chí Minh</option>
              <option value="Da Nang">Đà Nẵng</option>
              <option value="Can Tho">Cần Thơ</option>
              <option value="Hai Phong">Hải Phòng</option>
            </select>
          </div>
          <div class="form-row full">
            <label>Trọng lượng kiện hàng (kg)</label>
            <input type="number" id="param-ship-weight" value="2.5" min="0.5" step="0.5" />
          </div>
        </div>
      `;
    } else if (svc.id === 'order-composite-service') {
      container.innerHTML = `
        <div class="form-grid">
          <div class="form-row">
            <label>Sản phẩm (productId)</label>
            <select id="param-productId"></select>
          </div>
          <div class="form-row">
            <label>Số lượng (quantity)</label>
            <input type="number" id="param-quantity" value="1" min="1" max="20" />
          </div>
          <div class="form-row full">
            <label>Địa chỉ giao nhận (address)</label>
            <input type="text" id="param-address" value="144 Xuân Thủy, Cầu Giấy, Hà Nội" />
          </div>
        </div>
      `;
      syncConsumerDynamicOptions();
    } else {
      container.innerHTML = `
        <div class="form-row">
          <label>Thông điệp gửi tới dịch vụ (message)</label>
          <input type="text" id="param-message" value="Xin chào từ Service Consumer!" />
        </div>
      `;
    }
  }

  function buildConsumerPayload(svc) {
    if (svc.id === 'auth-service') {
      return {
        username: document.getElementById('param-username').value.trim(),
        password: document.getElementById('param-password').value.trim()
      };
    }
    if (svc.id === 'student-service') {
      return { studentId: document.getElementById('param-studentId').value };
    }
    if (svc.id === 'weather-service') {
      return { city: document.getElementById('param-city').value };
    }
    if (svc.id === 'payment-service') {
      return {
        method: document.getElementById('param-pay-method').value,
        amountVnd: Number(document.getElementById('param-pay-amount').value || 0),
        orderRef: document.getElementById('param-pay-ref').value.trim()
      };
    }
    if (svc.id === 'notification-service') {
      return {
        channel: document.getElementById('param-notify-channel').value,
        recipient: document.getElementById('param-notify-recipient').value.trim(),
        title: document.getElementById('param-notify-title').value.trim(),
        message: document.getElementById('param-notify-msg').value.trim()
      };
    }
    if (svc.id === 'shipping-service') {
      return {
        carrier: document.getElementById('param-ship-carrier').value,
        city: document.getElementById('param-ship-city').value,
        weightKg: Number(document.getElementById('param-ship-weight').value || 1)
      };
    }
    if (svc.id === 'order-composite-service') {
      return {
        productId: document.getElementById('param-productId').value,
        quantity: Number(document.getElementById('param-quantity').value || 1),
        address: document.getElementById('param-address').value.trim()
      };
    }
    return { message: document.getElementById('param-message')?.value || 'Hello SOA' };
  }

  function payloadToSoapXml(operation, payloadObj) {
    const fields = Object.entries(payloadObj)
      .map(([k, v]) => `      <soa:${k}>${String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</soa:${k}>`)
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:soa="http://soa-demo.edu.vn/contract">
  <soap:Body>
    <soa:${operation}Request>
${fields}
    </soa:${operation}Request>
  </soap:Body>
</soap:Envelope>`;
  }

  function addHistoryItem(svcId, format, payload) {
    state.history.unshift({ svcId, format, payload, time: new Date().toLocaleTimeString('vi-VN') });
    if (state.history.length > 6) state.history.pop();
    const bar = document.getElementById('consumer-history-bar');
    bar.innerHTML = state.history
      .map((h, idx) => `<button type="button" class="history-chip" data-hist-idx="${idx}">${escapeHtml(h.svcId)} · ${escapeHtml(h.format.toUpperCase())} (${escapeHtml(h.time)})</button>`)
      .join('');
    bar.querySelectorAll('[data-hist-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.history[Number(btn.dataset.histIdx)];
        if (!item) return;
        bindServiceInConsumer(item.svcId);
        document.getElementById('consumer-format').value = item.format;
        executeBoundService(item.payload, item.format);
      });
    });
  }

  function renderVisualResult(svcId, parsedJson, status) {
    const card = document.getElementById('inspector-visual-card');
    if (!parsedJson || typeof parsedJson !== 'object') {
      card.classList.add('hidden');
      card.innerHTML = '';
      return;
    }

    if (svcId === 'order-composite-service' && Array.isArray(parsedJson.steps)) {
      const badgeCls = status < 400 ? 'badge-green' : (status === 402 ? 'badge-purple' : 'badge-red');
      const statusLabel = parsedJson.status || parsedJson.orderStatus || `HTTP ${status}`;
      const stepsHtml = parsedJson.steps.map((st) => {
        const icon = st.status === 'SUCCESS' ? '✓' : (st.status === 'COMPENSATED' ? '↺' : '✕');
        return `<div class="saga-step">
          <div class="saga-dot saga-${escapeHtml(st.status)}">${icon}</div>
          <div>
            <strong>${escapeHtml(st.service)}</strong> <span class="badge">${escapeHtml(st.status)}</span>
            <div class="muted">${escapeHtml(st.detail)}</div>
          </div>
        </div>`;
      }).join('');

      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Chuỗi điều phối Order Orchestrator (Saga)</strong>
          <span class="badge ${badgeCls}">${escapeHtml(statusLabel)}</span>
        </div>
        <div class="saga-steps">${stepsHtml}</div>
      `;
      card.classList.remove('hidden');
      return;
    }

    if (svcId === 'weather-service' && parsedJson.city) {
      const nodeBadge = parsedJson.failoverTriggered
        ? '<span class="badge badge-amber">Failover → Node-2</span>'
        : '<span class="badge badge-green">Primary Node-1</span>';
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Thời tiết: ${escapeHtml(parsedJson.city)}</strong>
          ${nodeBadge}
        </div>
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Nhiệt độ</div><div class="visual-kv-val">${escapeHtml(parsedJson.temperatureC)} °C</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Độ ẩm</div><div class="visual-kv-val">${escapeHtml(parsedJson.humidityPercent)} %</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Tình trạng</div><div class="visual-kv-val">${escapeHtml(parsedJson.condition)}</div></div>
        </div>
      `;
      card.classList.remove('hidden');
      return;
    }

    if (svcId === 'student-service' && parsedJson.fullName) {
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Hồ sơ v1: ${escapeHtml(parsedJson.fullName)} (${escapeHtml(parsedJson.studentId)})</strong>
          <span class="badge badge-blue">${escapeHtml(parsedJson.internalStorageUsed)}</span>
        </div>
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Lớp</div><div class="visual-kv-val">${escapeHtml(parsedJson.className)}</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Chuyên ngành</div><div class="visual-kv-val">${escapeHtml(parsedJson.major)}</div></div>
          <div class="visual-kv"><div class="visual-kv-label">GPA / Trạng thái</div><div class="visual-kv-val">${escapeHtml(parsedJson.gpa)} · ${escapeHtml(parsedJson.status)}</div></div>
        </div>
      `;
      card.classList.remove('hidden');
      return;
    }

    if (svcId === 'student-service' && parsedJson.hoVaTen && status === 200) {
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Hồ sơ v2: ${escapeHtml(parsedJson.hoVaTen)} (${escapeHtml(parsedJson.maSinhVien)})</strong>
          <span class="badge badge-purple">${escapeHtml(parsedJson.contractVersion || 'v2.0.0')} · ${escapeHtml(parsedJson.internalStorageUsed)}</span>
        </div>
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Lớp học</div><div class="visual-kv-val">${escapeHtml(parsedJson.lopHoc)}</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Chuyên ngành</div><div class="visual-kv-val">${escapeHtml(parsedJson.chuyenNganh)}</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Điểm TB / Trạng thái</div><div class="visual-kv-val">${escapeHtml(parsedJson.diemTrungBinh)} · ${escapeHtml(parsedJson.trangThai)}</div></div>
        </div>
      `;
      card.classList.remove('hidden');
      return;
    }

    if (svcId === 'payment-service' && parsedJson.transactionId) {
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Biên lai Thanh toán · ${escapeHtml(parsedJson.method)}</strong>
          <span class="badge badge-green">${escapeHtml(parsedJson.status)}</span>
        </div>
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Mã giao dịch</div><div class="visual-kv-val"><code>${escapeHtml(parsedJson.transactionId)}</code></div></div>
          <div class="visual-kv"><div class="visual-kv-label">Số tiền</div><div class="visual-kv-val">${Number(parsedJson.amountVnd).toLocaleString('vi-VN')} đ</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Phí cổng (0.5%)</div><div class="visual-kv-val">${Number(parsedJson.feeVnd).toLocaleString('vi-VN')} đ</div></div>
        </div>
      `;
      card.classList.remove('hidden');
      return;
    }

    if (svcId === 'notification-service' && parsedJson.messageId) {
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Thông báo đã gửi (${escapeHtml(parsedJson.channel)})</strong>
          <span class="badge badge-green">${escapeHtml(parsedJson.status)}</span>
        </div>
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Mã thông điệp</div><div class="visual-kv-val"><code>${escapeHtml(parsedJson.messageId)}</code></div></div>
          <div class="visual-kv"><div class="visual-kv-label">Người nhận</div><div class="visual-kv-val">${escapeHtml(parsedJson.recipient)}</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Tiêu đề</div><div class="visual-kv-val">${escapeHtml(parsedJson.title)}</div></div>
        </div>
      `;
      card.classList.remove('hidden');
      return;
    }

    if (svcId === 'shipping-service' && parsedJson.trackingCode) {
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Vận đơn ${escapeHtml(parsedJson.carrier)} · ${escapeHtml(parsedJson.destinationCity)}</strong>
          <span class="badge badge-blue">${escapeHtml(parsedJson.status)}</span>
        </div>
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Mã vận đơn</div><div class="visual-kv-val"><code>${escapeHtml(parsedJson.trackingCode)}</code></div></div>
          <div class="visual-kv"><div class="visual-kv-label">Cước vận chuyển</div><div class="visual-kv-val">${Number(parsedJson.shippingFeeVnd).toLocaleString('vi-VN')} đ</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Dự kiến giao</div><div class="visual-kv-val">${escapeHtml(parsedJson.estimatedDays)} ngày (${escapeHtml(parsedJson.weightKg)} kg)</div></div>
        </div>
      `;
      card.classList.remove('hidden');
      return;
    }

    if (svcId === 'auth-service' && parsedJson.token) {
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Cấp phát Token thành công</strong>
          <span class="badge badge-green">${escapeHtml(parsedJson.role)}</span>
        </div>
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Tài khoản</div><div class="visual-kv-val">${escapeHtml(parsedJson.username)}</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Hiệu lực</div><div class="visual-kv-val">${escapeHtml(parsedJson.expiresInSec)} giây</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Token</div><div class="visual-kv-val"><code>${escapeHtml(parsedJson.token.slice(0, 14))}...</code></div></div>
        </div>
      `;
      card.classList.remove('hidden');
      return;
    }

    if (parsedJson.reply) {
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Phản hồi dịch vụ tùy biến</strong>
          <span class="badge badge-purple">${escapeHtml(parsedJson.provider || svcId)}</span>
        </div>
        <div>${escapeHtml(parsedJson.reply)}</div>
      `;
      card.classList.remove('hidden');
      return;
    }

    card.classList.add('hidden');
    card.innerHTML = '';
  }

  function resolveEndpoint(svc) {
    if (svc.id === 'student-service' && !svc.staleEndpoint) {
      const ver = document.getElementById('param-student-version')?.value;
      if (ver === 'v2') return '/services/student/v2/lookup';
    }
    return svc.endpoint;
  }

  async function executeBoundService(overridePayload = null, overrideFormat = null, recordHistory = true) {
    const svc = state.boundService;
    if (!svc) return;
    document.getElementById('multichannel-results').classList.add('hidden');
    document.getElementById('protocol-compare-card').classList.add('hidden');

    const format = overrideFormat || document.getElementById('consumer-format').value;
    const channel = document.getElementById('consumer-channel').value;
    const payloadObj = overridePayload || buildConsumerPayload(svc);
    const endpointPath = resolveEndpoint(svc);

    const targetUrl = apiUrl(`${endpointPath}?format=${format}`);
    const requestBody = format === 'xml' ? payloadToSoapXml(svc.id, payloadObj) : JSON.stringify(payloadObj, null, 2);
    const headers = {
      'Content-Type': format === 'xml' ? 'application/xml' : 'application/json',
      Accept: format === 'xml' ? 'application/xml' : 'application/json',
      'X-Consumer-Channel': channel
    };
    if (state.token) {
      headers['Authorization'] = `Bearer ${state.token}`;
    }

    state.lastCurl = `curl -X POST "${targetUrl}" \\\n  -H "Content-Type: ${headers['Content-Type']}" \\\n  -H "Accept: ${headers.Accept}" \\\n  -H "X-Consumer-Channel: ${channel}"${state.token ? ` \\\n  -H "Authorization: Bearer ${state.token}"` : ''} \\\n  -d '${requestBody.replace(/'/g, "'\\''")}'`;

    document.getElementById('inspector-request').textContent =
      `POST ${targetUrl}\nHeaders: ${JSON.stringify(headers, null, 2)}\n\n${requestBody}`;

    const started = performance.now();
    let res;
    let rawResp;
    try {
      res = await fetch(targetUrl, { method: 'POST', headers, body: requestBody });
      rawResp = await res.text();
    } catch {
      setBackendHealthUI(false);
      showToast('Không gọi được Backend Spring Boot (port 8080).', 'error');
      return { status: 0, ok: false };
    }
    const elapsed = Math.round(performance.now() - started);

    let parsedJson = null;
    if (format === 'json') {
      try {
        parsedJson = JSON.parse(rawResp);
      } catch {}
    }

    if (svc.id === 'auth-service' && res.ok) {
      if (parsedJson && parsedJson.token) {
        state.token = parsedJson.token;
        state.tokenUser = { username: parsedJson.username, role: parsedJson.role };
      } else if (format === 'xml') {
        const m = rawResp.match(/<token>([^<]+)<\/token>/);
        if (m) {
          state.token = m[1];
          state.tokenUser = { username: payloadObj.username, role: 'CONSUMER' };
        }
      }
      updateTokenUI();
    }

    const badge = document.getElementById('resp-status-badge');
    badge.className = 'badge ' + (res.ok ? 'badge-green' : 'badge-red');
    badge.textContent = `HTTP ${res.status} ${res.ok ? 'OK' : 'ERROR'}`;

    document.getElementById('inspector-meta').innerHTML = `
      <span>Endpoint: <code>${escapeHtml(endpointPath)}</code></span>
      <span>Protocol: <strong>${format === 'xml' ? 'SOAP/XML' : 'REST/JSON'}</strong></span>
      <span>Latency: <strong>${elapsed} ms</strong></span>
    `;

    const formattedResp = parsedJson ? JSON.stringify(parsedJson, null, 2) : rawResp;
    state.lastResponseText = formattedResp;
    document.getElementById('inspector-response').textContent = formattedResp;

    renderVisualResult(svc.id, parsedJson, res.status);
    if (recordHistory) addHistoryItem(svc.id, format, payloadObj);
    await refreshAll();
    return { status: res.status, ok: res.ok, rawResp, parsedJson };
  }

  // Multi-channel simultaneous test
  document.getElementById('btn-multichannel-test').addEventListener('click', async () => {
    const svc = state.boundService;
    if (!svc) return;
    document.getElementById('protocol-compare-card').classList.add('hidden');
    const payloadObj = buildConsumerPayload(svc);
    const endpointPath = resolveEndpoint(svc);
    const channels = [
      { label: 'Web Portal', header: 'Web Portal (React/HTML)', format: 'json' },
      { label: 'Mobile App', header: 'Mobile App (iOS/Android)', format: 'json' },
      { label: 'Desktop Client', header: 'Desktop Client (.NET/Java)', format: 'xml' }
    ];

    const results = await Promise.all(
      channels.map(async (ch) => {
        const body = ch.format === 'xml' ? payloadToSoapXml(svc.id, payloadObj) : JSON.stringify(payloadObj);
        const headers = {
          'Content-Type': ch.format === 'xml' ? 'application/xml' : 'application/json',
          Accept: ch.format === 'xml' ? 'application/xml' : 'application/json',
          'X-Consumer-Channel': ch.header
        };
        if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
        const t0 = performance.now();
        const r = await fetch(apiUrl(`${endpointPath}?format=${ch.format}`), { method: 'POST', headers, body });
        const ms = Math.round(performance.now() - t0);
        return { ...ch, status: r.status, ok: r.ok, ms, proto: ch.format === 'xml' ? 'SOAP/XML' : 'REST/JSON' };
      })
    );

    const card = document.getElementById('multichannel-results');
    card.innerHTML = `
      <div class="visual-result-header">
        <strong>Tái sử dụng Đa kênh trên <code>${escapeHtml(svc.id)}</code></strong>
        <span class="badge badge-purple">3 Kênh đồng thời</span>
      </div>
      <div class="visual-kv-grid">
        ${results.map((r) => `
          <div class="visual-kv">
            <div class="visual-kv-label">${escapeHtml(r.label)} · ${escapeHtml(r.proto)}</div>
            <div class="visual-kv-val">
              <span class="badge ${r.ok ? 'badge-green' : 'badge-red'}">HTTP ${r.status}</span>
              <span class="muted">${r.ms} ms</span>
            </div>
          </div>`).join('')}
      </div>
    `;
    card.classList.remove('hidden');
    await refreshAll();
    showToast('Đã gọi đồng thời 3 kênh (Web, Mobile, Desktop)!', 'success');
  });

  // Side-by-side REST/JSON vs SOAP/XML Comparison
  document.getElementById('btn-compare-protocols').addEventListener('click', async () => {
    const svc = state.boundService;
    if (!svc) return;
    document.getElementById('multichannel-results').classList.add('hidden');
    const payloadObj = buildConsumerPayload(svc);
    const endpointPath = resolveEndpoint(svc);
    const channel = document.getElementById('consumer-channel').value;

    const callOne = async (fmt) => {
      const body = fmt === 'xml' ? payloadToSoapXml(svc.id, payloadObj) : JSON.stringify(payloadObj);
      const headers = {
        'Content-Type': fmt === 'xml' ? 'application/xml' : 'application/json',
        Accept: fmt === 'xml' ? 'application/xml' : 'application/json',
        'X-Consumer-Channel': `${channel} (Compare)`
      };
      if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
      const r = await fetch(apiUrl(`${endpointPath}?format=${fmt}`), { method: 'POST', headers, body });
      return { status: r.status, text: await r.text(), proto: r.headers.get('X-SOA-Protocol') || fmt.toUpperCase() };
    };

    const [jsonRes, xmlRes] = await Promise.all([callOne('json'), callOne('xml')]);
    const card = document.getElementById('protocol-compare-card');
    card.innerHTML = `
      <div class="visual-result-header">
        <strong>So sánh Tính liên thông (Interoperability) trên <code>${escapeHtml(svc.id)}</code></strong>
        <span class="badge badge-blue">REST/JSON ↔ SOAP/XML</span>
      </div>
      <div class="compare-grid">
        <div>
          <div class="visual-kv-label mb-10">REST/JSON (HTTP ${jsonRes.status})</div>
          <pre class="code-box code-sm">${escapeHtml(jsonRes.text)}</pre>
        </div>
        <div>
          <div class="visual-kv-label mb-10">SOAP/XML Envelope (HTTP ${xmlRes.status})</div>
          <pre class="code-box code-sm">${escapeHtml(xmlRes.text)}</pre>
        </div>
      </div>
    `;
    card.classList.remove('hidden');
    await refreshAll();
    showToast('Đã đối chiếu song song REST/JSON và SOAP/XML!', 'success');
  });

  // =========================================================================
  // 6B. WORKFLOW COMPOSER & ORDER LEDGER
  // =========================================================================
  function renderOrdersLedger() {
    const listEl = document.getElementById('orders-ledger-list');
    const countBadge = document.getElementById('orders-count-badge');
    const tabOrdersBadge = document.getElementById('tab-badge-orders');
    if (tabOrdersBadge) tabOrdersBadge.textContent = String(state.orders.length);
    if (!listEl || !countBadge) return;
    countBadge.textContent = `${state.orders.length} đơn`;

    if (!state.orders.length) {
      listEl.innerHTML = '<div class="muted">Chưa có đơn hàng nào. Hãy gọi <code>order-composite-service</code> để tạo đơn hàng mới.</div>';
      return;
    }

    listEl.innerHTML = state.orders
      .map((o) => {
        const isRefunded = o.status === 'REFUNDED';
        const statusEl = isRefunded
          ? '<span class="badge badge-purple">REFUNDED</span>'
          : '<span class="badge badge-green">COMPLETED</span>';
        const actionBtn = isRefunded
          ? '<span class="muted">Đã hoàn tiền &amp; kho</span>'
          : `<button type="button" class="btn btn-xs btn-outline" data-refund-order="${escapeHtml(o.orderId)}">↺ Hoàn tiền &amp; Hoàn kho</button>`;
        const shipBtn = o.trackingCode
          ? `<button type="button" class="btn btn-xs btn-outline" data-track-ship="${escapeHtml(o.trackingCode)}">🚚 Vận đơn</button>`
          : '';
        return `<div class="order-row-card">
          <div>
            <div><strong>${escapeHtml(o.orderId)}</strong> · ${escapeHtml(o.productName)} (x${o.quantity}) ${statusEl}</div>
            <div class="order-row-meta">
              Tổng: <strong>${Number(o.totalAmountVnd).toLocaleString('vi-VN')} đ</strong> · Vận đơn: <code>${escapeHtml(o.trackingCode || '—')}</code> · Giao: ${escapeHtml(o.address)}
            </div>
          </div>
          <div class="btn-group">${shipBtn}${actionBtn}</div>
        </div>`;
      })
      .join('');

    listEl.querySelectorAll('[data-track-ship]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tracking = btn.dataset.trackShip;
        const role = state.currentUser?.role || 'CONSUMER';
        if (role === 'PROVIDER' || role === 'REGISTRY' || role === 'GOVERNANCE') {
          state.activeDbTable = 'shipments';
          state.highlightTrackingCode = tracking;
          renderDatabaseTab();
          switchTab('database');
        } else {
          bindServiceInConsumer('shipping-service');
          switchTab('consumer');
          showToast(`Mã vận đơn của bạn là ${tracking}.`, 'info');
        }
      });
    });

    listEl.querySelectorAll('[data-refund-order]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const res = await apiJson('/services/order/v1/refund', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: btn.dataset.refundOrder })
        });
        if (res.ok) {
          await refreshAll();
          showToast(`Đã hoàn tiền đơn ${btn.dataset.refundOrder} và cộng lại tồn kho!`, 'success');
        } else {
          showToast(res.data?.error || 'Hoàn tiền thất bại.', 'error');
        }
      });
    });
  }

  document.getElementById('btn-wf-to-consumer')?.addEventListener('click', () => switchTab('consumer'));
  document.getElementById('btn-new-order-shortcut')?.addEventListener('click', () => {
    bindServiceInConsumer('order-composite-service');
    switchTab('consumer');
  });

  document.querySelectorAll('[data-wf-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.wfPreset;
      const map = {
        ecommerce: ['auth', 'payment', 'shipping', 'notification'],
        'weather-alert': ['weather', 'notification'],
        'missing-auth': ['payment', 'notification']
      };
      const chosen = map[preset] || ['auth', 'payment', 'notification'];
      document.querySelectorAll('#wf-step-toggles input[type="checkbox"]').forEach((chk) => {
        chk.checked = chosen.includes(chk.value);
      });
    });
  });

  document.getElementById('btn-run-workflow').addEventListener('click', async () => {
    const steps = Array.from(document.querySelectorAll('#wf-step-toggles input[type="checkbox"]:checked'))
      .map((c) => c.value);
    if (!steps.length) {
      showToast('Hãy chọn ít nhất 1 dịch vụ trong chuỗi điều phối.', 'warn');
      return;
    }
    const payload = {
      steps,
      paymentMethod: document.getElementById('wf-payment-method').value,
      amountVnd: Number(document.getElementById('wf-amount').value || 450000),
      city: document.getElementById('wf-city').value,
      recipient: document.getElementById('wf-recipient').value.trim()
    };

    const res = await apiJson('/api/workflows/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Consumer-Channel': document.getElementById('consumer-channel').value
      },
      body: JSON.stringify(payload)
    });

    const card = document.getElementById('workflow-results');
    const data = res.data || {};
    const list = Array.isArray(data.results) ? data.results : [];
    const ok = data.status === 'COMPLETED';
    card.innerHTML = `
      <div class="visual-result-header">
        <strong>Workflow <code>${escapeHtml(data.workflowId || 'WF')}</code> · ${data.stepsExecuted || 0}/${data.totalSteps || steps.length} bước</strong>
        <span class="badge ${ok ? 'badge-green' : 'badge-red'}">${escapeHtml(data.status || 'ERROR')}</span>
      </div>
      <div class="saga-steps">
        ${list.map((st) => `
          <div class="saga-step">
            <div class="saga-dot saga-${escapeHtml(st.status)}">${st.status === 'SUCCESS' ? '✓' : '✕'}</div>
            <div>
              <strong>${escapeHtml(st.serviceName)}</strong>
              <span class="badge ${st.httpStatus < 400 ? 'badge-green' : 'badge-red'}">HTTP ${st.httpStatus}</span>
              <span class="muted">${st.latencyMs}ms</span>
              <div class="muted">${escapeHtml(st.detail)}</div>
            </div>
          </div>`).join('')}
      </div>
    `;
    card.classList.remove('hidden');
    await refreshAll();
    showToast(ok ? 'Chuỗi điều phối hoàn thành!' : 'Chuỗi điều phối dừng do gặp lỗi ở 1 bước!', ok ? 'success' : 'warn');
  });

  // 6x Rapid Stress Test (Rate Limit 429 demonstration)
  document.getElementById('btn-stress-test').addEventListener('click', async () => {
    const svc = state.boundService;
    if (!svc) return;
    document.getElementById('protocol-compare-card').classList.add('hidden');
    const payloadObj = buildConsumerPayload(svc);
    const endpointPath = resolveEndpoint(svc);
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Consumer-Channel': 'Stress Test (6x)'
    };
    if (state.token) headers['Authorization'] = `Bearer ${state.token}`;

    const calls = [];
    for (let i = 1; i <= 6; i++) {
      const t0 = performance.now();
      const r = await fetch(apiUrl(`${endpointPath}?format=json`), {
        method: 'POST',
        headers,
        body: JSON.stringify(payloadObj)
      });
      calls.push({ idx: i, status: r.status, ok: r.ok, ms: Math.round(performance.now() - t0) });
    }

    const card = document.getElementById('multichannel-results');
    const blocked = calls.filter((c) => c.status === 429).length;
    card.innerHTML = `
      <div class="visual-result-header">
        <strong>Stress Test 6 Request liên tiếp trên <code>${escapeHtml(endpointPath)}</code></strong>
        <span class="badge ${blocked > 0 ? 'badge-red' : 'badge-green'}">${blocked > 0 ? `${blocked} bị chặn HTTP 429` : '6/6 Thông qua'}</span>
      </div>
      <div class="visual-kv-grid">
        ${calls.map((c) => `
          <div class="visual-kv">
            <div class="visual-kv-label">Lượt gọi #${c.idx}</div>
            <div class="visual-kv-val">
              <span class="badge ${c.ok ? 'badge-green' : 'badge-red'}">HTTP ${c.status}</span>
              <span class="muted">${c.ms}ms</span>
            </div>
          </div>`).join('')}
      </div>
    `;
    card.classList.remove('hidden');
    await refreshAll();
    showToast(blocked > 0 ? `Gateway Rate Limiter đã chặn ${blocked} request (429)!` : 'Hoàn tất 6/6 lượt gọi (Bật Rate Limit ở Provider để test 429).', blocked > 0 ? 'warn' : 'info');
  });

  document.getElementById('btn-consumer-bind').addEventListener('click', () => {
    const id = document.getElementById('consumer-service-select').value;
    bindServiceInConsumer(id);
    showToast(`Đã Bind tới dịch vụ ${id}`, 'info');
  });

  document.getElementById('consumer-service-select').addEventListener('change', (e) => {
    bindServiceInConsumer(e.target.value);
  });

  document.getElementById('btn-consumer-execute').addEventListener('click', () => executeBoundService());

  document.querySelectorAll('[data-quick-login]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const user = btn.dataset.quickLogin;
      const password = user === 'admin' ? 'admin123' : (user === 'student' ? 'sv123' : '123456');
      const res = await apiJson('/services/auth/v1/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Consumer-Channel': 'Quick Auth' },
        body: JSON.stringify({ username: user, password })
      });
      if (res.ok && res.data?.token) {
        state.token = res.data.token;
        state.tokenUser = { username: res.data.username, role: res.data.role };
        updateTokenUI();
        await refreshAll();
        showToast(`Đã đăng nhập ${user} (${res.data.role})!`, 'success');
      } else {
        showToast('Không lấy được Token từ Auth Service.', 'error');
      }
    });
  });

  document.getElementById('btn-clear-token').addEventListener('click', () => {
    state.token = null;
    state.tokenUser = null;
    updateTokenUI();
    showToast('Đã xóa Bearer Token.', 'info');
  });

  document.getElementById('btn-copy-curl').addEventListener('click', async () => {
    if (!state.lastCurl) {
      showToast('Hãy gửi ít nhất 1 request trước khi copy cURL.', 'warn');
      return;
    }
    await navigator.clipboard.writeText(state.lastCurl);
    showToast('Đã sao chép lệnh cURL!', 'success');
  });

  document.getElementById('btn-copy-resp').addEventListener('click', async () => {
    if (!state.lastResponseText) {
      showToast('Chưa có Response để sao chép.', 'warn');
      return;
    }
    await navigator.clipboard.writeText(state.lastResponseText);
    showToast('Đã sao chép Response Payload!', 'success');
  });

  // =========================================================================
  // 7. QUICK SCENARIOS & FAULT & RESILIENCE LAB (BEFORE vs AFTER)
  // =========================================================================
  document.querySelectorAll('[data-quick]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const key = btn.dataset.quick;
      await apiJson('/api/provider/reset', { method: 'POST' });
      await refreshAll();

      if (key === 'pay-notify') {
        bindServiceInConsumer('auth-service');
        await executeBoundService({ username: 'consumer', password: '123456' }, 'json');
        bindServiceInConsumer('payment-service');
        await executeBoundService({ method: 'VNPAY', amountVnd: 750000, orderRef: 'ORD-VNPAY-01' }, 'json');
        bindServiceInConsumer('notification-service');
        await executeBoundService({ channel: 'EMAIL', recipient: 'khachhang@example.com', title: 'Thanh toán VNPay thành công', message: 'Đã nhận 750.000 đ cho đơn ORD-VNPAY-01.' }, 'json');
      } else if (key === 'ship-weather') {
        document.getElementById('consumer-channel').value = 'Mobile App (iOS/Android)';
        document.getElementById('consumer-format').value = 'xml';
        bindServiceInConsumer('shipping-service');
        await executeBoundService({ carrier: 'GHN', city: 'Da Nang', weightKg: 2.0 }, 'xml');
        bindServiceInConsumer('weather-service');
        await executeBoundService({ city: 'Da Nang' }, 'xml');
      } else if (key === 'self-healing') {
        await updateProviderConfig({ weatherPrimaryUp: false, weatherSelfHealing: true });
        document.getElementById('consumer-format').value = 'json';
        bindServiceInConsumer('weather-service');
        await executeBoundService({ city: 'Ha Noi' }, 'json');
      } else if (key === 'loose-coupling') {
        bindServiceInConsumer('auth-service');
        await executeBoundService({ username: 'consumer', password: '123456' }, 'json');
        await updateProviderConfig({ studentStorageEngine: 'NOSQL_CLOUD_V2', studentBreakingChange: false });
        bindServiceInConsumer('student-service');
        await executeBoundService({ studentId: 'SV001' }, 'json');
      } else if (key === 'order-compensation') {
        bindServiceInConsumer('auth-service');
        await executeBoundService({ username: 'consumer', password: '123456' }, 'json');
        await updateProviderConfig({ orderPaymentFail: true, orderEnableCompensation: true });
        bindServiceInConsumer('order-composite-service');
        await executeBoundService({ productId: 'SP01', quantity: 2, address: 'TP.HCM' }, 'json');
      }
      switchTab('consumer');
      showToast('Đã chạy kịch bản demo thành công!', 'success');
    });
  });

  async function callServiceDirect(endpoint, payload, token = null) {
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json', 'X-Consumer-Channel': 'Fault & Resilience Lab' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return apiJson(endpoint, { method: 'POST', headers, body: JSON.stringify(payload) });
  }

  async function getFreshToken() {
    const r = await callServiceDirect('/services/auth/v1/token', { username: 'consumer', password: '123456' });
    if (r.ok && r.data?.token) {
      state.token = r.data.token;
      state.tokenUser = { username: r.data.username, role: r.data.role };
      updateTokenUI();
      return r.data.token;
    }
    return null;
  }

  async function triggerFaultInLab(fault) {
    await apiJson('/api/provider/reset', { method: 'POST' });
    let res;
    if (fault === 'no-auth') {
      res = await callServiceDirect('/services/student/v1/lookup', { studentId: 'SV001' }, null);
    } else if (fault === 'bad-tx') {
      const tok = await getFreshToken();
      await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderPaymentFail: true, orderEnableCompensation: false }) });
      res = await callServiceDirect('/services/order/v1/checkout', { productId: 'SP02', quantity: 2, address: 'Đà Nẵng' }, tok);
    } else if (fault === 'timeout') {
      await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ weatherPrimaryUp: false, weatherSelfHealing: false }) });
      res = await callServiceDirect('/services/weather/v1/forecast', { city: 'Ha Noi' });
    } else if (fault === 'breaking') {
      const tok = await getFreshToken();
      await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ studentBreakingChange: true }) });
      res = await callServiceDirect('/services/student/v1/lookup', { studentId: 'SV001' }, tok);
    } else if (fault === 'stale') {
      await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ studentStaleEndpoint: true }) });
      res = await callServiceDirect('/services/student/v0/deprecated-endpoint', { studentId: 'SV001' });
    } else if (fault === 'ratelimit') {
      await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rateLimitEnabled: true }) });
      for (let i = 0; i < 6; i++) {
        res = await callServiceDirect('/services/weather/v1/forecast', { city: 'Ha Noi' });
      }
    }

    const el = document.getElementById(`fault-before-${fault}`);
    if (el && res) {
      const code = res.data?.code || `HTTP ${res.status}`;
      el.innerHTML = `<span class="badge badge-red">${escapeHtml(code)}</span>`;
    }
    await refreshAll();
  }

  async function applyFixInLab(fault) {
    await apiJson('/api/provider/reset', { method: 'POST' });
    let res;
    let label = '';
    if (fault === 'no-auth') {
      const tok = await getFreshToken();
      res = await callServiceDirect('/services/student/v1/lookup', { studentId: 'SV001' }, tok);
      label = `HTTP ${res.status} · Đã xác thực`;
    } else if (fault === 'bad-tx') {
      const tok = await getFreshToken();
      await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderPaymentFail: true, orderEnableCompensation: true }) });
      res = await callServiceDirect('/services/order/v1/checkout', { productId: 'SP02', quantity: 2, address: 'Đà Nẵng' }, tok);
      label = `HTTP ${res.status} · Hoàn kho (${res.data?.currentStock ?? 5})`;
    } else if (fault === 'timeout') {
      await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ weatherPrimaryUp: false, weatherSelfHealing: true }) });
      res = await callServiceDirect('/services/weather/v1/forecast', { city: 'Ha Noi' });
      label = `HTTP ${res.status} · ${res.data?.servedByNode || 'Node-2'}`;
    } else if (fault === 'breaking') {
      const tok = await getFreshToken();
      await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ studentBreakingChange: false }) });
      res = await callServiceDirect('/services/student/v1/lookup', { studentId: 'SV001' }, tok);
      label = `HTTP ${res.status} · Chuẩn v1 (${res.data?.fullName || 'OK'})`;
    } else if (fault === 'stale') {
      const tok = await getFreshToken();
      await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ studentStaleEndpoint: false }) });
      res = await callServiceDirect('/services/student/v1/lookup', { studentId: 'SV001' }, tok);
      label = `HTTP ${res.status} · Đã đồng bộ v1`;
    } else if (fault === 'ratelimit') {
      await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rateLimitEnabled: false }) });
      res = await callServiceDirect('/services/weather/v1/forecast', { city: 'Ha Noi' });
      label = `HTTP ${res.status} · Đã mở giới hạn`;
    }

    const el = document.getElementById(`fault-after-${fault}`);
    if (el && res) {
      const badgeCls = res.ok ? 'badge-green' : 'badge-purple';
      el.innerHTML = `<span class="badge ${badgeCls}">${escapeHtml(label)}</span>`;
    }
    await refreshAll();
  }

  document.querySelectorAll('[data-fault-trigger]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await triggerFaultInLab(btn.dataset.faultTrigger);
      showToast('Đã tái hiện sự cố SOA!', 'warn');
    });
  });

  document.querySelectorAll('[data-fault-fix]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await applyFixInLab(btn.dataset.faultFix);
      showToast('Đã áp dụng giải pháp SOA thành công!', 'success');
    });
  });

  document.getElementById('btn-run-all-faults').addEventListener('click', async () => {
    const faults = ['no-auth', 'bad-tx', 'timeout', 'breaking', 'stale', 'ratelimit'];
    for (const f of faults) {
      await triggerFaultInLab(f);
      await applyFixInLab(f);
    }
    await apiJson('/api/provider/reset', { method: 'POST' });
    await refreshAll();
    showToast('Đã chạy hoàn tất Benchmark 6 Lỗi vs 6 Giải pháp!', 'success');
  });

  document.getElementById('btn-reset-all').addEventListener('click', async () => {
    state.token = null;
    state.tokenUser = null;
    await apiJson('/api/provider/reset', { method: 'POST' });
    document.getElementById('consumer-format').value = 'json';
    document.getElementById('inspector-visual-card').classList.add('hidden');
    document.getElementById('multichannel-results').classList.add('hidden');
    document.getElementById('protocol-compare-card').classList.add('hidden');
    await refreshAll();
    if (state.boundService) bindServiceInConsumer(state.boundService.id);
    showToast('Đã khôi phục toàn bộ trạng thái mặc định!', 'success');
  });

  // =========================================================================
  // 8. ROLE AUTH PORTAL, SESSION & ROLE-SPECIFIC WORKSPACE ROUTING
  // =========================================================================
  function showAuthError(msg) {
    const box = document.getElementById('auth-error-box');
    if (!msg) {
      box.classList.add('hidden');
      box.textContent = '';
      return;
    }
    box.textContent = msg;
    box.classList.remove('hidden');
  }

  function selectAuthRole(role) {
    state.selectedAuthRole = role;
    const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.PROVIDER;
    document.querySelectorAll('#auth-role-cards .role-card').forEach((card) => {
      card.classList.toggle('active', card.dataset.authRole === role);
    });
    document.getElementById('auth-role-label').textContent = `${cfg.name} (${cfg.code})`;
    document.getElementById('reg-role-preview-name').textContent = `${cfg.name} (${cfg.code})`;
    document.getElementById('btn-login-submit').textContent = `Đăng nhập vào màn hình ${cfg.name}`;
    document.getElementById('login-username').value = cfg.demoUsername;
    document.getElementById('login-password').value = '123456';
    showAuthError(null);
  }

  function setAuthMode(mode) {
    state.authMode = mode;
    document.getElementById('btn-mode-login').classList.toggle('active', mode === 'login');
    document.getElementById('btn-mode-register').classList.toggle('active', mode === 'register');
    document.getElementById('form-studio-login').classList.toggle('hidden', mode !== 'login');
    document.getElementById('form-studio-register').classList.toggle('hidden', mode !== 'register');
    showAuthError(null);
  }

  document.querySelectorAll('#auth-role-cards .role-card').forEach((card) => {
    card.addEventListener('click', () => selectAuthRole(card.dataset.authRole));
  });
  document.getElementById('btn-mode-login').addEventListener('click', () => setAuthMode('login'));
  document.getElementById('btn-mode-register').addEventListener('click', () => setAuthMode('register'));

  function getInitials(name) {
    const parts = String(name || 'U').trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }

  function applyRoleWorkspace(user) {
    const role = ROLE_CONFIG[user.role] ? user.role : 'CONSUMER';
    const cfg = ROLE_CONFIG[role];

    // Sidebar user card
    document.getElementById('user-avatar').textContent = getInitials(user.fullName);
    document.getElementById('user-fullname').textContent = user.fullName || user.username;
    document.getElementById('user-username-text').textContent = `@${user.username}`;
    document.getElementById('user-role-pill').textContent = role;

    // Filter sidebar navigation strictly for this role
    document.getElementById('nav-role-group-label').textContent = `Không gian ${cfg.name}`;
    navBtns.forEach((btn) => {
      const allowed = (btn.dataset.roles || '').split(',').includes(role);
      btn.classList.toggle('hidden', !allowed);
    });

    // Role Hero Banner
    const hero = document.getElementById('role-hero-banner');
    hero.className = `role-hero-banner role-${role}`;
    document.getElementById('role-hero-badge').textContent = cfg.code;
    document.getElementById('role-hero-title').textContent = cfg.heroTitle;
    document.getElementById('role-hero-desc').textContent = cfg.heroDesc;

    const actionsEl = document.getElementById('role-hero-actions');
    actionsEl.innerHTML = cfg.actions
      .map((a) => `<button type="button" class="btn btn-sm ${a.cls}" data-hero-tab="${a.tab}">${escapeHtml(a.label)}</button>`)
      .join('');
    actionsEl.querySelectorAll('[data-hero-tab]').forEach((b) => {
      b.addEventListener('click', () => switchTab(b.dataset.heroTab));
    });

    // Open role's primary screen
    switchTab(cfg.defaultTab);
  }

  async function enterStudio(user, token) {
    state.currentUser = user;
    state.studioToken = token;
    localStorage.setItem('soa_studio_token', token);

    document.getElementById('auth-portal').classList.add('hidden');
    document.getElementById('studio-shell').classList.remove('hidden');

    applyRoleWorkspace(user);
    await refreshAll();
  }

  function exitToAuthPortal(toastMsg = null) {
    state.currentUser = null;
    state.studioToken = null;
    localStorage.removeItem('soa_studio_token');
    document.getElementById('studio-shell').classList.add('hidden');
    document.getElementById('auth-portal').classList.remove('hidden');
    if (toastMsg) showToast(toastMsg, 'info');
  }

  document.getElementById('form-studio-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    showAuthError(null);
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const strictRole = document.getElementById('chk-strict-role').checked;

    const res = await apiJson('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        password,
        expectedRole: strictRole ? state.selectedAuthRole : ''
      })
    });

    if (res.networkError) {
      showAuthError('Không kết nối được tới Spring Boot Backend (port 8080). Hãy kiểm tra backend đang chạy.');
      return;
    }
    if (!res.ok) {
      showAuthError(res.data?.error || 'Đăng nhập thất bại.');
      return;
    }

    await enterStudio(res.data.user, res.data.token);
    showToast(`Chào mừng ${res.data.user.fullName} (${res.data.user.role})!`, 'success');
  });

  document.querySelectorAll('[data-demo-login]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const role = btn.dataset.demoLogin;
      selectAuthRole(role);
      const cfg = ROLE_CONFIG[role];
      const res = await apiJson('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cfg.demoUsername, password: '123456', expectedRole: role })
      });
      if (res.networkError) {
        showAuthError('Spring Boot Backend (port 8080) chưa chạy.');
        return;
      }
      if (!res.ok) {
        showAuthError(res.data?.error || 'Không thể đăng nhập mẫu.');
        return;
      }
      await enterStudio(res.data.user, res.data.token);
      showToast(`Đã đăng nhập nhanh vai trò ${cfg.name}!`, 'success');
    });
  });

  document.getElementById('form-studio-register').addEventListener('submit', async (e) => {
    e.preventDefault();
    showAuthError(null);
    const fullName = document.getElementById('reg-fullname').value.trim();
    const username = document.getElementById('reg-username').value.trim();
    const organization = document.getElementById('reg-org').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;

    if (password !== confirm) {
      showAuthError('Mật khẩu xác nhận không khớp!');
      return;
    }

    const res = await apiJson('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName,
        username,
        organization,
        password,
        role: state.selectedAuthRole
      })
    });

    if (res.networkError) {
      showAuthError('Không kết nối được tới Spring Boot Backend (port 8080).');
      return;
    }
    if (!res.ok) {
      showAuthError(res.data?.error || 'Đăng ký thất bại.');
      return;
    }

    e.target.reset();
    await enterStudio(res.data.user, res.data.token);
    showToast(`Đăng ký thành công! Đang mở màn hình ${res.data.user.role}.`, 'success');
  });

  document.getElementById('btn-logout').addEventListener('click', async () => {
    if (state.studioToken) {
      await apiJson('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${state.studioToken}` }
      });
    }
    exitToAuthPortal('Đã đăng xuất. Bạn có thể chọn vai trò khác để trải nghiệm!');
  });

  // =========================================================================
  // 10. MYSQL DATABASE EXPLORER & DYNAMIC CONSUMER SYNC
  // =========================================================================
  function formatCurrencyVnd(amount) {
    return `${Number(amount || 0).toLocaleString('vi-VN')} đ`;
  }

  function syncConsumerDynamicOptions() {
    const stuSelect = document.getElementById('param-studentId');
    if (stuSelect) {
      const prev = stuSelect.value;
      const students = state.dbSummary?.students || [
        { studentId: 'SV001', fullName: 'Nguyễn Minh Anh' },
        { studentId: 'SV002', fullName: 'Trần Quốc Bảo' },
        { studentId: 'SV003', fullName: 'Lê Thị Thu Hà' },
        { studentId: 'SV004', fullName: 'Phạm Hoàng Nam' },
        { studentId: 'SV005', fullName: 'Vũ Ngọc Khánh' }
      ];
      stuSelect.innerHTML = students
        .map((s) => `<option value="${escapeHtml(s.studentId)}">${escapeHtml(s.studentId)} - ${escapeHtml(s.fullName)}</option>`)
        .join('') + '<option value="SV999">SV999 - (Thử mã không tồn tại)</option>';
      if (prev && [...stuSelect.options].some((o) => o.value === prev)) {
        stuSelect.value = prev;
      }
    }

    const prodSelect = document.getElementById('param-productId');
    if (prodSelect) {
      const prev = prodSelect.value;
      const products = state.inventory.length ? state.inventory : (state.dbSummary?.inventory || []);
      if (products.length) {
        prodSelect.innerHTML = products
          .map((p) => `<option value="${escapeHtml(p.productId)}">${escapeHtml(p.productId)} - ${escapeHtml(p.name)} (Tồn: ${p.stock})</option>`)
          .join('');
        if (prev && [...prodSelect.options].some((o) => o.value === prev)) {
          prodSelect.value = prev;
        }
      }
    }
  }

  function dbStatusBadge(status) {
    const val = String(status || '').toUpperCase();
    if (['SUCCESS', 'COMPLETED', 'SENT', 'DELIVERED', 'ĐANG HỌC'].includes(val)) {
      return `<span class="badge badge-green">${escapeHtml(status)}</span>`;
    }
    if (['IN_TRANSIT', 'READY_FOR_PICKUP'].includes(val)) {
      return `<span class="badge badge-amber">${escapeHtml(status)}</span>`;
    }
    if (['COMPENSATED_CANCELLED', 'FAILED', 'BẢO LƯU'].includes(val)) {
      return `<span class="badge badge-red">${escapeHtml(status)}</span>`;
    }
    return `<span class="badge">${escapeHtml(status)}</span>`;
  }

  function filterDbRows(rows, query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => JSON.stringify(row).toLowerCase().includes(q));
  }

  function openRecordDetailModal(title, recordObj) {
    document.getElementById('trace-modal-title').textContent = title;
    document.getElementById('trace-modal-meta').textContent = 'Bản ghi lưu trữ trong MySQL 8.0 (soa_service_hub)';
    document.getElementById('trace-modal-req').textContent = JSON.stringify({ database: 'soa_service_hub', table: state.activeDbTable }, null, 2);
    document.getElementById('trace-modal-resp').textContent = JSON.stringify(recordObj, null, 2);
    traceModal.classList.remove('hidden');
  }

  function renderDbTableRows(tableKey) {
    const db = state.dbSummary;
    if (!db) {
      return '<p class="muted">Đang tải dữ liệu từ MySQL...</p>';
    }

    if (tableKey === 'students') {
      const rows = filterDbRows(db.students || [], state.dbSearch);
      if (!rows.length) return '<p class="muted">Không có bản ghi sinh viên phù hợp.</p>';
      return `
        <table class="data-table">
          <thead>
            <tr><th>Mã SV</th><th>Họ và tên</th><th>Lớp</th><th>Ngành học</th><th>GPA</th><th>Trạng thái</th><th>Thao tác</th></tr>
          </thead>
          <tbody>
            ${rows.map((s) => `
              <tr>
                <td><strong>${escapeHtml(s.studentId)}</strong></td>
                <td>${escapeHtml(s.fullName)}</td>
                <td><code>${escapeHtml(s.className)}</code></td>
                <td>${escapeHtml(s.major)}</td>
                <td><strong>${Number(s.gpa ?? 0).toFixed(2)}</strong></td>
                <td>${dbStatusBadge(s.status)}</td>
                <td>
                  <div class="btn-group">
                    <button type="button" class="btn btn-xs btn-primary" data-db-lookup-student="${escapeHtml(s.studentId)}">⚡ Tra cứu</button>
                    <button type="button" class="btn btn-xs btn-outline" data-db-del-student="${escapeHtml(s.studentId)}">Xóa</button>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }

    if (tableKey === 'inventory') {
      const rows = filterDbRows(db.inventory || [], state.dbSearch);
      if (!rows.length) return '<p class="muted">Không có sản phẩm phù hợp.</p>';
      return `
        <table class="data-table">
          <thead>
            <tr><th>Mã SP</th><th>Tên sản phẩm</th><th>Tồn kho</th><th>Đơn giá</th><th>Thao tác</th></tr>
          </thead>
          <tbody>
            ${rows.map((p) => `
              <tr>
                <td><strong>${escapeHtml(p.productId)}</strong></td>
                <td>${escapeHtml(p.name)}</td>
                <td><span class="badge ${p.stock > 0 ? 'badge-blue' : 'badge-red'}">${p.stock}</span></td>
                <td><strong>${formatCurrencyVnd(p.priceVnd)}</strong></td>
                <td>
                  <button type="button" class="btn btn-xs btn-accent" data-db-order-product="${escapeHtml(p.productId)}">🛒 Đặt thử</button>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }

    if (tableKey === 'payments') {
      const rows = filterDbRows(db.payments || [], state.dbSearch);
      if (!rows.length) return '<p class="muted">Chưa có giao dịch thanh toán nào. Hãy thử gọi Payment Service.</p>';
      return `
        <table class="data-table">
          <thead>
            <tr><th>Mã GD</th><th>Mã đơn</th><th>Cổng TT</th><th>Số tiền</th><th>Phí</th><th>Trạng thái</th><th>Thời gian</th><th>Chi tiết</th></tr>
          </thead>
          <tbody>
            ${rows.map((p, idx) => `
              <tr>
                <td><code>${escapeHtml(p.transactionId)}</code></td>
                <td>${escapeHtml(p.orderRef || '—')}</td>
                <td><span class="badge badge-blue">${escapeHtml(p.method)}</span></td>
                <td><strong>${formatCurrencyVnd(p.amountVnd)}</strong></td>
                <td class="muted">${formatCurrencyVnd(p.feeVnd)}</td>
                <td>${dbStatusBadge(p.status)}</td>
                <td class="muted">${escapeHtml(p.paidAt)}</td>
                <td><button type="button" class="btn btn-xs btn-outline" data-db-inspect-type="payments" data-db-inspect-idx="${idx}">📄 Xem</button></td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }

    if (tableKey === 'shipments') {
      const rows = filterDbRows(db.shipments || [], state.dbSearch);
      if (!rows.length) return '<p class="muted">Chưa có vận đơn nào. Hãy thử gọi Shipping Service.</p>';
      return `
        <table class="data-table">
          <thead>
            <tr><th>Mã vận đơn</th><th>Đơn vị VC</th><th>Thành phố</th><th>Khối lượng</th><th>Cước phí</th><th>Trạng thái</th><th>Tiến trình</th></tr>
          </thead>
          <tbody>
            ${rows.map((s) => {
              const hlCls = state.highlightTrackingCode === s.trackingCode ? 'row-highlight' : '';
              return `<tr class="${hlCls}">
                <td><code>${escapeHtml(s.trackingCode)}</code></td>
                <td><span class="badge badge-purple">${escapeHtml(s.carrier)}</span></td>
                <td>${escapeHtml(s.destinationCity)}</td>
                <td>${Number(s.weightKg ?? 0)} kg</td>
                <td><strong>${formatCurrencyVnd(s.shippingFeeVnd)}</strong></td>
                <td>${dbStatusBadge(s.status)}</td>
                <td>
                  ${s.status === 'DELIVERED'
                    ? '<span class="muted">Hoàn tất</span>'
                    : `<button type="button" class="btn btn-xs btn-secondary" data-advance-ship="${escapeHtml(s.trackingCode)}">🚚 Cập nhật</button>`}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>`;
    }

    if (tableKey === 'notifications') {
      const rows = filterDbRows(db.notifications || [], state.dbSearch);
      if (!rows.length) return '<p class="muted">Chưa có lịch sử thông báo nào.</p>';
      return `
        <table class="data-table">
          <thead>
            <tr><th>Mã TB</th><th>Kênh</th><th>Người nhận</th><th>Tiêu đề</th><th>Trạng thái</th><th>Thời gian</th><th>Chi tiết</th></tr>
          </thead>
          <tbody>
            ${rows.map((n, idx) => `
              <tr>
                <td><code>${escapeHtml(n.messageId)}</code></td>
                <td><span class="badge badge-blue">${escapeHtml(n.channel)}</span></td>
                <td>${escapeHtml(n.recipient)}</td>
                <td>${escapeHtml(n.title)}</td>
                <td>${dbStatusBadge(n.status)}</td>
                <td class="muted">${escapeHtml(n.deliveredAt)}</td>
                <td><button type="button" class="btn btn-xs btn-outline" data-db-inspect-type="notifications" data-db-inspect-idx="${idx}">📄 Xem</button></td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }

    if (tableKey === 'orders') {
      const rows = filterDbRows(db.orders || [], state.dbSearch);
      if (!rows.length) return '<p class="muted">Chưa có đơn hàng nào. Hãy gọi Order Composite Service.</p>';
      return `
        <table class="data-table">
          <thead>
            <tr><th>Mã đơn</th><th>Sản phẩm</th><th>SL</th><th>Tổng tiền</th><th>Vận đơn</th><th>Trạng thái</th><th>Thao tác</th></tr>
          </thead>
          <tbody>
            ${rows.map((o, idx) => `
              <tr>
                <td><code>${escapeHtml(o.orderId)}</code></td>
                <td><strong>${escapeHtml(o.productId)}</strong> · ${escapeHtml(o.productName)}</td>
                <td>${o.quantity}</td>
                <td><strong>${formatCurrencyVnd(o.totalAmountVnd)}</strong></td>
                <td><code>${escapeHtml(o.trackingCode || '—')}</code></td>
                <td>${dbStatusBadge(o.status)}</td>
                <td>
                  <div class="btn-group">
                    <button type="button" class="btn btn-xs btn-outline" data-db-inspect-type="orders" data-db-inspect-idx="${idx}">📄 Xem</button>
                    ${o.trackingCode ? `<button type="button" class="btn btn-xs btn-secondary" data-db-jump-ship="${escapeHtml(o.trackingCode)}">🚚 Vận đơn</button>` : ''}
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }

    if (tableKey === 'users') {
      const rows = filterDbRows(db.users || [], state.dbSearch);
      if (!rows.length) return '<p class="muted">Chưa có tài khoản người dùng nào.</p>';
      return `
        <table class="data-table">
          <thead>
            <tr><th>Username</th><th>Họ tên</th><th>Vai trò</th><th>Tổ chức</th><th>Ngày tạo</th></tr>
          </thead>
          <tbody>
            ${rows.map((u) => `
              <tr>
                <td><code>${escapeHtml(u.username)}</code></td>
                <td><strong>${escapeHtml(u.fullName)}</strong></td>
                <td><span class="badge badge-blue">${escapeHtml(u.role)}</span></td>
                <td>${escapeHtml(u.organization || '—')}</td>
                <td class="muted">${escapeHtml(u.createdAt)}</td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }

    return '<p class="muted">Không tìm thấy bảng dữ liệu.</p>';
  }

  function renderDatabaseTab() {
    const countsGrid = document.getElementById('db-counts-grid');
    const tableWrap = document.getElementById('db-table-wrap');
    const revPill = document.getElementById('db-revenue-pill');
    if (!countsGrid || !tableWrap) return;

    const db = state.dbSummary;
    if (!db) {
      countsGrid.innerHTML = '<div class="metric-item"><span class="muted">Đang kết nối MySQL...</span><strong>—</strong></div>';
      tableWrap.innerHTML = '<p class="muted">Chưa có dữ liệu từ <code>/api/data/summary</code>.</p>';
      return;
    }

    const totalRevenue = (db.payments || [])
      .filter((p) => String(p.status || '').toUpperCase() === 'PAID' || String(p.status || '').toUpperCase() === 'SUCCESS')
      .reduce((sum, p) => sum + (Number(p.amountVnd) || 0), 0);
    if (revPill) revPill.textContent = `Tổng thu: ${formatCurrencyVnd(totalRevenue)}`;

    const cards = [
      { key: 'students', label: 'students', count: (db.students || []).length },
      { key: 'inventory', label: 'inventory_items', count: (db.inventory || []).length },
      { key: 'payments', label: 'payment_transactions', count: (db.payments || []).length },
      { key: 'shipments', label: 'shipments', count: (db.shipments || []).length },
      { key: 'notifications', label: 'notification_logs', count: (db.notifications || []).length },
      { key: 'orders', label: 'orders', count: (db.orders || []).length },
      { key: 'users', label: 'users', count: (db.users || []).length }
    ];

    countsGrid.innerHTML = cards.map((c) => `
      <button type="button" class="metric-item ${c.key === state.activeDbTable ? 'active' : ''}" data-db-card="${c.key}">
        <span class="muted"><code>${c.label}</code></span>
        <strong>${c.count} dòng</strong>
      </button>`).join('');

    countsGrid.querySelectorAll('[data-db-card]').forEach((card) => {
      card.addEventListener('click', () => {
        state.activeDbTable = card.dataset.dbCard;
        state.highlightTrackingCode = null;
        renderDatabaseTab();
      });
    });

    document.querySelectorAll('#db-table-tabs [data-db-table]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.dbTable === state.activeDbTable);
    });

    tableWrap.innerHTML = renderDbTableRows(state.activeDbTable);

    tableWrap.querySelectorAll('[data-db-lookup-student]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.dbLookupStudent;
        bindServiceInConsumer('student-service');
        const sel = document.getElementById('param-studentId');
        if (sel) sel.value = sid;
        switchTab('consumer');
        showToast(`Đã chọn hồ sơ ${sid} ở Student Service. Nhấn Execute để tra cứu!`, 'info');
      });
    });

    tableWrap.querySelectorAll('[data-db-order-product]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.dbOrderProduct;
        bindServiceInConsumer('order-composite-service');
        const sel = document.getElementById('param-productId');
        if (sel) sel.value = pid;
        switchTab('consumer');
        showToast(`Đã chọn sản phẩm ${pid} ở Order Service. Nhấn Execute để đặt hàng!`, 'info');
      });
    });

    tableWrap.querySelectorAll('[data-db-del-student]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sid = btn.dataset.dbDelStudent;
        const res = await apiJson(`/api/data/students/${encodeURIComponent(sid)}`, { method: 'DELETE' });
        if (!res.ok) {
          showToast(res.data?.error || `Không thể xóa ${sid}`, 'error');
          return;
        }
        await refreshAll();
        showToast(`Đã xóa sinh viên ${sid} khỏi MySQL!`, 'success');
      });
    });

    tableWrap.querySelectorAll('[data-advance-ship]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const trackingCode = btn.dataset.advanceShip;
        const res = await apiJson('/services/shipping/v1/advance', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ trackingCode })
        });
        if (!res.ok) {
          showToast(res.data?.error || 'Không thể cập nhật trạng thái vận đơn.', 'error');
          return;
        }
        await refreshAll();
        showToast(`Vận đơn ${trackingCode} -> ${res.data?.status || 'Cập nhật xong'}`, 'success');
      });
    });

    tableWrap.querySelectorAll('[data-db-jump-ship]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeDbTable = 'shipments';
        state.highlightTrackingCode = btn.dataset.dbJumpShip;
        renderDatabaseTab();
      });
    });

    tableWrap.querySelectorAll('[data-db-inspect-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.dbInspectType;
        const filtered = filterDbRows(state.dbSummary?.[type] || [], state.dbSearch);
        const rec = filtered[Number(btn.dataset.dbInspectIdx)];
        if (rec) openRecordDetailModal(`Chi tiết bản ghi (${type})`, rec);
      });
    });
  }

  document.getElementById('db-search-input')?.addEventListener('input', (e) => {
    state.dbSearch = e.target.value;
    renderDatabaseTab();
  });

  // =========================================================================
  // 11. ACCOUNT / ROLE SWITCH MODAL & SERVICE DETAIL MODAL
  // =========================================================================
  const roleSwitchModal = document.getElementById('role-switch-modal');
  const serviceDetailModal = document.getElementById('service-detail-modal');

  function openRoleSwitchModal() {
    if (!roleSwitchModal) return;
    const u = state.currentUser || {};
    const currentRole = u.role || 'PROVIDER';
    document.getElementById('role-modal-user-meta').textContent =
      `Đang đăng nhập: ${u.fullName || u.username || 'Khách'} (@${u.username || 'guest'}) · Vai trò: ${currentRole}`;
    roleSwitchModal.querySelectorAll('[data-switch-role]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.switchRole === currentRole);
    });
    roleSwitchModal.classList.remove('hidden');
  }

  function closeAllModals() {
    traceModal?.classList.add('hidden');
    roleSwitchModal?.classList.add('hidden');
    serviceDetailModal?.classList.add('hidden');
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });

  document.getElementById('sidebar-user-card')?.addEventListener('click', openRoleSwitchModal);
  document.getElementById('btn-open-role-modal')?.addEventListener('click', openRoleSwitchModal);
  document.getElementById('btn-close-role-modal')?.addEventListener('click', () => roleSwitchModal?.classList.add('hidden'));
  roleSwitchModal?.addEventListener('click', (e) => {
    if (e.target === roleSwitchModal) roleSwitchModal.classList.add('hidden');
  });

  document.getElementById('btn-modal-to-portal')?.addEventListener('click', () => {
    roleSwitchModal?.classList.add('hidden');
    exitToAuthPortal('Đã mở màn hình Đăng nhập & Đăng ký theo vai trò.');
  });

  roleSwitchModal?.querySelectorAll('[data-switch-role]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const role = btn.dataset.switchRole;
      const cfg = ROLE_CONFIG[role];
      if (!cfg) return;
      const res = await apiJson('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cfg.demoUsername, password: '123456', expectedRole: role })
      });
      if (!res.ok || !res.data?.user) {
        showToast(res.data?.error || 'Không thể chuyển vai trò.', 'error');
        return;
      }
      roleSwitchModal.classList.add('hidden');
      await enterStudio(res.data.user, res.data.token);
      showToast(`Đã chuyển sang vai trò ${cfg.name}!`, 'success');
    });
  });

  function openServiceDetailModal(serviceId) {
    const svc = state.services.find((s) => s.id === serviceId);
    if (!svc || !serviceDetailModal) return;
    state.modalServiceId = serviceId;
    document.getElementById('svc-modal-title').textContent = `${svc.name} (${svc.id})`;
    document.getElementById('svc-modal-sub').textContent =
      `Nhà cung cấp: ${svc.providerName} · Phiên bản v${svc.version} · Nhóm: ${svc.category}`;

    const calls = state.serviceStats[svc.id] || 0;
    document.getElementById('svc-modal-body').innerHTML = `
      <p class="mb-10">${escapeHtml(svc.description)}</p>
      <div class="visual-kv-grid">
        <div class="visual-kv">
          <div class="visual-kv-label">Endpoint</div>
          <div class="visual-kv-val"><code>${escapeHtml(svc.endpoint)}</code></div>
        </div>
        <div class="visual-kv">
          <div class="visual-kv-label">Trạng thái &amp; Lượt gọi</div>
          <div class="visual-kv-val">${statusBadge(svc.status)} · ${calls} lượt</div>
        </div>
        <div class="visual-kv">
          <div class="visual-kv-label">Bảo mật &amp; Giao thức</div>
          <div class="visual-kv-val">${svc.requiresAuth ? 'Bearer Token' : 'Công khai'} · ${escapeHtml((svc.protocols || ['REST/JSON']).join(', '))}</div>
        </div>
      </div>
    `;
    const canProvider = ['PROVIDER', 'GOVERNANCE'].includes(state.currentUser?.role || '');
    document.getElementById('btn-svc-modal-provider')?.classList.toggle('hidden', !canProvider);
    serviceDetailModal.classList.remove('hidden');
  }

  document.getElementById('btn-close-svc-modal')?.addEventListener('click', () => serviceDetailModal?.classList.add('hidden'));
  serviceDetailModal?.addEventListener('click', (e) => {
    if (e.target === serviceDetailModal) serviceDetailModal.classList.add('hidden');
  });

  document.getElementById('btn-svc-modal-consume')?.addEventListener('click', () => {
    if (!state.modalServiceId) return;
    const id = state.modalServiceId;
    serviceDetailModal?.classList.add('hidden');
    bindServiceInConsumer(id);
    switchTab('consumer');
  });

  document.getElementById('btn-svc-modal-contract')?.addEventListener('click', () => {
    if (!state.modalServiceId) return;
    const id = state.modalServiceId;
    serviceDetailModal?.classList.add('hidden');
    showContractDetails(id);
    switchTab('registry');
    document.getElementById('contract-json-view')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  document.getElementById('btn-svc-modal-provider')?.addEventListener('click', () => {
    serviceDetailModal?.classList.add('hidden');
    switchTab('provider');
  });

  document.getElementById('btn-refresh-db')?.addEventListener('click', async () => {
    const ok = await refreshAll();
    showToast(ok ? 'Đã đồng bộ dữ liệu trực tiếp từ MySQL!' : 'Không kết nối được backend.', ok ? 'success' : 'error');
  });

  document.querySelectorAll('#db-table-tabs [data-db-table]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeDbTable = btn.dataset.dbTable;
      renderDatabaseTab();
    });
  });

  document.getElementById('form-db-student')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      studentId: document.getElementById('db-stu-id').value.trim().toUpperCase(),
      fullName: document.getElementById('db-stu-name').value.trim(),
      className: document.getElementById('db-stu-class').value.trim(),
      major: document.getElementById('db-stu-major').value.trim(),
      gpa: Number(document.getElementById('db-stu-gpa').value || 3.2),
      status: document.getElementById('db-stu-status').value
    };
    const res = await apiJson('/api/data/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      showToast(res.data?.error || 'Lỗi lưu sinh viên vào MySQL.', 'error');
      return;
    }
    state.activeDbTable = 'students';
    e.target.reset();
    document.getElementById('db-stu-gpa').value = '3.50';
    await refreshAll();
    showToast(`Đã lưu hồ sơ ${payload.studentId} vào MySQL!`, 'success');
  });

  document.getElementById('form-db-product')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      productId: document.getElementById('db-prod-id').value.trim().toUpperCase(),
      name: document.getElementById('db-prod-name').value.trim(),
      stock: Number(document.getElementById('db-prod-stock').value || 0),
      priceVnd: Number(document.getElementById('db-prod-price').value || 0)
    };
    const res = await apiJson('/api/data/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      showToast(res.data?.error || 'Lỗi lưu sản phẩm vào MySQL.', 'error');
      return;
    }
    state.activeDbTable = 'inventory';
    e.target.reset();
    document.getElementById('db-prod-stock').value = '10';
    document.getElementById('db-prod-price').value = '4900000';
    await refreshAll();
    showToast(`Đã lưu sản phẩm ${payload.productId} vào MySQL!`, 'success');
  });

  // Initial startup: check backend health & restore saved studio session if valid
  async function initApp() {
    selectAuthRole('PROVIDER');
    const healthRes = await apiJson('/api/provider/health');
    if (healthRes.networkError) {
      setBackendHealthUI(false);
    } else {
      const fw = healthRes.ok && healthRes.data?.framework ? healthRes.data.framework : 'Spring Boot 3';
      setBackendHealthUI(true, `${fw} Online (:8080)`);
    }

    if (state.studioToken && !healthRes.networkError) {
      const meRes = await apiJson('/api/auth/me', {
        headers: { Authorization: `Bearer ${state.studioToken}` }
      });
      if (meRes.ok && meRes.data?.user) {
        await enterStudio(meRes.data.user, state.studioToken);
        return;
      }
      localStorage.removeItem('soa_studio_token');
      state.studioToken = null;
    }
    exitToAuthPortal();
  }

  initApp();
})();
