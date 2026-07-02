/* ==========================================================================
   STUDYFLOW AI - CORE APPLICATION SYSTEM (LIGHT THEME UPGRADE)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const safeParse = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      localStorage.removeItem(key);
      return fallback;
    }
  };

  const escapeHTML = (value = '') => String(value).replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[character]);
  const renderIcons = () => {
    window.lucide?.createIcons?.();
    document.querySelectorAll('button[title]:not([aria-label])').forEach(button => {
      button.setAttribute('aria-label', button.title);
    });
    document.querySelectorAll('button svg').forEach(icon => icon.setAttribute('aria-hidden', 'true'));
  };
  
  // ==========================================================================
  // 1. DATA STORES & LOCAL STORAGE ADAPTER
  // ==========================================================================
  
  const DEFAULT_SUBJECTS = [
    { id: 'sub-1', name: 'Quantum Tunneling & Mechanics', difficulty: 'hard', color: 'indigo', progress: 65, avgHours: 6.2 },
    { id: 'sub-2', name: 'Machine Learning & AI', difficulty: 'hard', color: 'blue', progress: 80, avgHours: 7.5 },
    { id: 'sub-3', name: 'Microeconomic Theory', difficulty: 'easy', color: 'teal', progress: 45, avgHours: 3.4 },
    { id: 'sub-4', name: 'Organic Chemistry II', difficulty: 'medium', color: 'rose', progress: 30, avgHours: 4.8 }
  ];

  const DEFAULT_EXAMS = [
    { id: 'exam-1', name: 'Quantum Mechanics Final', subjectId: 'sub-1', date: new Date(Date.now() + 5*24*60*60*1000).toISOString().split('T')[0], time: '09:00', priority: 'high', progress: 50 },
    { id: 'exam-2', name: 'Neural Nets Midterm', subjectId: 'sub-2', date: new Date(Date.now() + 12*24*60*60*1000).toISOString().split('T')[0], time: '14:30', priority: 'medium', progress: 75 }
  ];

  const DEFAULT_NOTES = [
    { id: 'note-1', title: 'Schrödinger Time-Independent Wave Formula', subjectId: 'sub-1', content: 'The Schrödinger wave equation describes the probability of finding particles within potentials. \n\nFormula: HΨ = EΨ\nWhere Ψ is the wave function, H is the Hamiltonian operator, and E is energy state. \n\nReview notes:\n- Focus on infinite potential well boundaries.\n- Remember that normalizable wave functions must square-integrate to 1.', date: 'Jun 01, 2026' },
    { id: 'note-2', title: 'Gradient Descent Backpropagation Math', subjectId: 'sub-2', content: 'Backpropagation uses chain rule of derivatives to update weights in multi-layer perceptrons.\n\nKey steps:\n1. Forward propagation of input to calculate overall loss E.\n2. Back propagate error: ∂E/∂w = (∂E/∂y) * (∂y/∂net) * (∂net/∂w).\n3. Adjust weight values using learning rate η: Δw = -η * (∂E/∂w).', date: 'May 30, 2026' }
  ];

  const DEFAULT_GOALS = [
    { id: 'goal-1', text: 'Derive wave equations for step potential barrier', timeframe: 'daily', subjectId: 'sub-1', completed: false },
    { id: 'goal-2', text: 'Construct convolutional layer forward-pass code', timeframe: 'daily', subjectId: 'sub-2', completed: true },
    { id: 'goal-3', text: 'Review game theory Nash equilibria graph models', timeframe: 'weekly', subjectId: 'sub-3', completed: false },
    { id: 'goal-4', text: 'Conduct visual synthesis reaction mechanisms practice', timeframe: 'monthly', subjectId: 'sub-4', completed: false }
  ];

  const DEFAULT_ACHIEVEMENTS = [
    { id: 'ach-1', name: 'Nebula Voyager', desc: 'Initialize StudyFlow systems.', icon: 'rocket', unlocked: true },
    { id: 'ach-2', name: 'Deep Focus Pioneer', desc: 'Complete a full Pomodoro session.', icon: 'clock', unlocked: false },
    { id: 'ach-3', name: 'Consistency Dynamo', desc: 'Sustain a 5-day active streak.', icon: 'flame', unlocked: true },
    { id: 'ach-4', name: 'Syllabus Conqueror', desc: 'Achieve 100% completion in any module.', icon: 'shield-check', unlocked: false },
    { id: 'ach-5', name: 'AI Synthesizer', desc: 'Synthesize a study planner roadmap.', icon: 'cpu', unlocked: false }
  ];

  const DEFAULT_USER = {
    name: 'Rahul Khanra',
    school: 'SRM University',
    semester: 'Semester 4',
    department: 'Computer Science & Engineering',
    role: 'Frontend Developer',
    goals: 'Maintain 9.5+ GPA, Master full-stack interfaces, conquer AI study plans...',
    avatarColor: 'purple-pink',
    photo: '' // Base64 profile photo data URL
  };

  const DEFAULT_SETTINGS = {
    canvasParticles: true,
    hyperGlow: true,
    synthAudio: true,
    glowIntensity: 1,
    darkMode: false,
    accentColor: 'indigo',
    notifStreak: true,
    notifPomo: true,
    notifWeekly: false
  };

  // Load state from local storage or seed defaults
  let state = {
    subjects: safeParse('sf_subjects', DEFAULT_SUBJECTS),
    exams: safeParse('sf_exams', DEFAULT_EXAMS),
    notes: safeParse('sf_notes', DEFAULT_NOTES),
    goals: safeParse('sf_goals', DEFAULT_GOALS),
    achievements: safeParse('sf_achievements', DEFAULT_ACHIEVEMENTS),
    streak: parseInt(localStorage.getItem('sf_streak')) || 5,
    lastClaimedStreak: localStorage.getItem('sf_last_claimed') || '',
    user: safeParse('sf_user', DEFAULT_USER),
    settings: safeParse('sf_settings', DEFAULT_SETTINGS),
    xp: parseInt(localStorage.getItem('sf_xp')) || 150
  };

  // Login session and name personalization
  const loginGateway = document.getElementById('login-gateway');
  const loginForm = document.getElementById('login-form');
  const loginNameInput = document.getElementById('login-name');
  const loginError = document.getElementById('login-error');
  const logoutBtn = document.getElementById('logout-btn');

  function setLoginVisible(isVisible) {
    document.body.classList.toggle('auth-locked', isVisible);
    loginGateway.setAttribute('aria-hidden', (!isVisible).toString());
    if (isVisible) {
      loginNameInput.value = state.user.name || '';
      window.setTimeout(() => loginNameInput.focus(), 100);
    }
  }

  if (localStorage.getItem('sf_logged_in') === 'true') {
    setLoginVisible(false);
  } else {
    setLoginVisible(true);
  }

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const loginName = loginNameInput.value.trim().replace(/\s+/g, ' ');

    if (loginName.length < 2) {
      loginError.textContent = 'Please enter at least 2 characters.';
      loginNameInput.focus();
      return;
    }

    loginError.textContent = '';
    state.user.name = loginName;
    localStorage.setItem('sf_logged_in', 'true');
    syncStorage();
    syncUserSettingsDisplay();

    const settingsName = document.getElementById('settings-name');
    if (settingsName) settingsName.value = loginName;
    setLoginVisible(false);
    showToast('Welcome aboard', `Your workspace is ready, ${loginName}.`, 'cyan', 'sparkles');
  });

  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('sf_logged_in');
    setLoginVisible(true);
  });

  function syncStorage() {
    localStorage.setItem('sf_subjects', JSON.stringify(state.subjects));
    localStorage.setItem('sf_exams', JSON.stringify(state.exams));
    localStorage.setItem('sf_notes', JSON.stringify(state.notes));
    localStorage.setItem('sf_goals', JSON.stringify(state.goals));
    localStorage.setItem('sf_achievements', JSON.stringify(state.achievements));
    localStorage.setItem('sf_streak', state.streak.toString());
    localStorage.setItem('sf_last_claimed', state.lastClaimedStreak);
    localStorage.setItem('sf_user', JSON.stringify(state.user));
    localStorage.setItem('sf_settings', JSON.stringify(state.settings));
    localStorage.setItem('sf_xp', state.xp.toString());
  }

  // ==========================================================================
  // 2. INTERACTIVE PARTICLES & LIGHT EFFECTS
  // ==========================================================================
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  let particlesArray = [];
  let mouse = { x: null, y: null, radius: 100 };

  window.addEventListener('mousemove', (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  function resizeCanvas() {
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
  }
  let canvasResizeFrame = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(canvasResizeFrame);
    canvasResizeFrame = requestAnimationFrame(() => {
      resizeCanvas();
      initParticles();
    });
  }, { passive: true });
  resizeCanvas();

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 1.5 + 0.8;
      this.speedX = Math.random() * 0.2 - 0.1;
      this.speedY = Math.random() * 0.2 - 0.1;
      // Indigo & Teal particles
      this.color = Math.random() > 0.5 ? '#6366F1' : '#0D9488';
      this.alpha = Math.random() * 0.12 + 0.05;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;

      // Mouse interactive physics (repel)
      if (mouse.x !== null && mouse.y !== null) {
        let dx = this.x - mouse.x;
        let dy = this.y - mouse.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < mouse.radius) {
          let force = (mouse.radius - distance) / mouse.radius;
          let directionX = dx / distance;
          let directionY = dy / distance;
          this.x += directionX * force * 1.5;
          this.y += directionY * force * 1.5;
        }
      }
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function initParticles() {
    particlesArray = [];
    if (!canvas) return;
    let count = Math.min(45, Math.floor((canvas.width * canvas.height) / 25000));
    for (let i = 0; i < count; i++) {
      particlesArray.push(new Particle());
    }
  }
  initParticles();

  let particleFrame = 0;
  function animateParticles() {
    particleFrame = 0;
    if (!canvas || document.hidden) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (state.settings.canvasParticles && !reducedMotion) {
      for (let particle of particlesArray) {
        particle.update();
        particle.draw();
      }
    }
    particleFrame = requestAnimationFrame(animateParticles);
  }
  function startParticleLoop() {
    if (!particleFrame && !document.hidden) particleFrame = requestAnimationFrame(animateParticles);
  }
  document.addEventListener('visibilitychange', startParticleLoop);
  startParticleLoop();

  function applyGlowIntensity() {
    document.documentElement.style.setProperty('--glow-intensity-factor', state.settings.glowIntensity);
    const auraBlobs = document.querySelectorAll('.aurora-blob');
    auraBlobs.forEach(blob => {
      // Very faint aura backdrop blobs
      blob.style.opacity = (0.04 * state.settings.glowIntensity).toString();
    });
    if (!state.settings.canvasParticles) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  function applyThemeAndAccent() {
    // 1. Dark Mode
    if (state.settings.darkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }

    // 2. Accent Color Theme
    document.body.classList.remove('accent-indigo', 'accent-blue', 'accent-teal', 'accent-rose');
    document.body.classList.add(`accent-${state.settings.accentColor || 'indigo'}`);

    // Update active state in Accent buttons selector
    document.querySelectorAll('.accent-btn').forEach(btn => {
      if (btn.getAttribute('data-accent') === state.settings.accentColor) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update Dark Mode checkbox
    const darkModeCheckbox = document.getElementById('settings-toggle-darkmode');
    if (darkModeCheckbox) {
      darkModeCheckbox.checked = !!state.settings.darkMode;
    }
  }

  applyGlowIntensity();
  applyThemeAndAccent();

  // ==========================================================================
  // 3. SUBTLE 3D TILT EFFECT CONTROLLER
  // ==========================================================================
  const tiltBoundCards = new WeakSet();
  function apply3DTiltEffects() {
    if (!finePointer || reducedMotion) return;
    const cards = document.querySelectorAll('[data-tilt]');
    
    cards.forEach(card => {
      if (tiltBoundCards.has(card)) return;
      tiltBoundCards.add(card);
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Micro tilt range (max 3 degrees)
        const maxRotate = 3; 
        const rotateX = ((y - centerY) / centerY) * -maxRotate;
        const rotateY = ((x - centerX) / centerX) * maxRotate;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
        
        // Subtle white glow cursor highlight
        const glow = card.querySelector('.card-glow-overlay');
        if (glow) {
          glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(99, 102, 241, 0.04) 0%, transparent 60%)`;
        }
      });
      
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        const glow = card.querySelector('.card-glow-overlay');
        if (glow) {
          glow.style.background = 'radial-gradient(circle at 0px 0px, rgba(99, 102, 241, 0.03) 0%, transparent 50%)';
        }
      });
    });
  }

  // ==========================================================================
  // 4. ROUTING SYSTEM (SPA VIEWS MANAGER)
  // ==========================================================================
  const viewPanels = document.querySelectorAll('.view-panel');
  const navItems = document.querySelectorAll('.nav-item');

  function navigateToView(viewId) {
    viewPanels.forEach(panel => {
      panel.classList.remove('active-panel');
    });
    navItems.forEach(item => {
      item.classList.remove('active');
    });

    const activePanel = document.getElementById(`view-${viewId}`);
    const activeNav = document.querySelector(`[data-view="${viewId}"]`);

    if (activePanel) {
      activePanel.classList.add('active-panel');
      window.dispatchEvent(new Event('resize'));
    }
    if (activeNav) {
      activeNav.classList.add('active');
    }

    if (viewId === 'focus-mode') {
      document.body.classList.add('focus-immersive-mode');
    } else {
      document.body.classList.remove('focus-immersive-mode');
    }

    document.getElementById('views-viewport').scrollTop = 0;
  }

  // Handle hash changes for routing
  window.addEventListener('hashchange', () => {
    const viewId = window.location.hash.substring(1) || 'dashboard';
    navigateToView(viewId);
  });

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const viewId = item.getAttribute('data-view');
      window.location.hash = viewId;
    });
  });

  // Mobile menu sidebar toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const sidebar = document.getElementById('app-sidebar');
  const sidebarScrim = document.createElement('button');
  sidebarScrim.className = 'sidebar-scrim';
  sidebarScrim.type = 'button';
  sidebarScrim.setAttribute('aria-label', 'Close navigation');
  document.body.appendChild(sidebarScrim);

  function setMobileSidebar(isOpen) {
    sidebar.classList.toggle('mobile-open', isOpen);
    document.body.classList.toggle('mobile-nav-open', isOpen);
    mobileMenuBtn?.setAttribute('aria-expanded', String(isOpen));
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.setAttribute('aria-controls', 'app-sidebar');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    mobileMenuBtn.addEventListener('click', () => {
      setMobileSidebar(!sidebar.classList.contains('mobile-open'));
    });
  }
  sidebarScrim.addEventListener('click', () => setMobileSidebar(false));

  // Sidebar toggle size
  const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
  if (sidebarToggleBtn) {
    sidebarToggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      setTimeout(() => window.dispatchEvent(new Event('resize')), 400);
    });
  }

  // Close mobile sidebar on navigation click
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(link => {
    link.addEventListener('click', () => {
      setMobileSidebar(false);
    });
  });

  // Handle external clicks
  window.addEventListener('click', (e) => {
    const bellBtn = document.getElementById('notification-bell-btn');
    const dropdown = document.getElementById('notification-dropdown');
    if (bellBtn && dropdown && !bellBtn.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.add('hidden');
    }
  });

  // ==========================================================================
  // 5. APEXCHARTS - VISUAL LIGHT TELEMETRY INITIALIZATION
  // ==========================================================================
  
  let brainChart = null;
  let analyticsHoursChart = null;
  let analyticsRadialChart = null;
  let mixedChart = null;

  function initializeCharts() {
    if (!window.ApexCharts) {
      document.querySelectorAll('.chart-container, [id$="-chart"]').forEach(container => {
        if (!container.children.length) container.innerHTML = '<p class="chart-fallback">Charts are temporarily unavailable.</p>';
      });
      return;
    }
    // Destroy existing instances to prevent overlays
    if (brainChart) brainChart.destroy();
    if (analyticsHoursChart) analyticsHoursChart.destroy();
    if (analyticsRadialChart) analyticsRadialChart.destroy();
    if (mixedChart) mixedChart.destroy();

    const isDark = document.body.classList.contains('dark-theme');
    const foreColor = isDark ? '#94A3B8' : '#64748B';
    const gridColor = isDark ? '#232B3E' : '#F1F5F9';
    const tooltipTheme = isDark ? 'dark' : 'light';
    const chartLabels = {
      'dashboard-productivity-chart': 'Weekly actual and suggested study hours chart',
      'analytics-hours-chart': 'Monthly study hours chart',
      'analytics-radial-chart': 'Subject completion percentages chart',
      'analytics-mixed-chart': 'Created and completed goals chart'
    };
    Object.entries(chartLabels).forEach(([id, label]) => {
      const chart = document.getElementById(id);
      if (chart) { chart.setAttribute('role', 'img'); chart.setAttribute('aria-label', label); }
    });

    // Accent mappings for charts
    let accentMain = '#6366F1';
    let accentSecondary = '#14B8A6';
    if (state.settings.accentColor === 'blue') {
      accentMain = '#38BDF8';
      accentSecondary = '#0D9488';
    } else if (state.settings.accentColor === 'teal') {
      accentMain = '#2DD4BF';
      accentSecondary = '#3B82F6';
    } else if (state.settings.accentColor === 'rose') {
      accentMain = '#FB7185';
      accentSecondary = '#14B8A6';
    }

    // Weekly Brain Activity Area Chart
    const brainChartOptions = {
      series: [{
        name: 'Actual Study Hours',
        data: [4.5, 6.0, 5.2, 7.0, 8.5, 5.8, 6.5]
      }, {
        name: 'Suggested Goal Targets',
        data: [5.0, 5.0, 5.0, 6.0, 6.0, 6.0, 6.0]
      }],
      chart: {
        type: 'area',
        height: 280,
        toolbar: { show: false },
        background: 'transparent',
        foreColor: foreColor,
        animations: { enabled: true, easing: 'easeinout', speed: 900, animateGradually: { enabled: true, delay: 120 }, dynamicAnimation: { enabled: true, speed: 450 } },
        dropShadow: { enabled: true, top: 8, left: 0, blur: 10, color: accentMain, opacity: 0.12 }
      },
      colors: [accentMain, '#14B8A6'],
      stroke: { curve: 'smooth', width: 3 },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.15,
          opacityTo: 0.01,
          stops: [0, 90, 100]
        }
      },
      dataLabels: { enabled: false },
      grid: { borderColor: gridColor, strokeDashArray: 5, padding: { left: 8, right: 8 } },
      markers: { size: 0, hover: { size: 6, sizeOffset: 2 } },
      xaxis: {
        categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        axisBorder: { show: false },
        axisTicks: { show: false }
      },
      yaxis: {
        labels: {
          formatter: (val) => val.toFixed(1) + 'h'
        }
      },
      tooltip: { theme: tooltipTheme }
    };
    brainChart = new ApexCharts(document.querySelector('#dashboard-productivity-chart'), brainChartOptions);
    brainChart.render();

    // Analytics View - Study Hours Logged (Area Chart)
    const analyticsHoursOptions = {
      series: [{
        name: 'Monthly Study Hours',
        data: [35, 42, 55, 48, 62, 75, 68]
      }],
      chart: {
        type: 'area',
        height: 260,
        toolbar: { show: false },
        background: 'transparent',
        foreColor: foreColor,
        animations: { enabled: true, easing: 'easeinout', speed: 950, animateGradually: { enabled: true, delay: 140 } },
        dropShadow: { enabled: true, top: 7, blur: 9, color: accentMain, opacity: 0.12 }
      },
      colors: [accentMain],
      stroke: { curve: 'smooth', width: 3 },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.2,
          opacityTo: 0.02
        }
      },
      grid: { borderColor: gridColor, strokeDashArray: 5 },
      xaxis: {
        categories: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        axisBorder: { show: false }
      },
      tooltip: { theme: tooltipTheme }
    };
    analyticsHoursChart = new ApexCharts(document.querySelector('#analytics-hours-chart'), analyticsHoursOptions);
    analyticsHoursChart.render();

    // Analytics View - Course completions radial bar
    const analyticsRadialOptions = {
      series: [65, 80, 45, 30],
      chart: {
        type: 'radialBar',
        height: 280,
        background: 'transparent',
        animations: { enabled: true, easing: 'easeinout', speed: 1100, animateGradually: { enabled: true, delay: 160 } }
      },
      plotOptions: {
        radialBar: {
          dataLabels: {
            name: { fontSize: '15px', color: isDark ? '#F8FAFC' : '#0F172A' },
            value: { fontSize: '13px', color: foreColor },
            total: {
              show: true,
              label: 'Avg Completion',
              color: isDark ? '#F8FAFC' : '#0F172A',
              formatter: function (w) {
                return '55%';
              }
            }
          },
          track: {
            background: isDark ? '#1E293B' : '#F1F5F9'
          }
        }
      },
      colors: [accentMain, '#3B82F6', '#0D9488', '#EF4444'],
      labels: ['Quantum Physics', 'Machine Learning', 'Microeconomics', 'Organic Chem'],
      legend: { show: false },
      tooltip: { theme: tooltipTheme }
    };
    analyticsRadialChart = new ApexCharts(document.querySelector('#analytics-radial-chart'), analyticsRadialOptions);
    analyticsRadialChart.render();

    // Analytics View - Goal Completion Mixed Chart
    const mixedChartOptions = {
      series: [{
        name: 'Created Goals',
        type: 'column',
        data: [8, 12, 10, 15, 12, 14]
      }, {
        name: 'Completed Ratio',
        type: 'line',
        data: [6, 9, 8, 12, 11, 13]
      }],
      chart: {
        height: 280,
        type: 'line',
        toolbar: { show: false },
        background: 'transparent',
        foreColor: foreColor,
        animations: { enabled: true, easing: 'easeinout', speed: 900, animateGradually: { enabled: true, delay: 120 } }
      },
      colors: ['#3B82F6', accentSecondary],
      stroke: { width: [0, 3] },
      plotOptions: {
        bar: { columnWidth: '35%', borderRadius: 4 }
      },
      grid: { borderColor: gridColor, strokeDashArray: 5 },
      xaxis: {
        categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        axisBorder: { show: false }
      },
      yaxis: {
        title: { text: 'Number of Objectives', style: { color: foreColor, fontWeight: 500 } }
      },
      tooltip: { theme: tooltipTheme }
    };
    mixedChart = new ApexCharts(document.querySelector('#analytics-mixed-chart'), mixedChartOptions);
    mixedChart.render();
  }

  // Initial draw
  initializeCharts();

  // ==========================================================================
  // 6. AUDIO SYNTHESIS SOUND ENGINE (WEB AUDIO API)
  // ==========================================================================
  let audioCtx = null;
  let activeNoiseNode = null;
  let activeBinauralLeft = null;
  let activeBinauralRight = null;
  let activeRainNode = null;
  let masterGain = null;

  function initAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = audioCtx.createGain();
      const volumeRange = document.getElementById('sound-volume-range');
      masterGain.gain.setValueAtTime(volumeRange ? parseFloat(volumeRange.value) : 0.4, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);
    }
  }

  // Pink noise buffer generation
  function generatePinkNoiseNode() {
    const bufferSize = 4 * audioCtx.sampleRate;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    let b0, b1, b2, b3, b4, b5, b6;
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
    
    for (let i = 0; i < bufferSize; i++) {
      let white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      output[i] *= 0.11; 
      b6 = white * 0.115926;
    }
    
    const node = audioCtx.createBufferSource();
    node.buffer = noiseBuffer;
    node.loop = true;
    return node;
  }

  // Binaural beat focus oscillators (10Hz focus difference)
  function startBinauralBeats() {
    const oscL = audioCtx.createOscillator();
    const oscR = audioCtx.createOscillator();
    const panL = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
    const panR = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;

    oscL.frequency.setValueAtTime(200, audioCtx.currentTime); 
    oscR.frequency.setValueAtTime(210, audioCtx.currentTime); 

    oscL.type = 'sine';
    oscR.type = 'sine';

    if (panL && panR) {
      panL.pan.setValueAtTime(-1, audioCtx.currentTime);
      panR.pan.setValueAtTime(1, audioCtx.currentTime);

      oscL.connect(panL);
      panL.connect(masterGain);
      oscR.connect(panR);
      panR.connect(masterGain);
    } else {
      oscL.connect(masterGain);
      oscR.connect(masterGain);
    }

    oscL.start();
    oscR.start();

    activeBinauralLeft = oscL;
    activeBinauralRight = oscR;
  }

  // Rain generator
  function startCyberRain() {
    const bufferSize = audioCtx.sampleRate * 2;
    const rainBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = rainBuffer.getChannelData(0);
    
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      let white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5;
    }
    
    const rainNode = audioCtx.createBufferSource();
    rainNode.buffer = rainBuffer;
    rainNode.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, audioCtx.currentTime);
    filter.Q.setValueAtTime(1.2, audioCtx.currentTime);

    rainNode.connect(filter);
    filter.connect(masterGain);
    rainNode.start();

    let rainInterval = setInterval(() => {
      if (!activeRainNode) {
        clearInterval(rainInterval);
        return;
      }
      playRainPing();
    }, 180);

    activeRainNode = { node: rainNode, interval: rainInterval };
  }

  function playRainPing() {
    if (!audioCtx || audioCtx.state === 'suspended') return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const pan = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(900 + Math.random() * 1800, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.003 + Math.random() * 0.01, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.06);

    osc.connect(gain);
    
    if (pan) {
      pan.pan.setValueAtTime(Math.random() * 2 - 1, audioCtx.currentTime);
      gain.connect(pan);
      pan.connect(masterGain);
    } else {
      gain.connect(masterGain);
    }

    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
  }

  function stopAllSounds() {
    if (activeNoiseNode) {
      activeNoiseNode.stop();
      activeNoiseNode = null;
    }
    if (activeBinauralLeft) {
      activeBinauralLeft.stop();
      activeBinauralLeft = null;
    }
    if (activeBinauralRight) {
      activeBinauralRight.stop();
      activeBinauralRight = null;
    }
    if (activeRainNode) {
      activeRainNode.node.stop();
      clearInterval(activeRainNode.interval);
      activeRainNode = null;
    }
    
    document.querySelectorAll('.sound-btn').forEach(btn => btn.classList.remove('sound-active'));
  }

  document.querySelectorAll('.sound-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!state.settings.synthAudio) {
        showToast('Synth Audio Disabled', 'Configure Settings page variables first.', 'rose', 'sliders');
        return;
      }
      
      initAudioContext();
      
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const noiseType = btn.getAttribute('data-noise');
      const isCurrentlyActive = btn.classList.contains('sound-active');
      
      stopAllSounds();

      if (!isCurrentlyActive) {
        btn.classList.add('sound-active');
        showToast('Focus Noise Triggered', `Playing synthetic ambient ${noiseType}.`, 'cyan', 'headphones');
        
        if (noiseType === 'pink') {
          activeNoiseNode = generatePinkNoiseNode();
          activeNoiseNode.connect(masterGain);
          activeNoiseNode.start();
        } else if (noiseType === 'binaural') {
          startBinauralBeats();
        } else if (noiseType === 'rain') {
          startCyberRain();
        }
      } else {
        showToast('Focus Audio Dismissed', 'Soundscape generator offline.', 'purple', 'volume-x');
      }
    });
  });

  const soundVolumeRange = document.getElementById('sound-volume-range');
  if (soundVolumeRange) {
    soundVolumeRange.addEventListener('input', (e) => {
      const vol = parseFloat(e.target.value);
      if (masterGain && audioCtx) {
        masterGain.gain.setValueAtTime(vol, audioCtx.currentTime);
      }
    });
  }

  function playSuccessSynthGlow() {
    if (!state.settings.synthAudio) return;
    initAudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now); 
    osc1.frequency.exponentialRampToValueAtTime(1046.50, now + 0.25); 

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(659.25, now); 
    osc2.frequency.exponentialRampToValueAtTime(1318.51, now + 0.25); 

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(audioCtx.destination);

    osc1.start(now);
    osc2.start(now);
    
    osc1.stop(now + 0.8);
    osc2.stop(now + 0.8);
  }

  // ==========================================================================
  // 7. POMODORO TIMER WORKSPACE (FOCUS MODE)
  // ==========================================================================
  let timerInterval = null;
  let timerTimeLeft = 25 * 60; 
  let timerTotalDuration = 25 * 60;
  let isTimerRunning = false;
  let currentTimerMode = 'POMODORO'; 

  const timerDisplay = document.getElementById('focus-timer-display');
  const timerModeLabel = document.getElementById('focus-timer-mode-label');
  const timerCircle = document.getElementById('focus-timer-svg-circle');
  const timerStartPauseBtn = document.getElementById('focus-start-pause-btn');
  const timerBtnIcon = document.getElementById('focus-btn-icon');
  const durationPomoSlider = document.getElementById('duration-pomo');
  const durPomoText = document.getElementById('dur-pomo-text');
  const focusPromptText = document.getElementById('focus-prompt-text');

  function updateTimerCircle() {
    if (!timerCircle) return;
    const perimeter = 754; 
    const offset = perimeter - (timerTimeLeft / timerTotalDuration) * perimeter;
    timerCircle.style.strokeDashoffset = offset.toString();
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  function updateTimerDisplay() {
    if (timerDisplay) timerDisplay.textContent = formatTime(timerTimeLeft);
    if (timerModeLabel) timerModeLabel.textContent = currentTimerMode;
    updateTimerCircle();
  }

  function toggleTimer() {
    const ringWrapper = document.querySelector('.focus-timer-ring-wrapper');
    if (isTimerRunning) {
      clearInterval(timerInterval);
      isTimerRunning = false;
      timerBtnIcon.setAttribute('data-lucide', 'play');
      focusPromptText.textContent = 'Focus session paused. Secure your progress.';
      if (ringWrapper) ringWrapper.classList.remove('timer-running');
    } else {
      isTimerRunning = true;
      timerBtnIcon.setAttribute('data-lucide', 'pause');
      focusPromptText.textContent = 'Intensive study focus operational. Stay on target.';
      if (ringWrapper) ringWrapper.classList.add('timer-running');
      
      timerInterval = setInterval(() => {
        timerTimeLeft--;
        
        if (timerTimeLeft <= 0) {
          clearInterval(timerInterval);
          isTimerRunning = false;
          timerBtnIcon.setAttribute('data-lucide', 'play');
          if (ringWrapper) ringWrapper.classList.remove('timer-running');
          
          playSuccessSynthGlow();
          handleTimerComplete();
        }
        
        updateTimerDisplay();
      }, 1000);
    }
    renderIcons();
  }

  function handleTimerComplete() {
    const ringWrapper = document.querySelector('.focus-timer-ring-wrapper');
    if (ringWrapper) ringWrapper.classList.remove('timer-running');
    showToast('Focus Block Secured', `Splendid job! You completed a ${currentTimerMode} session.`, 'purple', 'award');
    
    // Add XP on completion
    if (currentTimerMode === 'POMODORO') {
      addXP(50); // +50 XP
    } else {
      addXP(15); // +15 XP for break completion
    }

    // Unlock Deep Focus Pioneer Badge
    const focusBadge = state.achievements.find(a => a.id === 'ach-2');
    if (focusBadge && !focusBadge.unlocked) {
      focusBadge.unlocked = true;
      syncStorage();
      renderAchievementsList();
      showToast('Badge Unlocked!', 'Deep Focus Pioneer acquired.', 'cyan', 'trophy');
      triggerExplosionCelebration();
    }
    
    // Auto shift mode
    if (currentTimerMode === 'POMODORO') {
      currentTimerMode = 'SHORT_BREAK';
      timerTimeLeft = 5 * 60;
      timerTotalDuration = 5 * 60;
      focusPromptText.textContent = 'Focus block completed. Secure a short break.';
    } else {
      currentTimerMode = 'POMODORO';
      const userDurVal = durationPomoSlider ? parseInt(durationPomoSlider.value) : 25;
      timerTimeLeft = userDurVal * 60;
      timerTotalDuration = userDurVal * 60;
      focusPromptText.textContent = 'Ready for another deep focus session?';
    }
    updateTimerDisplay();
  }

  function resetTimer() {
    clearInterval(timerInterval);
    isTimerRunning = false;
    timerBtnIcon.setAttribute('data-lucide', 'play');
    renderIcons();
    
    const ringWrapper = document.querySelector('.focus-timer-ring-wrapper');
    if (ringWrapper) ringWrapper.classList.remove('timer-running');
    
    if (currentTimerMode === 'POMODORO') {
      const val = durationPomoSlider ? parseInt(durationPomoSlider.value) : 25;
      timerTimeLeft = val * 60;
      timerTotalDuration = val * 60;
    } else if (currentTimerMode === 'SHORT_BREAK') {
      timerTimeLeft = 5 * 60;
      timerTotalDuration = 5 * 60;
    } else {
      timerTimeLeft = 15 * 60;
      timerTotalDuration = 15 * 60;
    }
    
    focusPromptText.textContent = 'Pomodoro clock synchronized.';
    updateTimerDisplay();
  }

  if (timerStartPauseBtn) timerStartPauseBtn.addEventListener('click', toggleTimer);
  if (document.getElementById('focus-reset-btn')) {
    document.getElementById('focus-reset-btn').addEventListener('click', resetTimer);
  }

  if (document.getElementById('focus-mode-toggle-btn')) {
    document.getElementById('focus-mode-toggle-btn').addEventListener('click', () => {
      if (currentTimerMode === 'POMODORO') {
        currentTimerMode = 'SHORT_BREAK';
        timerTimeLeft = 5 * 60;
        timerTotalDuration = 5 * 60;
      } else if (currentTimerMode === 'SHORT_BREAK') {
        currentTimerMode = 'LONG_BREAK';
        timerTimeLeft = 15 * 60;
        timerTotalDuration = 15 * 60;
      } else {
        currentTimerMode = 'POMODORO';
        const userDurVal = durationPomoSlider ? parseInt(durationPomoSlider.value) : 25;
        timerTimeLeft = userDurVal * 60;
        timerTotalDuration = userDurVal * 60;
      }
      resetTimer();
    });
  }

  if (durationPomoSlider) {
    durationPomoSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      if (durPomoText) durPomoText.textContent = val.toString();
      if (currentTimerMode === 'POMODORO' && !isTimerRunning) {
        timerTimeLeft = val * 60;
        timerTotalDuration = val * 60;
        updateTimerDisplay();
      }
    });
  }

  updateTimerDisplay();

  // ==========================================================================
  // 8. SUBJECT MATRIX (CRUD HANDLERS)
  // ==========================================================================
  const subjectsContainer = document.getElementById('subjects-container-list');
  const addSubBtn = document.getElementById('add-subject-modal-btn');
  const subModal = document.getElementById('subject-modal');
  const subForm = document.getElementById('subject-modal-form');
  const progressSlider = document.getElementById('subj-progress');
  const progressText = document.getElementById('subj-progress-val');

  if (progressSlider && progressText) {
    progressSlider.addEventListener('input', (e) => {
      progressText.textContent = e.target.value;
    });
  }

  function renderSubjectCards() {
    if (!subjectsContainer) return;
    subjectsContainer.innerHTML = '';
    
    const plannersSub = document.getElementById('planner-subject-select');
    const examSub = document.getElementById('exam-subject-select');
    const noteSub = document.getElementById('note-subject-select');
    const goalSub = document.getElementById('goal-subject-select');
    
    if (plannersSub) plannersSub.innerHTML = '<option value="" disabled selected>Select a subject...</option>';
    if (examSub) examSub.innerHTML = '';
    if (noteSub) noteSub.innerHTML = '';
    if (goalSub) goalSub.innerHTML = '';

    state.subjects.forEach(subject => {
      const card = document.createElement('div');
      card.className = '3d-card glass-card subject-card';
      card.setAttribute('data-tilt', '');
      card.style.setProperty('--subject-accent', `var(--color-${subject.color})`);
      
      card.innerHTML = `
        <div class="card-glow-overlay"></div>
        <div class="subject-card-header">
          <div class="subject-badge-wrap">
            <span class="difficulty-badge difficulty-${subject.difficulty}">${subject.difficulty}</span>
          </div>
          <div class="subject-actions">
            <button class="subject-action-btn edit-subject-action" data-id="${subject.id}" title="Edit Course Specs">
              <i data-lucide="edit"></i>
            </button>
            <button class="subject-action-btn delete-subject-action" data-id="${subject.id}" title="Archive Course">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>

        <div class="subject-card-body">
          <h3>${escapeHTML(subject.name)}</h3>
          <div class="subject-progress-container">
            <div class="progress-header">
              <span>Syllabus Completed</span>
              <strong>${subject.progress}%</strong>
            </div>
            <div class="progress-bar-bg">
              <div class="progress-bar-fill" style="width: ${subject.progress}%; background: var(--color-${subject.color})"></div>
            </div>
          </div>
        </div>

        <div class="subject-analytics-metrics">
          <div class="subject-mini-metric">
            <span>Avg Hours/Wk</span>
            <h4>${subject.avgHours} hrs</h4>
          </div>
          <div class="subject-mini-metric">
            <span>Linked Notes</span>
            <h4>${state.notes.filter(n => n.subjectId === subject.id).length} notes</h4>
          </div>
        </div>
      `;
      subjectsContainer.appendChild(card);

      const safeName = escapeHTML(subject.name);
      const safeId = escapeHTML(subject.id);
      if (plannersSub) plannersSub.insertAdjacentHTML('beforeend', `<option value="${safeId}">${safeName}</option>`);
      if (examSub) examSub.insertAdjacentHTML('beforeend', `<option value="${safeId}">${safeName}</option>`);
      if (noteSub) noteSub.insertAdjacentHTML('beforeend', `<option value="${safeId}">${safeName}</option>`);
      if (goalSub) goalSub.insertAdjacentHTML('beforeend', `<option value="${safeId}">${safeName}</option>`);
    });

    document.querySelectorAll('.edit-subject-action').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const subId = btn.getAttribute('data-id');
        openSubjectModal(subId);
      });
    });

    document.querySelectorAll('.delete-subject-action').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const subId = btn.getAttribute('data-id');
        deleteSubject(subId);
      });
    });

    apply3DTiltEffects();
    renderIcons();
  }

  function openSubjectModal(id = null) {
    if (id) {
      const subject = state.subjects.find(s => s.id === id);
      document.getElementById('subject-edit-id').value = subject.id;
      document.getElementById('subj-name').value = subject.name;
      document.getElementById('subj-difficulty').value = subject.difficulty;
      document.getElementById('subj-color').value = subject.color;
      document.getElementById('subj-progress').value = subject.progress;
      if (progressText) progressText.textContent = subject.progress.toString();
      document.getElementById('subject-modal-title').textContent = 'Modify Course Specs';
    } else {
      document.getElementById('subject-edit-id').value = '';
      subForm.reset();
      document.getElementById('subj-progress').value = 40;
      if (progressText) progressText.textContent = '40';
      document.getElementById('subject-modal-title').textContent = 'Log Course Module';
    }
    subModal.classList.remove('hidden');
  }

  function deleteSubject(id) {
    if (confirm('Archive this course module and linked elements?')) {
      state.subjects = state.subjects.filter(s => s.id !== id);
      state.goals = state.goals.filter(g => g.subjectId !== id);
      state.exams = state.exams.filter(e => e.subjectId !== id);
      state.notes = state.notes.filter(n => n.subjectId !== id);
      syncStorage();
      renderSubjectCards();
      renderActiveCountdownCenter();
      renderNotesGrid();
      renderGoalsDashboard();
      showToast('Course Module Archived', 'Operational nodes cleared.', 'rose', 'trash-2');
    }
  }

  if (subForm) {
    subForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = document.getElementById('subject-edit-id').value;
      const name = document.getElementById('subj-name').value;
      const difficulty = document.getElementById('subj-difficulty').value;
      const color = document.getElementById('subj-color').value;
      const progress = parseInt(document.getElementById('subj-progress').value);

      if (editId) {
        const idx = state.subjects.findIndex(s => s.id === editId);
        state.subjects[idx] = { ...state.subjects[idx], name, difficulty, color, progress };
        showToast('Specs Modified', `Successfully updated ${name} configurations.`, 'purple', 'edit');
      } else {
        const newSub = {
          id: 'sub-' + Date.now(),
          name,
          difficulty,
          color,
          progress,
          avgHours: parseFloat((3.0 + Math.random() * 5).toFixed(1))
        };
        state.subjects.push(newSub);
        showToast('Module Cataloged', `Cataloged ${name} within Subject Matrix.`, 'cyan', 'plus');
      }
      
      syncStorage();
      renderSubjectCards();
      renderActiveCountdownCenter();
      renderNotesGrid();
      renderGoalsDashboard();
      
      subModal.classList.add('hidden');
    });
  }

  if (addSubBtn) addSubBtn.addEventListener('click', () => openSubjectModal());

  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-modal');
      const modal = document.getElementById(modalId);
      if (modal) modal.classList.add('hidden');
    });
  });

  // Dialog ergonomics: close from the backdrop/Escape and keep keyboard focus contained.
  let modalReturnFocus = null;
  const modals = [...document.querySelectorAll('.modal-backdrop[role="dialog"]')];
  const focusableSelector = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  document.addEventListener('click', event => {
    const opener = event.target.closest('#add-subject-modal-btn, #add-exam-modal-btn, #add-note-modal-btn, #add-goal-modal-btn, .edit-subject-action, .edit-note-action');
    if (opener) {
      modalReturnFocus = opener;
      requestAnimationFrame(() => {
        const openModal = modals.find(modal => !modal.classList.contains('hidden'));
        openModal?.querySelector(focusableSelector)?.focus();
      });
    }
    if (event.target.matches('.modal-backdrop')) closeDialog(event.target);
  });

  function closeDialog(modal) {
    modal.classList.add('hidden');
    modalReturnFocus?.focus();
    modalReturnFocus = null;
  }

  document.addEventListener('keydown', event => {
    const modal = modals.find(item => !item.classList.contains('hidden'));
    if (!modal) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDialog(modal);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll(focusableSelector)];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });

  // ==========================================================================
  // 9. AI STUDY PLANNER (ROADMAP GENERATOR)
  // ==========================================================================
  const plannerForm = document.getElementById('ai-planner-form');
  const plannerResultEmpty = document.getElementById('planner-result-empty');
  const plannerResultOutput = document.getElementById('planner-result-output');
  const generatedRoadmapContainer = document.getElementById('generated-roadmap-nodes');
  const saveRoadmapActionBtn = document.getElementById('save-roadmap-action-btn');
  let synthesizedTasks = []; 

  const sliderDailyHours = document.getElementById('planner-daily-hours');
  const sliderDailyHoursVal = document.getElementById('planner-daily-hours-val');
  if (sliderDailyHours && sliderDailyHoursVal) {
    sliderDailyHours.addEventListener('input', (e) => {
      sliderDailyHoursVal.textContent = e.target.value;
    });
  }

  if (plannerForm) {
    plannerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const subId = document.getElementById('planner-subject-select').value;
      const examDateStr = document.getElementById('planner-exam-date').value;
      const difficulty = document.getElementById('planner-difficulty').value;
      const priority = document.getElementById('planner-priority').value;
      const dailyHours = parseFloat(sliderDailyHours.value);

      const subject = state.subjects.find(s => s.id === subId);
      if (!subject) return;

      plannerResultEmpty.classList.add('hidden');
      plannerResultOutput.classList.remove('hidden');

      document.getElementById('planner-generated-sub-name').textContent = `Linked Subject: ${subject.name}`;

      const daysLeft = Math.ceil((new Date(examDateStr) - Date.now()) / (1000 * 60 * 60 * 24));
      
      if (daysLeft <= 0) {
        showToast('Synthesis Error', 'Exam date must reside in the future.', 'rose', 'alert-circle');
        plannerResultEmpty.classList.remove('hidden');
        plannerResultOutput.classList.add('hidden');
        return;
      }

      synthesizedTasks = []; 

      let timelineNodesHTML = '';
      const totalStudyWeeks = Math.max(1, Math.ceil(daysLeft / 7));

      for (let w = 1; w <= totalStudyWeeks; w++) {
        let title = '';
        let desc = '';
        let subtasks = [];

        if (w === 1) {
          title = `Phase 1: Foundations & Architecture`;
          desc = `Master high-level architectural constructs and conceptual theory schemas. Dedicate ${dailyHours}h daily.`;
          subtasks = [
            `Compile comprehensive formula summaries.`,
            `Complete textbook core lectures 1 to 5.`
          ];
        } else if (w === totalStudyWeeks && w > 1) {
          title = `Phase ${w}: Cyber-Testing & Active Recall`;
          desc = `Simulate full trial midterms under rigid temporal constraints. Review Spaced Repetition blocks.`;
          subtasks = [
            `Conduct custom timed practice exams under trial conditions.`,
            `Analyze and address lowest scoring modules.`
          ];
        } else {
          title = `Phase ${w}: Deep Drills & Optimization`;
          desc = `Solve complex algorithmic drills, practice equations, and review linked workspace notes.`;
          subtasks = [
            `Review problem sets and check off target solutions.`,
            `Re-read advanced syllabus chapters.`
          ];
        }

        subtasks.forEach(t => {
          synthesizedTasks.push({ text: `[AI PLAN] ${t}`, subjectId: subject.id });
        });

        timelineNodesHTML += `
          <div class="timeline-step">
            <div class="timeline-icon-node">
              <i data-lucide="check" style="width: 12px; height: 12px; color: var(--color-teal)"></i>
            </div>
            <div class="timeline-card">
              <span class="badge-purple" style="margin-bottom: 8px; display: inline-block;">Week ${w} Outline</span>
              <h4>${title}</h4>
              <p>${desc}</p>
              <div class="timeline-micro-tasks">
                ${subtasks.map(task => `
                  <div class="micro-task-item">
                    <input type="checkbox" checked disabled>
                    <span>${task}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `;
      }

      generatedRoadmapContainer.innerHTML = timelineNodesHTML;
      renderIcons();

      // Unlock AI Synthesizer Badge
      const planBadge = state.achievements.find(a => a.id === 'ach-5');
      if (planBadge && !planBadge.unlocked) {
        planBadge.unlocked = true;
        syncStorage();
        renderAchievementsList();
        showToast('Badge Unlocked!', 'AI Synthesizer cataloged in Vault.', 'cyan', 'trophy');
        triggerExplosionCelebration();
      }

      showToast('Roadmap Synthesized', `Outline created spanning ${daysLeft} days until exam.`, 'cyan', 'sparkles');
      apply3DTiltEffects();
    });
  }

  if (saveRoadmapActionBtn) {
    saveRoadmapActionBtn.addEventListener('click', () => {
      if (synthesizedTasks.length === 0) return;
      
      synthesizedTasks.forEach(task => {
        const newGoal = {
          id: 'goal-' + Math.random().toString(36).substr(2, 9),
          text: task.text,
          timeframe: 'weekly',
          subjectId: task.subjectId,
          completed: false
        };
        state.goals.push(newGoal);
      });

      syncStorage();
      renderGoalsDashboard();
      
      showToast('Roadmap Loaded', `${synthesizedTasks.length} objectives added to Goals Matrix.`, 'purple', 'save');
      navigateToView('goals-achievements');
    });
  }

  const dashQuickPlanBtn = document.getElementById('dash-quick-plan-btn');
  if (dashQuickPlanBtn) {
    dashQuickPlanBtn.addEventListener('click', () => {
      navigateToView('ai-planner');
    });
  }

  // ==========================================================================
  // 10. EXAM COUNTDOWN COMMAND CENTER
  // ==========================================================================
  const examContainer = document.getElementById('exam-countdown-container');
  const addExamBtn = document.getElementById('add-exam-modal-btn');
  const examModal = document.getElementById('exam-modal');
  const examForm = document.getElementById('exam-modal-form');
  let countdownIntervals = [];

  function renderActiveCountdownCenter() {
    if (!examContainer) return;
    
    countdownIntervals.forEach(interval => clearInterval(interval));
    countdownIntervals = [];

    examContainer.innerHTML = '';
    const compactDashList = document.getElementById('dashboard-countdown-list');
    if (compactDashList) compactDashList.innerHTML = '';

    if (state.exams.length === 0) {
      examContainer.innerHTML = `
        <div class="planner-empty-state" style="grid-column: span 3; padding: 40px 0;">
          <div class="empty-glow-icon"><i data-lucide="bell-off"></i></div>
          <h3>No Imminent Exams</h3>
          <p>Schedule academic milestones to activate countdown telemetry.</p>
        </div>
      `;
      if (compactDashList) compactDashList.innerHTML = '<p class="quote-text" style="text-align: center;">No urgent exams scheduled.</p>';
      renderIcons();
      return;
    }

    state.exams.forEach((exam, index) => {
      const subject = state.subjects.find(s => s.id === exam.subjectId) || { name: 'General', color: 'purple' };
      
      const card = document.createElement('div');
      card.className = `3d-card glass-card countdown-card urgency-${exam.priority}`;
      card.setAttribute('data-tilt', '');
      card.style.setProperty('--subject-accent', `var(--color-${subject.color})`);
      
      card.innerHTML = `
        <div class="card-glow-overlay"></div>
        <div class="countdown-card-header">
          <div>
            <span class="badge-${subject.color}" style="margin-bottom: 6px; display: inline-block;">${escapeHTML(subject.name)}</span>
            <h3>${escapeHTML(exam.name)}</h3>
            <p>${escapeHTML(exam.date)} at ${escapeHTML(exam.time)}</p>
          </div>
          <button class="countdown-trash-btn delete-exam-action" data-id="${exam.id}" title="Dismiss Milestone">
            <i data-lucide="x-circle"></i>
          </button>
        </div>

        <div class="countdown-values-row">
          <div class="countdown-val-block">
            <h4 id="time-days-${exam.id}">00</h4>
            <span>Days</span>
          </div>
          <div class="countdown-val-block">
            <h4 id="time-hours-${exam.id}">00</h4>
            <span>Hrs</span>
          </div>
          <div class="countdown-val-block">
            <h4 id="time-mins-${exam.id}">00</h4>
            <span>Mins</span>
          </div>
          <div class="countdown-val-block">
            <h4 id="time-secs-${exam.id}">00</h4>
            <span>Secs</span>
          </div>
        </div>

        <div class="countdown-footer">
          <span>Revision Progress</span>
          <strong>${subject.progress}% Complete</strong>
        </div>
      `;
      examContainer.appendChild(card);

      if (compactDashList && index < 3) {
        const item = document.createElement('div');
        item.className = 'compact-countdown-item';
        item.innerHTML = `
          <div class="compact-countdown-info">
            <h4>${escapeHTML(exam.name)}</h4>
            <span>${escapeHTML(subject.name)}</span>
          </div>
          <div class="compact-timer" id="compact-time-val-${exam.id}">0d 0h</div>
        `;
        compactDashList.appendChild(item);
      }

      const examDateTime = new Date(`${exam.date}T${exam.time}`).getTime();
      
      const interval = setInterval(() => {
        const now = Date.now();
        const delta = examDateTime - now;

        const dayEl = document.getElementById(`time-days-${exam.id}`);
        const hourEl = document.getElementById(`time-hours-${exam.id}`);
        const minEl = document.getElementById(`time-mins-${exam.id}`);
        const secEl = document.getElementById(`time-secs-${exam.id}`);
        const compactTimerEl = document.getElementById(`compact-time-val-${exam.id}`);

        if (delta <= 0) {
          clearInterval(interval);
          if (dayEl) dayEl.textContent = '00';
          if (hourEl) hourEl.textContent = '00';
          if (minEl) minEl.textContent = '00';
          if (secEl) secEl.textContent = '00';
          if (compactTimerEl) compactTimerEl.textContent = 'COMPLETED';
          return;
        }

        const days = Math.floor(delta / (1000 * 60 * 60 * 24));
        const hours = Math.floor((delta % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((delta % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((delta % (1000 * 60)) / 1000);

        if (dayEl) dayEl.textContent = days.toString().padStart(2, '0');
        if (hourEl) hourEl.textContent = hours.toString().padStart(2, '0');
        if (minEl) minEl.textContent = minutes.toString().padStart(2, '0');
        if (secEl) secEl.textContent = seconds.toString().padStart(2, '0');
        
        if (compactTimerEl) {
          compactTimerEl.textContent = `${days}d ${hours}h`;
        }
      }, 1000);

      countdownIntervals.push(interval);
    });

    document.querySelectorAll('.delete-exam-action').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        deleteExam(id);
      });
    });

    apply3DTiltEffects();
    renderIcons();
  }

  function deleteExam(id) {
    state.exams = state.exams.filter(e => e.id !== id);
    syncStorage();
    renderActiveCountdownCenter();
    showToast('Milestone Dismissed', 'Countdown cleared successfully.', 'rose', 'bell-off');
  }

  if (examForm) {
    examForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('exam-name').value;
      const subjectId = document.getElementById('exam-subject-select').value;
      const date = document.getElementById('exam-date').value;
      const time = document.getElementById('exam-time').value;
      const priority = document.getElementById('exam-priority').value;

      const newExam = {
        id: 'exam-' + Date.now(),
        name,
        subjectId,
        date,
        time,
        priority
      };

      state.exams.push(newExam);
      syncStorage();
      renderActiveCountdownCenter();
      
      examModal.classList.add('hidden');
      showToast('Milestone Activated', `Precision countdown active for ${name}.`, 'cyan', 'hourglass');
    });
  }

  if (addExamBtn) {
    addExamBtn.addEventListener('click', () => {
      if (state.subjects.length === 0) {
        showToast('Matrix Empty', 'Catalog at least 1 course module first.', 'rose', 'book-open');
        navigateToView('subject-manager');
        return;
      }
      examForm.reset();
      examModal.classList.remove('hidden');
    });
  }

  // ==========================================================================
  // 11. GAMIFICATION XP & LEVEL PROGRESS ENGINE
  // ==========================================================================
  const claimStreakBtn = document.getElementById('claim-streak-daily-btn');
  const streakVaultDisplay = document.getElementById('streak-vault-val');
  const topStreakCount = document.getElementById('top-streak-count');
  const leaderboardStreak = document.getElementById('leaderboard-streak-display');
  const streakBadgesGrid = document.getElementById('streak-badges-grid');

  function addXP(amount) {
    const oldLevel = Math.floor(state.xp / 500) + 1;
    state.xp += amount;
    const newLevel = Math.floor(state.xp / 500) + 1;
    syncStorage();
    
    updateXPDisplay();
    
    if (newLevel > oldLevel) {
      showToast('LEVEL UP!', `Incredible study progress! You reached Level ${newLevel}.`, 'cyan', 'award');
      triggerExplosionCelebration();
    }
  }

  function getRankName(level) {
    if (level === 1) return 'Novice Scholar';
    if (level === 2) return 'Apprentice';
    if (level === 3) return 'Academic Scholar';
    if (level === 4) return 'Advanced Researcher';
    return 'Master Developer';
  }

  function updateXPDisplay() {
    const currentLevel = Math.floor(state.xp / 500) + 1;
    
    const topLevelDisplay = document.getElementById('top-level-display');
    const topXPDisplay = document.getElementById('top-xp-display');
    const streakXPAmount = document.getElementById('streak-xp-amount');
    const streakLevelNumber = document.getElementById('streak-level-number');

    if (topLevelDisplay) topLevelDisplay.textContent = currentLevel.toString();
    if (topXPDisplay) topXPDisplay.textContent = state.xp.toString();
    if (streakXPAmount) streakXPAmount.textContent = `${state.xp} XP`;
    if (streakLevelNumber) {
      streakLevelNumber.textContent = `Level ${currentLevel} (${getRankName(currentLevel)})`;
    }
    
    const dashStatLevel = document.getElementById('dash-stat-level-text');
    if (dashStatLevel) {
      dashStatLevel.textContent = `Level ${currentLevel} Student`;
    }

    const dashStatXP = document.getElementById('dash-stat-xp');
    if (dashStatXP) dashStatXP.textContent = state.xp.toString();
  }

  function renderStreakInterface() {
    if (streakVaultDisplay) streakVaultDisplay.textContent = state.streak.toString();
    if (topStreakCount) topStreakCount.textContent = state.streak.toString();
    if (leaderboardStreak) leaderboardStreak.textContent = `${state.streak} Days 🔥`;
    
    const today = new Date().toDateString();
    if (state.lastClaimedStreak === today) {
      if (claimStreakBtn) {
        claimStreakBtn.setAttribute('disabled', 'true');
        claimStreakBtn.textContent = 'Streak Fuel Secured';
        claimStreakBtn.style.opacity = '0.6';
      }
    }
    
    const dashStatStreak = document.getElementById('dash-stat-streak');
    if (dashStatStreak) {
      dashStatStreak.textContent = `${state.streak} Days`;
    }
    
    updateXPDisplay();
  }

  if (claimStreakBtn) {
    claimStreakBtn.addEventListener('click', () => {
      const today = new Date().toDateString();
      if (state.lastClaimedStreak === today) return;

      state.streak += 1;
      state.lastClaimedStreak = today;
      syncStorage();

      renderStreakInterface();
      addXP(100); // +100 XP for claiming daily streak

      showToast('Streak Fuel Injected', 'Daily consistency verified. Streak advanced!', 'cyan', 'flame');
      
      const bigFire = document.querySelector('.streak-fire-anim-container');
      if (bigFire) {
        bigFire.style.transform = 'scale(1.1) rotate(4deg)';
        setTimeout(() => bigFire.style.transform = 'scale(1) rotate(0deg)', 600);
      }
      
      triggerExplosionCelebration();
    });
  }

  function renderAchievementsList() {
    if (!streakBadgesGrid) return;
    streakBadgesGrid.innerHTML = '';

    state.achievements.forEach(badge => {
      let iconName = 'award';
      if (badge.icon === 'rocket') iconName = 'rocket';
      if (badge.icon === 'clock') iconName = 'clock';
      if (badge.icon === 'flame') iconName = 'flame';
      if (badge.icon === 'shield-check') iconName = 'shield';
      if (badge.icon === 'cpu') iconName = 'cpu';

      const showcard = document.createElement('div');
      showcard.className = `badge-showcard ${badge.unlocked ? '' : 'locked'}`;
      
      showcard.innerHTML = `
        ${badge.unlocked ? '' : '<div class="locked-icon-overlay"><i data-lucide="lock"></i></div>'}
        <div class="badge-avatar-wrap">
          <i data-lucide="${iconName}"></i>
        </div>
        <h4>${badge.name}</h4>
        <p>${badge.desc}</p>
      `;
      streakBadgesGrid.appendChild(showcard);
    });
    renderIcons();
  }

  // ==========================================================================
  // 12. SMART NOTES WORKSPACE EDITOR
  // ==========================================================================
  const notesContainer = document.getElementById('notes-container-list');
  const addNoteBtn = document.getElementById('add-note-modal-btn');
  const noteModal = document.getElementById('note-modal');
  const noteForm = document.getElementById('note-modal-form');
  const noteSearchInput = document.getElementById('notes-search-input');

  function renderNotesGrid(searchFilter = '') {
    if (!notesContainer) return;
    notesContainer.innerHTML = '';

    const filteredNotes = state.notes.filter(note => {
      const matchText = note.title.toLowerCase().includes(searchFilter.toLowerCase()) || 
                        note.content.toLowerCase().includes(searchFilter.toLowerCase());
      return matchText;
    });

    if (filteredNotes.length === 0) {
      notesContainer.innerHTML = `
        <div class="planner-empty-state" style="grid-column: span 3; padding: 40px 0;">
          <div class="empty-glow-icon"><i data-lucide="file-warning"></i></div>
          <h3>No Notes Discovered</h3>
          <p>Draft revision journals and link them to subject matrix categories.</p>
        </div>
      `;
      renderIcons();
      return;
    }

    filteredNotes.forEach(note => {
      const subject = state.subjects.find(s => s.id === note.subjectId) || { name: 'General Note', color: 'purple' };
      
      const card = document.createElement('div');
      card.className = '3d-card glass-card note-card';
      card.setAttribute('data-tilt', '');
      card.style.setProperty('--subject-accent', `var(--color-${subject.color})`);
      
      card.innerHTML = `
        <div class="card-glow-overlay"></div>
        <div class="note-card-header">
          <div>
            <h3 title="${escapeHTML(note.title)}">${escapeHTML(note.title)}</h3>
          </div>
          <div class="note-actions">
            <button class="subject-action-btn edit-note-action" data-id="${note.id}" title="Edit Draft"><i data-lucide="edit-3"></i></button>
            <button class="subject-action-btn delete-note-action" data-id="${note.id}" title="Delete Entry"><i data-lucide="trash"></i></button>
          </div>
        </div>
        
        <div class="note-card-body">
          <p>${escapeHTML(note.content).replace(/\n/g, '<br>')}</p>
        </div>

        <div class="note-card-footer">
          <span class="note-tag badge-${subject.color}">${escapeHTML(subject.name)}</span>
          <span style="font-size: 0.65rem; color: var(--text-muted)">${escapeHTML(note.date)}</span>
        </div>
      `;
      notesContainer.appendChild(card);
    });

    document.querySelectorAll('.edit-note-action').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        openNoteModal(id);
      });
    });

    document.querySelectorAll('.delete-note-action').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        deleteNote(id);
      });
    });

    apply3DTiltEffects();
    renderIcons();
  }

  function openNoteModal(id = null) {
    if (id) {
      const note = state.notes.find(n => n.id === id);
      document.getElementById('note-edit-id').value = note.id;
      document.getElementById('note-title').value = note.title;
      document.getElementById('note-subject-select').value = note.subjectId;
      document.getElementById('note-content').value = note.content;
      document.getElementById('note-modal-title').textContent = 'Modify Smart Note';
    } else {
      document.getElementById('note-edit-id').value = '';
      noteForm.reset();
      document.getElementById('note-modal-title').textContent = 'Draft Note Entry';
    }
    noteModal.classList.remove('hidden');
  }

  function deleteNote(id) {
    if (confirm('Delete this draft permanently from storage?')) {
      state.notes = state.notes.filter(n => n.id !== id);
      syncStorage();
      renderNotesGrid(noteSearchInput ? noteSearchInput.value : '');
      renderSubjectCards();
      showToast('Entry Erased', 'Note draft deleted successfully.', 'rose', 'trash');
    }
  }

  if (noteForm) {
    noteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = document.getElementById('note-edit-id').value;
      const title = document.getElementById('note-title').value;
      const subjectId = document.getElementById('note-subject-select').value;
      const content = document.getElementById('note-content').value;

      const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

      if (editId) {
        const idx = state.notes.findIndex(n => n.id === editId);
        state.notes[idx] = { ...state.notes[idx], title, subjectId, content, date: dateStr };
        showToast('Draft Synchronized', `Synchronized ${title} with workspace.`, 'purple', 'save');
      } else {
        const newNote = {
          id: 'note-' + Date.now(),
          title,
          subjectId,
          content,
          date: dateStr
        };
        state.notes.push(newNote);
        showToast('Draft Cataloged', `Cataloged draft notes for ${title}.`, 'cyan', 'plus-circle');
      }

      syncStorage();
      renderNotesGrid(noteSearchInput ? noteSearchInput.value : '');
      renderSubjectCards();

      noteModal.classList.add('hidden');
    });
  }

  if (addNoteBtn) {
    addNoteBtn.addEventListener('click', () => {
      if (state.subjects.length === 0) {
        showToast('Matrix Empty', 'Catalog at least 1 course module first.', 'rose', 'book-open');
        navigateToView('subject-manager');
        return;
      }
      openNoteModal();
    });
  }

  if (noteSearchInput) {
    noteSearchInput.addEventListener('input', (e) => {
      renderNotesGrid(e.target.value);
    });
  }

  // ==========================================================================
  // 13. GOALS COLUMN WORKSPACE BOARDS
  // ==========================================================================
  const dailyCol = document.getElementById('goals-daily-list');
  const weeklyCol = document.getElementById('goals-weekly-list');
  const monthlyCol = document.getElementById('goals-monthly-list');
  const addGoalBtn = document.getElementById('add-goal-modal-btn');
  const goalModal = document.getElementById('goal-modal');
  const goalForm = document.getElementById('goal-modal-form');

  function renderGoalsDashboard() {
    if (!dailyCol || !weeklyCol || !monthlyCol) return;
    
    dailyCol.innerHTML = '';
    weeklyCol.innerHTML = '';
    monthlyCol.innerHTML = '';

    const dailyGoals = state.goals.filter(g => g.timeframe === 'daily');
    const weeklyGoals = state.goals.filter(g => g.timeframe === 'weekly');
    const monthlyGoals = state.goals.filter(g => g.timeframe === 'monthly');

    document.getElementById('daily-goals-count').textContent = dailyGoals.length.toString();
    document.getElementById('weekly-goals-count').textContent = weeklyGoals.length.toString();
    document.getElementById('monthly-goals-count').textContent = monthlyGoals.length.toString();

    const completedTasksCount = state.goals.filter(g => g.completed).length;

    const ringTasksBar = document.getElementById('ring-tasks');
    const ringTasksText = document.getElementById('ring-tasks-text');
    if (ringTasksBar && ringTasksText) {
      const percentage = state.goals.length > 0 ? Math.round((completedTasksCount / state.goals.length) * 100) : 0;
      const perimeter = 201; 
      const offset = perimeter - (percentage / 100) * perimeter;
      ringTasksBar.style.strokeDashoffset = offset.toString();
      ringTasksText.textContent = `${percentage}%`;
    }

    function buildGoalHTML(goal, subject) {
      const item = document.createElement('div');
      item.className = `goal-item ${goal.completed ? 'goal-completed' : ''}`;
      item.innerHTML = `
        <input type="checkbox" data-id="${goal.id}" ${goal.completed ? 'checked' : ''}>
        <div class="goal-item-content">
          <p title="${escapeHTML(goal.text)}">${escapeHTML(goal.text)}</p>
          <span class="goal-subj-tag">${escapeHTML(subject.name)}</span>
        </div>
        <button class="goal-delete-btn delete-goal-action" data-id="${goal.id}"><i data-lucide="trash-2"></i></button>
      `;
      return item;
    }

    if (dailyGoals.length === 0) {
      dailyCol.innerHTML = '<p class="quote-text" style="text-align: center; padding: 20px 0;">No active daily tasks.</p>';
    } else {
      dailyGoals.forEach(goal => {
        const subject = state.subjects.find(s => s.id === goal.subjectId) || { name: 'General', color: 'purple' };
        dailyCol.appendChild(buildGoalHTML(goal, subject));
      });
    }

    if (weeklyGoals.length === 0) {
      weeklyCol.innerHTML = '<p class="quote-text" style="text-align: center; padding: 20px 0;">No weekly milestones logged.</p>';
    } else {
      weeklyGoals.forEach(goal => {
        const subject = state.subjects.find(s => s.id === goal.subjectId) || { name: 'General', color: 'purple' };
        weeklyCol.appendChild(buildGoalHTML(goal, subject));
      });
    }

    if (monthlyGoals.length === 0) {
      monthlyCol.innerHTML = '<p class="quote-text" style="text-align: center; padding: 20px 0;">No active monthly challenges.</p>';
    } else {
      monthlyGoals.forEach(goal => {
        const subject = state.subjects.find(s => s.id === goal.subjectId) || { name: 'General', color: 'purple' };
        monthlyCol.appendChild(buildGoalHTML(goal, subject));
      });
    }

    document.querySelectorAll('.goal-item input[type="checkbox"]').forEach(box => {
      box.addEventListener('change', () => {
        const id = box.getAttribute('data-id');
        toggleGoalComplete(id, box.checked);
      });
    });

    document.querySelectorAll('.delete-goal-action').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        deleteGoal(id);
      });
    });

    apply3DTiltEffects();
    renderIcons();
  }

  function toggleGoalComplete(id, completed) {
    const goal = state.goals.find(g => g.id === id);
    if (!goal) return;

    goal.completed = completed;
    syncStorage();
    renderGoalsDashboard();

    if (completed) {
      showToast('Objective Completed', `Checked off: ${goal.text}`, 'cyan', 'check-square');
      addXP(25); // +25 XP
      triggerExplosionCelebration();
    }
  }

  function deleteGoal(id) {
    state.goals = state.goals.filter(g => g.id !== id);
    syncStorage();
    renderGoalsDashboard();
    showToast('Objective Dismissed', 'Objective deleted.', 'rose', 'trash');
  }

  if (goalForm) {
    goalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const text = document.getElementById('goal-text').value;
      const timeframe = document.getElementById('goal-timeframe').value;
      const subjectId = document.getElementById('goal-subject-select').value;

      const newGoal = {
        id: 'goal-' + Date.now(),
        text,
        timeframe,
        subjectId,
        completed: false
      };

      state.goals.push(newGoal);
      syncStorage();
      renderGoalsDashboard();

      goalModal.classList.add('hidden');
      showToast('Goal Logged', 'Objective successfully added to matrix.', 'cyan', 'target');
    });
  }

  if (addGoalBtn) {
    addGoalBtn.addEventListener('click', () => {
      if (state.subjects.length === 0) {
        showToast('Matrix Empty', 'Catalog at least 1 course module first.', 'rose', 'book-open');
        navigateToView('subject-manager');
        return;
      }
      goalForm.reset();
      goalModal.classList.remove('hidden');
    });
  }

  // ==========================================================================
  // 14. SPECIFICATIONS, PROFILE PICTURE & SETTINGS HANDLER
  // ==========================================================================
  const profileForm = document.getElementById('settings-profile-form');
  const toggleCanvas = document.getElementById('settings-toggle-canvas');
  const toggleSound = document.getElementById('settings-toggle-sound');
  const glowSlider = document.getElementById('settings-glow-intensity');
  
  const photoInput = document.getElementById('profile-photo-file-input');
  const photoPreview = document.getElementById('profile-photo-preview');
  const sidebarPhoto = document.getElementById('sidebar-user-photo');

  function getInitialsSVG(name) {
    const parts = name.split(' ');
    const initials = parts.map(p => p[0]).join('').substring(0, 2).toUpperCase();
    return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%236366F1'/><text x='50%' y='55%' font-family='sans-serif' font-size='32' fill='white' text-anchor='middle' dominant-baseline='middle'>${initials}</text></svg>`;
  }

  function syncUserProfilePhotos() {
    const photoUrl = state.user.photo || getInitialsSVG(state.user.name);
    if (photoPreview) photoPreview.src = photoUrl;
    if (sidebarPhoto) sidebarPhoto.src = photoUrl;
    const dashPhoto = document.getElementById('dash-user-photo');
    if (dashPhoto) dashPhoto.src = photoUrl;
  }

  // FileReader reader for profile photo base64
  if (photoInput) {
    photoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64String = event.target.result;
          state.user.photo = base64String;
          syncStorage();
          syncUserProfilePhotos();
          showToast('Photo Synchronized', 'Custom student profile photo updated.', 'cyan', 'image');
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Load active specs to settings inputs
  if (profileForm) {
    document.getElementById('settings-name').value = state.user.name || 'Rahul Khanra';
    document.getElementById('settings-school').value = state.user.school || 'SRM University';
    document.getElementById('settings-semester').value = state.user.semester || 'Semester 4';
    document.getElementById('settings-department').value = state.user.department || 'Computer Science & Engineering';
    document.getElementById('settings-role').value = state.user.role || 'Frontend Developer';
    document.getElementById('settings-goals').value = state.user.goals || '';
  }
  if (toggleCanvas) toggleCanvas.checked = state.settings.canvasParticles;
  if (toggleSound) toggleSound.checked = state.settings.synthAudio;
  if (glowSlider) glowSlider.value = state.settings.glowIntensity;

  // Load DarkMode and Accent Theme selector controls
  const toggleDarkMode = document.getElementById('settings-toggle-darkmode');
  if (toggleDarkMode) toggleDarkMode.checked = !!state.settings.darkMode;

  const notifStreak = document.getElementById('settings-notif-streak');
  if (notifStreak) notifStreak.checked = state.settings.notifStreak !== false;

  const notifPomo = document.getElementById('settings-notif-pomo');
  if (notifPomo) notifPomo.checked = state.settings.notifPomo !== false;

  const notifWeekly = document.getElementById('settings-notif-weekly');
  if (notifWeekly) notifWeekly.checked = !!state.settings.notifWeekly;

  document.querySelectorAll('.accent-btn').forEach(btn => {
    if (btn.getAttribute('data-accent') === state.settings.accentColor) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  function syncUserSettingsDisplay() {
    const sidebarName = document.getElementById('sidebar-user-name');
    const sidebarRole = document.getElementById('sidebar-user-role');
    const sidebarSchoolTag = document.querySelector('.sidebar-user-card .user-university-tag');
    const leadName = document.getElementById('leaderboard-profile-name');

    // Dashboard widgets
    const dashName = document.getElementById('dash-user-name');
    const dashRole = document.getElementById('dash-user-role');
    const dashSemester = document.getElementById('dash-user-semester-badge');
    const dashDept = document.getElementById('dash-user-dept-badge');
    const dashGoals = document.getElementById('dash-user-goals-text');

    if (sidebarName) sidebarName.textContent = state.user.name;
    if (sidebarRole) sidebarRole.textContent = state.user.role;
    if (sidebarSchoolTag) sidebarSchoolTag.textContent = state.user.school;
    if (leadName) leadName.textContent = `${state.user.name} (You)`;

    if (dashName) dashName.textContent = state.user.name;
    if (dashRole) dashRole.textContent = state.user.role;
    if (dashSemester) dashSemester.textContent = state.user.semester;
    if (dashDept) dashDept.textContent = state.user.department;
    if (dashGoals) dashGoals.textContent = `"${state.user.goals}"` || '"Maintain 9.5+ GPA..."';

    // Also sync total subjects
    const dashTotalSubjects = document.getElementById('dash-stat-total-subjects');
    if (dashTotalSubjects) dashTotalSubjects.textContent = state.subjects.length.toString();

    syncUserProfilePhotos();
    updateTimeBanner();
  }

  if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('settings-name').value;
      const school = document.getElementById('settings-school').value;
      const semester = document.getElementById('settings-semester').value;
      const department = document.getElementById('settings-department').value;
      const role = document.getElementById('settings-role').value;
      const goals = document.getElementById('settings-goals').value;

      state.user.name = name;
      state.user.school = school;
      state.user.semester = semester;
      state.user.department = department;
      state.user.role = role;
      state.user.goals = goals;

      syncStorage();
      syncUserSettingsDisplay();
      
      showToast('Profile Updated', 'Student academic parameters applied.', 'purple', 'user-check');
    });
  }

  if (toggleCanvas) {
    toggleCanvas.addEventListener('change', () => {
      state.settings.canvasParticles = toggleCanvas.checked;
      syncStorage();
      if (!toggleCanvas.checked) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    });
  }

  if (toggleSound) {
    toggleSound.addEventListener('change', () => {
      state.settings.synthAudio = toggleSound.checked;
      syncStorage();
      if (!toggleSound.checked) {
        stopAllSounds();
      }
    });
  }

  if (glowSlider) {
    glowSlider.addEventListener('input', (e) => {
      state.settings.glowIntensity = parseFloat(e.target.value);
      syncStorage();
      applyGlowIntensity();
    });
  }

  // Dark Theme Listener
  const toggleDarkModeBtn = document.getElementById('settings-toggle-darkmode');
  if (toggleDarkModeBtn) {
    toggleDarkModeBtn.addEventListener('change', () => {
      state.settings.darkMode = toggleDarkModeBtn.checked;
      syncStorage();
      applyThemeAndAccent();
      initializeCharts();
      showToast('Appearance Customized', `Toggled ${state.settings.darkMode ? 'Midnight Dark' : 'Premium Light'} theme.`, 'purple', 'sliders');
    });
  }

  // Accent Theme Buttons Listener
  document.querySelectorAll('.accent-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const accent = btn.getAttribute('data-accent');
      state.settings.accentColor = accent;
      syncStorage();
      applyThemeAndAccent();
      initializeCharts();
      showToast('Accent Updated', `Applied ${accent.toUpperCase()} accent signature.`, 'purple', 'sliders');
    });
  });

  // Notification Checkboxes Listeners
  const notifStreakCheckbox = document.getElementById('settings-notif-streak');
  if (notifStreakCheckbox) {
    notifStreakCheckbox.addEventListener('change', () => {
      state.settings.notifStreak = notifStreakCheckbox.checked;
      syncStorage();
    });
  }

  const notifPomoCheckbox = document.getElementById('settings-notif-pomo');
  if (notifPomoCheckbox) {
    notifPomoCheckbox.addEventListener('change', () => {
      state.settings.notifPomo = notifPomoCheckbox.checked;
      syncStorage();
    });
  }

  const notifWeeklyCheckbox = document.getElementById('settings-notif-weekly');
  if (notifWeeklyCheckbox) {
    notifWeeklyCheckbox.addEventListener('change', () => {
      state.settings.notifWeekly = notifWeeklyCheckbox.checked;
      syncStorage();
    });
  }

  syncUserSettingsDisplay();

  // ==========================================================================
  // 15. FLOATING AI ASSISTANT PANEL
  // ==========================================================================
  const chatDrawer = document.getElementById('ai-chat-drawer-panel');
  const chatToggle = document.getElementById('ai-assistant-toggle-btn');
  const chatClose = document.getElementById('ai-chat-drawer-close');
  const chatForm = document.getElementById('ai-chat-input-form');
  const chatInput = document.getElementById('ai-chat-text-input');
  const chatLogs = document.getElementById('ai-drawer-chat-logs');

  if (chatToggle) {
    chatToggle.addEventListener('click', () => {
      chatDrawer.classList.toggle('open');
    });
  }

  if (chatClose) {
    chatClose.addEventListener('click', () => {
      chatDrawer.classList.remove('open');
    });
  }

  document.querySelectorAll('.suggestions-chips-row .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const prompt = chip.getAttribute('data-prompt');
      if (chatInput) {
        chatInput.value = prompt;
        chatForm.dispatchEvent(new Event('submit'));
      }
    });
  });

  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const promptText = chatInput.value.trim();
      if (!promptText) return;

      appendChatBubble(promptText, 'user', 'Rahul');
      chatInput.value = '';
      chatLogs.scrollTop = chatLogs.scrollHeight;

      setTimeout(() => {
        let aiResponseText = `Awaiting neural matrix calculation...`;
        
        if (promptText.toLowerCase().includes('schedule') || promptText.toLowerCase().includes('plan')) {
          aiResponseText = `StudyFlow AI Plan Generator:\n- Based on your Semester 4 syllabus, I suggest a 2-week revision focus for **${state.subjects[0].name}**.\n- Start Pomodoro sessions and allocate 2h daily. I have added a revision objective to your Goals columns!`;
          
          state.goals.push({
            id: 'goal-ai-' + Date.now(),
            text: '[AI Plan] Active recall equations study',
            timeframe: 'daily',
            subjectId: 'sub-1',
            completed: false
          });
          syncStorage();
          renderGoalsDashboard();
        } else if (promptText.toLowerCase().includes('tips') || promptText.toLowerCase().includes('streak') || promptText.toLowerCase().includes('score')) {
          aiResponseText = `Study Tips for Rahul:\n1. Maintain your Daily Streak: Claim your consistency fuel before 18:00 daily.\n2. Leverage Focus mode soundscape Pink Noise to block ambient workspace distractions.\n3. Keep your syllabus goals chunked into small manageable checklist goals.`;
        } else {
          aiResponseText = `Greetings, Rahul. I have analyzed your SRM University parameters:\n- Streak Counter: ${state.streak} Days\n- Active Courses: ${state.subjects.length} modules\n- Suggested Action: Launch a 25m Focus Block for **${state.subjects[1].name}** right now.`;
        }

        appendChatBubble(aiResponseText, 'ai', 'Copilot');
        chatLogs.scrollTop = chatLogs.scrollHeight;
        
        if (state.settings.synthAudio) {
          initAudioContext();
          const now = audioCtx.currentTime;
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.frequency.setValueAtTime(800, now); 
          gain.gain.setValueAtTime(0.015, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(now + 0.15);
        }

      }, 800);
    });
  }

  function appendChatBubble(text, sender, tag) {
    if (!chatLogs) return;
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender === 'user' ? 'user-bubble' : 'ai-bubble'}`;
    bubble.innerHTML = `
      <p>${escapeHTML(text).replace(/\n/g, '<br>')}</p>
      <span class="time-stamp">${escapeHTML(tag)} — ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
    `;
    chatLogs.appendChild(bubble);
  }

  document.getElementById('suggestion-click-1').addEventListener('click', () => {
    navigateToView('focus-mode');
    currentTimerMode = 'POMODORO';
    timerTimeLeft = 25 * 60;
    resetTimer();
    toggleTimer();
  });
  
  document.getElementById('suggestion-click-2').addEventListener('click', () => {
    navigateToView('goals-achievements');
  });

  // ==========================================================================
  // 16. HEATMAP GRAPH MAP GENERATOR (DASHBOARD)
  // ==========================================================================
  const heatmapGrid = document.getElementById('dashboard-heatmap');
  if (heatmapGrid) {
    heatmapGrid.innerHTML = '';
    for (let c = 1; c <= 45; c++) {
      const cell = document.createElement('div');
      let level = 0;
      const rand = Math.random();
      if (rand > 0.85) level = 4;
      else if (rand > 0.65) level = 3;
      else if (rand > 0.45) level = 2;
      else if (rand > 0.2) level = 1;
      
      cell.className = `heatmap-cell level-${level}`;
      const daysAgo = 45 - c;
      const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
      const hoursStr = level === 0 ? '0h logged' : `${(level * 1.5).toFixed(1)}h logged`;
      cell.setAttribute('title', `${date.toLocaleDateString([], { month: 'short', day: '2-digit' })}: ${hoursStr}`);
      heatmapGrid.appendChild(cell);
    }
  }

  // ==========================================================================
  // 17. TOAST SYSTEMS (NOTIFICATIONS MATRIX)
  // ==========================================================================
  const toastContainer = document.getElementById('toast-container');
  const notificationsList = document.getElementById('notification-list-items');
  const notificationsBell = document.getElementById('notification-bell-btn');
  const notificationsDropdown = document.getElementById('notification-dropdown');
  const clearNotificationsBtn = document.getElementById('clear-notifications-btn');

  let activeNotifications = [
    { id: 'notif-1', text: 'Quantum Physics Midterm impending in 5 days!', date: '10m ago', icon: 'hourglass' },
    { id: 'notif-2', text: 'StudyFlow AI synthesized a new Spaced Repetition roadmap.', date: '1h ago', icon: 'sparkles' },
    { id: 'notif-3', text: 'Fortify daily streak. 1 study hour remaining.', date: '4h ago', icon: 'flame' }
  ];

  function showToast(title, message, theme = 'purple', iconName = 'sparkles') {
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${theme}`;
    
    toast.innerHTML = `
      <i data-lucide="${iconName}" class="toast-icon"></i>
      <div class="toast-content">
        <h4>${escapeHTML(title)}</h4>
        <p>${escapeHTML(message)}</p>
      </div>
    `;
    
    toastContainer.appendChild(toast);
    renderIcons();

    setTimeout(() => {
      toast.classList.add('toast-fade-out');
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 3500);

    const newNotif = {
      id: 'notif-' + Date.now(),
      text: `${title}: ${message}`,
      date: 'Just now',
      icon: iconName
    };
    activeNotifications.unshift(newNotif);
    renderNotificationsDrawer();
  }

  function renderNotificationsDrawer() {
    if (!notificationsList) return;
    notificationsList.innerHTML = '';

    const dot = document.querySelector('.notification-dot');
    if (activeNotifications.length === 0) {
      notificationsList.innerHTML = '<p class="quote-text" style="padding: 16px; text-align: center;">No active system messages.</p>';
      if (dot) dot.style.display = 'none';
      return;
    }

    if (dot) dot.style.display = 'block';

    activeNotifications.forEach(n => {
      const item = document.createElement('li');
      item.className = 'notification-item';
      item.innerHTML = `
        <div class="notification-icon-wrap">
          <i data-lucide="${n.icon}"></i>
        </div>
        <div class="notification-item-text">
          <p>${escapeHTML(n.text)}</p>
          <span>${escapeHTML(n.date)}</span>
        </div>
      `;
      notificationsList.appendChild(item);
    });

    renderIcons();
  }

  if (notificationsBell) {
    notificationsBell.addEventListener('click', (e) => {
      e.stopPropagation();
      notificationsDropdown.classList.toggle('hidden');
    });
  }

  if (clearNotificationsBtn) {
    clearNotificationsBtn.addEventListener('click', () => {
      activeNotifications = [];
      renderNotificationsDrawer();
      showToast('Notifications Cleared', 'Dismissed all system messages.', 'purple', 'bell-off');
    });
  }

  // ==========================================================================
  // 18. CSS PARTICLE CELEBRATION EXPLOSIONS
  // ==========================================================================
  function triggerExplosionCelebration() {
    const container = document.body;
    const colors = ['#6366F1', '#3B82F6', '#0D9488', '#EF4444'];
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.style.position = 'fixed';
      p.style.left = centerX + 'px';
      p.style.top = centerY + 'px';
      p.style.width = Math.random() * 6 + 4 + 'px';
      p.style.height = p.style.width;
      p.style.borderRadius = '50%';
      p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      p.style.boxShadow = `0 1px 4px ${p.style.backgroundColor}`;
      p.style.pointerEvents = 'none';
      p.style.zIndex = '9999';

      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 10 + 4;
      let vx = Math.cos(angle) * speed;
      let vy = Math.sin(angle) * speed;
      
      container.appendChild(p);

      let alpha = 1;
      const interval = setInterval(() => {
        let x = parseFloat(p.style.left);
        let y = parseFloat(p.style.top);
        
        p.style.left = x + vx + 'px';
        p.style.top = y + vy + 'px';
        
        vy += 0.18; 
        alpha -= 0.025;
        p.style.opacity = alpha.toString();

        if (alpha <= 0) {
          clearInterval(interval);
          p.remove();
        }
      }, 16);
    }
  }

  // ==========================================================================
  // 19. PREMIUM MOTION & MICRO-INTERACTION SYSTEM
  // ==========================================================================
  function animateCounter(element) {
    if (element.dataset.animated === 'true' || reducedMotion) return;
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target)) return;
    element.dataset.animated = 'true';
    const startTime = performance.now();
    const duration = 1050;

    function counterFrame(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      element.textContent = Math.round(target * eased).toString();
      if (progress < 1) requestAnimationFrame(counterFrame);
    }
    requestAnimationFrame(counterFrame);
  }

  const revealObserver = 'IntersectionObserver' in window && !reducedMotion
    ? new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          entry.target.querySelectorAll('.counter-value').forEach(animateCounter);
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -25px' })
    : null;

  function registerPremiumMotion(root = document) {
    const items = root.querySelectorAll ? root.querySelectorAll('.view-panel.active-panel .glass-card:not(.reveal-item)') : [];
    items.forEach((item, index) => {
      item.classList.add('reveal-item');
      item.style.setProperty('--reveal-delay', `${Math.min(index * 45, 360)}ms`);
      if (revealObserver) revealObserver.observe(item);
      else item.classList.add('is-visible');
    });
  }

  registerPremiumMotion();
  let motionRegistrationFrame = 0;
  const premiumMutationObserver = new MutationObserver(() => {
    cancelAnimationFrame(motionRegistrationFrame);
    motionRegistrationFrame = requestAnimationFrame(() => registerPremiumMotion());
  });
  premiumMutationObserver.observe(document.getElementById('views-viewport'), { childList: true, subtree: true });

  document.addEventListener('pointerdown', (event) => {
    const button = event.target.closest('button');
    if (!button || reducedMotion) return;
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height) * 2;
    ripple.className = 'ui-ripple';
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    button.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  });

  if (finePointer && !reducedMotion) {
    document.addEventListener('pointermove', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const rect = button.getBoundingClientRect();
      button.style.setProperty('--magnetic-x', `${((event.clientX - rect.left) / rect.width - 0.5) * 5}px`);
      button.style.setProperty('--magnetic-y', `${((event.clientY - rect.top) / rect.height - 0.5) * 4}px`);
    });
    document.addEventListener('pointerout', (event) => {
      const button = event.target.closest('button');
      if (!button || button.contains(event.relatedTarget)) return;
      button.style.removeProperty('--magnetic-x');
      button.style.removeProperty('--magnetic-y');
    });
  }

  // ==========================================================================
  // 20. PREMIUM PDF EXPORTING ENGINE
  // ==========================================================================
  const exportPlanBtn = document.getElementById('export-plan-pdf-btn');
  const exportAnalyticsBtn = document.getElementById('export-analytics-pdf-btn');
  const exportProgressBtn = document.getElementById('export-progress-pdf-btn');

  function triggerPrintExport(modeClass, triggerButton) {
    if (triggerButton) triggerButton.classList.add('button-loading');
    document.body.classList.add(modeClass);
    
    // Dispatch a resize event to make sure ApexCharts fit the print container width properly
    window.dispatchEvent(new Event('resize'));
    
    // Give charts a short moment to redraw before print dialog triggers
    setTimeout(() => {
      window.print();
      document.body.classList.remove(modeClass);
      if (triggerButton) triggerButton.classList.remove('button-loading');
      window.dispatchEvent(new Event('resize'));
    }, 250);
  }

  if (exportPlanBtn) {
    exportPlanBtn.addEventListener('click', () => {
      showToast('Generating Study Plan PDF', 'Preparing roadmap landscape layout...', 'cyan', 'file-down');
      triggerPrintExport('print-mode-plan', exportPlanBtn);
    });
  }

  if (exportAnalyticsBtn) {
    exportAnalyticsBtn.addEventListener('click', () => {
      showToast('Generating Analytics PDF', 'Preparing academic performance report...', 'cyan', 'file-down');
      triggerPrintExport('print-mode-analytics', exportAnalyticsBtn);
    });
  }

  if (exportProgressBtn) {
    exportProgressBtn.addEventListener('click', () => {
      showToast('Generating Progress Report', 'Preparing student workspace catalog...', 'cyan', 'file-down');
      triggerPrintExport('print-mode-progress', exportProgressBtn);
    });
  }

  // ==========================================================================
  // 21. SYSTEM INITIATION CODES
  // ==========================================================================
  function updateTimeBanner() {
    const welcomer = document.getElementById('welcome-text');
    const dateText = document.getElementById('current-date-text');

    const hours = new Date().getHours();
    let greet = 'System Online';
    if (hours < 12) greet = 'Good morning';
    else if (hours < 18) greet = 'Good afternoon';
    else greet = 'Good evening';

    if (welcomer) welcomer.textContent = `${greet}, ${state.user.name || 'Rahul'}.`;

    if (dateText) {
      const options = { weekday: 'long', month: 'short', day: '2-digit', year: 'numeric' };
      dateText.textContent = new Date().toLocaleDateString('en-US', options);
    }

    const heroGreeting = document.getElementById('hero-ai-greeting');
    if (heroGreeting) {
      const firstName = (state.user.name || 'there').trim().split(/\s+/)[0];
      const message = hours < 12
        ? 'A clear morning is perfect for your hardest subject. Start small, then build momentum.'
        : hours < 18
          ? 'Your momentum is building. One focused session can change the shape of your day.'
          : 'Close the day with intention. A short review now makes tomorrow feel lighter.';
      heroGreeting.textContent = `${firstName}, ${message}`;
    }
  }

  setInterval(updateTimeBanner, 60000);
  updateTimeBanner();

  const quotesList = [
    { text: "Plan your study parameters, synthesize roadmap, and execute deep cognitive sweeps.", author: "StudyFlow AI" },
    { text: "Consistency is not about speed; it is about keeping the thermal streak fire roaring.", author: "Gamification Vault" },
    { text: "Operational success occurs when Pomodoro focus hours are secured daily.", author: "Study Analytics" }
  ];
  const randQuote = quotesList[Math.floor(Math.random() * quotesList.length)];
  const quoteText = document.getElementById('dashboard-quote');
  const quoteAuthor = document.getElementById('dashboard-author');
  if (quoteText && quoteAuthor) {
    quoteText.textContent = `"${randQuote.text}"`;
    quoteAuthor.textContent = randQuote.author;
  }

  // Render all views
  renderSubjectCards();
  renderActiveCountdownCenter();
  renderNotesGrid();
  renderGoalsDashboard();
  renderStreakInterface();
  renderAchievementsList();
  renderNotificationsDrawer();

  // Navigate to initial view based on URL hash or default to dashboard
  const initialView = window.location.hash.substring(1) || 'dashboard';
  navigateToView(initialView);

});
