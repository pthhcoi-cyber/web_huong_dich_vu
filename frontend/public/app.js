(() => {
  const API_BASE =
    window.SOA_API_BASE ||
    (window.location.port === '8080' ? '' : 'http://localhost:8080');

  function apiUrl(path) {
    if (/^https?:\/\//i.test(path)) return path;
    return `${API_BASE}${path}`;
  }

  const PAGE_META = {
    provider: {
      title: 'Vận hành Nhà cung cấp (Service Provider)',
      subtitle: 'Công bố vòng đời dịch vụ, chuyển đổi CSDL SQL/NoSQL, Failover Node và chính sách Auth/Saga'
    },
    database: {
      title: 'Quản trị Dữ liệu Hệ thống',
      subtitle: 'Thêm, sửa, xóa hồ sơ sinh viên, kho hàng và theo dõi giao dịch, vận đơn, tài khoản'
    },
    'provider-metrics': {
      title: 'Thống kê Vận hành & Doanh thu Provider',
      subtitle: 'Theo dõi lưu lượng phục vụ của từng dịch vụ, doanh thu thanh toán và trạng thái tài nguyên'
    },
    registry: {
      title: 'Danh mục Dịch vụ (Service Registry)',
      subtitle: 'Tra cứu dịch vụ (Find), đồng bộ Endpoint lỗi thời và kiểm tra sức khỏe toàn danh mục'
    },
    'registry-contracts': {
      title: 'Quản trị Hợp đồng JSON Schema & WSDL',
      subtitle: 'Kiểm định cấu trúc Input/Output, sinh tài liệu WSDL XML và chấm điểm 6 tiêu chí tích hợp'
    },
    'registry-audit': {
      title: 'Nhật ký Discovery (Register & Find)',
      subtitle: 'Theo dõi các lượt Provider đăng ký dịch vụ và Consumer tra cứu danh mục qua Registry'
    },
    consumer: {
      title: 'Sử dụng Dịch vụ Trực tuyến',
      subtitle: 'Tra cứu thông tin, chọn đầu số phục vụ và xem kết quả phản hồi ngay trên trình duyệt'
    },
    workflow: {
      title: 'Đặt hàng & Mua sắm',
      subtitle: 'Chọn sản phẩm, ước tính cước giao hàng và theo dõi các đơn hàng đã đặt'
    },
    'consumer-receipts': {
      title: 'Biên lai Thanh toán, Vận đơn & Thông báo',
      subtitle: 'Xem lại lịch sử thanh toán, hành trình giao hàng và thông báo đơn hàng của bạn'
    },
    faultlab: {
      title: 'Giả lập Sự cố & Phục hồi Hệ thống (QA)',
      subtitle: 'Thực nghiệm 6 kịch bản lỗi vận hành và kiểm chứng cơ chế tự phục hồi / hoàn kho Saga'
    },
    overview: {
      title: 'Giám sát SLA, Kiến trúc SOA & Live Trace',
      subtitle: 'Quan sát trực tiếp chu trình Register – Find – Bind & Execute, độ trễ SLA 150ms và nhật ký thông điệp'
    },
    'ops-qos': {
      title: 'Kiểm thử Chịu tải & Chính sách QoS (Operations)',
      subtitle: 'Điều chỉnh độ trễ giả lập API Gateway, Rate Limiting (429) và bắn Stress Test kiểm chứng bảo vệ tải'
    }
  };

  const ROLE_CONFIG = {
    PROVIDER: {
      code: 'PROVIDER',
      name: 'Nhà cung cấp dịch vụ',
      defaultTab: 'provider',
      activeBtnCls: 'btn-primary',
      demoUsername: 'provider',
      heroTitle: 'Cổng Nhà cung cấp Dịch vụ',
      heroDesc: '',
      actions: [
        { label: 'Vận hành Dịch vụ', tab: 'provider', cls: 'btn-primary' },
        { label: 'Quản trị Dữ liệu', tab: 'database', cls: 'btn-outline' },
        { label: 'Thống kê & Doanh thu', tab: 'provider-metrics', cls: 'btn-outline' }
      ]
    },
    REGISTRY: {
      code: 'REGISTRY',
      name: 'Quản trị Danh mục',
      defaultTab: 'registry',
      activeBtnCls: 'btn-secondary',
      demoUsername: 'registry',
      heroTitle: 'Cổng Quản trị Danh mục & Hợp đồng (Service Registry)',
      heroDesc: 'Không gian riêng cho Registry Admin: Duyệt danh mục dịch vụ, kiểm định JSON Schema / WSDL XML và giám sát Register/Find.',
      actions: [
        { label: 'Danh mục & Tìm kiếm', tab: 'registry', cls: 'btn-secondary' },
        { label: 'Hợp đồng JSON / WSDL', tab: 'registry-contracts', cls: 'btn-outline' },
        { label: 'Nhật ký Register & Find', tab: 'registry-audit', cls: 'btn-outline' }
      ]
    },
    CONSUMER: {
      code: 'CONSUMER',
      name: 'Ứng dụng Khách',
      defaultTab: 'consumer',
      activeBtnCls: 'btn-accent',
      demoUsername: 'consumer',
      heroTitle: 'Cổng Khách hàng (Mua sắm & Dịch vụ)',
      heroDesc: 'Không gian dành cho Khách hàng: Đặt mua sản phẩm, ước tính cước giao nhận, gọi dịch vụ và theo dõi biên lai cá nhân.',
      actions: [
        { label: 'Gọi & Sử dụng Dịch vụ', tab: 'consumer', cls: 'btn-accent' },
        { label: 'Đặt hàng & Mua sắm', tab: 'workflow', cls: 'btn-outline' },
        { label: 'Biên lai & Vận đơn', tab: 'consumer-receipts', cls: 'btn-outline' }
      ]
    },
    GOVERNANCE: {
      code: 'OPERATIONS',
      name: 'Giám sát & Kiểm thử',
      defaultTab: 'faultlab',
      activeBtnCls: 'btn-primary',
      demoUsername: 'tester',
      heroTitle: 'Trung tâm Giám sát SLA & Kiểm thử Sự cố (Operations & QA)',
      heroDesc: 'Không gian riêng cho Operations/QA: Giả lập 6 sự cố thực tế, theo dõi SLA 150ms & Live Trace, và kiểm thử chịu tải Rate Limit.',
      actions: [
        { label: 'Giả lập 6 Sự cố', tab: 'faultlab', cls: 'btn-primary' },
        { label: 'Giám sát SLA & Trace', tab: 'overview', cls: 'btn-outline' },
        { label: 'Kiểm thử Tải & QoS', tab: 'ops-qos', cls: 'btn-outline' }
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
    circuitBreakers: [],
    cacheStats: null,
    activeTokensCount: 0,
    dbSummary: null,
    analytics: null,
    activeDbTable: 'students',
    dbSearch: '',
    highlightTrackingCode: null,
    modalServiceId: null,
    reqViewMode: 'preview', // 'preview' | 'edit' | 'curl'
    respViewMode: 'body', // 'body' | 'headers' | 'contract'
    lastReqBodyText: '',
    lastRespHeadersText: '',
    lastRespParsed: null,
    lastRespEndpoint: '',
    auditFilter: 'ALL',
    auditSearch: '',
    receiptsSearch: '',
    receiptsTypeFilter: 'ALL',
    orderStatusFilter: 'ALL',
    fixedFaults: new Set(),
    logs: [],
    logFilter: 'ALL',
    traceServiceFilter: 'ALL',
    logSearch: '',
    traceViewMode: 'table', // 'table' | 'sequence'
    regFilter: 'ALL',
    providerFilter: 'ALL',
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

  const SVG_MOON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const SVG_SUN = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
  const SVG_EYE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  const SVG_EYE_OFF = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

  function applyTheme(theme) {
    rootEl.setAttribute('data-theme', theme);
    localStorage.setItem('soa_theme', theme);
    if (themeIconEl) themeIconEl.innerHTML = theme === 'dark' ? SVG_SUN : SVG_MOON;
    if (themeLabelEl) themeLabelEl.textContent = theme === 'dark' ? 'Sáng' : 'Tối';
    const authIcon = document.getElementById('auth-theme-icon');
    if (authIcon) authIcon.innerHTML = theme === 'dark' ? SVG_SUN : SVG_MOON;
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

    const activeRole = state.currentUser?.role || 'PROVIDER';
    const activeCls = ROLE_CONFIG[activeRole]?.activeBtnCls || 'btn-primary';
    document.querySelectorAll('#role-hero-actions [data-hero-tab]').forEach((btn) => {
      const isMatch = btn.dataset.heroTab === tabId;
      btn.classList.remove('btn-primary', 'btn-secondary', 'btn-accent', 'btn-outline');
      btn.classList.add(isMatch ? activeCls : 'btn-outline');
    });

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

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(successMsg, 'success');
    } catch {
      showToast('Trình duyệt không hỗ trợ tự động sao chép.', 'warn');
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlightPayloadHtml(text, isXml = false) {
    const escaped = escapeHtml(text || '');
    if (isXml) {
      return escaped.replace(/(&lt;\/?[a-zA-Z0-9:_-]+(?:\s+[^&]*?)?&gt;)/g, '<span class="hl-xml">$1</span>');
    }
    return escaped.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
      (match) => {
        if (/^"/.test(match)) {
          if (/:$/.test(match)) return `<span class="hl-key">${match}</span>`;
          return `<span class="hl-str">${match}</span>`;
        }
        if (/true|false|null/.test(match)) return `<span class="hl-bool">${match}</span>`;
        return `<span class="hl-num">${match}</span>`;
      }
    );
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
    if (state.boundService) updateLiveRequestPreview(false);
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
    const [healthRes, provRes, logsRes, dbRes, analyticsRes] = await Promise.all([
      apiJson('/api/provider/health'),
      apiJson('/api/provider/state'),
      apiJson('/api/logs'),
      apiJson('/api/data/summary'),
      apiJson('/api/data/analytics')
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
      state.circuitBreakers = provRes.data.circuitBreakers || [];
      state.cacheStats = provRes.data.cacheStats || null;
      state.activeTokensCount = provRes.data.activeTokensCount ?? 0;
    }
    if (logsRes.ok) {
      state.logs = logsRes.data.logs || [];
    }
    if (dbRes.ok) {
      state.dbSummary = dbRes.data || null;
    }
    if (analyticsRes.ok) {
      state.analytics = analyticsRes.data || null;
    }

    renderOverview();
    renderProvider();
    renderProviderMetrics();
    renderRegistry(document.getElementById('registry-search-input').value);
    renderRegistryContractsPicker();
    renderRegistryAudit();
    renderConsumerSelect();
    syncConsumerDynamicOptions();
    renderOrdersLedger();
    renderConsumerReceipts();
    renderDatabaseTab();
    renderOpsQos();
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

    const protoSummary = document.getElementById('overview-protocol-summary');
    if (protoSummary) {
      const restCnt = state.logs.filter((l) => (l.protocol || '').includes('JSON')).length;
      const soapCnt = state.logs.filter((l) => (l.protocol || '').includes('SOAP') || (l.protocol || '').includes('XML')).length;
      const errPct = logsCount ? Math.round((state.logs.filter((l) => l.statusCode >= 400).length / logsCount) * 100) : 0;
      protoSummary.textContent = `REST: ${restCnt} · SOAP: ${soapCnt} · Lỗi: ${errPct}%`;
    }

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
    const svc = state.traceServiceFilter;
    return state.logs.filter((l) => {
      if (state.logFilter !== 'ALL' && l.stepType !== state.logFilter) return false;
      if (svc !== 'ALL' && !(l.target || '').toLowerCase().includes(svc.toLowerCase())) return false;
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

  document.getElementById('trace-service-filter')?.addEventListener('change', (e) => {
    state.traceServiceFilter = e.target.value;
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
      if (target === 'registry') {
        switchRoleAndGo('REGISTRY', 'registry');
      } else if (target === 'consumer') {
        switchRoleAndGo('CONSUMER', 'consumer');
      } else if (target === 'provider') {
        switchRoleAndGo('PROVIDER', 'provider');
      }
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
        switchRoleAndGo('REGISTRY', 'registry');
      } else if (target === 'trace') {
        document.getElementById('trace-filter-bar')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (target === 'latency') {
        document.getElementById('latency-chart-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (target === 'security') {
        switchTab('faultlab');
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

      updateTour(4, 'Xác thực qua Auth Service lấy Token rồi gọi Student Service & cập nhật Trace...');
      const tokRes = await callServiceDirect('/services/auth/v1/token', { username: 'consumer', password: '123456' });
      const tok = tokRes.data?.token || null;
      await callServiceDirect('/services/student/v1/lookup', { studentId: 'SV003' }, tok);
      await refreshAll();
      document.getElementById('trace-filter-bar')?.scrollIntoView({ behavior: 'smooth', block: 'center' });

      showToast('Hoàn tất Trình diễn tự động chu trình SOA trên Live Trace!', 'success');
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
  const CORE_SERVICE_IDS = new Set([
    'auth-service', 'student-service', 'weather-service', 'payment-service',
    'notification-service', 'shipping-service', 'order-composite-service'
  ]);

  function collectProviderWarnings() {
    const warnings = [];
    const cfg = state.providerConfig || {};
    state.services.forEach((s) => {
      if (s.status !== 'UP') {
        warnings.push({
          severity: 'high',
          badge: s.status,
          title: `Dịch vụ ${s.name} đang ở trạng thái ${s.status}`,
          detail: `Endpoint ${s.endpoint} hiện không sẵn sàng phục vụ yêu cầu bình thường từ khách hàng.`,
          fixType: 'up',
          serviceId: s.id,
          fixLabel: 'Bật lại UP'
        });
      }
      if (s.staleEndpoint) {
        warnings.push({
          severity: 'high',
          badge: 'STALE 404',
          title: `Endpoint của ${s.id} bị lỗi thời trên Registry`,
          detail: 'Registry vẫn trỏ tới đường dẫn cũ khiến client gặp lỗi 404.',
          fixType: 'config-safe',
          fixLabel: 'Đồng bộ lại'
        });
      }
    });
    if (cfg.breakingChange) {
      warnings.push({
        severity: 'medium',
        badge: 'BREAKING',
        title: 'Đang bật Breaking Change (fullName → hoVaTen)',
        detail: 'Thay đổi tên trường phản hồi ở student-service có thể làm lỗi ứng dụng dùng v1.',
        fixType: 'config-safe',
        fixLabel: 'Tắt Breaking Change'
      });
    }
    if (cfg.weatherPrimaryUp === false) {
      warnings.push({
        severity: cfg.weatherSelfHealing ? 'medium' : 'high',
        badge: cfg.weatherSelfHealing ? 'FAILOVER' : 'NODE DOWN',
        title: 'Weather-Node-1 (Primary) đang ngoại tuyến',
        detail: cfg.weatherSelfHealing
          ? 'Hệ thống đang chuyển tải tạm sang Weather-Node-2 nhờ Self-Healing.'
          : 'Self-Healing đang tắt, dịch vụ thời tiết có thể trả lỗi 504 Timeout!',
        fixType: 'config-safe',
        fixLabel: 'Khôi phục Node-1'
      });
    }
    if (cfg.orderPaymentFail) {
      warnings.push({
        severity: 'medium',
        badge: 'SIMULATION',
        title: 'Đang bật giả lập Payment thất bại',
        detail: 'Mọi giao dịch đặt hàng mới sẽ thất bại ở bước thanh toán để kiểm thử.',
        fixType: 'config-safe',
        fixLabel: 'Tắt giả lập lỗi'
      });
    }
    if (cfg.authEnforced === false) {
      warnings.push({
        severity: 'high',
        badge: 'SECURITY',
        title: 'Kiểm tra Bearer Token đang TẮT',
        detail: 'Dịch vụ bảo mật có thể bị truy cập mà không cần token hợp lệ.',
        fixType: 'config-safe',
        fixLabel: 'Bật lại bảo mật'
      });
    }
    if (Number(cfg.simulatedLatencyMs || 0) >= 200) {
      warnings.push({
        severity: 'medium',
        badge: `${cfg.simulatedLatencyMs}ms`,
        title: `Độ trễ giả lập đang vượt ngưỡng SLA (${cfg.simulatedLatencyMs}ms)`,
        detail: 'Khuyến nghị đưa độ trễ giả lập về 0ms sau khi hoàn tất kiểm thử.',
        fixType: 'config-safe',
        fixLabel: 'Đặt về 0ms'
      });
    }
    (state.circuitBreakers || []).forEach((cb) => {
      if (String(cb.state || '').toUpperCase() === 'OPEN') {
        warnings.push({
          severity: 'high',
          badge: 'CIRCUIT OPEN',
          title: `Circuit Breaker đang ngắt mạch tại ${cb.service}`,
          detail: 'Các yêu cầu tới dịch vụ này hiện bị chặn Fail-Fast (503).',
          fixType: 'config-safe',
          fixLabel: 'Đóng lại mạch'
        });
      }
    });
    return warnings;
  }

  async function updateServiceStatus(id, status) {
    const res = await apiJson('/api/registry/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status })
    });
    if (res.ok) {
      await refreshAll();
    }
    return res;
  }

  function renderProvider() {
    const listEl = document.getElementById('provider-services-list');
    const regCard = document.getElementById('provider-register-card');
    if (regCard) {
      regCard.classList.toggle('hidden', state.providerFilter !== 'ALL');
    }
    const warnings = collectProviderWarnings();
    const issuesBtn = document.getElementById('btn-prov-filter-issues');
    if (issuesBtn) issuesBtn.textContent = `Cảnh báo (${warnings.length})`;

    if (state.providerFilter === 'ISSUES') {
      if (!warnings.length) {
        listEl.innerHTML = `<div class="provider-warning-empty">
          <strong>Không có cảnh báo nào</strong>
          <p>Tất cả dịch vụ đang hoạt động ổn định (UP) và các chính sách Provider ở trạng thái an toàn.</p>
        </div>`;
        return;
      }
      listEl.innerHTML = warnings.map((w) => `
        <div class="provider-warning-card ${w.severity === 'high' ? 'severity-high' : ''}">
          <div>
            <div class="provider-warning-title">
              <span class="badge ${w.severity === 'high' ? 'badge-red' : 'badge-amber'}">${escapeHtml(w.badge)}</span>
              <span>${escapeHtml(w.title)}</span>
            </div>
            <div class="provider-warning-desc">${escapeHtml(w.detail)}</div>
          </div>
          <div class="btn-group">
            ${w.fixType === 'up'
              ? `<button type="button" class="btn btn-xs btn-secondary" data-warn-fix-up="${escapeHtml(w.serviceId)}">${escapeHtml(w.fixLabel)}</button>`
              : `<button type="button" class="btn btn-xs btn-outline" data-warn-fix-config="1">${escapeHtml(w.fixLabel)}</button>`}
          </div>
        </div>
      `).join('');

      listEl.querySelectorAll('[data-warn-fix-up]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.dataset.warnFixUp;
          const res = await updateServiceStatus(id, 'UP');
          if (res.ok) showToast(`Đã khôi phục dịch vụ ${id} về trạng thái UP.`, 'success');
          else showToast(res.data?.error || `Không thể bật lại ${id}`, 'error');
        });
      });

      listEl.querySelectorAll('[data-warn-fix-config]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await apiJson('/api/provider/reset', { method: 'POST' });
          await refreshAll();
          showToast('Đã khôi phục cấu hình Provider về trạng thái an toàn!', 'success');
        });
      });
      return;
    }

    const filtered = state.services.filter((s) => {
      if (state.providerFilter === 'REGISTERED') return s.registered;
      if (state.providerFilter === 'UNREGISTERED') return !s.registered;
      return true;
    });

    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-ledger-box">${state.providerFilter === 'UNREGISTERED'
        ? 'Tất cả dịch vụ hiện có đều đã được đăng ký lên Registry.'
        : 'Chưa có dịch vụ nào khớp bộ lọc đang chọn.'}</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((s) => {
        const regBadge = s.registered
          ? '<span class="badge badge-green">Đã đăng ký</span>'
          : '<span class="badge badge-amber">Chưa đăng ký</span>';
        const calls = state.serviceStats[s.id] || 0;
        const callsBadge = calls > 0 ? `<span class="badge badge-purple">${calls} lượt gọi</span>` : '';
        const btn = s.registered
          ? `<button class="btn btn-sm btn-outline" data-deregister="${escapeHtml(s.id)}">Hủy đăng ký</button>`
          : `<button class="btn btn-sm btn-primary" data-register="${escapeHtml(s.id)}">Đăng ký</button>`;
        const delBtn = CORE_SERVICE_IDS.has(s.id)
          ? ''
          : `<button class="btn btn-sm btn-outline" data-delete-service="${escapeHtml(s.id)}" title="Xóa dịch vụ mở rộng khỏi MySQL">Xóa</button>`;
        return `<div class="provider-card">
          <div class="provider-card-info">
            <div class="provider-card-head">
              <strong>${escapeHtml(s.name)}</strong>
              <div class="provider-card-badges">${regBadge} ${statusBadge(s.status)} ${callsBadge}</div>
            </div>
            <p><code>${escapeHtml(s.id)}</code> · <code>${escapeHtml(s.endpoint)}</code> · v${escapeHtml(s.version)} · ${escapeHtml(s.providerName)}</p>
          </div>
          <div class="provider-card-actions">
            ${btn}
            <button class="btn btn-sm btn-outline" data-toggle-status="${escapeHtml(s.id)}" data-cur-status="${escapeHtml(s.status)}" title="Chuyển trạng thái UP / Bảo trì (DEGRADED)">${s.status === 'UP' ? 'Bảo trì' : 'Bật UP'}</button>
            <button class="btn btn-sm btn-outline" data-quick-bind="${escapeHtml(s.id)}" title="Kiểm tra nhanh Endpoint">Test →</button>
            ${delBtn}
          </div>
        </div>`;
      })
      .join('');

    listEl.querySelectorAll('[data-delete-service]').forEach((b) => {
      b.addEventListener('click', async () => {
        const sid = b.dataset.deleteService;
        const res = await apiJson(`/api/registry/services/${encodeURIComponent(sid)}`, { method: 'DELETE' });
        if (!res.ok) {
          showToast(res.data?.error || `Không thể xóa dịch vụ ${sid}`, 'error');
          return;
        }
        await refreshAll();
        showToast(`Đã xóa dịch vụ mở rộng ${sid} khỏi MySQL!`, 'success');
      });
    });

    listEl.querySelectorAll('[data-toggle-status]').forEach((b) => {
      b.addEventListener('click', async () => {
        const id = b.dataset.toggleStatus;
        const nextStatus = b.dataset.curStatus === 'UP' ? 'DEGRADED' : 'UP';
        const res = await updateServiceStatus(id, nextStatus);
        if (res.ok) showToast(`Đã chuyển ${id} sang trạng thái ${nextStatus}`, nextStatus === 'UP' ? 'success' : 'warn');
        else showToast(res.data?.error || `Không thể cập nhật ${id}`, 'error');
      });
    });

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
        openServiceDetailModal(b.dataset.quickBind);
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
    const cbChk = document.getElementById('chk-circuit-breaker');
    if (cbChk) cbChk.checked = Boolean(cfg.circuitBreakerEnabled);
    const cacheChk = document.getElementById('chk-cache-enabled');
    if (cacheChk) cacheChk.checked = Boolean(cfg.responseCacheEnabled);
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
  document.getElementById('chk-circuit-breaker')?.addEventListener('change', (e) =>
    updateProviderConfig({ circuitBreakerEnabled: e.target.checked }, e.target.checked ? 'Đã bật Circuit Breaker (3 lỗi → OPEN 503)' : 'Đã tắt Circuit Breaker'));
  document.getElementById('chk-cache-enabled')?.addEventListener('change', (e) =>
    updateProviderConfig({ responseCacheEnabled: e.target.checked }, e.target.checked ? 'Đã bật Gateway Cache (TTL 30s)' : 'Đã tắt Gateway Cache'));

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
    document.getElementById('provider-services-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
              <button class="btn btn-sm btn-outline" data-detail-service="${escapeHtml(s.id)}">Chi tiết</button>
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
        switchTab('registry-contracts');
      });
    });

    tbody.querySelectorAll('[data-use-service]').forEach((b) => {
      b.addEventListener('click', () => {
        const sid = b.dataset.useService;
        switchRoleAndGo('CONSUMER', 'consumer', () => bindServiceInConsumer(sid));
      });
    });

    if (state.selectedContractId) {
      showContractDetails(state.selectedContractId);
    }

    const depMap = document.getElementById('registry-dependency-map');
    if (depMap) {
      const getSvc = (id) => state.services.find((x) => x.id === id);
      const badgeOf = (id) => {
        const svc = getSvc(id);
        return svc ? statusBadge(svc.status) : '<span class="badge">—</span>';
      };
      depMap.innerHTML = `
        <div class="scenario-item" style="display:block">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <strong>Order Composite Flow</strong> ${badgeOf('order-composite-service')}
          </div>
          <p class="muted" style="margin:0;font-size:12px">Phụ thuộc: <code>Auth</code> → <code>Payment</code> → <code>Shipping</code> → <code>Notification</code></p>
        </div>
        <div class="scenario-item" style="display:block">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <strong>Dịch vụ Bảo mật IAM</strong> ${badgeOf('auth-service')}
          </div>
          <p class="muted" style="margin:0;font-size:12px">Cấp Token cho: <code>Student v1/v2</code>, <code>Order</code>, <code>CRM Profile</code></p>
        </div>
        <div class="scenario-item" style="display:block">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <strong>Dịch vụ Độc lập / Tự phục hồi</strong> ${badgeOf('weather-service')}
          </div>
          <p class="muted" style="margin:0;font-size:12px"><code>Weather (Failover 2 Node)</code> · <code>Shipping</code> · <code>Currency FX</code></p>
        </div>
      `;
    }
  }

  async function showContractDetails(serviceId) {
    const svc = state.services.find((s) => s.id === serviceId);
    if (!svc) return;
    state.selectedContractId = serviceId;
    document.getElementById('contract-selected-name').textContent = `${svc.id} (v${svc.version})`;

    document.getElementById('btn-contract-json').className =
      'btn btn-xs ' + (state.contractMode === 'json' ? 'btn-active-choice' : 'btn-outline');
    document.getElementById('btn-contract-openapi').className =
      'btn btn-xs ' + (state.contractMode === 'openapi' ? 'btn-active-choice' : 'btn-outline');
    document.getElementById('btn-contract-wsdl').className =
      'btn btn-xs ' + (state.contractMode === 'wsdl' ? 'btn-active-choice' : 'btn-outline');

    if (state.contractMode === 'wsdl') {
      const res = await fetch(apiUrl(`/api/registry/wsdl/${encodeURIComponent(svc.id)}`)).catch(() => null);
      document.getElementById('contract-json-view').textContent = res && res.ok
        ? await res.text()
        : 'Không tải được WSDL từ Spring Boot Registry.';
    } else if (state.contractMode === 'openapi') {
      const res = await apiJson(`/api/registry/openapi/${encodeURIComponent(svc.id)}`);
      document.getElementById('contract-json-view').textContent = res.ok && res.data
        ? JSON.stringify(res.data, null, 2)
        : 'Không tải được OpenAPI 3.0 từ Spring Boot Registry.';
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

    const sampleInputs = {
      'auth-service': { username: 'consumer', password: '123456' },
      'student-service': { studentId: 'SV001' },
      'weather-service': { city: 'Ha Noi' },
      'payment-service': { method: 'VNPAY', amountVnd: 550000, orderRef: 'ORD-01' },
      'notification-service': { channel: 'EMAIL', recipient: 'khach@example.com', title: 'Xác nhận', message: 'OK' },
      'shipping-service': { carrier: 'GHN', city: 'Da Nang', weightKg: 2.0 },
      'order-composite-service': { productId: 'SP01', quantity: 1, address: 'Hà Nội' },
      'currency-service': { amount: 100, fromCurrency: 'USD' },
      'crm-service': { customerId: 'KH001' }
    };
    const testBox = document.getElementById('contract-test-input');
    if (testBox) {
      testBox.value = JSON.stringify(sampleInputs[serviceId] || { message: 'Hello SOA' }, null, 2);
    }
    document.getElementById('contract-validate-result')?.classList.add('hidden');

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

    const verBadge = document.getElementById('contract-version-badge');
    const diffEl = document.getElementById('contract-version-diff');
    if (verBadge && diffEl) {
      if (serviceId === 'student-service') {
        verBadge.textContent = 'v1.0 ↔ v2.0';
        diffEl.innerHTML = `
          <div class="contract-check-item"><span><code>studentId</code> (v1) → <code>maSinhVien</code> (v2)</span><span class="badge badge-green">Đổi tên có kiểm soát</span></div>
          <div class="contract-check-item"><span><code>fullName</code> (v1) → <code>hoVaTen</code> (v2)</span><span class="badge badge-amber">Breaking nếu ghi đè v1</span></div>
          <div class="contract-check-item"><span><code>gpa</code> (v1) → <code>diemTrungBinh</code> (v2)</span><span class="badge badge-blue">Chạy song song 2 endpoint</span></div>
        `;
      } else {
        verBadge.textContent = `v${svc.version}`;
        diffEl.innerHTML = `
          <div class="contract-check-item"><span>Endpoint hiện tại</span><code>${escapeHtml(svc.endpoint)}</code></div>
          <div class="contract-check-item"><span>Khả năng tương thích</span><span class="badge badge-green">Backward-compatible (${escapeHtml((svc.protocols || ['REST/JSON']).join(', '))})</span></div>
        `;
      }
    }
  }

  document.getElementById('btn-contract-json').addEventListener('click', () => {
    state.contractMode = 'json';
    if (state.selectedContractId) showContractDetails(state.selectedContractId);
  });

  document.getElementById('btn-contract-openapi')?.addEventListener('click', () => {
    state.contractMode = 'openapi';
    if (state.selectedContractId) showContractDetails(state.selectedContractId);
  });

  document.getElementById('btn-contract-wsdl').addEventListener('click', () => {
    state.contractMode = 'wsdl';
    if (state.selectedContractId) showContractDetails(state.selectedContractId);
  });

  document.getElementById('btn-copy-contract').addEventListener('click', async () => {
    const txt = document.getElementById('contract-json-view').textContent;
    await copyToClipboard(txt, 'Đã sao chép hợp đồng dịch vụ!');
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
    const res = await apiJson('/api/registry/probe');
    const rtt = Math.round(performance.now() - t0);
    await refreshAll();
    const card = document.getElementById('registry-probe-result');
    if (res.ok && res.data) {
      const d = res.data;
      const checks = Array.isArray(d.checks) ? d.checks : [];
      if (card) {
        card.innerHTML = `
          <div class="visual-result-header">
            <strong>Kết quả Health Probe Danh mục (${rtt}ms)</strong>
            <div class="btn-group">
              <span class="badge badge-green">${d.healthy}/${d.total} Khỏe mạnh</span>
              ${d.degraded > 0 ? `<span class="badge badge-red">${d.degraded} Cảnh báo/Lỗi</span>` : ''}
            </div>
          </div>
          <div class="visual-kv-grid">
            ${checks.map((c) => `
              <div class="visual-kv">
                <div class="visual-kv-label"><code>${escapeHtml(c.id)}</code></div>
                <div class="visual-kv-val">
                  <span class="badge ${c.healthy ? 'badge-green' : 'badge-red'}">${escapeHtml(c.status)}${c.staleEndpoint ? ' · STALE' : ''}</span>
                </div>
              </div>`).join('')}
          </div>`;
        card.classList.remove('hidden');
      }
      showToast(`Health Probe (${rtt}ms): ${d.healthy}/${d.total} dịch vụ khỏe mạnh`, d.degraded > 0 ? 'warn' : 'success');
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
    updateLiveRequestPreview(true);
  }

  function renderBoundInfo() {
    const svc = state.boundService;
    if (!svc) return;
    document.getElementById('bound-endpoint-info').innerHTML =
      `Đã kết nối tới <code>${escapeHtml(svc.endpoint)}</code> · Nhà cung cấp: <strong>${escapeHtml(svc.providerName)}</strong> · Trạng thái: ${statusBadge(svc.status)}`;
  }

  function renderDynamicConsumerForm(svc) {
    const container = document.getElementById('consumer-dynamic-form');
    if (svc.id === 'auth-service') {
      container.innerHTML = `
        <div class="form-grid">
          <div class="form-row">
            <label>Tên đăng nhập (username)</label>
            <input type="text" id="param-username" value="consumer" placeholder="3–30 ký tự không dấu, số hoặc _" />
          </div>
          <div class="form-row">
            <label>Mật khẩu (password)</label>
            <input type="text" id="param-password" value="123456" placeholder="6–128 ký tự, không toàn dấu cách" />
          </div>
        </div>
        <div class="input-rules-box" id="auth-input-rules">
          <div class="input-rules-title">Điều kiện nhập Tên đăng nhập &amp; Mật khẩu:</div>
          <ul class="input-rules-list">
            <li><strong>Tên đăng nhập:</strong> Tự động bỏ khoảng trắng đầu/cuối; dài <strong>3–30 ký tự</strong>, chỉ gồm chữ cái không dấu, chữ số hoặc dấu gạch dưới (<code>_</code>).</li>
            <li><strong>Mật khẩu:</strong> Dài <strong>6–128 ký tự</strong>, không được chỉ chứa khoảng trắng; đối chiếu khớp với tài khoản đã đăng ký.</li>
            <li><strong>Tài khoản mẫu hợp lệ:</strong> <code>consumer / 123456</code>, <code>admin / admin123</code> hoặc <code>student / sv123</code>.</li>
          </ul>
        </div>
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
      const paidTxns = (state.dbSummary?.payments || []).filter((p) => String(p.status || '').toUpperCase() !== 'REFUNDED').map((p) => p.transactionId);
      const allTxns = (state.dbSummary?.payments || []).map((p) => p.transactionId);
      const firstTx = paidTxns[0] || allTxns[0] || 'TXN-DEMO-01';
      container.innerHTML = `
        <div class="form-grid">
          <div class="form-row full">
            <label>Thao tác cổng thanh toán (Operation)</label>
            <select id="param-pay-mode">
              <option value="charge">1. Thanh toán hóa đơn (/v1/charge)</option>
              <option value="refund">2. Hoàn tiền giao dịch (/v1/refund)</option>
            </select>
          </div>
          <div class="form-row" data-pay-group="charge">
            <label>Phương thức thanh toán</label>
            <select id="param-pay-method">
              <option value="VNPAY">VNPay QR</option>
              <option value="MOMO">Ví MoMo</option>
              <option value="VISA">Thẻ Visa / Mastercard</option>
              <option value="WALLET">Ví nội bộ</option>
            </select>
          </div>
          <div class="form-row" data-pay-group="charge">
            <label>Số tiền (VND)</label>
            <input type="number" id="param-pay-amount" value="550000" min="1000" step="1000" />
          </div>
          <div class="form-row full" data-pay-group="charge">
            <label>Mã đơn tham chiếu (orderRef)</label>
            <input type="text" id="param-pay-ref" value="ORD-2026-01" />
          </div>
          <div class="form-row full hidden" data-pay-group="refund">
            <label>Mã giao dịch cần hoàn tiền (transactionId)</label>
            <input type="text" id="param-pay-txid" list="pay-txid-list" value="${escapeHtml(firstTx)}" placeholder="vd: TXN-..." />
            <datalist id="pay-txid-list">
              ${allTxns.map((id) => `<option value="${escapeHtml(id)}"></option>`).join('')}
            </datalist>
          </div>
        </div>
      `;
      const payModeSel = document.getElementById('param-pay-mode');
      payModeSel?.addEventListener('change', () => {
        const isRefund = payModeSel.value === 'refund';
        container.querySelectorAll('[data-pay-group="charge"]').forEach((el) => el.classList.toggle('hidden', isRefund));
        container.querySelectorAll('[data-pay-group="refund"]').forEach((el) => el.classList.toggle('hidden', !isRefund));
      });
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
      const recentShip = (state.dbSummary?.shipments || []).map((s) => s.trackingCode);
      const firstCode = recentShip[0] || 'GHN-00001';
      container.innerHTML = `
        <div class="form-grid">
          <div class="form-row full">
            <label>Thao tác nghiệp vụ (Operation)</label>
            <select id="param-ship-mode">
              <option value="quote">1. Báo giá &amp; Tạo vận đơn mới (/v1/quote)</option>
              <option value="track">2. Tra cứu hành trình vận đơn (/v1/track)</option>
            </select>
          </div>
          <div class="form-row" data-ship-group="quote">
            <label>Đơn vị vận chuyển</label>
            <select id="param-ship-carrier">
              <option value="GHN">Giao Hàng Nhanh (GHN)</option>
              <option value="GHTK">Giao Hàng Tiết Kiệm (GHTK)</option>
              <option value="VIETTEL_POST">Viettel Post</option>
            </select>
          </div>
          <div class="form-row" data-ship-group="quote">
            <label>Tỉnh / Thành phố nhận</label>
            <select id="param-ship-city">
              <option value="Ha Noi">Hà Nội</option>
              <option value="TP.HCM">TP. Hồ Chí Minh</option>
              <option value="Da Nang">Đà Nẵng</option>
              <option value="Can Tho">Cần Thơ</option>
              <option value="Hai Phong">Hải Phòng</option>
            </select>
          </div>
          <div class="form-row full" data-ship-group="quote">
            <label>Trọng lượng kiện hàng (kg)</label>
            <input type="number" id="param-ship-weight" value="2.5" min="0.5" step="0.5" />
          </div>
          <div class="form-row full hidden" data-ship-group="track">
            <label>Mã vận đơn cần tra cứu (trackingCode)</label>
            <input type="text" id="param-ship-tracking" list="ship-tracking-list" value="${escapeHtml(firstCode)}" placeholder="vd: GHN-123456" />
            <datalist id="ship-tracking-list">
              ${recentShip.map((c) => `<option value="${escapeHtml(c)}"></option>`).join('')}
            </datalist>
          </div>
        </div>
      `;
      const modeSel = document.getElementById('param-ship-mode');
      modeSel?.addEventListener('change', () => {
        const isTrack = modeSel.value === 'track';
        container.querySelectorAll('[data-ship-group="quote"]').forEach((el) => el.classList.toggle('hidden', isTrack));
        container.querySelectorAll('[data-ship-group="track"]').forEach((el) => el.classList.toggle('hidden', !isTrack));
      });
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
    } else if (svc.id === 'currency-service' || (svc.endpoint && svc.endpoint.includes('/currency/'))) {
      container.innerHTML = `
        <div class="form-grid">
          <div class="form-row">
            <label>Loại ngoại tệ (fromCurrency)</label>
            <select id="param-fx-currency">
              <option value="USD">USD (Đô la Mỹ)</option>
              <option value="EUR">EUR (Euro)</option>
              <option value="JPY">JPY (Yên Nhật)</option>
              <option value="GBP">GBP (Bảng Anh)</option>
            </select>
          </div>
          <div class="form-row">
            <label>Số tiền cần quy đổi (amount)</label>
            <input type="number" id="param-fx-amount" value="100" min="1" step="any" />
          </div>
        </div>
      `;
    } else if (svc.id === 'crm-service' || (svc.endpoint && svc.endpoint.includes('/crm/'))) {
      container.innerHTML = `
        <div class="form-row">
          <label>Mã khách hàng CRM (customerId)</label>
          <select id="param-crm-id">
            <option value="KH001">KH001 - Khách hàng VIP Platinum</option>
            <option value="KH002">KH002 - Khách hàng Thành viên Gold</option>
            <option value="KH009">KH009 - Khách hàng Doanh nghiệp VIP</option>
          </select>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="form-row">
          <label>Thông điệp gửi tới dịch vụ (message)</label>
          <input type="text" id="param-message" value="Xin chào từ Service Consumer!" />
        </div>
        <div class="input-rules-box">
          <div class="input-rules-title">Điều kiện nhập liệu:</div>
          <ul class="input-rules-list">
            <li><strong>Thông điệp:</strong> Không để trống khi gửi yêu cầu đến dịch vụ.</li>
          </ul>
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
      if (document.getElementById('param-pay-mode')?.value === 'refund') {
        return { transactionId: document.getElementById('param-pay-txid')?.value.trim() || '' };
      }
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
      if (document.getElementById('param-ship-mode')?.value === 'track') {
        return { trackingCode: document.getElementById('param-ship-tracking')?.value.trim() || '' };
      }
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
    if (svc.id === 'currency-service' || (svc.endpoint && svc.endpoint.includes('/currency/'))) {
      return {
        fromCurrency: document.getElementById('param-fx-currency')?.value || 'USD',
        amount: Number(document.getElementById('param-fx-amount')?.value || 100)
      };
    }
    if (svc.id === 'crm-service' || (svc.endpoint && svc.endpoint.includes('/crm/'))) {
      return {
        customerId: document.getElementById('param-crm-id')?.value || 'KH001'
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

    if (status === 503 || parsedJson.code === '503 CIRCUIT_OPEN') {
      card.innerHTML = `
        <div class="visual-result-header">
          <div>
            <strong>Ngắt mạch bảo vệ tức thì (503 CIRCUIT_OPEN · Fail-Fast)</strong>
            <div class="muted">${escapeHtml(parsedJson.error || 'Dịch vụ tạm ngắt mạch do lỗi liên tiếp.')}</div>
          </div>
          <span class="badge badge-red">OPEN · Thử lại sau ${escapeHtml(String(parsedJson.retryAfterSec ?? 15))}s</span>
        </div>
      `;
      card.classList.remove('hidden');
      return;
    }

    if (status === 401) {
      card.innerHTML = `
        <div class="visual-result-header">
          <div>
            <strong>Thiếu Bearer Token xác thực (401 UNAUTHORIZED)</strong>
            <div class="muted">${escapeHtml(parsedJson.error || 'Dịch vụ này yêu cầu Bearer Token từ Auth Service.')}</div>
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="btn-inspector-auto-auth">Cấp Token &amp; Gọi lại ngay</button>
        </div>
      `;
      card.classList.remove('hidden');
      document.getElementById('btn-inspector-auto-auth')?.addEventListener('click', async () => {
        const tok = await getFreshToken();
        if (!tok) {
          showToast('Không lấy được Token từ Auth Service.', 'error');
          return;
        }
        await executeBoundService();
        showToast('Đã cấp Token mới và tự động gọi lại dịch vụ!', 'success');
      });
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
            <strong>${escapeHtml(friendlyOrderStepTitle(st.service))}</strong>
            <div class="muted">${escapeHtml(st.detail)}</div>
          </div>
        </div>`;
      }).join('');

      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Chi tiết Xử lý Đơn hàng</strong>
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
      const isRefund = String(parsedJson.status || '').toUpperCase() === 'REFUNDED';
      const displayAmount = isRefund ? parsedJson.refundedAmountVnd : parsedJson.amountVnd;
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>${isRefund ? 'Biên lai Hoàn tiền' : 'Biên lai Thanh toán'} · ${escapeHtml(parsedJson.method || 'GATEWAY')}</strong>
          <span class="badge ${isRefund ? 'badge-amber' : 'badge-green'}">${escapeHtml(parsedJson.status)}</span>
        </div>
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Mã giao dịch</div><div class="visual-kv-val"><code>${escapeHtml(parsedJson.transactionId)}</code></div></div>
          <div class="visual-kv"><div class="visual-kv-label">${isRefund ? 'Số tiền hoàn' : 'Số tiền'}</div><div class="visual-kv-val">${Number(displayAmount || 0).toLocaleString('vi-VN')} đ</div></div>
          <div class="visual-kv"><div class="visual-kv-label">${isRefund ? 'Mã đơn' : 'Phí cổng (0.5%)'}</div><div class="visual-kv-val">${isRefund ? escapeHtml(parsedJson.orderRef || '—') : `${Number(parsedJson.feeVnd || 0).toLocaleString('vi-VN')} đ`}</div></div>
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
        ${parsedJson.stageNote ? `<div class="muted mb-10">${escapeHtml(parsedJson.stageNote)}</div>` : ''}
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Mã vận đơn</div><div class="visual-kv-val"><code>${escapeHtml(parsedJson.trackingCode)}</code></div></div>
          <div class="visual-kv"><div class="visual-kv-label">Cước vận chuyển</div><div class="visual-kv-val">${Number(parsedJson.shippingFeeVnd).toLocaleString('vi-VN')} đ</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Dự kiến giao</div><div class="visual-kv-val">${escapeHtml(parsedJson.estimatedDays)} ngày (${escapeHtml(parsedJson.weightKg)} kg)</div></div>
        </div>
      `;
      card.classList.remove('hidden');
      return;
    }

    if (parsedJson.convertedVnd !== undefined) {
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Quy đổi Ngoại tệ (${escapeHtml(parsedJson.fromCurrency)} → VND)</strong>
          <span class="badge badge-green">1 ${escapeHtml(parsedJson.fromCurrency)} = ${Number(parsedJson.exchangeRate).toLocaleString('vi-VN')} đ</span>
        </div>
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Số tiền gốc</div><div class="visual-kv-val">${escapeHtml(parsedJson.amount)} ${escapeHtml(parsedJson.fromCurrency)}</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Thành tiền VND</div><div class="visual-kv-val"><strong>${Number(parsedJson.convertedVnd).toLocaleString('vi-VN')} đ</strong></div></div>
        </div>
      `;
      card.classList.remove('hidden');
      return;
    }

    if (parsedJson.customerId && parsedJson.tier) {
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Hồ sơ CRM ${escapeHtml(parsedJson.customerId)}</strong>
          <span class="badge badge-purple">Hạng ${escapeHtml(parsedJson.tier)}</span>
        </div>
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Điểm tích lũy</div><div class="visual-kv-val">${Number(parsedJson.loyaltyPoints).toLocaleString('vi-VN')} điểm</div></div>
          <div class="visual-kv"><div class="visual-kv-label">Ưu đãi chiết khấu</div><div class="visual-kv-val">${escapeHtml(parsedJson.discountPercent)}%</div></div>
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
    if (svc.id === 'shipping-service') {
      if (document.getElementById('param-ship-mode')?.value === 'track') {
        return '/services/shipping/v1/track';
      }
    }
    if (svc.id === 'payment-service') {
      if (document.getElementById('param-pay-mode')?.value === 'refund') {
        return '/services/payment/v1/refund';
      }
    }
    return svc.endpoint;
  }

  function buildConsumerHeaders(format, channel) {
    const headers = {
      'Content-Type': format === 'xml' ? 'application/xml' : 'application/json',
      Accept: format === 'xml' ? 'application/xml' : 'application/json',
      'X-Consumer-Channel': channel
    };
    if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
    return headers;
  }

  function updateLiveRequestPreview(syncEditor = false) {
    const svc = state.boundService;
    const reqBox = document.getElementById('inspector-request');
    const editorEl = document.getElementById('inspector-request-editor');
    if (!svc || !reqBox) return;

    const format = document.getElementById('consumer-format')?.value || 'json';
    const channel = document.getElementById('consumer-channel')?.value || 'Web Portal';
    const payloadObj = buildConsumerPayload(svc);
    const endpointPath = resolveEndpoint(svc);
    const targetUrl = apiUrl(`${endpointPath}?format=${format}`);
    const bodyText = format === 'xml' ? payloadToSoapXml(svc.id, payloadObj) : JSON.stringify(payloadObj, null, 2);
    const headers = buildConsumerHeaders(format, channel);

    state.lastReqBodyText = bodyText;
    state.lastCurl = `curl -X POST "${targetUrl}" \\\n  -H "Content-Type: ${headers['Content-Type']}" \\\n  -H "Accept: ${headers.Accept}" \\\n  -H "X-Consumer-Channel: ${channel}"${state.token ? ` \\\n  -H "Authorization: Bearer ${state.token}"` : ''} \\\n  -d '${bodyText.replace(/'/g, "'\\''")}'`;

    if (syncEditor && editorEl) {
      editorEl.value = bodyText;
    }

    if (state.reqViewMode === 'curl') {
      reqBox.textContent = state.lastCurl;
    } else {
      reqBox.textContent = `POST ${targetUrl}\nHeaders: ${JSON.stringify(headers, null, 2)}\n\n${bodyText}`;
    }

    if (!state.lastRespHeadersText) {
      const metaEl = document.getElementById('inspector-meta');
      if (metaEl) {
        metaEl.innerHTML = `
          <span>Endpoint: <code>${escapeHtml(endpointPath)}</code></span>
          <span>Protocol: <strong>${format === 'xml' ? 'SOAP/XML' : 'REST/JSON'}</strong></span>
          <span>Latency: —</span>
          <span>SLA: ≤ 150ms</span>
          <span>Size: ${bodyText.length} B (req)</span>
        `;
      }
    }
  }

  function setReqViewMode(mode) {
    state.reqViewMode = mode;
    const reqBox = document.getElementById('inspector-request');
    const editorEl = document.getElementById('inspector-request-editor');
    document.getElementById('req-tab-preview')?.classList.toggle('btn-active-choice', mode === 'preview');
    document.getElementById('req-tab-preview')?.classList.toggle('btn-outline', mode !== 'preview');
    document.getElementById('req-tab-edit')?.classList.toggle('btn-active-choice', mode === 'edit');
    document.getElementById('req-tab-edit')?.classList.toggle('btn-outline', mode !== 'edit');
    document.getElementById('req-tab-curl')?.classList.toggle('btn-active-choice', mode === 'curl');
    document.getElementById('req-tab-curl')?.classList.toggle('btn-outline', mode !== 'curl');

    if (mode === 'edit') {
      reqBox?.classList.add('hidden');
      editorEl?.classList.remove('hidden');
      if (editorEl && !editorEl.value.trim()) editorEl.value = state.lastReqBodyText || '';
    } else {
      editorEl?.classList.add('hidden');
      reqBox?.classList.remove('hidden');
      updateLiveRequestPreview(false);
    }
  }

  function setRespViewMode(mode) {
    state.respViewMode = mode;
    const bodyEl = document.getElementById('inspector-response');
    const hdrEl = document.getElementById('inspector-resp-headers');
    const chkEl = document.getElementById('inspector-resp-contract');
    document.getElementById('resp-tab-body')?.classList.toggle('btn-active-choice', mode === 'body');
    document.getElementById('resp-tab-body')?.classList.toggle('btn-outline', mode !== 'body');
    document.getElementById('resp-tab-headers')?.classList.toggle('btn-active-choice', mode === 'headers');
    document.getElementById('resp-tab-headers')?.classList.toggle('btn-outline', mode !== 'headers');
    document.getElementById('resp-tab-contract')?.classList.toggle('btn-active-choice', mode === 'contract');
    document.getElementById('resp-tab-contract')?.classList.toggle('btn-outline', mode !== 'contract');

    bodyEl?.classList.toggle('hidden', mode !== 'body');
    hdrEl?.classList.toggle('hidden', mode !== 'headers');
    chkEl?.classList.toggle('hidden', mode !== 'contract');
  }

  function renderResponseContractCheck(svc, parsedJson, status) {
    const chkEl = document.getElementById('inspector-resp-contract');
    if (!chkEl) return;
    if (!svc || !parsedJson || typeof parsedJson !== 'object') {
      chkEl.innerHTML = '<div class="muted">Thực thi bằng định dạng REST/JSON để kiểm tra đối chiếu các trường dữ liệu với Output Contract.</div>';
      return;
    }
    const outputSchema = svc.contract?.outputSchema || svc.contract?.output || {};
    const expectedKeys = Object.keys(outputSchema);
    if (!expectedKeys.length) {
      chkEl.innerHTML = `<div class="muted">Dịch vụ <code>${escapeHtml(svc.id)}</code> trả về ${Object.keys(parsedJson).length} trường JSON (HTTP ${status}).</div>`;
      return;
    }
    const rows = expectedKeys.map((k) => {
      const present = Object.prototype.hasOwnProperty.call(parsedJson, k);
      return `<div class="contract-check-item">
        <span><code>${escapeHtml(k)}</code> <span class="muted">(${escapeHtml(String(outputSchema[k]))})</span></span>
        <span class="badge ${present ? 'badge-green' : 'badge-red'}">${present ? '✓ Khớp' : '✕ Thiếu'}</span>
      </div>`;
    }).join('');
    const matched = expectedKeys.filter((k) => Object.prototype.hasOwnProperty.call(parsedJson, k)).length;
    chkEl.innerHTML = `
      <div class="visual-result-header">
        <strong>Đối chiếu Output Contract (<code>${escapeHtml(svc.id)}</code>)</strong>
        <span class="badge ${matched === expectedKeys.length ? 'badge-green' : 'badge-amber'}">${matched}/${expectedKeys.length} trường khớp</span>
      </div>
      <div class="contract-check-list">${rows}</div>
    `;
  }

  async function executeBoundService(overridePayload = null, overrideFormat = null, recordHistory = true) {
    const svc = state.boundService;
    if (!svc) return;
    document.getElementById('multichannel-results').classList.add('hidden');
    document.getElementById('protocol-compare-card').classList.add('hidden');

    const format = overrideFormat || document.getElementById('consumer-format').value;
    const channel = document.getElementById('consumer-channel').value;
    const editorEl = document.getElementById('inspector-request-editor');
    const useCustomRaw = state.reqViewMode === 'edit' && !overridePayload && editorEl && editorEl.value.trim().length > 0;

    const payloadObj = overridePayload || buildConsumerPayload(svc);
    const endpointPath = resolveEndpoint(svc);
    const targetUrl = apiUrl(`${endpointPath}?format=${format}`);
    const requestBody = useCustomRaw
      ? editorEl.value
      : (format === 'xml' ? payloadToSoapXml(svc.id, payloadObj) : JSON.stringify(payloadObj, null, 2));
    const headers = buildConsumerHeaders(format, channel);

    state.lastReqBodyText = requestBody;
    state.lastCurl = `curl -X POST "${targetUrl}" \\\n  -H "Content-Type: ${headers['Content-Type']}" \\\n  -H "Accept: ${headers.Accept}" \\\n  -H "X-Consumer-Channel: ${channel}"${state.token ? ` \\\n  -H "Authorization: Bearer ${state.token}"` : ''} \\\n  -d '${requestBody.replace(/'/g, "'\\''")}'`;

    document.getElementById('inspector-request').textContent =
      state.reqViewMode === 'curl'
        ? state.lastCurl
        : `POST ${targetUrl}\nHeaders: ${JSON.stringify(headers, null, 2)}\n\n${requestBody}`;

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

    const hdrLines = [`HTTP/1.1 ${res.status} ${res.statusText || (res.ok ? 'OK' : 'ERROR')}`];
    res.headers.forEach((v, k) => hdrLines.push(`${k}: ${v}`));
    state.lastRespHeadersText = hdrLines.join('\n');
    const hdrEl = document.getElementById('inspector-resp-headers');
    if (hdrEl) hdrEl.textContent = state.lastRespHeadersText;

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

    const slaOk = elapsed <= 150;
    const byteSize = new Blob([rawResp]).size;
    const cacheHeader = (res.headers.get('X-SOA-Cache') || 'BYPASS').toUpperCase();
    const cacheColor = cacheHeader === 'HIT' ? 'var(--green)' : (cacheHeader === 'MISS' ? 'var(--amber)' : 'var(--muted)');
    document.getElementById('inspector-meta').innerHTML = `
      <span>Endpoint: <code>${escapeHtml(endpointPath)}</code></span>
      <span>Protocol: <strong>${format === 'xml' ? 'SOAP/XML' : 'REST/JSON'}</strong></span>
      <span>Latency: <strong>${elapsed} ms</strong></span>
      <span>SLA: <strong style="color:${slaOk ? 'var(--green)' : 'var(--amber)'}">${slaOk ? 'Đạt ≤150ms' : 'Vượt 150ms'}</strong></span>
      <span>Cache: <strong style="color:${cacheColor}">${escapeHtml(cacheHeader)}</strong></span>
      <span>Size: <strong>${byteSize} B</strong></span>
    `;

    const formattedResp = parsedJson ? JSON.stringify(parsedJson, null, 2) : rawResp;
    state.lastResponseText = formattedResp;
    state.lastRespParsed = parsedJson;
    state.lastRespEndpoint = endpointPath;
    document.getElementById('inspector-response').innerHTML = highlightPayloadHtml(formattedResp, format === 'xml');

    renderResponseContractCheck(svc, parsedJson, res.status);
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
  // 6B. CUSTOMER CATALOG, SHIPPING QUOTE & ORDER LEDGER
  // =========================================================================
  function formatTimeDisplay(iso) {
    if (!iso) return '—';
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return String(iso);
    return dt.toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  function friendlyOrderStepTitle(rawService) {
    const s = String(rawService || '');
    if (s.includes('Compensation')) return 'Hoàn trả số lượng vào kho';
    if (s.includes('Inventory')) return 'Kiểm tra & giữ hàng trong kho';
    if (s.includes('Payment')) return 'Thanh toán đơn hàng';
    if (s.includes('Shipping')) return 'Tạo vận đơn giao hàng';
    if (s.includes('Notification')) return 'Gửi thông báo xác nhận';
    return s;
  }

  function renderConsumerCatalog() {
    const gridEl = document.getElementById('consumer-catalog-grid');
    const countEl = document.getElementById('catalog-count-badge');
    if (!gridEl) return;

    const products = state.inventory.length ? state.inventory : (state.dbSummary?.inventory || []);
    if (countEl) countEl.textContent = `${products.length} sản phẩm`;

    if (!products.length) {
      gridEl.innerHTML = '<div class="empty-ledger-box">Chưa có sản phẩm nào trong kho.</div>';
      return;
    }

    const activeId = document.getElementById('direct-order-product')?.value || products[0].productId;
    gridEl.innerHTML = products.map((p) => {
      const inStock = Number(p.stock || 0) > 0;
      const isSelected = p.productId === activeId;
      return `<div class="catalog-item ${isSelected ? 'selected' : ''}" data-catalog-card="${escapeHtml(p.productId)}">
        <div>
          <div><strong>${escapeHtml(p.name)}</strong> <code>${escapeHtml(p.productId)}</code></div>
          <div class="catalog-item-meta">
            <span class="catalog-price">${formatCurrencyVnd(p.priceVnd)}</span> ·
            <span class="badge ${inStock ? 'badge-green' : 'badge-red'}">${inStock ? `Còn ${p.stock}` : 'Hết hàng'}</span>
          </div>
        </div>
        <button type="button" class="btn btn-xs ${isSelected ? 'btn-accent' : 'btn-outline'}" data-pick-product="${escapeHtml(p.productId)}" ${inStock ? '' : 'disabled'}>${isSelected ? 'Đang chọn' : 'Chọn mua →'}</button>
      </div>`;
    }).join('');

    gridEl.querySelectorAll('[data-pick-product]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.pickProduct;
        const sel = document.getElementById('direct-order-product');
        if (sel) sel.value = pid;
        updateDirectOrderEstimate();
        renderConsumerCatalog();
        showToast(`Đã chọn sản phẩm ${pid} vào đơn hàng.`, 'info');
      });
    });
  }

  function renderOrdersLedger() {
    renderConsumerCatalog();
    const listEl = document.getElementById('orders-ledger-list');
    const countBadge = document.getElementById('orders-count-badge');
    const tabOrdersBadge = document.getElementById('tab-badge-orders');
    if (tabOrdersBadge) tabOrdersBadge.textContent = String(state.orders.length);
    if (!listEl || !countBadge) return;
    countBadge.textContent = `${state.orders.length} đơn`;

    if (!state.orders.length) {
      listEl.innerHTML = '<div class="empty-ledger-box">Chưa có đơn hàng nào. Chọn sản phẩm phía trên và nhấn <strong>Đặt hàng ngay</strong> để tạo đơn hàng mới.</div>';
      return;
    }

    const statusFilter = state.orderStatusFilter || 'ALL';
    const filteredOrders = statusFilter === 'ALL'
      ? state.orders
      : state.orders.filter((o) => String(o.status || '').toUpperCase() === statusFilter);

    if (!filteredOrders.length) {
      listEl.innerHTML = '<div class="empty-ledger-box">Không có đơn hàng nào thuộc trạng thái đang lọc.</div>';
      return;
    }

    listEl.innerHTML = filteredOrders
      .map((o) => {
        const isRefunded = o.status === 'REFUNDED';
        const statusEl = isRefunded
          ? '<span class="badge badge-purple">REFUNDED</span>'
          : '<span class="badge badge-green">COMPLETED</span>';
        const actionBtn = isRefunded
          ? '<span class="muted">Đã hoàn tiền</span>'
          : `<button type="button" class="btn btn-xs btn-outline" data-refund-order="${escapeHtml(o.orderId)}">↺ Yêu cầu hoàn tiền</button>`;
        const invBtn = `<button type="button" class="btn btn-xs btn-outline" data-order-invoice="${escapeHtml(o.orderId)}">Hóa đơn</button>`;
        const shipBtn = o.trackingCode
          ? `<button type="button" class="btn btn-xs btn-outline" data-track-ship="${escapeHtml(o.trackingCode)}">Vận đơn</button>`
          : '';
        return `<div class="order-row-card">
          <div>
            <div><strong>${escapeHtml(o.orderId)}</strong> · ${escapeHtml(o.productName)} (x${o.quantity}) ${statusEl}</div>
            <div class="order-row-meta">
              Tổng: <strong>${Number(o.totalAmountVnd).toLocaleString('vi-VN')} đ</strong> · Vận đơn: <code>${escapeHtml(o.trackingCode || '—')}</code> · ${escapeHtml(formatTimeDisplay(o.createdAt))}
            </div>
            <div class="order-row-meta">Giao tới: ${escapeHtml(o.address)}</div>
          </div>
          <div class="btn-group">${invBtn}${shipBtn}${actionBtn}</div>
        </div>`;
      })
      .join('');

    listEl.querySelectorAll('[data-order-invoice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ord = state.orders.find((x) => x.orderId === btn.dataset.orderInvoice);
        if (!ord) return;
        const unitPrice = ord.quantity > 0 ? Math.round(ord.totalAmountVnd / ord.quantity) : ord.totalAmountVnd;
        openRecordDetailModal(`Hóa đơn Điện tử ${ord.orderId}`, {
          invoiceNo: `INV-${ord.orderId}`,
          orderId: ord.orderId,
          product: `${ord.productId} - ${ord.productName}`,
          quantity: ord.quantity,
          unitPriceVnd: unitPrice,
          totalAmountVnd: ord.totalAmountVnd,
          shippingAddress: ord.address,
          trackingCode: ord.trackingCode,
          status: ord.status,
          issuedAt: ord.createdAt
        });
      });
    });

    listEl.querySelectorAll('[data-track-ship]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tracking = btn.dataset.trackShip;
        state.receiptsSearch = tracking;
        state.receiptsTypeFilter = 'SHIPMENTS';
        const searchEl = document.getElementById('receipts-search-input');
        if (searchEl) searchEl.value = tracking;
        document.querySelectorAll('#receipts-type-filter [data-rec-filter]').forEach((p) => {
          p.classList.toggle('active', p.dataset.recFilter === 'SHIPMENTS');
        });
        switchTab('consumer-receipts');
        renderConsumerReceipts();
        showToast(`Đang xem hành trình vận đơn ${tracking} của bạn.`, 'info');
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

  function updateDirectOrderEstimate() {
    const estEl = document.getElementById('direct-order-estimate');
    const prodId = document.getElementById('direct-order-product')?.value;
    const qty = Math.max(1, Number(document.getElementById('direct-order-qty')?.value || 1));
    if (!estEl) return;
    const products = state.inventory.length ? state.inventory : (state.dbSummary?.inventory || []);
    const item = products.find((p) => p.productId === prodId) || products[0];
    if (!item) {
      estEl.textContent = '—';
      return;
    }
    estEl.textContent = formatCurrencyVnd((Number(item.priceVnd) || 0) * qty);
  }

  document.getElementById('direct-order-product')?.addEventListener('change', updateDirectOrderEstimate);
  document.getElementById('direct-order-qty')?.addEventListener('input', updateDirectOrderEstimate);

  document.getElementById('form-direct-order')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const productId = document.getElementById('direct-order-product')?.value || 'SP01';
    const quantity = Math.max(1, Number(document.getElementById('direct-order-qty')?.value || 1));
    const address = document.getElementById('direct-order-address')?.value.trim() || 'Hà Nội';
    const resultCard = document.getElementById('direct-order-result');

    let tok = state.token;
    if (!tok) {
      tok = await getFreshToken();
    }

    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Consumer-Channel': 'Customer Store Portal'
    };
    if (tok) headers['Authorization'] = `Bearer ${tok}`;

    const t0 = performance.now();
    const res = await apiJson('/services/order/v1/checkout?format=json', {
      method: 'POST',
      headers,
      body: JSON.stringify({ productId, quantity, address })
    });
    const rtt = Math.round(performance.now() - t0);
    const data = res.data || {};
    const steps = Array.isArray(data.steps) ? data.steps : [];

    if (resultCard) {
      const badgeCls = res.ok ? 'badge-green' : (res.status === 402 ? 'badge-purple' : 'badge-red');
      const statusTxt = data.status || data.orderStatus || `HTTP ${res.status}`;
      resultCard.innerHTML = `
        <div class="visual-result-header">
          <strong>${res.ok ? `Đặt hàng thành công: <code>${escapeHtml(data.orderId)}</code>` : `Kết quả đặt hàng (${escapeHtml(data.code || statusTxt)})`}</strong>
          <div class="btn-group">
            <span class="badge ${badgeCls}">${escapeHtml(statusTxt)}</span>
            <span class="badge badge-blue">${rtt}ms</span>
          </div>
        </div>
        ${steps.length ? `<div class="saga-steps">${steps.map((st) => {
          const icon = st.status === 'SUCCESS' ? '✓' : (st.status === 'COMPENSATED' ? '↺' : '✕');
          return `<div class="saga-step">
            <div class="saga-dot saga-${escapeHtml(st.status)}">${icon}</div>
            <div>
              <strong>${escapeHtml(friendlyOrderStepTitle(st.service))}</strong>
              <div class="muted">${escapeHtml(st.detail)}</div>
            </div>
          </div>`;
        }).join('')}</div>` : `<div class="muted">${escapeHtml(data.error || data.message || 'Hoàn tất xử lý.')}</div>`}
      `;
      resultCard.classList.remove('hidden');
    }
    await refreshAll();
    showToast(
      res.ok ? `Đã tạo đơn ${data.orderId} thành công!` : (data.message || data.error || 'Đặt hàng chưa thành công.'),
      res.ok ? 'success' : 'warn'
    );
  });

  document.getElementById('orders-status-filter')?.querySelectorAll('[data-order-filter]').forEach((pill) => {
    pill.addEventListener('click', () => {
      state.orderStatusFilter = pill.dataset.orderFilter || 'ALL';
      document.querySelectorAll('#orders-status-filter [data-order-filter]').forEach((p) => p.classList.toggle('active', p === pill));
      renderOrdersLedger();
    });
  });

  document.getElementById('direct-order-product')?.addEventListener('change', () => renderConsumerCatalog());

  document.getElementById('btn-calc-shipping-quote')?.addEventListener('click', async () => {
    const carrier = document.getElementById('ship-est-carrier')?.value || 'GHN';
    const city = document.getElementById('ship-est-city')?.value || 'Ha Noi';
    const weightKg = Math.max(0.5, Number(document.getElementById('ship-est-weight')?.value || 1.5));
    const card = document.getElementById('shipping-quote-result');

    const res = await apiJson('/services/shipping/v1/quote?format=json', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Consumer-Channel': document.getElementById('consumer-channel')?.value || 'Customer Store'
      },
      body: JSON.stringify({ carrier, city, weightKg })
    });

    if (card) {
      if (res.ok && res.data) {
        const d = res.data;
        card.innerHTML = `
          <div class="visual-result-header">
            <strong>Báo giá vận chuyển: <code>${escapeHtml(d.carrier)}</code></strong>
            <span class="badge badge-green">${formatCurrencyVnd(d.shippingFeeVnd)}</span>
          </div>
          <div class="visual-kv-grid">
            <div class="visual-kv"><div class="visual-kv-label">Điểm đến</div><div class="visual-kv-val">${escapeHtml(d.destinationCity)} (${d.weightKg}kg)</div></div>
            <div class="visual-kv"><div class="visual-kv-label">Dự kiến giao</div><div class="visual-kv-val">${d.estimatedDays} ngày</div></div>
            <div class="visual-kv"><div class="visual-kv-label">Mã vận đơn</div><div class="visual-kv-val"><code>${escapeHtml(d.trackingCode)}</code></div></div>
          </div>`;
        card.classList.remove('hidden');
      } else {
        card.innerHTML = `<div class="muted">${escapeHtml(res.data?.error || 'Không tính được cước vận chuyển.')}</div>`;
        card.classList.remove('hidden');
      }
    }
    await refreshAll();
    if (res.ok && res.data) {
      showToast(`Cước ${res.data.carrier} đi ${res.data.destinationCity}: ${formatCurrencyVnd(res.data.shippingFeeVnd)} (${res.data.estimatedDays} ngày).`, 'success');
    }
  });

  document.getElementById('btn-consumer-bind').addEventListener('click', () => {
    const id = document.getElementById('consumer-service-select').value;
    bindServiceInConsumer(id);
    showToast(`Đã kết nối tới dịch vụ ${id}`, 'info');
  });

  document.getElementById('consumer-service-select').addEventListener('change', (e) => {
    bindServiceInConsumer(e.target.value);
  });

  document.getElementById('btn-consumer-execute').addEventListener('click', () => openServiceCallModal());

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
    await copyToClipboard(state.lastCurl, 'Đã sao chép lệnh cURL!');
  });

  document.getElementById('btn-copy-resp').addEventListener('click', async () => {
    if (!state.lastResponseText) {
      showToast('Chưa có Response để sao chép.', 'warn');
      return;
    }
    await copyToClipboard(state.lastResponseText, 'Đã sao chép Response Payload!');
  });

  // =========================================================================
  // 7. FAULT & RESILIENCE LAB (BEFORE vs AFTER)
  // =========================================================================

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
      state.fixedFaults.add(fault);
      const pill = document.getElementById('faultlab-summary-pill');
      if (pill) pill.textContent = `Đã kiểm chứng: ${state.fixedFaults.size}/6`;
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
    state.providerFilter = 'ALL';
    state.regFilter = 'ALL';
    state.logFilter = 'ALL';
    state.auditFilter = 'ALL';
    state.receiptsTypeFilter = 'ALL';
    document.querySelectorAll('#provider-filter-bar [data-prov-filter]').forEach((p) => p.classList.toggle('active', p.dataset.provFilter === 'ALL'));
    document.querySelectorAll('#registry-filter-bar [data-reg-filter]').forEach((p) => p.classList.toggle('active', p.dataset.regFilter === 'ALL'));
    document.querySelectorAll('#trace-filter-bar .filter-pill').forEach((p) => p.classList.toggle('active', p.dataset.filter === 'ALL'));
    document.querySelectorAll('#audit-filter-bar [data-audit-filter]').forEach((p) => p.classList.toggle('active', p.dataset.auditFilter === 'ALL'));
    document.querySelectorAll('#receipts-type-filter [data-rec-filter]').forEach((p) => p.classList.toggle('active', p.dataset.recFilter === 'ALL'));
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
  const DEMO_USERNAMES = new Set(['provider', 'registry', 'consumer', 'tester']);
  let usernameCheckTimer = null;
  let regUsernameManuallyEdited = false;

  function toAsciiSlug(str) {
    return String(str || '')
      .replace(/[đĐ]/g, 'd')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 24);
  }

  function triggerUsernameAvailabilityCheck(val) {
    const hint = document.getElementById('reg-username-hint');
    if (!hint) return;
    clearTimeout(usernameCheckTimer);

    if (!val) {
      hint.textContent = 'Tối thiểu 3 ký tự';
      hint.className = 'field-hint';
      return;
    }
    if (val.length < 3 || !/^[a-z0-9_.-]+$/.test(val)) {
      hint.textContent = 'Chỉ dùng a-z, 0-9, ., _, - (≥3)';
      hint.className = 'field-hint err';
      return;
    }
    hint.textContent = 'Đang kiểm tra...';
    hint.className = 'field-hint';
    usernameCheckTimer = setTimeout(async () => {
      const res = await apiJson(`/api/auth/check-username?username=${encodeURIComponent(val)}`);
      if (!res.ok || document.getElementById('reg-username')?.value.trim().toLowerCase() !== val) return;
      if (res.data?.available) {
        hint.textContent = '✓ Khả dụng';
        hint.className = 'field-hint ok';
      } else {
        hint.textContent = '✕ Đã tồn tại';
        hint.className = 'field-hint err';
      }
    }, 240);
  }

  function showAuthError(msg, suggestedRole = null) {
    const box = document.getElementById('auth-error-box');
    if (!box) return;
    if (!msg) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    const roleCfg = suggestedRole && ROLE_CONFIG[suggestedRole] ? ROLE_CONFIG[suggestedRole] : null;
    box.innerHTML = `<div>${escapeHtml(msg)}</div>${
      roleCfg
        ? `<button type="button" class="auth-error-fix-btn" id="btn-auth-fix-role">⇄ Chuyển sang vai trò ${escapeHtml(roleCfg.name)} &amp; Đăng nhập</button>`
        : ''
    }`;
    box.classList.remove('hidden');
    box.style.animation = 'none';
    void box.offsetWidth;
    box.style.animation = '';

    document.getElementById('btn-auth-fix-role')?.addEventListener('click', () => {
      if (!suggestedRole) return;
      selectAuthRole(suggestedRole, true);
      document.getElementById('form-studio-login')?.requestSubmit();
    });
  }

  function bindPasswordToggle(btnId, inputId) {
    const btn = document.getElementById(btnId);
    const inp = document.getElementById(inputId);
    if (!btn || !inp) return;
    btn.innerHTML = SVG_EYE;
    btn.addEventListener('click', () => {
      const nextShow = inp.type === 'password';
      inp.type = nextShow ? 'text' : 'password';
      btn.innerHTML = nextShow ? SVG_EYE_OFF : SVG_EYE;
      btn.setAttribute('aria-pressed', String(nextShow));
      inp.focus();
    });
  }

  function resetPasswordVisibility() {
    [
      ['btn-toggle-login-pass', 'login-password'],
      ['btn-toggle-reg-pass', 'reg-password'],
      ['btn-toggle-reg-confirm', 'reg-confirm']
    ].forEach(([btnId, inpId]) => {
      const btn = document.getElementById(btnId);
      const inp = document.getElementById(inpId);
      if (inp) inp.type = 'password';
      if (btn) {
        btn.innerHTML = SVG_EYE;
        btn.setAttribute('aria-pressed', 'false');
      }
    });
  }

  bindPasswordToggle('btn-toggle-login-pass', 'login-password');
  bindPasswordToggle('btn-toggle-reg-pass', 'reg-password');
  bindPasswordToggle('btn-toggle-reg-confirm', 'reg-confirm');

  function updateRegisterPasswordFeedback() {
    const pw = document.getElementById('reg-password')?.value || '';
    const confirm = document.getElementById('reg-confirm')?.value || '';
    const fill = document.getElementById('reg-strength-fill');
    const lbl = document.getElementById('reg-strength-label');
    const matchHint = document.getElementById('reg-match-hint');

    if (fill && lbl) {
      if (!pw) {
        fill.style.width = '0%';
        lbl.textContent = 'Chưa nhập';
        lbl.className = 'field-hint';
      } else if (pw.length < 4 || pw.trim().length === 0) {
        fill.style.width = '24%';
        fill.style.backgroundColor = 'var(--red)';
        lbl.textContent = 'Quá ngắn (< 4 ký tự)';
        lbl.className = 'field-hint err';
      } else {
        let score = 1;
        if (pw.length >= 6) score++;
        if (/[A-Z]/.test(pw) || /[0-9]/.test(pw)) score++;
        if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 10) score++;
        const tiers = [
          { w: '35%', c: 'var(--red)', t: 'Yếu', cls: 'err' },
          { w: '58%', c: 'var(--amber)', t: 'Trung bình', cls: 'warn' },
          { w: '82%', c: 'var(--secondary)', t: 'Mạnh', cls: 'ok' },
          { w: '100%', c: 'var(--green)', t: 'Rất mạnh', cls: 'ok' }
        ];
        const tier = tiers[Math.min(score - 1, tiers.length - 1)];
        fill.style.width = tier.w;
        fill.style.backgroundColor = tier.c;
        lbl.textContent = tier.t;
        lbl.className = `field-hint ${tier.cls}`;
      }
    }

    if (matchHint) {
      if (!confirm) {
        matchHint.textContent = 'Nhập lại khớp';
        matchHint.className = 'field-hint';
      } else if (pw === confirm) {
        matchHint.textContent = '✓ Khớp mật khẩu';
        matchHint.className = 'field-hint ok';
      } else {
        matchHint.textContent = '✕ Chưa khớp';
        matchHint.className = 'field-hint err';
      }
    }
  }

  document.getElementById('reg-password')?.addEventListener('input', updateRegisterPasswordFeedback);
  document.getElementById('reg-confirm')?.addEventListener('input', updateRegisterPasswordFeedback);

  document.getElementById('reg-fullname')?.addEventListener('input', (e) => {
    if (regUsernameManuallyEdited) return;
    const uEl = document.getElementById('reg-username');
    if (!uEl) return;
    const slug = toAsciiSlug(e.target.value);
    uEl.value = slug;
    triggerUsernameAvailabilityCheck(slug);
  });

  document.getElementById('reg-username')?.addEventListener('input', (e) => {
    const raw = e.target.value;
    regUsernameManuallyEdited = raw.trim().length > 0;
    triggerUsernameAvailabilityCheck(raw.trim().toLowerCase());
  });

  document.querySelectorAll('#reg-org-presets [data-org-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const orgInp = document.getElementById('reg-org');
      if (orgInp) {
        orgInp.value = btn.dataset.orgPreset;
        orgInp.focus();
      }
    });
  });

  function selectAuthRole(role, preserveCreds = false) {
    state.selectedAuthRole = role;
    const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.PROVIDER;
    const portal = document.getElementById('auth-portal');
    if (portal) portal.dataset.authAccent = role;

    document.querySelectorAll('#auth-role-cards .role-card').forEach((card) => {
      card.classList.toggle('active', card.dataset.authRole === role);
    });
    document.getElementById('auth-role-label').textContent = `${cfg.name} (${cfg.code})`;
    document.getElementById('reg-role-preview-name').textContent = `${cfg.name} (${cfg.code})`;
    document.getElementById('btn-login-submit').textContent = `Đăng nhập vào màn hình ${cfg.name}`;

    const hintEl = document.getElementById('auth-role-tabs-hint');
    if (hintEl && cfg.actions) {
      hintEl.textContent = `3 màn hình riêng: ${cfg.actions.map((a) => a.label).join(' · ')}`;
    }

    const userInp = document.getElementById('login-username');
    const passInp = document.getElementById('login-password');
    const curUser = (userInp?.value || '').trim().toLowerCase();
    if (!preserveCreds && (!curUser || DEMO_USERNAMES.has(curUser))) {
      if (userInp) userInp.value = cfg.demoUsername;
      if (passInp) passInp.value = '123456';
    }
    showAuthError(null);
  }

  function setAuthMode(mode) {
    state.authMode = mode;
    const btnLogin = document.getElementById('btn-mode-login');
    const btnReg = document.getElementById('btn-mode-register');
    btnLogin.classList.toggle('active', mode === 'login');
    btnReg.classList.toggle('active', mode === 'register');
    btnLogin.setAttribute('aria-selected', String(mode === 'login'));
    btnReg.setAttribute('aria-selected', String(mode === 'register'));

    document.getElementById('form-studio-login').classList.toggle('hidden', mode !== 'login');
    document.getElementById('form-studio-register').classList.toggle('hidden', mode !== 'register');

    const headEl = document.getElementById('auth-card-heading');
    const subEl = document.getElementById('auth-card-subtitle');
    if (headEl) headEl.textContent = mode === 'login' ? 'Chào mừng trở lại' : 'Tạo tài khoản mới';
    if (subEl) {
      subEl.textContent = mode === 'login'
        ? 'Đăng nhập vào không gian làm việc theo vai trò đã chọn'
        : 'Tài khoản lưu trực tiếp vào MySQL soa_service_hub';
    }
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

  function syncNavMarquees() {
    document.querySelectorAll('.nav-item .nav-text').forEach((el) => {
      if (!el.querySelector('.nav-text-inner')) {
        const text = el.textContent.trim();
        el.innerHTML = `<span class="nav-text-inner">${escapeHtml(text)}</span>`;
        el.closest('.nav-item')?.setAttribute('title', text);
      }
      const inner = el.querySelector('.nav-text-inner');
      if (!inner) return;
      el.classList.remove('is-marquee');
      el.style.removeProperty('--marquee-shift');
      const overflow = inner.scrollWidth - el.clientWidth;
      if (overflow > 2) {
        el.style.setProperty('--marquee-shift', `-${overflow + 8}px`);
        el.classList.add('is-marquee');
      }
    });
  }

  window.addEventListener('resize', () => requestAnimationFrame(syncNavMarquees));

  function applyRoleWorkspace(user) {
    const role = ROLE_CONFIG[user.role] ? user.role : 'CONSUMER';
    const cfg = ROLE_CONFIG[role];

    const shell = document.getElementById('studio-shell');
    if (shell) {
      shell.className = `studio-shell role-theme-${role}`;
    }

    document.getElementById('btn-auto-tour')?.classList.toggle('hidden', role !== 'GOVERNANCE');

    // Sidebar user card
    document.getElementById('user-avatar').textContent = getInitials(user.fullName);
    document.getElementById('user-fullname').textContent = user.fullName || user.username;
    document.getElementById('user-username-text').textContent = `@${user.username}`;
    document.getElementById('user-role-pill').textContent = role;

    // Filter sidebar navigation strictly for this role (zero overlap across roles)
    document.getElementById('nav-role-group-label').textContent = `Không gian ${cfg.name}`;
    navBtns.forEach((btn) => {
      const allowed = (btn.dataset.roles || '').split(',').includes(role);
      btn.classList.toggle('hidden', !allowed);
    });
    requestAnimationFrame(syncNavMarquees);

    // Role Hero Banner
    const hero = document.getElementById('role-hero-banner');
    hero.className = `role-hero-banner role-${role}`;
    document.getElementById('role-hero-badge').textContent = cfg.code;
    document.getElementById('role-hero-title').textContent = cfg.heroTitle;
    const heroDescEl = document.getElementById('role-hero-desc');
    if (heroDescEl) {
      heroDescEl.textContent = cfg.heroDesc || '';
      heroDescEl.classList.toggle('hidden', !cfg.heroDesc);
    }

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

  async function switchRoleAndGo(targetRole, targetTab = null, afterEnterCb = null) {
    const cfg = ROLE_CONFIG[targetRole];
    if (!cfg) return;
    if (state.currentUser?.role === targetRole) {
      if (afterEnterCb) afterEnterCb();
      if (targetTab) switchTab(targetTab);
      return;
    }
    const res = await apiJson('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: cfg.demoUsername, password: '123456', expectedRole: targetRole })
    });
    if (!res.ok || !res.data?.user) {
      showToast(res.data?.error || 'Không thể chuyển vai trò.', 'error');
      return;
    }
    await enterStudio(res.data.user, res.data.token);
    if (afterEnterCb) afterEnterCb();
    if (targetTab) switchTab(targetTab);
    showToast(`Đã chuyển sang không gian ${cfg.name}!`, 'success');
  }

  async function enterStudio(user, token) {
    state.currentUser = user;
    state.studioToken = token;
    localStorage.setItem('soa_studio_token', token);
    if (user?.role) localStorage.setItem('soa_last_role', user.role);

    document.getElementById('auth-portal').classList.add('hidden');
    document.getElementById('studio-shell').classList.remove('hidden');

    applyRoleWorkspace(user);
    await refreshAll();
  }

  function exitToAuthPortal(toastMsg = null) {
    state.currentUser = null;
    state.studioToken = null;
    state.token = null;
    state.tokenUser = null;
    localStorage.removeItem('soa_studio_token');
    updateTokenUI();
    resetPasswordVisibility();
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
    const submitBtn = document.getElementById('btn-login-submit');
    const prevBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang xác thực...';

    try {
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
        const errMsg = res.data?.error || 'Đăng nhập thất bại.';
        const roleMatch = errMsg.match(/thuộc vai trò (PROVIDER|REGISTRY|CONSUMER|GOVERNANCE)/i);
        showAuthError(errMsg, roleMatch ? roleMatch[1].toUpperCase() : null);
        return;
      }

      await enterStudio(res.data.user, res.data.token);
      showToast(`Chào mừng ${res.data.user.fullName} (${res.data.user.role})!`, 'success');
    } finally {
      submitBtn.disabled = false;
      const cfg = ROLE_CONFIG[state.selectedAuthRole] || ROLE_CONFIG.PROVIDER;
      submitBtn.textContent = `Đăng nhập vào màn hình ${cfg.name}` || prevBtnText;
    }
  });

  document.querySelectorAll('[data-demo-login]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const role = btn.dataset.demoLogin;
      selectAuthRole(role);
      const cfg = ROLE_CONFIG[role];
      btn.disabled = true;
      try {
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
      } finally {
        btn.disabled = false;
      }
    });
  });

  document.getElementById('form-studio-register').addEventListener('submit', async (e) => {
    e.preventDefault();
    showAuthError(null);
    const fullName = document.getElementById('reg-fullname').value.trim();
    const username = document.getElementById('reg-username').value.trim().toLowerCase();
    const organization = document.getElementById('reg-org').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;

    if (fullName.length < 2) {
      showAuthError('Vui lòng nhập họ và tên hợp lệ (tối thiểu 2 ký tự).');
      return;
    }
    if (username.length < 3 || !/^[a-z0-9_.-]+$/.test(username)) {
      showAuthError('Tên đăng nhập phải từ 3 ký tự (chữ thường, số, ., _, -).');
      return;
    }
    if (!password || password.trim().length === 0 || password.length < 4) {
      showAuthError('Mật khẩu phải có ít nhất 4 ký tự và không chỉ gồm khoảng trắng.');
      return;
    }
    if (password !== confirm) {
      showAuthError('Mật khẩu xác nhận không khớp!');
      return;
    }

    const submitBtn = document.getElementById('btn-register-submit');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang tạo tài khoản MySQL...';

    try {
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
      regUsernameManuallyEdited = false;
      updateRegisterPasswordFeedback();
      const hint = document.getElementById('reg-username-hint');
      if (hint) {
        hint.textContent = 'Tối thiểu 3 ký tự';
        hint.className = 'field-hint';
      }
      await enterStudio(res.data.user, res.data.token);
      showToast(`Đăng ký thành công! Đang mở màn hình ${res.data.user.role}.`, 'success');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = '+ Đăng ký & Mở màn hình làm việc';
    }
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
    const directProdSelect = document.getElementById('direct-order-product');
    const products = state.inventory.length ? state.inventory : (state.dbSummary?.inventory || []);
    if (products.length) {
      const optionsHtml = products
        .map((p) => `<option value="${escapeHtml(p.productId)}">${escapeHtml(p.productId)} - ${escapeHtml(p.name)} (Tồn: ${p.stock})</option>`)
        .join('');
      [prodSelect, directProdSelect].forEach((sel) => {
        if (!sel) return;
        const prev = sel.value;
        sel.innerHTML = optionsHtml;
        if (prev && [...sel.options].some((o) => o.value === prev)) {
          sel.value = prev;
        }
      });
    }
    updateDirectOrderEstimate();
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
      return '<p class="muted">Đang tải dữ liệu...</p>';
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
                    <button type="button" class="btn btn-xs btn-primary" data-db-lookup-student="${escapeHtml(s.studentId)}">Tra cứu</button>
                    <button type="button" class="btn btn-xs btn-outline" data-db-edit-student="${escapeHtml(s.studentId)}">Sửa</button>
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
                  <div class="btn-group">
                    <button type="button" class="btn btn-xs btn-accent" data-db-order-product="${escapeHtml(p.productId)}">Đặt thử</button>
                    <button type="button" class="btn btn-xs btn-outline" data-db-edit-product="${escapeHtml(p.productId)}">Sửa</button>
                    <button type="button" class="btn btn-xs btn-outline" data-db-del-product="${escapeHtml(p.productId)}">Xóa</button>
                  </div>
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
                <td>
                  <div class="btn-group">
                    ${String(p.status || '').toUpperCase() !== 'REFUNDED' ? `<button type="button" class="btn btn-xs btn-outline" data-db-refund-tx="${escapeHtml(p.transactionId)}">↺ Hoàn tiền</button>` : ''}
                    <button type="button" class="btn btn-xs btn-outline" data-db-inspect-type="payments" data-db-inspect-idx="${idx}">Xem</button>
                  </div>
                </td>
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
                    : `<button type="button" class="btn btn-xs btn-secondary" data-advance-ship="${escapeHtml(s.trackingCode)}">Cập nhật</button>`}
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
                <td><button type="button" class="btn btn-xs btn-outline" data-db-inspect-type="notifications" data-db-inspect-idx="${idx}">Xem</button></td>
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
                    <button type="button" class="btn btn-xs btn-outline" data-db-inspect-type="orders" data-db-inspect-idx="${idx}">Xem</button>
                    ${o.trackingCode ? `<button type="button" class="btn btn-xs btn-secondary" data-db-jump-ship="${escapeHtml(o.trackingCode)}">Vận đơn</button>` : ''}
                    ${o.status === 'COMPLETED' ? `<button type="button" class="btn btn-xs btn-outline" data-db-refund-order="${escapeHtml(o.orderId)}">↺ Hoàn tiền</button>` : ''}
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }

    if (tableKey === 'users') {
      const PROTECTED_USERS = new Set(['provider', 'registry', 'consumer', 'tester', 'admin', 'student']);
      const rows = filterDbRows(db.users || [], state.dbSearch);
      if (!rows.length) return '<p class="muted">Chưa có tài khoản người dùng nào.</p>';
      return `
        <table class="data-table">
          <thead>
            <tr><th>Username</th><th>Họ tên</th><th>Vai trò</th><th>Tổ chức</th><th>Ngày tạo</th><th>Quản lý</th></tr>
          </thead>
          <tbody>
            ${rows.map((u) => {
              const isCore = PROTECTED_USERS.has(String(u.username || '').toLowerCase());
              const roleSelect = isCore
                ? '<span class="muted">Tài khoản hệ thống</span>'
                : `<div class="btn-group">
                    <select class="input-sm" data-db-user-role="${escapeHtml(u.username)}">
                      <option value="PROVIDER" ${u.role === 'PROVIDER' ? 'selected' : ''}>PROVIDER</option>
                      <option value="REGISTRY" ${u.role === 'REGISTRY' ? 'selected' : ''}>REGISTRY</option>
                      <option value="CONSUMER" ${u.role === 'CONSUMER' ? 'selected' : ''}>CONSUMER</option>
                      <option value="GOVERNANCE" ${u.role === 'GOVERNANCE' ? 'selected' : ''}>GOVERNANCE</option>
                    </select>
                    <button type="button" class="btn btn-xs btn-outline" data-db-del-user="${escapeHtml(u.username)}">Xóa</button>
                  </div>`;
              return `<tr>
                <td><code>${escapeHtml(u.username)}</code></td>
                <td><strong>${escapeHtml(u.fullName)}</strong></td>
                <td><span class="badge badge-blue">${escapeHtml(u.role)}</span></td>
                <td>${escapeHtml(u.organization || '—')}</td>
                <td class="muted">${escapeHtml(u.createdAt)}</td>
                <td>${roleSelect}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>`;
    }

    return '<p class="muted">Không tìm thấy bảng dữ liệu.</p>';
  }

  function getDatabaseCards() {
    const db = state.dbSummary || {};
    return [
      { key: 'students', label: 'Hồ sơ Sinh viên', count: (db.students || []).length },
      { key: 'inventory', label: 'Kho Sản phẩm', count: (db.inventory || []).length },
      { key: 'payments', label: 'Giao dịch Thanh toán', count: (db.payments || []).length },
      { key: 'shipments', label: 'Vận đơn Giao hàng', count: (db.shipments || []).length },
      { key: 'notifications', label: 'Lịch sử Thông báo', count: (db.notifications || []).length },
      { key: 'orders', label: 'Đơn đặt hàng', count: (db.orders || []).length },
      { key: 'users', label: 'Tài khoản Hệ thống', count: (db.users || []).length }
    ];
  }

  function switchDbTable(tableKey) {
    state.activeDbTable = tableKey;
    state.highlightTrackingCode = null;
    renderDatabaseTab();
  }

  function renderDatabaseTab() {
    const countsGrid = document.getElementById('db-counts-grid');
    const inlineSwitcher = document.getElementById('db-inline-switcher');
    const tableWrap = document.getElementById('db-table-wrap');
    const revPill = document.getElementById('db-revenue-pill');
    if (!countsGrid || !tableWrap) return;

    const db = state.dbSummary;
    if (!db) {
      countsGrid.innerHTML = '<div class="metric-item"><span class="muted">Đang tải...</span><strong>—</strong></div>';
      if (inlineSwitcher) inlineSwitcher.innerHTML = '';
      tableWrap.innerHTML = '<p class="muted">Chưa có dữ liệu từ hệ thống.</p>';
      return;
    }

    const totalRevenue = (db.payments || [])
      .filter((p) => String(p.status || '').toUpperCase() === 'PAID' || String(p.status || '').toUpperCase() === 'SUCCESS')
      .reduce((sum, p) => sum + (Number(p.amountVnd) || 0), 0);
    if (revPill) revPill.textContent = `Tổng thu: ${formatCurrencyVnd(totalRevenue)}`;

    const cards = getDatabaseCards();

    countsGrid.innerHTML = cards.map((c) => `
      <button type="button" class="metric-item ${c.key === state.activeDbTable ? 'active' : ''}" data-db-card="${c.key}">
        <span class="muted">${c.label}</span>
        <strong>${c.count} dòng</strong>
      </button>`).join('');

    countsGrid.querySelectorAll('[data-db-card]').forEach((card) => {
      card.addEventListener('click', () => switchDbTable(card.dataset.dbCard));
    });

    if (inlineSwitcher) {
      inlineSwitcher.innerHTML = cards.map((c) => `
        <button type="button" class="filter-pill ${c.key === state.activeDbTable ? 'active' : ''}" data-db-inline-tab="${c.key}">${escapeHtml(c.label)} (${c.count})</button>
      `).join('');

      inlineSwitcher.querySelectorAll('[data-db-inline-tab]').forEach((btn) => {
        btn.addEventListener('click', () => switchDbTable(btn.dataset.dbInlineTab));
      });
    }

    tableWrap.innerHTML = renderDbTableRows(state.activeDbTable);

    tableWrap.querySelectorAll('[data-db-lookup-student]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sid = btn.dataset.dbLookupStudent;
        await switchRoleAndGo('CONSUMER', 'consumer', () => {
          bindServiceInConsumer('student-service');
          const sel = document.getElementById('param-studentId');
          if (sel) sel.value = sid;
        });
        showToast(`Đã mở Consumer để tra cứu hồ sơ ${sid}!`, 'info');
      });
    });

    tableWrap.querySelectorAll('[data-db-order-product]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.dbOrderProduct;
        await switchRoleAndGo('CONSUMER', 'consumer', () => {
          bindServiceInConsumer('order-composite-service');
          const sel = document.getElementById('param-productId');
          if (sel) sel.value = pid;
        });
        showToast(`Đã mở Consumer để đặt thử sản phẩm ${pid}!`, 'info');
      });
    });

    tableWrap.querySelectorAll('[data-db-edit-student]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = (state.dbSummary?.students || []).find((x) => x.studentId === btn.dataset.dbEditStudent);
        if (!s) return;
        document.getElementById('db-stu-id').value = s.studentId;
        document.getElementById('db-stu-name').value = s.fullName;
        document.getElementById('db-stu-class').value = s.className;
        document.getElementById('db-stu-major').value = s.major;
        document.getElementById('db-stu-gpa').value = s.gpa;
        document.getElementById('db-stu-status').value = s.status;
        document.getElementById('form-db-student')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast(`Đã nạp hồ sơ ${s.studentId} lên form để chỉnh sửa.`, 'info');
      });
    });

    tableWrap.querySelectorAll('[data-db-edit-product]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = (state.dbSummary?.inventory || []).find((x) => x.productId === btn.dataset.dbEditProduct);
        if (!p) return;
        document.getElementById('db-prod-id').value = p.productId;
        document.getElementById('db-prod-name').value = p.name;
        document.getElementById('db-prod-stock').value = p.stock;
        document.getElementById('db-prod-price').value = p.priceVnd;
        document.getElementById('form-db-product')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast(`Đã nạp sản phẩm ${p.productId} lên form để cập nhật.`, 'info');
      });
    });

    tableWrap.querySelectorAll('[data-db-del-product]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.dbDelProduct;
        const res = await apiJson(`/api/data/products/${encodeURIComponent(pid)}`, { method: 'DELETE' });
        if (!res.ok) {
          showToast(res.data?.error || `Không thể xóa ${pid}`, 'error');
          return;
        }
        await refreshAll();
        showToast(`Đã xóa sản phẩm ${pid} khỏi MySQL!`, 'success');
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

    tableWrap.querySelectorAll('[data-db-refund-order]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const res = await apiJson('/services/order/v1/refund', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: btn.dataset.dbRefundOrder })
        });
        if (!res.ok) {
          showToast(res.data?.error || 'Hoàn tiền thất bại.', 'error');
          return;
        }
        await refreshAll();
        showToast(`Đã hoàn tiền đơn ${btn.dataset.dbRefundOrder} và cộng lại tồn kho!`, 'success');
      });
    });

    tableWrap.querySelectorAll('[data-db-refund-tx]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const res = await apiJson(`/api/data/payments/${encodeURIComponent(btn.dataset.dbRefundTx)}/refund`, {
          method: 'POST'
        });
        if (!res.ok) {
          showToast(res.data?.error || 'Hoàn tiền giao dịch thất bại.', 'error');
          return;
        }
        await refreshAll();
        showToast(`Đã hoàn tiền giao dịch ${btn.dataset.dbRefundTx}!`, 'success');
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

    tableWrap.querySelectorAll('[data-db-user-role]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        const uname = sel.dataset.dbUserRole;
        const nextRole = sel.value;
        const res = await apiJson(`/api/data/users/${encodeURIComponent(uname)}/role`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: nextRole })
        });
        if (!res.ok) {
          showToast(res.data?.error || 'Không thể đổi vai trò.', 'error');
          await refreshAll();
          return;
        }
        await refreshAll();
        showToast(`Đã đổi vai trò @${uname} -> ${nextRole}!`, 'success');
      });
    });

    tableWrap.querySelectorAll('[data-db-del-user]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const uname = btn.dataset.dbDelUser;
        const res = await apiJson(`/api/data/users/${encodeURIComponent(uname)}`, { method: 'DELETE' });
        if (!res.ok) {
          showToast(res.data?.error || 'Không thể xóa tài khoản.', 'error');
          return;
        }
        await refreshAll();
        showToast(`Đã xóa tài khoản @${uname} khỏi MySQL!`, 'success');
      });
    });
  }

  function stepDbTable(delta) {
    const cards = getDatabaseCards();
    const curIdx = Math.max(0, cards.findIndex((c) => c.key === state.activeDbTable));
    const nextIdx = (curIdx + delta + cards.length) % cards.length;
    switchDbTable(cards[nextIdx].key);
  }

  document.getElementById('btn-db-prev-table')?.addEventListener('click', () => stepDbTable(-1));
  document.getElementById('btn-db-next-table')?.addEventListener('click', () => stepDbTable(1));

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
    const fnEl = document.getElementById('edit-prof-fullname');
    const orgEl = document.getElementById('edit-prof-org');
    if (fnEl) fnEl.value = u.fullName || '';
    if (orgEl) orgEl.value = u.organization || '';
    roleSwitchModal.classList.remove('hidden');
  }

  function getServiceCallModal() {
    return document.getElementById('service-call-modal');
  }

  function closeAllModals() {
    traceModal?.classList.add('hidden');
    roleSwitchModal?.classList.add('hidden');
    serviceDetailModal?.classList.add('hidden');
    getServiceCallModal()?.classList.add('hidden');
  }

  async function loadAndRenderServiceLines(svc) {
    const listEl = document.getElementById('call-modal-lines-list');
    const statusEl = document.getElementById('call-modal-status');
    if (!listEl || !svc) return;

    listEl.innerHTML = '<div class="muted">Đang tải danh sách số gọi dịch vụ...</div>';
    const res = await apiJson(`/api/services/${encodeURIComponent(svc.id)}/lines`);
    const lines = res.ok && Array.isArray(res.data?.lines) ? res.data.lines : [];

    if (!lines.length) {
      listEl.innerHTML = '<div class="muted">Chưa có danh sách số cho dịch vụ này.</div>';
      return;
    }

    listEl.innerHTML = lines.map((line) => {
      const isBusy = Boolean(line.busy);
      const badgeCls = isBusy ? 'badge-red' : 'badge-green';
      const cardCls = isBusy ? 'line-busy' : 'line-free';
      const statusLabel = escapeHtml(line.statusText || (isBusy ? 'Đang bận' : 'Không bận'));
      return `
        <div class="call-line-card ${cardCls}" data-line-number="${escapeHtml(line.number)}">
          <div class="call-line-info">
            <div class="call-line-top">
              <span class="call-line-number">${escapeHtml(line.number)}</span>
              <span class="badge ${badgeCls}">${statusLabel}</span>
            </div>
            <div class="call-line-meta">${escapeHtml(line.label)} · Khu vực: <strong>${escapeHtml(line.region)}</strong></div>
          </div>
          <div class="call-line-actions">
            <button type="button" class="btn btn-sm btn-ghost" data-toggle-line="${escapeHtml(line.number)}">${isBusy ? 'Mở rảnh' : 'Đặt bận'}</button>
            <button type="button" class="btn btn-sm ${isBusy ? 'btn-secondary' : 'btn-primary'}" data-dial-line="${escapeHtml(line.number)}">Gọi số này</button>
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-dial-line]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const number = btn.dataset.dialLine;
        const dialRes = await apiJson(`/api/services/${encodeURIComponent(svc.id)}/lines/dial`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ number })
        });
        const data = dialRes.data || {};
        if (data.busy || dialRes.status === 409) {
          const msg = data.message || `Số ${number} hiện Đang bận. Vui lòng chọn số khác!`;
          if (statusEl) {
            statusEl.className = 'call-modal-status call-status-busy';
            statusEl.innerHTML = `<strong>Đang bận:</strong> ${escapeHtml(msg)}`;
          }
          showToast(`Số ${number} đang bận!`, 'error');
          return;
        }
        if (dialRes.ok && data.connected) {
          const msg = data.message || `Số ${number} Không bận — Kết nối thành công!`;
          if (statusEl) {
            statusEl.className = 'call-modal-status call-status-ok';
            statusEl.innerHTML = `<strong>Không bận:</strong> ${escapeHtml(msg)} Đang gửi yêu cầu tới dịch vụ...`;
          }
          await executeBoundService();
          if (statusEl) {
            statusEl.className = 'call-modal-status call-status-ok';
            statusEl.innerHTML = `<strong>Không bận:</strong> ${escapeHtml(msg)} Đã thực thi dịch vụ và cập nhật kết quả ở khung Inspector. <button type="button" class="btn btn-xs btn-ghost ml-8" id="btn-view-call-result">Đóng &amp; xem kết quả</button>`;
            document.getElementById('btn-view-call-result')?.addEventListener('click', closeAllModals);
          }
          showToast(`Số ${number} không bận — Gọi dịch vụ thành công!`, 'success');
        }
      });
    });

    listEl.querySelectorAll('[data-toggle-line]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const number = btn.dataset.toggleLine;
        await apiJson(`/api/services/${encodeURIComponent(svc.id)}/lines/toggle`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ number })
        });
        await loadAndRenderServiceLines(svc);
      });
    });
  }

  async function openServiceCallModal() {
    const svc = state.boundService || state.services.find((s) => s.id === 'weather-service') || state.services[0];
    const modal = getServiceCallModal();
    if (!modal || !svc) {
      await executeBoundService();
      return;
    }
    state.boundService = svc;
    const statusEl = document.getElementById('call-modal-status');
    if (statusEl) {
      statusEl.className = 'call-modal-status';
      statusEl.innerHTML = `Đang xem danh sách đầu số của dịch vụ <strong>${escapeHtml(svc.name)}</strong>. Chọn một số để thực hiện cuộc gọi.`;
    }
    modal.classList.remove('hidden');
    await loadAndRenderServiceLines(svc);
  }

  document.getElementById('btn-close-call-modal')?.addEventListener('click', closeAllModals);
  document.getElementById('btn-refresh-call-lines')?.addEventListener('click', () => {
    const svc = state.boundService || state.services[0];
    if (svc) loadAndRenderServiceLines(svc);
  });
  getServiceCallModal()?.addEventListener('click', (e) => {
    if (e.target === getServiceCallModal()) closeAllModals();
  });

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
      roleSwitchModal.classList.add('hidden');
      await switchRoleAndGo(role);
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
    const probeOut = document.getElementById('svc-modal-probe-out');
    if (probeOut) {
      probeOut.classList.add('hidden');
      probeOut.innerHTML = '';
    }
    serviceDetailModal.classList.remove('hidden');
  }

  document.getElementById('btn-close-svc-modal')?.addEventListener('click', () => serviceDetailModal?.classList.add('hidden'));
  serviceDetailModal?.addEventListener('click', (e) => {
    if (e.target === serviceDetailModal) serviceDetailModal.classList.add('hidden');
  });

  document.getElementById('btn-svc-modal-probe')?.addEventListener('click', async () => {
    const svc = state.services.find((s) => s.id === state.modalServiceId);
    const out = document.getElementById('svc-modal-probe-out');
    if (!svc || !out) return;
    const samplePayloads = {
      'auth-service': { username: 'consumer', password: '123456' },
      'weather-service': { city: 'Ha Noi' },
      'payment-service': { method: 'VNPAY', amountVnd: 250000, orderRef: 'PROBE-01' },
      'shipping-service': { carrier: 'GHN', city: 'Da Nang', weightKg: 1.5 },
      'notification-service': { channel: 'EMAIL', recipient: 'probe@soa.vn', title: 'Health Probe', message: 'Endpoint check' },
      'student-service': { studentId: 'SV001' },
      'order-composite-service': { productId: 'SP01', quantity: 1, address: 'Hà Nội' }
    };
    let tok = null;
    if (svc.requiresAuth) tok = await getFreshToken();
    const t0 = performance.now();
    const res = await callServiceDirect(svc.endpoint, samplePayloads[svc.id] || { message: 'Endpoint Probe' }, tok);
    const ms = Math.round(performance.now() - t0);
    out.innerHTML = `
      <div class="visual-result-header">
        <strong>Kết quả Endpoint Probe (<code>${escapeHtml(svc.endpoint)}</code>)</strong>
        <span class="badge ${res.ok ? 'badge-green' : 'badge-red'}">HTTP ${res.status} · ${ms}ms</span>
      </div>
      <pre class="code-box code-sm">${escapeHtml(JSON.stringify(res.data || res.rawText, null, 2))}</pre>
    `;
    out.classList.remove('hidden');
    await refreshAll();
  });

  document.getElementById('btn-svc-modal-consume')?.addEventListener('click', async () => {
    if (!state.modalServiceId) return;
    const id = state.modalServiceId;
    serviceDetailModal?.classList.add('hidden');
    await switchRoleAndGo('CONSUMER', 'consumer', () => bindServiceInConsumer(id));
  });

  document.getElementById('btn-svc-modal-contract')?.addEventListener('click', async () => {
    if (!state.modalServiceId) return;
    const id = state.modalServiceId;
    serviceDetailModal?.classList.add('hidden');
    await switchRoleAndGo('REGISTRY', 'registry-contracts', () => showContractDetails(id));
  });

  document.getElementById('btn-svc-modal-provider')?.addEventListener('click', async () => {
    serviceDetailModal?.classList.add('hidden');
    await switchRoleAndGo('PROVIDER', 'provider');
  });

  // =========================================================================
  // 12. ROLE-EXCLUSIVE RENDERERS (PROVIDER METRICS, REGISTRY CONTRACTS/AUDIT, CONSUMER RECEIPTS, OPS QOS)
  // =========================================================================
  function renderProviderMetrics() {
    const kpiEl = document.getElementById('provider-metrics-kpis');
    const hitsEl = document.getElementById('provider-hits-breakdown');
    const resEl = document.getElementById('provider-resource-summary');
    if (!kpiEl || !hitsEl || !resEl) return;

    const regCount = state.services.filter((s) => s.registered).length;
    const totalHits = Object.values(state.serviceStats).reduce((a, b) => a + Number(b || 0), 0);
    const payments = state.dbSummary?.payments || [];
    const shipments = state.dbSummary?.shipments || [];
    const totalPayRevenue = payments
      .filter((p) => ['PAID', 'SUCCESS'].includes(String(p.status || '').toUpperCase()))
      .reduce((sum, p) => sum + (Number(p.amountVnd) || 0), 0);
    const totalShipRevenue = shipments.reduce((sum, s) => sum + (Number(s.shippingFeeVnd) || 0), 0);

    kpiEl.innerHTML = `
      <div class="metric-item"><span class="muted">Dịch vụ đang bật</span><strong>${regCount} / ${state.services.length}</strong></div>
      <div class="metric-item"><span class="muted">Tổng lượt phục vụ</span><strong>${totalHits} lượt</strong></div>
      <div class="metric-item"><span class="muted">Doanh thu Payment</span><strong>${formatCurrencyVnd(totalPayRevenue)}</strong></div>
      <div class="metric-item"><span class="muted">Doanh thu Shipping</span><strong>${formatCurrencyVnd(totalShipRevenue)}</strong></div>
    `;

    const maxHits = Math.max(1, ...state.services.map((s) => Number(state.serviceStats[s.id] || 0)));
    hitsEl.innerHTML = state.services.map((s) => {
      const h = Number(state.serviceStats[s.id] || 0);
      const pct = Math.round((h / maxHits) * 100);
      const sla = s.contract?.slaMs ? `SLA ≤ ${s.contract.slaMs}ms` : 'SLA chuẩn';
      return `<div class="scenario-item">
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px">
            <strong>${escapeHtml(s.name)}</strong>
            <div class="btn-group">${statusBadge(s.status)} <span class="badge badge-blue">${h} lượt</span></div>
          </div>
          <div class="muted" style="font-size:12px;margin-bottom:6px">${escapeHtml(s.costPerCall || 'Theo gói')} · ${escapeHtml(sla)}</div>
          <div class="kpi-progress"><div class="kpi-progress-fill fill-blue" style="width:${pct}%"></div></div>
        </div>
      </div>`;
    }).join('');

    const cfg = state.providerConfig;
    resEl.innerHTML = `
      <div class="scenario-item"><div><strong>Student Storage Engine</strong><p>${escapeHtml(cfg.studentStorageEngine || 'SQL_LEGACY_V1')}</p></div><span class="badge badge-blue">Storage</span></div>
      <div class="scenario-item"><div><strong>Weather Self-Healing</strong><p>Node-1: ${cfg.weatherPrimaryUp ? 'ON' : 'OFF'} · Node-2: ${cfg.weatherBackupUp ? 'ON' : 'OFF'}</p></div><span class="badge ${cfg.weatherSelfHealing ? 'badge-green' : 'badge-amber'}">${cfg.weatherSelfHealing ? 'Bật' : 'Tắt'}</span></div>
      <div class="scenario-item"><div><strong>Bảo mật Token &amp; Saga</strong><p>Token hoạt động: ${state.activeTokensCount} · Hoàn kho Saga: ${cfg.orderEnableCompensation ? 'Bật' : 'Tắt'}</p></div><span class="badge ${cfg.authEnforced ? 'badge-green' : 'badge-red'}">${cfg.authEnforced ? 'Auth ON' : 'Auth OFF'}</span></div>
    `;

    const analyticsEl = document.getElementById('provider-analytics-grid');
    const analyticsBadge = document.getElementById('provider-analytics-badge');
    const a = state.analytics;
    if (analyticsEl && a) {
      const restCnt = a.protocolBreakdown?.['REST/JSON'] || 0;
      const soapCnt = a.protocolBreakdown?.['SOAP/XML'] || 0;
      if (analyticsBadge) {
        analyticsBadge.textContent = `${a.totalRequests || 0} bản ghi · SLA breach: ${a.slaBreachCount || 0}`;
      }
      analyticsEl.innerHTML = `
        <div class="metric-item"><span class="muted">Độ trễ trung bình</span><strong>${a.avgLatencyMs || 0} ms</strong></div>
        <div class="metric-item"><span class="muted">Tỉ lệ lỗi (HTTP ≥ 400)</span><strong>${a.errorRatePct ?? 0}% (${a.errorCount || 0} lỗi)</strong></div>
        <div class="metric-item"><span class="muted">Giao thức REST / SOAP</span><strong>${restCnt} REST · ${soapCnt} SOAP</strong></div>
        <div class="metric-item"><span class="muted">Đã hoàn tiền / Vận đơn mở</span><strong>${formatCurrencyVnd(a.refundedAmountVnd || 0)} · ${a.activeShipments || 0} đơn</strong></div>
      `;
    }
  }

  function renderRegistryContractsPicker() {
    const picker = document.getElementById('contract-service-picker');
    if (!picker || !state.services.length) return;
    const prev = state.selectedContractId || picker.value;
    picker.innerHTML = state.services
      .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} (${escapeHtml(s.id)} · v${escapeHtml(s.version)})</option>`)
      .join('');
    if (prev && state.services.some((s) => s.id === prev)) {
      picker.value = prev;
    } else if (state.services.length) {
      picker.value = state.services[0].id;
      showContractDetails(picker.value);
    }
  }

  function renderRegistryAudit() {
    const kpiEl = document.getElementById('registry-audit-kpis');
    const tbody = document.getElementById('registry-audit-tbody');
    if (!kpiEl || !tbody) return;

    const regLogs = state.logs.filter((l) => l.stepType === 'REGISTER');
    const findLogs = state.logs.filter((l) => l.stepType === 'FIND');
    const q = state.auditSearch.trim().toLowerCase();
    const combined = state.logs.filter((l) => {
      if (state.auditFilter === 'REGISTER' && l.stepType !== 'REGISTER') return false;
      if (state.auditFilter === 'FIND' && l.stepType !== 'FIND') return false;
      if (l.stepType !== 'REGISTER' && l.stepType !== 'FIND') return false;
      if (!q) return true;
      return `${l.actor} ${l.target} ${l.summary}`.toLowerCase().includes(q);
    });
    const staleCount = state.services.filter((s) => s.staleEndpoint).length;

    kpiEl.innerHTML = `
      <div class="metric-item"><span class="muted">Sự kiện REGISTER</span><strong>${regLogs.length}</strong></div>
      <div class="metric-item"><span class="muted">Sự kiện FIND</span><strong>${findLogs.length}</strong></div>
      <div class="metric-item"><span class="muted">Dịch vụ đã công bố</span><strong>${state.services.filter((s) => s.registered).length}</strong></div>
      <div class="metric-item"><span class="muted">Endpoint lỗi thời (Stale)</span><strong>${staleCount}</strong></div>
    `;

    if (!combined.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="muted">Chưa có sự kiện REGISTER / FIND nào khớp bộ lọc. Hãy nhấn "Chạy Test Find" hoặc Tìm kiếm ở Danh mục.</td></tr>';
      return;
    }

    tbody.innerHTML = combined.map((l) => `
      <tr data-audit-log-id="${escapeHtml(l.id)}">
        <td>${escapeHtml(new Date(l.timestamp).toLocaleTimeString('vi-VN'))}</td>
        <td>${logBadge(l.stepType)}</td>
        <td>${escapeHtml(l.actor)}</td>
        <td><code>${escapeHtml(l.target)}</code></td>
        <td><span class="badge badge-green">${escapeHtml(l.statusCode)}</span> <span class="muted">${l.latencyMs}ms</span></td>
        <td>${escapeHtml(l.summary)}</td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-audit-log-id]').forEach((row) => {
      row.addEventListener('click', () => openTraceModal(row.dataset.auditLogId));
    });
  }

  function renderConsumerReceipts() {
    const kpiEl = document.getElementById('consumer-receipts-kpis');
    const payEl = document.getElementById('consumer-payments-list');
    const shipEl = document.getElementById('consumer-ship-notify-list');
    if (!kpiEl || !payEl || !shipEl) return;

    const q = state.receiptsSearch.trim().toLowerCase();
    const tFilter = state.receiptsTypeFilter || 'ALL';
    const payments = tFilter === 'SHIPMENTS' || tFilter === 'NOTIFICATIONS' ? [] : filterDbRows(state.dbSummary?.payments || [], q);
    const shipments = tFilter === 'PAYMENTS' || tFilter === 'NOTIFICATIONS' ? [] : filterDbRows(state.dbSummary?.shipments || [], q);
    const notifications = tFilter === 'PAYMENTS' || tFilter === 'SHIPMENTS' ? [] : filterDbRows(state.dbSummary?.notifications || [], q);
    const totalPaid = (state.dbSummary?.payments || [])
      .filter((p) => ['PAID', 'SUCCESS'].includes(String(p.status || '').toUpperCase()))
      .reduce((sum, p) => sum + (Number(p.amountVnd) || 0), 0);

    kpiEl.innerHTML = `
      <div class="metric-item"><span class="muted">Đơn hàng đã đặt</span><strong>${state.orders.length}</strong></div>
      <div class="metric-item"><span class="muted">Biên lai thanh toán</span><strong>${payments.length}</strong></div>
      <div class="metric-item"><span class="muted">Vận đơn đang theo dõi</span><strong>${shipments.length}</strong></div>
      <div class="metric-item"><span class="muted">Tổng đã thanh toán</span><strong>${formatCurrencyVnd(totalPaid)}</strong></div>
    `;

    payEl.innerHTML = payments.length
      ? payments.map((p, idx) => `<div class="order-row-card receipt-clickable" data-receipt-pay-idx="${idx}">
          <div>
            <div><code>${escapeHtml(p.transactionId)}</code> · <span class="badge badge-blue">${escapeHtml(p.method)}</span> ${dbStatusBadge(p.status)}</div>
            <div class="order-row-meta">Số tiền: <strong>${formatCurrencyVnd(p.amountVnd)}</strong> · Mã đơn: ${escapeHtml(p.orderRef || '—')} · ${escapeHtml(formatTimeDisplay(p.paidAt))}</div>
          </div>
          ${String(p.status || '').toUpperCase() !== 'REFUNDED'
            ? `<button type="button" class="btn btn-xs btn-outline" data-receipt-refund-tx="${escapeHtml(p.transactionId)}">↺ Hoàn tiền</button>`
            : ''}
        </div>`).join('')
      : '<div class="muted">Chưa có giao dịch thanh toán nào khớp bộ lọc.</div>';

    const combined = [
      ...shipments.map((s, idx) => {
        const st = String(s.status || '').toUpperCase();
        const s1 = st === 'READY_FOR_PICKUP' ? 'current' : 'done';
        const s2 = st === 'IN_TRANSIT' ? 'current' : (st === 'DELIVERED' ? 'done' : '');
        const s3 = st === 'DELIVERED' ? 'done' : '';
        return `<div class="order-row-card receipt-clickable" data-receipt-ship-idx="${idx}" style="display:block">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div>
              <div><strong>Vận đơn ${escapeHtml(s.trackingCode)}</strong> · <span class="badge badge-purple">${escapeHtml(s.carrier)}</span> ${dbStatusBadge(s.status)}</div>
              <div class="order-row-meta">Giao tới ${escapeHtml(s.destinationCity)} · ${s.weightKg}kg · Cước ${formatCurrencyVnd(s.shippingFeeVnd)}</div>
            </div>
            <button type="button" class="btn btn-xs btn-secondary" data-track-live="${escapeHtml(s.trackingCode)}">Kiểm tra Live</button>
          </div>
          <div class="ship-stepper">
            <div class="ship-step ${s1}">1. Chờ lấy hàng</div>
            <div class="ship-step ${s2}">2. Đang giao</div>
            <div class="ship-step ${s3}">3. Đã giao</div>
          </div>
        </div>`;
      }),
      ...notifications.map((n, idx) => `<div class="order-row-card receipt-clickable" data-receipt-notify-idx="${idx}">
        <div>
          <div><strong>Thông báo ${escapeHtml(n.channel)}</strong> · ${escapeHtml(n.title)} ${dbStatusBadge(n.status)}</div>
          <div class="order-row-meta">Tới: ${escapeHtml(n.recipient)} · ${escapeHtml(formatTimeDisplay(n.deliveredAt))}</div>
        </div>
      </div>`)
    ];
    shipEl.innerHTML = combined.length ? combined.join('') : '<div class="muted">Chưa có vận đơn hoặc thông báo nào khớp bộ lọc.</div>';

    payEl.querySelectorAll('[data-receipt-pay-idx]').forEach((el) => {
      el.addEventListener('click', () => openRecordDetailModal('Biên lai Thanh toán', payments[Number(el.dataset.receiptPayIdx)]));
    });
    payEl.querySelectorAll('[data-receipt-refund-tx]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const txId = btn.dataset.receiptRefundTx;
        const headers = { 'Content-Type': 'application/json', 'X-Consumer-Channel': 'Consumer Receipts' };
        if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
        const res = await apiJson('/services/payment/v1/refund', {
          method: 'POST',
          headers,
          body: JSON.stringify({ transactionId: txId })
        });
        if (res.ok && res.data) {
          await refreshAll();
          showToast(`Đã hoàn tiền ${txId}!`, 'success');
        } else {
          showToast(res.data?.error || 'Không thể hoàn tiền giao dịch.', 'error');
        }
      });
    });
    shipEl.querySelectorAll('[data-track-live]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const code = btn.dataset.trackLive;
        const res = await apiJson('/services/shipping/v1/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Consumer-Channel': 'Consumer Tracking' },
          body: JSON.stringify({ trackingCode: code })
        });
        if (res.ok && res.data) {
          openRecordDetailModal(`Tra cứu Live Vận đơn ${code}`, res.data);
          await refreshAll();
        } else {
          showToast(res.data?.error || 'Không tra cứu được vận đơn.', 'error');
        }
      });
    });

    shipEl.querySelectorAll('[data-receipt-ship-idx]').forEach((el) => {
      el.addEventListener('click', () => openRecordDetailModal('Chi tiết Vận đơn', shipments[Number(el.dataset.receiptShipIdx)]));
    });
    shipEl.querySelectorAll('[data-receipt-notify-idx]').forEach((el) => {
      el.addEventListener('click', () => openRecordDetailModal('Chi tiết Thông báo', notifications[Number(el.dataset.receiptNotifyIdx)]));
    });
  }

  function renderOpsQos() {
    const matrixEl = document.getElementById('ops-health-matrix');
    const errEl = document.getElementById('ops-error-logs');
    const rlChk = document.getElementById('chk-ops-ratelimit');
    if (!matrixEl || !errEl) return;

    const cfg = state.providerConfig;
    const activeMs = Number(cfg.simulatedLatencyMs || 0);
    document.querySelectorAll('#ops-latency-group [data-ops-latency]').forEach((btn) => {
      btn.className = 'btn btn-xs ' + (Number(btn.dataset.opsLatency) === activeMs ? 'btn-active-choice' : 'btn-outline');
    });
    if (rlChk) rlChk.checked = Boolean(cfg.rateLimitEnabled);
    const opsCbChk = document.getElementById('chk-ops-cb');
    if (opsCbChk) opsCbChk.checked = Boolean(cfg.circuitBreakerEnabled);
    const opsCacheChk = document.getElementById('chk-ops-cache');
    if (opsCacheChk) opsCacheChk.checked = Boolean(cfg.responseCacheEnabled);

    const cacheModeBadge = document.getElementById('ops-cache-mode-badge');
    const cStats = state.cacheStats || {};
    if (cacheModeBadge) {
      cacheModeBadge.className = 'badge ' + (cStats.enabled ? 'badge-green' : 'badge-amber');
      cacheModeBadge.textContent = cStats.enabled ? `Gateway Cache: BẬT (${cStats.activeEntries || 0} keys)` : 'Gateway Cache: TẮT';
    }
    const cacheKpiEl = document.getElementById('ops-cache-kpis');
    if (cacheKpiEl) {
      cacheKpiEl.innerHTML = `
        <div class="metric-item"><span class="muted">Tỉ lệ Cache HIT</span><strong>${cStats.hitRatePct ?? 0}%</strong></div>
        <div class="metric-item"><span class="muted">Lượt Cache HIT</span><strong>${cStats.hits || 0} lượt</strong></div>
        <div class="metric-item"><span class="muted">Lượt Cache MISS</span><strong>${cStats.misses || 0} lượt</strong></div>
        <div class="metric-item"><span class="muted">Số key / TTL</span><strong>${cStats.activeEntries || 0} keys · ${cStats.ttlSec || 30}s</strong></div>
      `;
    }

    const cbModeBadge = document.getElementById('ops-cb-mode-badge');
    if (cbModeBadge) {
      cbModeBadge.className = 'badge ' + (cfg.circuitBreakerEnabled ? 'badge-green' : 'badge-amber');
      cbModeBadge.textContent = cfg.circuitBreakerEnabled ? 'Auto CB: ĐANG BẬT' : 'Auto CB: ĐANG TẮT';
    }

    const cbGrid = document.getElementById('ops-circuit-grid');
    if (cbGrid) {
      const circuits = state.circuitBreakers || [];
      cbGrid.innerHTML = circuits.map((c) => {
        const st = c.state || 'CLOSED';
        const pillCls = st === 'OPEN' ? 'badge-red' : (st === 'HALF_OPEN' ? 'badge-amber' : 'badge-green');
        const subText = st === 'OPEN'
          ? `Tự thử lại sau ${c.retryAfterSec || 0}s`
          : (st === 'HALF_OPEN' ? 'Sẵn sàng thăm dò 1 request' : 'Lưu thông bình thường');
        return `<div class="cb-card cb-state-${escapeHtml(st)}">
          <div class="cb-card-top">
            <div>
              <strong><code>${escapeHtml(c.serviceId)}</code></strong>
              <div class="muted" style="font-size:11.5px;margin-top:2px">${subText}</div>
            </div>
            <span class="badge ${pillCls}">${escapeHtml(st)}</span>
          </div>
          <div class="cb-meta-row">
            <span>Lỗi liên tiếp: <strong>${c.failureCount || 0} / ${c.threshold || 3}</strong></span>
            <span>Số lần ngắt: <strong>${c.tripCount || 0}</strong></span>
          </div>
          <div class="cb-actions">
            <button type="button" class="btn btn-xs btn-outline" data-cb-act="HALF_OPEN" data-cb-svc="${escapeHtml(c.serviceId)}">Half-Open</button>
            <button type="button" class="btn btn-xs btn-secondary" data-cb-act="RESET" data-cb-svc="${escapeHtml(c.serviceId)}">Đóng CLOSED</button>
          </div>
        </div>`;
      }).join('');

      cbGrid.querySelectorAll('[data-cb-act]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const sid = btn.dataset.cbSvc;
          const act = btn.dataset.cbAct;
          await apiJson(`/api/provider/circuit/${encodeURIComponent(sid)}/control`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: act })
          });
          await refreshAll();
          showToast(`Đã chuyển mạch ${sid} -> ${act === 'HALF_OPEN' ? 'HALF_OPEN' : 'CLOSED'}`, 'info');
        });
      });
    }

    const kpiEl = document.getElementById('ops-qos-kpis');
    const a = state.analytics;
    if (kpiEl && a) {
      const slaPct = a.slaCompliancePct ?? 100;
      const errRate = a.errorRatePct ?? 0;
      kpiEl.innerHTML = `
        <div class="metric-item"><span class="muted">Tuân thủ SLA (≤150ms)</span><strong>${slaPct}%</strong></div>
        <div class="metric-item"><span class="muted">Độ trễ P95 / Max</span><strong>${a.p95LatencyMs || 0}ms / ${a.maxLatencyMs || 0}ms</strong></div>
        <div class="metric-item"><span class="muted">Lỗi 4xx / 5xx</span><strong>${a.error4xxCount || 0} (4xx) · ${a.error5xxCount || 0} (5xx)</strong></div>
        <div class="metric-item"><span class="muted">Tỉ lệ lỗi toàn hệ thống</span><strong>${errRate}% (${a.totalRequests || 0} req)</strong></div>
      `;
    }

    const regServices = state.services.filter((s) => s.registered);
    matrixEl.innerHTML = regServices.map((s) => `
      <div class="scenario-item">
        <div>
          <strong>${escapeHtml(s.name)}</strong>
          <p><code>${escapeHtml(s.endpoint)}</code> · v${escapeHtml(s.version)}</p>
        </div>
        <div class="btn-group">
          ${statusBadge(s.status)}
          ${s.status !== 'UP'
            ? `<button type="button" class="btn btn-xs btn-secondary" data-ops-heal="${escapeHtml(s.id)}">Phục hồi UP</button>`
            : `<button type="button" class="btn btn-xs btn-outline" data-ops-degrade="${escapeHtml(s.id)}">Bảo trì</button>`}
        </div>
      </div>
    `).join('');

    matrixEl.querySelectorAll('[data-ops-heal]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sid = btn.dataset.opsHeal;
        if (sid === 'weather-service') {
          await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ weatherPrimaryUp: true, weatherBackupUp: true, weatherSelfHealing: true }) });
        } else if (sid === 'student-service') {
          await apiJson('/api/provider/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ studentStaleEndpoint: false }) });
        }
        await apiJson('/api/registry/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: sid, status: 'UP' }) });
        await refreshAll();
        showToast(`Đã phục hồi dịch vụ ${sid} về trạng thái UP!`, 'success');
      });
    });

    matrixEl.querySelectorAll('[data-ops-degrade]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sid = btn.dataset.opsDegrade;
        await apiJson('/api/registry/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: sid, status: 'DEGRADED' }) });
        await refreshAll();
        showToast(`Đã chuyển ${sid} sang trạng thái DEGRADED (Bảo trì) để kiểm thử giám sát.`, 'warn');
      });
    });

    const errors = state.logs.filter((l) => l.statusCode >= 400).slice(0, 10);
    errEl.innerHTML = errors.length
      ? errors.map((l) => `<div class="order-row-card" style="cursor:pointer" data-ops-err-id="${escapeHtml(l.id)}">
          <div>
            <div><span class="badge badge-red">HTTP ${l.statusCode}</span> <strong>${escapeHtml(l.target)}</strong></div>
            <div class="order-row-meta">${escapeHtml(l.summary)} · ${l.latencyMs}ms</div>
          </div>
        </div>`).join('')
      : '<div class="muted">Hệ thống chưa ghi nhận lỗi 4xx / 5xx nào gần đây.</div>';

    errEl.querySelectorAll('[data-ops-err-id]').forEach((card) => {
      card.addEventListener('click', () => openTraceModal(card.dataset.opsErrId));
    });
  }

  // Event wiring for role screens
  document.getElementById('btn-prov-metrics-refresh')?.addEventListener('click', refreshAll);

  document.getElementById('btn-back-to-registry')?.addEventListener('click', () => switchTab('registry'));
  document.getElementById('contract-service-picker')?.addEventListener('change', (e) => showContractDetails(e.target.value));
  document.getElementById('btn-audit-refresh')?.addEventListener('click', refreshAll);
  document.getElementById('btn-audit-probe-find')?.addEventListener('click', async () => {
    await apiJson('/api/registry/services?onlyRegistered=true&logFind=1');
    await refreshAll();
    showToast('Đã ghi nhận sự kiện FIND vào Nhật ký Discovery.', 'success');
  });

  document.getElementById('btn-receipts-refresh')?.addEventListener('click', refreshAll);

  document.getElementById('ops-latency-group')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ops-latency]');
    if (!btn) return;
    const ms = Number(btn.dataset.opsLatency);
    updateProviderConfig({ simulatedLatencyMs: ms }, `Đã chỉnh độ trễ Gateway sang ${ms}ms`);
  });

  document.getElementById('chk-ops-ratelimit')?.addEventListener('change', (e) => {
    updateProviderConfig({ rateLimitEnabled: e.target.checked }, e.target.checked ? 'Đã bật Rate Limit (5 req/10s)' : 'Đã tắt Rate Limit');
  });

  document.getElementById('chk-ops-cb')?.addEventListener('change', (e) => {
    updateProviderConfig({ circuitBreakerEnabled: e.target.checked }, e.target.checked ? 'Đã bật Circuit Breaker (3 lỗi → OPEN 503)' : 'Đã tắt Circuit Breaker');
  });

  document.getElementById('chk-ops-cache')?.addEventListener('change', (e) => {
    updateProviderConfig({ responseCacheEnabled: e.target.checked }, e.target.checked ? 'Đã bật Gateway Cache (TTL 30s)' : 'Đã tắt Gateway Cache');
  });

  document.getElementById('btn-ops-clear-cache')?.addEventListener('click', async () => {
    await apiJson('/api/provider/cache/clear', { method: 'POST' });
    await refreshAll();
    showToast('Đã xóa sạch Gateway Response Cache!', 'info');
  });

  document.getElementById('btn-ops-demo-cache')?.addEventListener('click', async () => {
    const banner = document.getElementById('ops-cache-demo-banner');
    await apiJson('/api/provider/cache/clear', { method: 'POST' });
    await apiJson('/api/provider/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ responseCacheEnabled: true, simulatedLatencyMs: 250, weatherPrimaryUp: true, weatherSelfHealing: true })
    });

    const t1 = performance.now();
    const r1 = await fetch(apiUrl('/services/weather/v1/forecast?format=json'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Consumer-Channel': 'Cache Demo' },
      body: JSON.stringify({ city: 'Da Nang' })
    });
    const ms1 = Math.round(performance.now() - t1);
    const c1 = r1.headers.get('X-SOA-Cache') || 'MISS';

    const t2 = performance.now();
    const r2 = await fetch(apiUrl('/services/weather/v1/forecast?format=json'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Consumer-Channel': 'Cache Demo' },
      body: JSON.stringify({ city: 'Da Nang' })
    });
    const ms2 = Math.round(performance.now() - t2);
    const c2 = r2.headers.get('X-SOA-Cache') || 'HIT';

    await apiJson('/api/provider/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ simulatedLatencyMs: 0 })
    });

    if (banner) {
      banner.innerHTML = `
        <div class="visual-result-header">
          <strong>Demo Gateway Cache (<code>weather-service</code> · Đà Nẵng)</strong>
          <span class="badge badge-green">${c1} (${ms1}ms) → ${c2} (${ms2}ms)</span>
        </div>
        <div class="visual-kv-grid">
          <div class="visual-kv"><div class="visual-kv-label">Lần #1 (Gọi Backend)</div><div class="visual-kv-val"><span class="badge badge-amber">X-SOA-Cache: ${escapeHtml(c1)}</span> <strong>${ms1} ms</strong></div></div>
          <div class="visual-kv"><div class="visual-kv-label">Lần #2 (Đọc Cache)</div><div class="visual-kv-val"><span class="badge badge-green">X-SOA-Cache: ${escapeHtml(c2)}</span> <strong>${ms2} ms</strong></div></div>
        </div>`;
      banner.classList.remove('hidden');
    }
    await refreshAll();
    showToast(`Cache HIT tức thì: ${ms1}ms (${c1}) → ${ms2}ms (${c2})!`, 'success');
  });

  document.getElementById('btn-ops-reset-qos')?.addEventListener('click', () => {
    updateProviderConfig({ simulatedLatencyMs: 0, rateLimitEnabled: false, circuitBreakerEnabled: false, responseCacheEnabled: false }, 'Đã khôi phục QoS về mặc định (0ms, không giới hạn)');
  });

  document.getElementById('btn-ops-reset-all-cb')?.addEventListener('click', async () => {
    const ids = (state.circuitBreakers || []).map((c) => c.serviceId);
    for (const sid of ids) {
      await apiJson(`/api/provider/circuit/${encodeURIComponent(sid)}/control`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'RESET' })
      });
    }
    await refreshAll();
    showToast('Đã đóng lại toàn bộ Circuit Breaker về CLOSED!', 'success');
  });

  document.getElementById('btn-ops-demo-cb')?.addEventListener('click', async () => {
    const banner = document.getElementById('ops-cb-demo-banner');
    await apiJson('/api/provider/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ circuitBreakerEnabled: true, weatherPrimaryUp: false, weatherSelfHealing: false })
    });
    await apiJson('/api/provider/circuit/weather-service/control', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'RESET' })
    });

    const runs = [];
    for (let i = 1; i <= 4; i++) {
      const t0 = performance.now();
      const r = await apiJson('/services/weather/v1/forecast?format=json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Consumer-Channel': 'Circuit Breaker Demo' },
        body: JSON.stringify({ city: 'Ha Noi' })
      });
      runs.push({ idx: i, status: r.status, ms: Math.round(performance.now() - t0), code: r.data?.code || '' });
    }
    // Restore weather node so system stays usable while circuit stays OPEN to inspect
    await apiJson('/api/provider/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ weatherPrimaryUp: true, weatherSelfHealing: true })
    });

    if (banner) {
      banner.innerHTML = `
        <div class="visual-result-header">
          <strong>Demo Ngắt mạch (<code>weather-service</code>: 3 lần 504 → Lần #4 Fail-Fast 503)</strong>
          <span class="badge badge-red">${runs.some((x) => x.status === 503) ? 'Mạch đã OPEN (503)' : 'Đã kiểm thử'}</span>
        </div>
        <div class="visual-kv-grid">
          ${runs.map((x) => `<div class="visual-kv"><div class="visual-kv-label">Lần #${x.idx}</div><div class="visual-kv-val"><span class="badge badge-red">HTTP ${x.status}</span> <span class="muted">${x.ms}ms (${escapeHtml(x.code)})</span></div></div>`).join('')}
        </div>`;
      banner.classList.remove('hidden');
    }
    await refreshAll();
    showToast('weather-service đã tự ngắt mạch sang OPEN sau 3 lỗi 504 liên tiếp!', 'warn');
  });

  document.getElementById('btn-ops-run-stress')?.addEventListener('click', async () => {
    const card = document.getElementById('ops-stress-result');
    const targetPath = document.getElementById('ops-stress-target')?.value || '/services/weather/v1/forecast';
    const sampleByPath = {
      '/services/weather/v1/forecast': { city: 'Ha Noi' },
      '/services/shipping/v1/quote': { carrier: 'GHN', city: 'Da Nang', weightKg: 2.0 },
      '/services/payment/v1/charge': { method: 'VNPAY', amountVnd: 150000, orderRef: 'STRESS-01' },
      '/services/student/v1/lookup': { studentId: 'SV001' }
    };
    const headers = { 'Content-Type': 'application/json', 'X-Consumer-Channel': 'Ops Stress Test (6x)' };
    if (targetPath.includes('/student/')) {
      const tok = await getFreshToken();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;
    }
    const calls = [];
    for (let i = 1; i <= 6; i++) {
      const t0 = performance.now();
      const r = await fetch(apiUrl(`${targetPath}?format=json`), {
        method: 'POST',
        headers,
        body: JSON.stringify(sampleByPath[targetPath] || { city: 'Ha Noi' })
      });
      calls.push({ idx: i, status: r.status, ok: r.ok, ms: Math.round(performance.now() - t0) });
    }
    const blocked = calls.filter((c) => c.status === 429).length;
    if (card) {
      card.innerHTML = `
        <div class="visual-result-header">
          <strong>Stress Test 6x trên <code>${escapeHtml(targetPath)}</code></strong>
          <span class="badge ${blocked > 0 ? 'badge-red' : 'badge-green'}">${blocked > 0 ? `${blocked} request bị chặn 429` : '6/6 thành công'}</span>
        </div>
        <div class="visual-kv-grid">
          ${calls.map((c) => `<div class="visual-kv"><div class="visual-kv-label">Request #${c.idx}</div><div class="visual-kv-val"><span class="badge ${c.ok ? 'badge-green' : 'badge-red'}">HTTP ${c.status}</span> <span class="muted">${c.ms}ms</span></div></div>`).join('')}
        </div>`;
      card.classList.remove('hidden');
    }
    await refreshAll();
    showToast(blocked > 0 ? `Rate Limit đã chặn ${blocked} request (HTTP 429)!` : 'Hoàn tất 6/6 request (Bật Rate Limit để test 429).', blocked > 0 ? 'warn' : 'info');
  });

  // Inspector tabs, live preview listeners, download, clear & role feature handlers
  document.getElementById('consumer-dynamic-form')?.addEventListener('input', () => updateLiveRequestPreview(state.reqViewMode !== 'edit'));
  document.getElementById('consumer-dynamic-form')?.addEventListener('change', () => updateLiveRequestPreview(state.reqViewMode !== 'edit'));
  document.getElementById('consumer-format')?.addEventListener('change', () => updateLiveRequestPreview(true));
  document.getElementById('consumer-channel')?.addEventListener('change', () => updateLiveRequestPreview(false));

  document.getElementById('req-tab-preview')?.addEventListener('click', () => setReqViewMode('preview'));
  document.getElementById('req-tab-edit')?.addEventListener('click', () => setReqViewMode('edit'));
  document.getElementById('req-tab-curl')?.addEventListener('click', () => setReqViewMode('curl'));
  document.getElementById('resp-tab-body')?.addEventListener('click', () => setRespViewMode('body'));
  document.getElementById('resp-tab-headers')?.addEventListener('click', () => setRespViewMode('headers'));
  document.getElementById('resp-tab-contract')?.addEventListener('click', () => setRespViewMode('contract'));

  document.getElementById('btn-copy-req')?.addEventListener('click', async () => {
    const body = state.reqViewMode === 'edit'
      ? (document.getElementById('inspector-request-editor')?.value || '')
      : (state.lastReqBodyText || document.getElementById('inspector-request')?.textContent || '');
    await copyToClipboard(body, 'Đã sao chép Request Body!');
  });

  document.getElementById('btn-download-resp')?.addEventListener('click', () => {
    if (!state.lastResponseText) {
      showToast('Chưa có Response để tải xuống.', 'warn');
      return;
    }
    const isXml = state.lastResponseText.trim().startsWith('<');
    const blob = new Blob([state.lastResponseText], { type: isXml ? 'application/xml' : 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soa-response-${state.boundService?.id || 'api'}.${isXml ? 'xml' : 'json'}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã tải file Response!', 'success');
  });

  document.getElementById('btn-clear-inspector')?.addEventListener('click', () => {
    state.lastRespHeadersText = '';
    state.lastResponseText = '';
    state.lastRespParsed = null;
    document.getElementById('resp-status-badge').className = 'badge';
    document.getElementById('resp-status-badge').textContent = 'Sẵn sàng';
    document.getElementById('inspector-visual-card').classList.add('hidden');
    document.getElementById('multichannel-results').classList.add('hidden');
    document.getElementById('protocol-compare-card').classList.add('hidden');
    document.getElementById('inspector-response').textContent = 'Đã làm sạch Inspector. Nhấn "Gọi dịch vụ" để gọi lại.';
    document.getElementById('inspector-resp-headers').textContent = '';
    document.getElementById('inspector-resp-contract').innerHTML = '';
    updateLiveRequestPreview(true);
    setRespViewMode('body');
  });

  function applyConsumerPreset(valid) {
    const svc = state.boundService;
    if (!svc) return;
    if (svc.id === 'payment-service') {
      if (document.getElementById('param-pay-mode')?.value === 'refund') {
        const paidTx = (state.dbSummary?.payments || []).find((p) => String(p.status || '').toUpperCase() !== 'REFUNDED');
        const txEl = document.getElementById('param-pay-txid');
        if (txEl) txEl.value = valid ? (paidTx?.transactionId || 'TXN-DEMO-01') : 'TXN-UNKNOWN-999';
      } else {
        document.getElementById('param-pay-method').value = 'VNPAY';
        document.getElementById('param-pay-amount').value = valid ? '750000' : '-5000';
        document.getElementById('param-pay-ref').value = valid ? `ORD-${Date.now().toString().slice(-4)}` : '';
      }
    } else if (svc.id === 'student-service') {
      const sel = document.getElementById('param-studentId');
      if (sel) sel.value = valid ? (state.dbSummary?.students?.[0]?.studentId || 'SV001') : 'SV999';
    } else if (svc.id === 'weather-service') {
      const cityEl = document.getElementById('param-city');
      if (cityEl) cityEl.value = valid ? 'Ha Noi' : '';
    } else if (svc.id === 'shipping-service') {
      if (document.getElementById('param-ship-mode')?.value === 'track') {
        const firstShip = state.dbSummary?.shipments?.[0]?.trackingCode || 'GHN-00001';
        const trEl = document.getElementById('param-ship-tracking');
        if (trEl) trEl.value = valid ? firstShip : 'UNKNOWN-999';
      } else {
        document.getElementById('param-ship-weight').value = valid ? '2.5' : '-1';
      }
    } else if (svc.id === 'notification-service') {
      document.getElementById('param-notify-recipient').value = valid ? 'khachhang@example.com' : '';
    } else if (svc.id === 'order-composite-service') {
      document.getElementById('param-quantity').value = valid ? '1' : '9999';
    } else if (svc.id === 'auth-service') {
      document.getElementById('param-username').value = valid ? 'consumer' : 'wrong_user';
      document.getElementById('param-password').value = valid ? '123456' : 'badpass';
    } else if (svc.id === 'currency-service' || (svc.endpoint && svc.endpoint.includes('/currency/'))) {
      const curEl = document.getElementById('param-fx-currency');
      const amtEl = document.getElementById('param-fx-amount');
      if (curEl) curEl.value = valid ? 'USD' : 'XXX';
      if (amtEl) amtEl.value = valid ? '100' : '-50';
    } else if (svc.id === 'crm-service' || (svc.endpoint && svc.endpoint.includes('/crm/'))) {
      const crmEl = document.getElementById('param-crm-id');
      if (crmEl) crmEl.value = valid ? 'KH001' : '';
    } else {
      const msgEl = document.getElementById('param-message');
      if (msgEl) msgEl.value = valid ? 'Xin chào từ Service Consumer!' : '';
    }
    updateLiveRequestPreview(true);
    showToast(valid ? 'Đã điền bộ dữ liệu chuẩn hợp lệ.' : 'Đã điền dữ liệu gây lỗi — nhấn Execute để kiểm tra mã lỗi HTTP!', valid ? 'info' : 'warn');
  }



  document.getElementById('btn-prov-export-report')?.addEventListener('click', () => {
    const report = {
      generatedAt: new Date().toISOString(),
      servicesCount: state.services.length,
      serviceStats: state.serviceStats,
      providerConfig: state.providerConfig,
      inventory: state.inventory
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soa-provider-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất báo cáo vận hành Provider JSON!', 'success');
  });

  document.getElementById('btn-validate-contract')?.addEventListener('click', () => {
    const svc = state.services.find((s) => s.id === state.selectedContractId);
    const box = document.getElementById('contract-validate-result');
    const raw = document.getElementById('contract-test-input')?.value || '{}';
    if (!svc || !box) return;

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      box.innerHTML = `
        <div class="visual-result-header">
          <strong>Lỗi cú pháp JSON kiểm thử</strong>
          <span class="badge badge-red">INVALID JSON</span>
        </div>
        <div class="muted">${escapeHtml(err.message)}</div>`;
      box.classList.remove('hidden');
      return;
    }

    const schema = svc.contract?.inputSchema || svc.contract?.input || {};
    const fields = Object.entries(schema);
    if (!fields.length) {
      box.innerHTML = `<div class="visual-result-header"><strong>Kiểm định Contract</strong><span class="badge badge-green">✓ JSON hợp lệ (${Object.keys(parsed).length} trường)</span></div>`;
      box.classList.remove('hidden');
      return;
    }

    let missingCount = 0;
    const rows = fields.map(([k, v]) => {
      const ok = Object.prototype.hasOwnProperty.call(parsed, k) && parsed[k] !== '' && parsed[k] !== null;
      if (!ok) missingCount++;
      return `<div class="contract-check-item"><span><code>${escapeHtml(k)}</code> <span class="muted">(${escapeHtml(String(v))})</span></span><span class="badge ${ok ? 'badge-green' : 'badge-red'}">${ok ? `✓ ${escapeHtml(String(parsed[k]))}` : '✕ Thiếu / Rỗng'}</span></div>`;
    }).join('');

    box.innerHTML = `
      <div class="visual-result-header">
        <strong>Kiểm định Input Contract: <code>${escapeHtml(svc.id)}</code></strong>
        <span class="badge ${missingCount === 0 ? 'badge-green' : 'badge-red'}">${missingCount === 0 ? `✓ Hợp lệ (${fields.length}/${fields.length})` : `✕ Thiếu ${missingCount} trường`}</span>
      </div>
      <div class="contract-check-list">${rows}</div>`;
    box.classList.remove('hidden');
  });

  document.getElementById('btn-live-contract-test')?.addEventListener('click', async () => {
    const svc = state.services.find((s) => s.id === state.selectedContractId);
    const box = document.getElementById('contract-validate-result');
    const raw = document.getElementById('contract-test-input')?.value || '{}';
    if (!svc || !box) return;

    let parsedInput;
    try {
      parsedInput = JSON.parse(raw);
    } catch (err) {
      showToast('Payload JSON kiểm thử chưa đúng cú pháp!', 'error');
      return;
    }

    const headers = { 'Content-Type': 'application/json', Accept: 'application/json', 'X-Consumer-Channel': 'Registry Contract Probe' };
    if (svc.requiresAuth) {
      const tok = state.token || await getFreshToken();
      if (tok) headers['Authorization'] = `Bearer ${tok}`;
    }

    const t0 = performance.now();
    const res = await apiJson(`${svc.endpoint}?format=json`, {
      method: 'POST',
      headers,
      body: JSON.stringify(parsedInput)
    });
    const rtt = Math.round(performance.now() - t0);

    const outSchema = svc.contract?.outputSchema || svc.contract?.output || {};
    const outFields = Object.entries(outSchema);
    const respObj = res.data && typeof res.data === 'object' ? res.data : {};
    let outMissing = 0;
    const outRows = outFields.map(([k, v]) => {
      const present = Object.prototype.hasOwnProperty.call(respObj, k) && respObj[k] !== undefined && respObj[k] !== null;
      if (!present) outMissing++;
      return `<div class="contract-check-item"><span><code>${escapeHtml(k)}</code> <span class="muted">(${escapeHtml(String(v))})</span></span><span class="badge ${present ? 'badge-green' : 'badge-red'}">${present ? `✓ ${escapeHtml(String(respObj[k]))}` : '✕ Thiếu'}</span></div>`;
    }).join('');

    const slaOk = !svc.contract?.slaMs || rtt <= svc.contract.slaMs;
    box.innerHTML = `
      <div class="visual-result-header">
        <strong>Live Contract Probe: <code>${escapeHtml(svc.endpoint)}</code></strong>
        <div class="btn-group">
          <span class="badge ${res.ok ? 'badge-green' : 'badge-red'}">HTTP ${res.status || 0}</span>
          <span class="badge ${slaOk ? 'badge-blue' : 'badge-amber'}">${rtt}ms ${svc.contract?.slaMs ? `(SLA ≤ ${svc.contract.slaMs}ms)` : ''}</span>
          ${outFields.length ? `<span class="badge ${outMissing === 0 ? 'badge-green' : 'badge-red'}">${outMissing === 0 ? `Output khớp ${outFields.length}/${outFields.length}` : `Thiếu ${outMissing} trường`}</span>` : ''}
        </div>
      </div>
      ${outRows ? `<div class="contract-check-list">${outRows}</div>` : `<pre class="code-box code-sm">${escapeHtml(JSON.stringify(respObj, null, 2))}</pre>`}
    `;
    box.classList.remove('hidden');
    await refreshAll();
    showToast(res.ok ? `Live Contract Probe ${svc.id} thành công (${rtt}ms)!` : `Endpoint ${svc.id} trả về HTTP ${res.status}.`, res.ok ? 'success' : 'warn');
  });

  document.getElementById('btn-clear-faultlab')?.addEventListener('click', () => {
    const faults = ['no-auth', 'bad-tx', 'timeout', 'breaking', 'stale', 'ratelimit'];
    faults.forEach((f) => {
      const b = document.getElementById(`fault-before-${f}`);
      const a = document.getElementById(`fault-after-${f}`);
      if (b) b.textContent = 'Chưa chạy thử';
      if (a) a.textContent = 'Chưa kiểm chứng';
    });
    state.fixedFaults.clear();
    const pill = document.getElementById('faultlab-summary-pill');
    if (pill) pill.textContent = 'Đã kiểm chứng: 0/6';
    showToast('Đã xóa kết quả Fault Lab!', 'info');
  });

  document.getElementById('btn-download-contract')?.addEventListener('click', () => {
    const content = document.getElementById('contract-json-view')?.textContent || '';
    if (!state.selectedContractId || !content) return;
    const ext = state.contractMode === 'wsdl' ? 'wsdl' : 'json';
    const blob = new Blob([content], { type: ext === 'wsdl' ? 'application/xml' : 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.selectedContractId}-contract.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã tải hợp đồng ${state.selectedContractId}.${ext}!`, 'success');
  });

  document.getElementById('audit-filter-bar')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-audit-filter]');
    if (!btn) return;
    state.auditFilter = btn.dataset.auditFilter;
    document.querySelectorAll('#audit-filter-bar [data-audit-filter]').forEach((p) => {
      p.classList.toggle('active', p.dataset.auditFilter === state.auditFilter);
    });
    renderRegistryAudit();
  });

  document.getElementById('audit-search-input')?.addEventListener('input', (e) => {
    state.auditSearch = e.target.value;
    renderRegistryAudit();
  });

  document.getElementById('receipts-search-input')?.addEventListener('input', (e) => {
    state.receiptsSearch = e.target.value;
    renderConsumerReceipts();
  });

  document.getElementById('btn-ops-export-errors')?.addEventListener('click', () => {
    const errs = state.logs.filter((l) => l.statusCode >= 400);
    const blob = new Blob([JSON.stringify(errs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soa-error-logs-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${errs.length} sự cố (HTTP 4xx/5xx) ra JSON.`, 'success');
  });

  document.getElementById('btn-db-export-table')?.addEventListener('click', () => {
    const table = state.activeDbTable;
    const rows = state.dbSummary?.[table] || [];
    const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mysql-${table}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${rows.length} dòng từ bảng ${table} ra JSON!`, 'success');
  });

  document.getElementById('provider-filter-bar')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-prov-filter]');
    if (!btn) return;
    state.providerFilter = btn.dataset.provFilter;
    document.querySelectorAll('#provider-filter-bar [data-prov-filter]').forEach((p) => {
      p.classList.toggle('active', p.dataset.provFilter === state.providerFilter);
    });
    renderProvider();
  });

  document.getElementById('btn-inspector-flip-format')?.addEventListener('click', async () => {
    const sel = document.getElementById('consumer-format');
    if (!sel || !state.boundService) return;
    sel.value = sel.value === 'json' ? 'xml' : 'json';
    updateLiveRequestPreview(true);
    await executeBoundService(null, sel.value);
    showToast(`Đã chuyển định dạng sang ${sel.value === 'xml' ? 'SOAP/XML' : 'REST/JSON'} và gọi lại!`, 'info');
  });

  document.getElementById('btn-ops-heal-all')?.addEventListener('click', async () => {
    await apiJson('/api/provider/reset', { method: 'POST' });
    for (const sid of CORE_SERVICE_IDS) {
      await apiJson('/api/registry/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: sid, status: 'UP' })
      });
    }
    await refreshAll();
    showToast('Đã khôi phục toàn bộ Node, Service UP & QoS mặc định!', 'success');
  });

  document.getElementById('form-edit-profile')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.studioToken) return;
    const fullName = document.getElementById('edit-prof-fullname')?.value.trim() || '';
    const organization = document.getElementById('edit-prof-org')?.value.trim() || '';
    const res = await apiJson('/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${state.studioToken}`
      },
      body: JSON.stringify({ fullName, organization })
    });
    if (!res.ok || !res.data?.user) {
      showToast(res.data?.error || 'Không thể cập nhật hồ sơ.', 'error');
      return;
    }
    state.currentUser = res.data.user;
    document.getElementById('user-avatar').textContent = getInitials(res.data.user.fullName);
    document.getElementById('user-fullname').textContent = res.data.user.fullName;
    document.getElementById('role-modal-user-meta').textContent =
      `Đang đăng nhập: ${res.data.user.fullName} (@${res.data.user.username}) · Vai trò: ${res.data.user.role}`;
    await refreshAll();
    showToast('Đã cập nhật hồ sơ tài khoản vào MySQL!', 'success');
  });

  document.getElementById('form-change-password')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.studioToken) return;
    const currentPassword = document.getElementById('chg-pw-current')?.value || '';
    const newPassword = document.getElementById('chg-pw-new')?.value || '';
    const res = await apiJson('/api/auth/password', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${state.studioToken}`
      },
      body: JSON.stringify({ currentPassword, newPassword })
    });
    if (!res.ok) {
      showToast(res.data?.error || 'Không thể đổi mật khẩu.', 'error');
      return;
    }
    e.target.reset();
    showToast('Đã cập nhật mật khẩu mới trong MySQL!', 'success');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    traceModal?.classList.add('hidden');
    roleSwitchModal?.classList.add('hidden');
    serviceDetailModal?.classList.add('hidden');
  });

  document.getElementById('btn-refresh-db')?.addEventListener('click', async () => {
    const ok = await refreshAll();
    showToast(ok ? 'Đã đồng bộ dữ liệu trực tiếp từ MySQL!' : 'Không kết nối được backend.', ok ? 'success' : 'error');
  });

  document.getElementById('btn-db-clean-tx')?.addEventListener('click', async () => {
    const res = await apiJson('/api/data/clear-transactions', { method: 'POST' });
    if (!res.ok) {
      showToast(res.data?.error || 'Không thể dọn giao dịch thử nghiệm.', 'error');
      return;
    }
    await refreshAll();
    const d = res.data || {};
    showToast(`Đã dọn ${d.clearedOrders || 0} đơn, ${d.clearedPayments || 0} thanh toán, ${d.clearedShipments || 0} vận đơn.`, 'success');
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

  document.getElementById('btn-audit-export')?.addEventListener('click', () => {
    const q = state.auditSearch.trim().toLowerCase();
    const auditLogs = state.logs.filter((l) => {
      if (state.auditFilter === 'REGISTER' && l.stepType !== 'REGISTER') return false;
      if (state.auditFilter === 'FIND' && l.stepType !== 'FIND') return false;
      if (l.stepType !== 'REGISTER' && l.stepType !== 'FIND') return false;
      if (!q) return true;
      return `${l.actor} ${l.target} ${l.summary}`.toLowerCase().includes(q);
    });
    const blob = new Blob([JSON.stringify(auditLogs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registry-audit-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${auditLogs.length} bản ghi Discovery Audit ra JSON!`, 'success');
  });

  document.getElementById('receipts-type-filter')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rec-filter]');
    if (!btn) return;
    state.receiptsTypeFilter = btn.dataset.recFilter;
    document.querySelectorAll('#receipts-type-filter [data-rec-filter]').forEach((p) => {
      p.classList.toggle('active', p.dataset.recFilter === state.receiptsTypeFilter);
    });
    renderConsumerReceipts();
  });

  // Initial startup: check backend health & restore saved studio session if valid
  async function initApp() {
    const savedRole = localStorage.getItem('soa_last_role');
    selectAuthRole(savedRole && ROLE_CONFIG[savedRole] ? savedRole : 'PROVIDER');
    const healthRes = await apiJson('/api/provider/health');
    if (healthRes.networkError) {
      setBackendHealthUI(false);
    } else {
      const fw = healthRes.ok && healthRes.data?.framework ? healthRes.data.framework : 'Spring Boot 3';
      setBackendHealthUI(true, `${fw} Online (:8080)`);
      const regRes = await apiJson('/api/registry/services?onlyRegistered=true');
      const liveBox = document.getElementById('auth-live-services');
      if (liveBox && regRes.ok && Array.isArray(regRes.data?.services)) {
        const pills = regRes.data.services
          .map((s) => `<span class="auth-svc-chip ${s.status === 'UP' ? 'up' : ''}" title="${escapeHtml(s.endpoint)}">${escapeHtml(s.id.replace('-service', '').replace('-composite', ''))}${s.status === 'UP' ? ' · UP' : ''}</span>`)
          .join('');
        liveBox.innerHTML = `<span class="auth-live-label">Dịch vụ sẵn sàng (${regRes.data.services.length}):</span>${pills}`;
      }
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
