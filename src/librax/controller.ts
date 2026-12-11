import { apiRequest, setAuthToken } from './api.ts';
import {
  ACHIEVEMENTS,
  SAMPLE_CHAPTERS_BOOK,
  SAMPLE_CHAPTERS_MAG,
  SAMPLE_CHAPTERS_NEWS,
} from './chapters.ts';
import type {
  AppState,
  CatalogItem,
  NotificationItem,
  SettingsState,
  StreakState,
  UserProfile,
} from './types.ts';

const DEFAULT_STREAK: StreakState = {
  current: 0,
  longest: 0,
  readingDays: {},
  lastDate: null,
  totalMinutes: 0,
  dailyGoal: 30,
  todayMinutes: 0,
  todayDone: false,
  xp: 0,
  unlockedAch: {},
};

const DEFAULT_SETTINGS: SettingsState = {
  notifEmail: true,
  notifSms: false,
  darkMode: false,
  fontSize: 16,
  readerTheme: 'light',
  rememberLogin: false,
};

let state: AppState = {
  user: null,
  pendingOtpEmail: null,
  catalog: [],
  borrowed: {},
  fines: [],
  favorites: {},
  wishlist: {},
  readingProgress: {},
  readingHistory: [],
  notifications: [],
  streak: { ...DEFAULT_STREAK },
  settings: { ...DEFAULT_SETTINGS },
};

const coverCache = new Map<string, string | null>();
let initialized = false;
let currentLibTab = 'borrowed';
let currentFineFilter: 'all' | 'pending' | 'paid' = 'all';
let otpTimer: ReturnType<typeof setInterval> | null = null;
let otpCountdown = 30;
let lastDemoOtp = '';
let forgotOTP = '';
let forgotUserEmail = '';
let confirmCb: (() => void | Promise<void>) | null = null;
let statusInterval: ReturnType<typeof setInterval> | null = null;

interface ReaderSession {
  item: CatalogItem;
  chapters: Array<{ title: string; content: string }>;
  chapter: number;
  elapsed: number;
  lastSavedMinute: number;
}
let reader: ReaderSession | null = null;
let readerInterval: ReturnType<typeof setInterval> | null = null;

function escapeHtml(raw: unknown): string {
  const str = String(raw ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(raw: unknown): string {
  return escapeHtml(raw);
}

function todayStr(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function fmtDate(str: string | null | undefined): string {
  if (!str || str === '--') return '--';
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function showToast(msg: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', duration = 3200): void {
  const icons: Record<string, string> = {
    success: 'fa-check-circle',
    error: 'fa-exclamation-circle',
    warning: 'fa-triangle-exclamation',
    info: 'fa-circle-info',
  };
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const iconWrap = document.createElement('div');
  iconWrap.className = 'toast-icon';
  const iconEl = document.createElement('i');
  iconEl.className = `fas ${icons[type] || icons.info}`;
  iconWrap.appendChild(iconEl);

  const textWrap = document.createElement('div');
  textWrap.className = 'toast-text';
  textWrap.textContent = msg;

  el.appendChild(iconWrap);
  el.appendChild(textWrap);
  container.appendChild(el);
  setTimeout(() => {
    el.style.animation = 'toastOut .3s forwards';
    setTimeout(() => el.remove(), 300);
  }, duration);
}

function showLoading(show: boolean): void {
  const el = document.getElementById('loadingOverlay');
  if (el) el.style.display = show ? 'grid' : 'none';
}

function showConfirm(
  title: string,
  msg: string,
  onOk: () => void | Promise<void>,
  icon: 'question' | 'danger' | 'info' | 'success' = 'question',
  danger = false
): void {
  const tEl = document.getElementById('confirmTitle');
  const mEl = document.getElementById('confirmMsg');
  const ic = document.getElementById('confirmIcon');
  const okBtn = document.getElementById('confirmOkBtn');
  const modal = document.getElementById('confirmModal');
  if (!tEl || !mEl || !ic || !okBtn || !modal) return;

  tEl.textContent = title;
  mEl.textContent = msg;
  const icons: Record<string, string> = {
    question: 'fa-question-circle',
    danger: 'fa-exclamation-triangle',
    info: 'fa-circle-info',
    success: 'fa-check-circle',
  };
  ic.innerHTML = `<i class="fas ${icons[icon] || icons.question}"></i>`;
  ic.style.background =
    icon === 'danger' || danger
      ? 'linear-gradient(135deg,#fee2e2,#fecaca)'
      : 'linear-gradient(135deg,#fef3c7,#fde68a)';
  ic.style.color = icon === 'danger' || danger ? 'var(--danger)' : '#92400e';
  okBtn.className = danger ? 'btn-danger' : 'btn-primary';
  modal.classList.add('show');
  confirmCb = onOk;
}

function closeConfirmModal(ok?: boolean, event?: MouseEvent): void {
  if (event && event.target !== event.currentTarget && ok === undefined) return;
  document.getElementById('confirmModal')?.classList.remove('show');
  if (ok && confirmCb) {
    const fn = confirmCb;
    confirmCb = null;
    Promise.resolve(fn()).catch((err) => {
      showToast(err instanceof Error ? err.message : 'Action failed', 'error');
    });
  } else if (ok !== undefined) {
    confirmCb = null;
  }
}

/* ===================== NAVIGATION ===================== */
const AUTH_PAGES = ['login', 'register', 'otp', 'forgotPassword'];

function navigate(page: string): void {
  AUTH_PAGES.forEach((p) => {
    const el = document.getElementById(`${p}Page`);
    if (el) el.style.display = p === page ? '' : 'none';
  });
  const mainApp = document.getElementById('mainApp');
  if (!AUTH_PAGES.includes(page) && mainApp && mainApp.style.display !== 'none') {
    showPage(page);
  }
}

function showPage(page: string): void {
  document.querySelectorAll<HTMLElement>('.page').forEach((p) => {
    p.style.display = 'none';
  });
  const el = document.getElementById(`page-${page}`);
  if (el) el.style.display = 'block';
  document.querySelectorAll<HTMLElement>('.nav-item').forEach((n) => {
    n.classList.toggle('active', n.dataset.page === page);
  });
  closeSidebar();
  closeNotifDropdown();
  if (page === 'dashboard') renderDashboard();
  if (page === 'books') renderBooks();
  if (page === 'newspapers') renderNewspapers();
  if (page === 'magazines') renderMagazines();
  if (page === 'mylibrary') renderMyLibrary(currentLibTab || 'borrowed');
  if (page === 'favorites') renderFavorites();
  if (page === 'wishlist') renderWishlist();
  if (page === 'history') renderHistory();
  if (page === 'streak') renderStreak();
  if (page === 'timing') renderTiming();
  if (page === 'fines') renderFines();
  if (page === 'profile') renderProfile();
  if (page === 'settings') renderSettings();
}

function toggleSidebar(): void {
  document.getElementById('sidebar')?.classList.toggle('show');
  document.querySelector('.sidebar-overlay')?.classList.toggle('show');
}
function closeSidebar(): void {
  document.getElementById('sidebar')?.classList.remove('show');
  document.querySelector('.sidebar-overlay')?.classList.remove('show');
}

function toggleMobileSearch(): void {
  const topbar = document.querySelector('.topbar');
  if (!topbar) return;
  topbar.scrollIntoView({ behavior: 'smooth' });
  const sb = topbar.querySelector<HTMLElement>('.search-bar');
  if (sb && window.innerWidth <= 900) {
    sb.style.setProperty('display', 'flex', 'important');
    sb.style.setProperty('max-width', '100%', 'important');
    setTimeout(() => sb.querySelector('input')?.focus(), 350);
  } else {
    sb?.querySelector('input')?.focus();
  }
}

/* ===================== PASSWORD HELPERS ===================== */
function togglePassword(id: string, btn: HTMLElement): void {
  const inp = document.getElementById(id) as HTMLInputElement | null;
  if (!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
  const icon = btn.querySelector('i');
  if (icon) icon.className = inp.type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
}

function checkStrength(v: string): void {
  let s = 0;
  if (v.length >= 6) s++;
  if (v.length >= 10) s++;
  if (/[A-Z]/.test(v)) s++;
  if (/[0-9]/.test(v)) s++;
  if (/[^A-Za-z0-9]/.test(v)) s++;
  const fill = document.getElementById('strengthFill');
  const txt = document.getElementById('strengthText');
  if (!fill || !txt) return;
  const colors = ['#ef4444', '#f59e0b', '#eab308', '#84cc16', '#10b981'];
  const labels = ['Weak', 'Fair', 'Okay', 'Good', 'Strong'];
  const idx = Math.max(0, Math.min(4, s - 1));
  fill.style.width = `${[20, 40, 60, 80, 100][idx]}%`;
  fill.style.background = colors[idx];
  txt.textContent = `Password strength: ${v ? labels[idx] : ''}`;
  txt.style.color = colors[idx];
}

/* ===================== CATALOG HELPERS ===================== */
function getBooks(): CatalogItem[] {
  return state.catalog.filter((c) => c.itemType === 'book');
}
function getNewspapers(): CatalogItem[] {
  return state.catalog.filter((c) => c.itemType === 'newspaper');
}
function getMagazines(): CatalogItem[] {
  return state.catalog.filter((c) => c.itemType === 'magazine');
}
function getItem(id: string): CatalogItem | undefined {
  return state.catalog.find((x) => x.id === id);
}
function isBorrowed(id: string): boolean {
  return Boolean(state.borrowed[id] && !state.borrowed[id].returned);
}
function isFavorite(id: string): boolean {
  return Boolean(state.favorites[id]);
}
function isWishlisted(id: string): boolean {
  return Boolean(state.wishlist[id]);
}

async function getBookCover(item: CatalogItem): Promise<string | null> {
  if (item.coverUrl) return item.coverUrl;
  const cacheKey = `${item.title}__${item.author || ''}`;
  if (coverCache.has(cacheKey)) return coverCache.get(cacheKey) ?? null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(item.title)}&author=${encodeURIComponent(item.author || '')}&limit=1`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) {
      coverCache.set(cacheKey, null);
      return null;
    }
    const data = (await response.json()) as { docs?: Array<{ cover_i?: number }> };
    const coverId = data.docs?.[0]?.cover_i;
    if (coverId) {
      const coverUrl = `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
      coverCache.set(cacheKey, coverUrl);
      item.coverUrl = coverUrl;
      apiRequest('/api/books/cover', {
        method: 'PATCH',
        body: { itemCode: item.id, coverUrl },
      }).catch(() => {});
      return coverUrl;
    }
    coverCache.set(cacheKey, null);
    return null;
  } catch {
    coverCache.set(cacheKey, null);
    return null;
  }
}

/* ===================== BOOTSTRAP FROM MONGODB ===================== */
async function loadBootstrap(): Promise<void> {
  const data = await apiRequest<{
    user: UserProfile;
    catalog: CatalogItem[];
    borrowed: AppState['borrowed'];
    fines: AppState['fines'];
    favorites: Record<string, boolean>;
    wishlist: Record<string, boolean>;
    readingProgress: AppState['readingProgress'];
    readingHistory: AppState['readingHistory'];
    notifications: NotificationItem[];
    streak: StreakState;
    settings: SettingsState;
  }>('/api/bootstrap');

  state = {
    user: data.user,
    pendingOtpEmail: null,
    catalog: data.catalog || [],
    borrowed: data.borrowed || {},
    fines: data.fines || [],
    favorites: data.favorites || {},
    wishlist: data.wishlist || {},
    readingProgress: data.readingProgress || {},
    readingHistory: data.readingHistory || [],
    notifications: data.notifications || [],
    streak: { ...DEFAULT_STREAK, ...(data.streak || {}) },
    settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
  };

  for (const item of state.catalog) {
    if (item.coverUrl) {
      coverCache.set(`${item.title}__${item.author || ''}`, item.coverUrl);
    }
  }
}

/* ===================== SETTINGS & THEME ===================== */
function applySettings(): void {
  document.documentElement.dataset.theme = state.settings.darkMode ? 'dark' : 'light';
  const dmIcon = document.getElementById('darkModeIcon');
  if (dmIcon) dmIcon.className = state.settings.darkMode ? 'fas fa-sun' : 'fas fa-moon';
  const sd = document.getElementById('setDark') as HTMLInputElement | null;
  if (sd) sd.checked = state.settings.darkMode;
  const se = document.getElementById('setEmail') as HTMLInputElement | null;
  if (se) se.checked = state.settings.notifEmail;
  const ss = document.getElementById('setSms') as HTMLInputElement | null;
  if (ss) ss.checked = state.settings.notifSms;
  const sf = document.getElementById('setFont') as HTMLSelectElement | null;
  if (sf) sf.value = String(state.settings.fontSize);
  const sr = document.getElementById('setReaderTheme') as HTMLSelectElement | null;
  if (sr) sr.value = state.settings.readerTheme;
  const rm = document.getElementById('rememberMe') as HTMLInputElement | null;
  if (rm) rm.checked = state.settings.rememberLogin;
}

async function saveSettingsToServer(): Promise<void> {
  if (!state.user) return;
  try {
    await apiRequest('/api/settings/update', {
      method: 'POST',
      body: {
        notifEmail: state.settings.notifEmail,
        notifSms: state.settings.notifSms,
        darkMode: state.settings.darkMode,
        fontSize: state.settings.fontSize,
        readerTheme: state.settings.readerTheme,
      },
    });
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Unable to save settings', 'error');
  }
}

function toggleDarkMode(): void {
  state.settings.darkMode = !state.settings.darkMode;
  applySettings();
  saveSettingsToServer();
}

/* ===================== NOTIFICATIONS ===================== */
function toggleNotifDropdown(): void {
  const dd = document.getElementById('notifDropdown');
  dd?.classList.toggle('show');
  renderNotifList();
}
function closeNotifDropdown(): void {
  document.getElementById('notifDropdown')?.classList.remove('show');
}
function updateNotifBadge(): void {
  const unread = state.notifications.filter((n) => n.unread).length;
  const dot = document.getElementById('notifCountDot');
  if (dot) {
    dot.textContent = String(unread);
    dot.style.display = unread > 0 ? 'grid' : 'none';
  }
}

async function refreshNotifications(): Promise<void> {
  if (!state.user) return;
  try {
    const res = await apiRequest<{ notifications: NotificationItem[] }>('/api/notifications/list');
    state.notifications = res.notifications || [];
    updateNotifBadge();
    renderNotifList();
  } catch {
    // ignore transient error
  }
}

async function pushNotification(
  text: string,
  icon = 'fa-circle-info',
  type = 'info',
  unread = true
): Promise<void> {
  if (!state.user) return;
  try {
    const res = await apiRequest<{ notification: NotificationItem }>('/api/notifications/create', {
      method: 'POST',
      body: { text, icon, type, unread },
    });
    if (res.notification) {
      state.notifications = [res.notification, ...state.notifications].slice(0, 30);
      updateNotifBadge();
      renderNotifList();
    }
  } catch {
    // ignore
  }
}

async function markNotifRead(id: string): Promise<void> {
  const item = state.notifications.find((n) => n.id === id);
  if (item && item.unread) {
    item.unread = false;
    updateNotifBadge();
    renderNotifList();
    apiRequest('/api/notifications/read', { method: 'POST', body: { id } }).catch(() => {});
  }
}

async function clearAllNotifs(): Promise<void> {
  try {
    await apiRequest('/api/notifications/clear', { method: 'DELETE' });
    state.notifications = [];
    updateNotifBadge();
    renderNotifList();
    showToast('All notifications cleared', 'info');
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Unable to clear notifications', 'error');
  }
}

function renderNotifList(): void {
  const list = document.getElementById('notifList');
  updateNotifBadge();
  if (!list) return;
  if (state.notifications.length === 0) {
    list.innerHTML = `<div class="notif-empty"><i class="fas fa-bell-slash" style="font-size:32px;margin-bottom:10px;opacity:.5"></i><div>You're all caught up!</div></div>`;
    return;
  }
  list.innerHTML = state.notifications
    .slice(0, 12)
    .map(
      (n) => `
    <div class="notif-item ${n.unread ? 'unread' : ''}" onclick="markNotifRead('${escapeAttr(n.id)}')">
      <div class="notif-icon ${escapeAttr(n.type)}"><i class="fas ${escapeAttr(n.icon)}"></i></div>
      <div class="notif-content">
        <div class="notif-text">${escapeHtml(n.text)}</div>
        <div class="notif-time">${escapeHtml(n.time || 'Just now')}</div>
      </div>
    </div>`
    )
    .join('');
}

/* ===================== AUTH FLOWS ===================== */
function startOtpCountdown(): void {
  otpCountdown = 30;
  const timer = document.getElementById('otpTimer');
  const resend = document.getElementById('resendBtn') as HTMLButtonElement | null;
  if (resend) resend.disabled = true;
  if (otpTimer) clearInterval(otpTimer);
  otpTimer = setInterval(() => {
    otpCountdown--;
    if (timer) timer.textContent = `Resend OTP in ${otpCountdown}s`;
    if (otpCountdown <= 0) {
      if (otpTimer) clearInterval(otpTimer);
      if (timer) timer.textContent = '';
      if (resend) resend.disabled = false;
    }
  }, 1000);
  document.querySelectorAll<HTMLInputElement>('.otp-inputs:not(#forgotOtpForm .otp-inputs) .otp-box').forEach((b) => {
    b.value = '';
    b.classList.remove('filled');
  });
  setTimeout(
    () =>
      document.querySelector<HTMLInputElement>('#otpForm .otp-box')?.focus(),
    200
  );
}

async function resendOtp(): Promise<void> {
  if (!state.pendingOtpEmail) {
    showToast('Please register again to request an OTP.', 'warning');
    return;
  }
  try {
    const res = await apiRequest<{ demoOtp: string }>('/api/auth/resend-otp', {
      method: 'POST',
      body: { email: state.pendingOtpEmail, purpose: 'register' },
    });
    lastDemoOtp = res.demoOtp;
    const otpDisplay = document.getElementById('demoOtpCode');
    if (otpDisplay) otpDisplay.textContent = res.demoOtp;
    showToast(`A new OTP has been sent. Demo: ${res.demoOtp}`, 'info');
    startOtpCountdown();
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Unable to resend OTP', 'error');
  }
}

async function onLogin(e: Event): Promise<void> {
  e.preventDefault();
  const email = (document.getElementById('loginEmail') as HTMLInputElement).value.trim().toLowerCase();
  const password = (document.getElementById('loginPassword') as HTMLInputElement).value;
  const rememberMe = (document.getElementById('rememberMe') as HTMLInputElement).checked;

  showLoading(true);
  try {
    const res = await apiRequest<{
      token: string;
      user: UserProfile;
    }>('/api/auth/login', {
      method: 'POST',
      body: { email, password, rememberMe },
    });
    setAuthToken(res.token);
    await loadBootstrap();
    state.settings.rememberLogin = rememberMe;
    applySettings();
    showLoading(false);
    showToast(`Welcome back, ${state.user?.name.split(' ')[0] || 'Reader'}! 🎉`, 'success');
    showApp();
  } catch (err) {
    showLoading(false);
    const payload = (err as { payload?: { requiresOtp?: boolean; demoOtp?: string; email?: string } }).payload;
    if (payload?.requiresOtp && payload.email) {
      state.pendingOtpEmail = payload.email;
      lastDemoOtp = payload.demoOtp || '';
      const disp = document.getElementById('otpEmailDisplay');
      if (disp) disp.textContent = payload.email;
      const codeEl = document.getElementById('demoOtpCode');
      if (codeEl) codeEl.textContent = lastDemoOtp;
      showToast('Please verify your account first', 'warning');
      startOtpCountdown();
      navigate('otp');
      return;
    }
    showToast(err instanceof Error ? err.message : 'Login failed', 'error');
  }
}

async function onRegister(e: Event): Promise<void> {
  e.preventDefault();
  const name = (document.getElementById('regName') as HTMLInputElement).value.trim();
  const email = (document.getElementById('regEmail') as HTMLInputElement).value.trim().toLowerCase();
  const phone = (document.getElementById('regPhone') as HTMLInputElement).value.trim();
  const password = (document.getElementById('regPassword') as HTMLInputElement).value;
  const cpass = (document.getElementById('regConfirmPass') as HTMLInputElement).value;

  if (password !== cpass) {
    showToast('Passwords do not match', 'error');
    return;
  }
  if (password.length < 6) {
    showToast('Password must be at least 6 characters', 'error');
    return;
  }
  if (name.length < 2) {
    showToast('Please enter your full name', 'warning');
    return;
  }

  showLoading(true);
  try {
    const res = await apiRequest<{ email: string; demoOtp: string }>('/api/auth/register', {
      method: 'POST',
      body: { name, email, phone, password },
    });
    showLoading(false);
    state.pendingOtpEmail = res.email;
    lastDemoOtp = res.demoOtp;
    const disp = document.getElementById('otpEmailDisplay');
    if (disp) disp.textContent = res.email;
    const codeEl = document.getElementById('demoOtpCode');
    if (codeEl) codeEl.textContent = res.demoOtp;
    showToast('Account created! Please verify with OTP', 'success');
    startOtpCountdown();
    navigate('otp');
  } catch (err) {
    showLoading(false);
    showToast(err instanceof Error ? err.message : 'Registration failed', 'error');
  }
}

async function onVerifyOTP(e: Event): Promise<void> {
  e.preventDefault();
  const code = [...document.querySelectorAll<HTMLInputElement>('#otpForm .otp-box')]
    .map((b) => b.value)
    .join('');
  if (code.length < 6) {
    showToast('Please enter all 6 digits', 'warning');
    return;
  }
  if (!state.pendingOtpEmail) {
    showToast('Session expired, please register again.', 'error');
    navigate('register');
    return;
  }

  showLoading(true);
  try {
    const res = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/verify-otp', {
      method: 'POST',
      body: { email: state.pendingOtpEmail, code },
    });
    setAuthToken(res.token);
    await loadBootstrap();
    applySettings();
    showLoading(false);
    showToast('✅ Account verified successfully!', 'success');
    showApp();
  } catch (err) {
    showLoading(false);
    showToast(err instanceof Error ? err.message : 'Invalid OTP', 'error');
  }
}

function showForgotPassword(event?: Event): void {
  if (event) event.preventDefault();
  const step1 = document.getElementById('forgotEmailStep');
  const step2 = document.getElementById('forgotOtpStep');
  const step3 = document.getElementById('forgotPasswordStep');
  const inp = document.getElementById('forgotEmail') as HTMLInputElement | null;
  if (step1) step1.style.display = 'block';
  if (step2) step2.style.display = 'none';
  if (step3) step3.style.display = 'none';
  if (inp) inp.value = '';
  document.querySelectorAll<HTMLInputElement>('.forgot-otp-box').forEach((b) => {
    b.value = '';
    b.classList.remove('filled');
  });
  navigate('forgotPassword');
}

async function onForgotEmail(e: Event): Promise<void> {
  e.preventDefault();
  const email = (document.getElementById('forgotEmail') as HTMLInputElement).value.trim().toLowerCase();
  showLoading(true);
  try {
    const res = await apiRequest<{ demoOtp: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: { email },
    });
    showLoading(false);
    forgotUserEmail = email;
    forgotOTP = res.demoOtp;
    const emailEl = document.getElementById('forgotOtpEmail');
    const otpEl = document.getElementById('forgotDemoOtp');
    if (emailEl) emailEl.textContent = email;
    if (otpEl) otpEl.textContent = res.demoOtp;
    const s1 = document.getElementById('forgotEmailStep');
    const s2 = document.getElementById('forgotOtpStep');
    if (s1) s1.style.display = 'none';
    if (s2) s2.style.display = 'block';
    showToast('OTP generated successfully', 'success');
    document.querySelector<HTMLInputElement>('.forgot-otp-box')?.focus();
  } catch (err) {
    showLoading(false);
    showToast(err instanceof Error ? err.message : 'Unable to send OTP', 'error');
  }
}

async function onForgotOTP(e: Event): Promise<void> {
  e.preventDefault();
  const boxes = document.querySelectorAll<HTMLInputElement>('.forgot-otp-box');
  const code = [...boxes].map((box) => box.value).join('');
  if (code.length !== 6) {
    showToast('Please enter all 6 digits', 'warning');
    return;
  }
  showLoading(true);
  try {
    await apiRequest('/api/auth/verify-forgot-otp', {
      method: 'POST',
      body: { email: forgotUserEmail, code },
    });
    showLoading(false);
    forgotOTP = code;
    const s2 = document.getElementById('forgotOtpStep');
    const s3 = document.getElementById('forgotPasswordStep');
    if (s2) s2.style.display = 'none';
    if (s3) s3.style.display = 'block';
    showToast('OTP verified successfully', 'success');
  } catch (err) {
    showLoading(false);
    showToast(err instanceof Error ? err.message : 'Invalid OTP', 'error');
  }
}

async function onResetPassword(e: Event): Promise<void> {
  e.preventDefault();
  const newPassword = (document.getElementById('newPassword') as HTMLInputElement).value;
  const confirmPassword = (document.getElementById('confirmNewPassword') as HTMLInputElement).value;
  if (newPassword.length < 6) {
    showToast('Password must be at least 6 characters', 'warning');
    return;
  }
  if (newPassword !== confirmPassword) {
    showToast('Passwords do not match', 'error');
    return;
  }
  showLoading(true);
  try {
    await apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: { email: forgotUserEmail, code: forgotOTP, newPassword },
    });
    showLoading(false);
    showToast('Password reset successfully! Please login.', 'success');
    forgotOTP = '';
    forgotUserEmail = '';
    (document.getElementById('newPassword') as HTMLInputElement).value = '';
    (document.getElementById('confirmNewPassword') as HTMLInputElement).value = '';
    setTimeout(() => navigate('login'), 900);
  } catch (err) {
    showLoading(false);
    showToast(err instanceof Error ? err.message : 'Unable to reset password', 'error');
  }
}

function logout(): void {
  showConfirm(
    'Logout',
    'Are you sure you want to logout?',
    async () => {
      try {
        await apiRequest('/api/auth/logout', { method: 'POST' });
      } catch {
        // ignore
      }
      setAuthToken(null);
      state.user = null;
      const mainApp = document.getElementById('mainApp');
      if (mainApp) mainApp.style.display = 'none';
      showToast('Logged out successfully', 'info');
      navigate('login');
    },
    'info'
  );
}

function showApp(silent = false): void {
  ['loginPage', 'registerPage', 'otpPage', 'forgotPasswordPage'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  const mainApp = document.getElementById('mainApp');
  if (mainApp) mainApp.style.display = 'grid';
  if (otpTimer) clearInterval(otpTimer);
  updateProfileUI();
  populateCategories();
  updateAdminControls();
  if (!silent && state.user) {
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';
    const n = state.user.name.split(' ')[0];
    const wt = document.getElementById('welcomeText');
    if (wt) wt.textContent = `${greet}, ${n}!`;
  }
  showPage('dashboard');
  checkLibraryStatus();
  updateNotifBadge();
  if (statusInterval) clearInterval(statusInterval);
  statusInterval = setInterval(checkLibraryStatus, 60000);
}

function updateAdminControls(): void {
  const btn = document.getElementById('adminAddBookBtn');
  if (!btn) return;
  const isStaff = state.user?.role === 'admin' || state.user?.role === 'librarian';
  btn.style.display = isStaff ? 'inline-flex' : 'none';
}

function populateCategories(): void {
  const sel = document.getElementById('categoryFilter') as HTMLSelectElement | null;
  if (!sel) return;
  const existing = sel.value;
  sel.innerHTML = '<option value="">All Categories</option>';
  const cats = [...new Set(getBooks().map((b) => b.category))].sort();
  cats.forEach((c) => {
    const o = document.createElement('option');
    o.value = c;
    o.textContent = c;
    sel.appendChild(o);
  });
  sel.value = existing;
}

/* ===================== PROFILE UI ===================== */
function updateProfileUI(): void {
  const u = state.user;
  if (!u) return;
  const initials = u.name
    .split(' ')
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  ['sidebarAvatar', 'profileAvatar', 'profileAvatarMed'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.backgroundImage = u.avatar ? `url("${u.avatar}")` : '';
    el.textContent = u.avatar ? '' : initials;
  });
  const sn = document.getElementById('sidebarName');
  const se = document.getElementById('sidebarEmail');
  const sm = document.getElementById('sidebarRoleLabel');
  if (sn) sn.textContent = u.name;
  if (se) se.textContent = u.email;
  if (sm) sm.textContent = u.role === 'admin' ? 'Administrator' : u.role === 'librarian' ? 'Librarian' : 'Premium Member';
  const pid = document.getElementById('profileName');
  const pe = document.getElementById('profileEmail');
  const pp = document.getElementById('profilePhone');
  const pm = document.getElementById('profileMemberId');
  const editName = document.getElementById('editProfileName') as HTMLInputElement | null;
  const editPhone = document.getElementById('editProfilePhone') as HTMLInputElement | null;
  if (pid) pid.textContent = u.name;
  if (pe) pe.textContent = u.email;
  if (pp) pp.textContent = u.phone || '--';
  if (pm) pm.textContent = u.memberId;
  if (editName) editName.value = u.name;
  if (editPhone) editPhone.value = u.phone || '';
  const dmm = document.getElementById('dashMemberMeta');
  if (dmm) {
    dmm.innerHTML = `<span>Member ID: <strong>${escapeHtml(u.memberId)}</strong></span><span aria-hidden="true">·</span><span>14-Day Standard Loan</span><span aria-hidden="true">·</span><span>₹5/day Overdue Fee</span>`;
  }
}

/* ===================== LIBRARY STATUS (24/7) ===================== */
function checkLibraryStatus(): void {
  document.querySelectorAll('#libStatusDot, #sideLibDot, #timingDot').forEach((el) => {
    el.className = 'status-indicator';
  });
  const ls = document.getElementById('libStatusText');
  if (ls) {
    ls.innerHTML = `<span style="color:var(--success)">Open 24/7</span>`;
    ls.style.color = 'var(--success)';
  }
  const sl = document.getElementById('sideLibText');
  if (sl) sl.innerHTML = '<span style="color:var(--success);font-weight:700">Open 24/7</span>';
  const th = document.getElementById('timingHeader');
  if (th) th.textContent = 'Digital Library is Always Open';
  const ts = document.getElementById('timingSub');
  if (ts) ts.textContent = 'Open 24 Hours · 7 Days a Week — Instant catalog & reader access all year';
  const hc = document.querySelector('.lib-hours-card .hours-status');
  if (hc) hc.innerHTML = `<span class="status-indicator"></span><span style="color:var(--success);font-weight:700">Open 24/7</span>`;
  const hl = document.querySelector('.lib-hours-card .hours-list');
  if (hl) {
    hl.innerHTML = `
      <div><span>Monday – Sunday</span><span style="color:var(--success);font-weight:600">Open 24 Hours</span></div>
      <div><span>All Holidays</span><span style="color:var(--success);font-weight:600">Open 24/7</span></div>
      <div><span>Digital Loans</span><span style="color:var(--success);font-weight:600">Instant Issue</span></div>
    `;
  }
  document.querySelectorAll('.timing-row:not(.head)').forEach((r) => {
    r.classList.remove('closed-row');
    const spans = r.querySelectorAll('span');
    if (spans.length >= 3) {
      spans[1].textContent = 'Open 24 Hours';
      spans[2].innerHTML = '<span style="color:var(--success);font-weight:700"><i class="fas fa-circle-check" style="margin-right:5px"></i>Open 24/7</span>';
    }
  });
}

/* ===================== QUICK CATEGORY BROWSE ===================== */
function quickBrowseCategory(cat: string, itemType: 'book' | 'newspaper' | 'magazine' = 'book'): void {
  if (itemType === 'newspaper') {
    const sel = document.getElementById('newsCategoryFilter') as HTMLSelectElement | null;
    if (sel) sel.value = cat;
    navigate('newspapers');
    return;
  }
  if (itemType === 'magazine') {
    const sel = document.getElementById('magCategoryFilter') as HTMLSelectElement | null;
    if (sel) sel.value = cat;
    navigate('magazines');
    return;
  }
  populateCategories();
  const sel = document.getElementById('categoryFilter') as HTMLSelectElement | null;
  if (sel) {
    const hasOpt = [...sel.options].some((o) => o.value === cat);
    sel.value = hasOpt || !cat ? cat : '';
  }
  navigate('books');
}

/* ===================== DASHBOARD ===================== */
function renderDashboard(): void {
  const books = getBooks();
  const total = books.length;
  const avail = books.filter((b) => !isBorrowed(b.id) && b.availableCopies > 0).length;
  const avg = total > 0 ? (books.reduce((s, b) => s + b.rating, 0) / total).toFixed(1) : '0.0';
  const myBorrowed = Object.keys(state.borrowed).filter((k) => !state.borrowed[k].returned).length;

  const setText = (id: string, val: string | number) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  };
  setText('statTotalBooks', total);
  setText('statAvailable', avail);
  setText('statRating', avg);
  setText('statBorrowed', myBorrowed);

  const sortedByRating = [...books].sort((a, b) => b.rating - a.rating);
  const featured = sortedByRating.slice(0, 4);
  renderCardsGrid(featured, 'featuredBooks', false);

  const crIds = Object.keys(state.readingProgress).filter((k) => state.readingProgress[k].chapter > 0);
  const crList = crIds.map((id) => getItem(id)).filter((x): x is CatalogItem => Boolean(x));
  const crSec = document.getElementById('continueReadingSec');
  if (crSec) {
    if (crList.length > 0) {
      crSec.style.display = '';
      renderCardsGrid(crList.slice(0, 4), 'continueReadingGrid', true);
    } else {
      crSec.style.display = 'none';
    }
  }

  const recent = Object.entries(state.borrowed)
    .filter(([, v]) => !v.returned)
    .sort((a, b) => b[1].date.localeCompare(a[1].date))
    .slice(0, 4)
    .map(([id]) => getItem(id))
    .filter((x): x is CatalogItem => Boolean(x));
  renderCardsGrid(
    recent.length ? recent : [...books].slice(4, 8),
    'recentlyBorrowedGrid',
    false
  );

  const popular = sortedByRating.length >= 8 ? sortedByRating.slice(4, 8) : sortedByRating.slice(0, 4);
  renderCardsGrid(popular, 'popularBooksGrid', false);

  updateSideStreak();
  updateGoalCard();
  updateXPCard();
  const sb = document.getElementById('streakBadge');
  if (sb) sb.textContent = `${state.streak.current}d`;
}

function updateSideStreak(): void {
  const daysEl = document.getElementById('sideStreakDays');
  if (daysEl) daysEl.textContent = String(state.streak.current);
  const wk = document.getElementById('sideStreakWeek');
  if (!wk) return;
  const now = new Date();
  const dayMap = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  let html = '';
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const done = state.streak.readingDays[k] ? 1 : 0;
    html += `<div class="swd ${done ? 'done' : ''}">${dayMap[d.getDay()]}</div>`;
  }
  wk.innerHTML = html;
}

function updateGoalCard(): void {
  const goal = state.streak.dailyGoal || 30;
  const min = state.streak.todayMinutes || 0;
  const pct = Math.min(100, Math.round((min / goal) * 100));
  const circ = 2 * Math.PI * 52;
  ['goalProgress', 'goalProgress2'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.strokeDashoffset = String(circ - (circ * pct) / 100);
  });
  const gm1 = document.getElementById('goalMin');
  const gt1 = document.getElementById('goalText');
  const gm2 = document.getElementById('goalMin2');
  const gt2 = document.getElementById('goalText2');
  const gs = document.getElementById('goalSelect') as HTMLSelectElement | null;
  if (gm1) gm1.textContent = String(min);
  if (gt1) gt1.textContent = `of ${goal} min goal`;
  if (gm2) gm2.textContent = String(min);
  if (gt2) gt2.textContent = `of ${goal} min goal`;
  if (gs) gs.value = String(goal);
}

function updateXPCard(): void {
  const xp = state.streak.xp || 0;
  const level = Math.floor(xp / 500) + 1;
  const cur = xp % 500;
  const pct = cur / 5;
  ['xpTotal', 'xpTotal2'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = `${xp} XP`;
  });
  ['xpFill', 'xpFill2'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.width = `${pct}%`;
  });
  ['xpLevel', 'xpLevel2'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(level);
  });
  ['xpNext', 'xpNext2'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(500 - cur);
  });
}

/* ===================== BORROW / FAV / WISHLIST ===================== */
async function toggleBorrow(id: string, customDays = 14): Promise<void> {
  const it = getItem(id);
  try {
    if (isBorrowed(id)) {
      const res = await apiRequest<{ fine: number; availableCopies: number }>('/api/library/return', {
        method: 'POST',
        body: { book_id: id },
      });
      await loadBootstrap();
      showToast(`"${it?.title || 'Book'}" returned successfully`, 'success');
      if (res.fine > 0) {
        showToast(`Overdue fine recorded: ₹${res.fine}`, 'warning');
      }
    } else {
      const days = Math.max(1, Math.min(60, Math.round(customDays || 14)));
      await apiRequest('/api/library/issue', {
        method: 'POST',
        body: { book_id: id, days },
      });
      await loadBootstrap();
      showToast(`"${it?.title || 'Book'}" borrowed! Due in ${days} days`, 'success');
    }
    updateNotifBadge();
    refreshCurrent();
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Unable to update borrowing', 'error');
  }
}

async function borrowWithDuration(id: string): Promise<void> {
  const sel = document.getElementById('modalLoanDays') as HTMLSelectElement | null;
  const days = Math.max(1, Math.min(60, Number(sel?.value || 14)));
  await toggleBorrow(id, days);
  closeBookModal();
}

async function toggleFavorite(id: string): Promise<void> {
  try {
    const res = await apiRequest<{ favorite: boolean; message: string }>('/api/favorites/toggle', {
      method: 'POST',
      body: { book_id: id },
    });
    if (res.favorite) state.favorites[id] = true;
    else delete state.favorites[id];
    showToast(res.message || 'Updated favorites', res.favorite ? 'success' : 'info');
    await refreshNotifications();
    refreshCurrent();
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Unable to update favorite', 'error');
  }
}

async function toggleWishlist(id: string): Promise<void> {
  try {
    const res = await apiRequest<{ wishlisted: boolean; message: string }>('/api/wishlist/toggle', {
      method: 'POST',
      body: { book_id: id },
    });
    if (res.wishlisted) state.wishlist[id] = true;
    else delete state.wishlist[id];
    showToast(res.message || 'Updated wishlist', res.wishlisted ? 'success' : 'info');
    await refreshNotifications();
    refreshCurrent();
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Unable to update wishlist', 'error');
  }
}

function refreshCurrent(): void {
  const active = document.querySelector<HTMLElement>('.nav-item.active')?.dataset.page;
  if (active) showPage(active);
}

/* ===================== CARD RENDERING ===================== */
async function renderCardsGrid(items: CatalogItem[], targetId: string, showProgress = false): Promise<void> {
  const target = document.getElementById(targetId);
  if (!target) return;
  if (!items.length) {
    target.innerHTML = '';
    return;
  }

  target.innerHTML = items.map((i) => cardHTML(i, showProgress)).join('');

  let updatedAny = false;
  await Promise.all(
    items.map(async (item) => {
      if (!item.coverUrl) {
        const url = await getBookCover(item);
        if (url) {
          item.coverUrl = url;
          updatedAny = true;
        }
      }
    })
  );
  if (updatedAny && document.getElementById(targetId)) {
    target.innerHTML = items.map((i) => cardHTML(i, showProgress)).join('');
  }
}

function coverContentHTML(item: CatalogItem): string {
  const icon = escapeAttr(item.coverIcon || 'fa-book');
  const fallback = `<div style="position:relative;z-index:0;width:100%;height:100%;display:flex;flex-direction:column;justify-content:space-between;padding:28px 14px 16px;text-align:left;border-left:1px solid rgba(255,255,255,.12)">
    <div style="font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:rgba(255,255,255,.72);font-weight:700;display:flex;align-items:center;justify-content:space-between;gap:6px">
      <span>${escapeHtml(item.category)}</span>
      <i class="fas ${icon}" style="opacity:.75"></i>
    </div>
    <div style="font-family:'Fraunces',Georgia,serif;font-size:16px;line-height:1.25;font-weight:700;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.35);display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">${escapeHtml(item.title)}</div>
    <div style="font-size:11px;color:rgba(255,255,255,.78);font-weight:500;padding-top:8px;border-top:1px solid rgba(255,255,255,.18);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(item.author || item.publisher || 'LibraX Edition')}</div>
  </div>`;
  if (item.coverUrl && /^https:\/\//.test(item.coverUrl)) {
    return `${fallback}<img src="${escapeAttr(item.coverUrl)}" alt="${escapeAttr(item.title)}" referrerpolicy="no-referrer" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;z-index:0;" onerror="this.remove();" />`;
  }
  return fallback;
}

function cardHTML(item: CatalogItem, showProgress: boolean): string {
  const borrowed = isBorrowed(item.id);
  const borrowInfo = state.borrowed?.[item.id];
  const dueDate = borrowInfo?.dueDate ? new Date(borrowInfo.dueDate) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = dueDate ? new Date(dueDate) : null;
  if (due) due.setHours(0, 0, 0, 0);
  const daysLeft = due ? Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) : null;

  const finePerDay = 5;
  let fineAmount = 0;
  if (borrowed && borrowInfo?.dueDate && !borrowInfo.returned && due) {
    const overdueDays = Math.max(0, Math.ceil((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)));
    fineAmount = overdueDays * finePerDay;
  }

  const fav = isFavorite(item.id);
  const wl = isWishlisted(item.id);
  const type = item.itemType === 'newspaper' ? 'Newspaper' : item.itemType === 'magazine' ? 'Magazine' : 'Book';
  const progress = state.readingProgress[item.id];
  const chapters = item.chapters || 5;
  const progPct = progress ? Math.min(100, Math.round(((progress.chapter - 1) / Math.max(1, chapters - 1)) * 100)) : 0;
  const safeId = escapeAttr(item.id);
  const availCopies = Number(item.availableCopies ?? 0);
  const totalCopies = Number(item.totalCopies ?? 1);

  return `<div class="book-card">
    <div class="book-cover ${escapeAttr(item.coverClass)}" onclick="openBookModal('${safeId}')">
      <button class="wl-btn ${wl ? 'active' : ''}" onclick="event.stopPropagation();toggleWishlist('${safeId}')" title="${wl ? 'Remove from Wishlist' : 'Add to Wishlist'}"><i class="fas fa-bookmark"></i></button>
      <button class="fav-btn ${fav ? 'active' : ''}" onclick="event.stopPropagation();toggleFavorite('${safeId}')" title="${fav ? 'Remove from Favorites' : 'Add to Favorites'}"><i class="fas fa-heart"></i></button>
      <span class="book-status-pill ${borrowed ? 'borrowed' : 'available'}">${borrowed ? 'Borrowed' : 'Available'}</span>
      ${coverContentHTML(item)}
    </div>
    <div class="book-body">
      <div class="book-title" onclick="openBookModal('${safeId}')">${escapeHtml(item.title)}</div>
      <div class="book-author">${escapeHtml(item.author || item.publisher || type)}</div>
      <div class="book-meta-line">
        <span>${escapeHtml(item.category)}</span>
        <span aria-hidden="true">·</span>
        <span class="book-meta-rating"><i class="fas fa-star"></i>${Number(item.rating || 0).toFixed(1)}</span>
        <span aria-hidden="true">·</span>
        <span>${availCopies}/${totalCopies} copies</span>
      </div>

      ${
        borrowed && due
          ? `<div class="due-date-info">
              <i class="fas fa-calendar-alt"></i>
              <span>Due: ${due.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
              <strong>${
                daysLeft !== null && daysLeft < 0
                  ? `${Math.abs(daysLeft)} days overdue`
                  : daysLeft === 0
                    ? 'Due today'
                    : `${daysLeft} days left`
              }</strong>
            </div>`
          : ''
      }

      ${
        borrowed && fineAmount > 0
          ? `<div class="fine-info overdue">
              <i class="fas fa-exclamation-triangle"></i>
              <span>Fine</span>
              <strong>₹${fineAmount}</strong>
            </div>`
          : ''
      }

      <div class="book-actions">
        ${
          borrowed
            ? `<button class="action-return" onclick="toggleBorrow('${safeId}')"><i class="fas fa-undo"></i> Return</button>`
            : `<button class="action-borrow" onclick="toggleBorrow('${safeId}')"><i class="fas fa-hand-holding"></i> Borrow</button>`
        }
        <button class="action-read" onclick="openReader('${safeId}')"><i class="fas fa-book-open"></i> Read</button>
      </div>
    </div>
    ${
      showProgress || progPct > 0
        ? `<div class="book-progress">
            <div class="book-progress-top"><span>${progPct > 0 ? 'Reading' : 'Not Started'}</span><span>${progPct}%</span></div>
            <div class="book-progress-bar"><div class="book-progress-fill" style="width:${progPct}%"></div></div>
          </div>`
        : ''
    }
  </div>`;
}

/* ===================== CATALOG PAGES ===================== */
function renderBooks(): void {
  const cf = (document.getElementById('categoryFilter') as HTMLSelectElement | null)?.value || '';
  const sf = (document.getElementById('statusFilter') as HTMLSelectElement | null)?.value || '';
  const so = (document.getElementById('sortFilter') as HTMLSelectElement | null)?.value || 'rating';
  const q = (
    (document.getElementById('bookSearch') as HTMLInputElement | null)?.value ||
    (document.getElementById('globalSearch') as HTMLInputElement | null)?.value ||
    ''
  )
    .trim()
    .toLowerCase();

  let items = [...getBooks()];
  if (cf) items = items.filter((b) => b.category === cf);
  if (sf === 'available') items = items.filter((b) => !isBorrowed(b.id) && b.availableCopies > 0);
  if (sf === 'borrowed') items = items.filter((b) => isBorrowed(b.id));
  if (q) items = items.filter((b) => `${b.title} ${b.author || ''} ${b.category} ${b.year || ''}`.toLowerCase().includes(q));
  if (so === 'rating') items.sort((a, b) => b.rating - a.rating);
  if (so === 'title-az') items.sort((a, b) => a.title.localeCompare(b.title));
  if (so === 'title-za') items.sort((a, b) => b.title.localeCompare(a.title));

  const countEl = document.getElementById('booksCount');
  if (countEl) countEl.textContent = String(items.length);
  renderCardsGrid(items, 'booksGrid', true);
  const empty = document.getElementById('booksEmpty');
  if (empty) empty.style.display = items.length ? 'none' : 'flex';
}

function renderNewspapers(): void {
  const cf = (document.getElementById('newsCategoryFilter') as HTMLSelectElement | null)?.value || '';
  const so = (document.getElementById('newsSortFilter') as HTMLSelectElement | null)?.value || 'rating';
  const q = (
    (document.getElementById('newsSearch') as HTMLInputElement | null)?.value ||
    (document.getElementById('globalSearch') as HTMLInputElement | null)?.value ||
    ''
  )
    .trim()
    .toLowerCase();

  let items = [...getNewspapers()];
  if (cf) items = items.filter((n) => n.category === cf);
  if (q) items = items.filter((n) => `${n.title} ${n.category} ${n.publisher || ''}`.toLowerCase().includes(q));
  if (so === 'rating') items.sort((a, b) => b.rating - a.rating);
  if (so === 'title-az') items.sort((a, b) => a.title.localeCompare(b.title));
  if (so === 'title-za') items.sort((a, b) => b.title.localeCompare(a.title));

  const countEl = document.getElementById('newspapersCount');
  if (countEl) countEl.textContent = String(items.length);
  renderCardsGrid(items, 'newspapersGrid', false);
  const empty = document.getElementById('newspapersEmpty');
  if (empty) empty.style.display = items.length ? 'none' : 'flex';
}

function renderMagazines(): void {
  const cf = (document.getElementById('magCategoryFilter') as HTMLSelectElement | null)?.value || '';
  const so = (document.getElementById('magSortFilter') as HTMLSelectElement | null)?.value || 'rating';
  const q = (
    (document.getElementById('magSearch') as HTMLInputElement | null)?.value ||
    (document.getElementById('globalSearch') as HTMLInputElement | null)?.value ||
    ''
  )
    .trim()
    .toLowerCase();

  let items = [...getMagazines()];
  if (cf) items = items.filter((m) => m.category === cf);
  if (q) items = items.filter((m) => `${m.title} ${m.category} ${m.publisher || ''}`.toLowerCase().includes(q));
  if (so === 'rating') items.sort((a, b) => b.rating - a.rating);
  if (so === 'title-az') items.sort((a, b) => a.title.localeCompare(b.title));
  if (so === 'title-za') items.sort((a, b) => b.title.localeCompare(a.title));

  const countEl = document.getElementById('magazinesCount');
  if (countEl) countEl.textContent = String(items.length);
  renderCardsGrid(items, 'magazinesGrid', false);
  const empty = document.getElementById('magazinesEmpty');
  if (empty) empty.style.display = items.length ? 'none' : 'flex';
}

/* ===================== MY LIBRARY / FAVORITES / WISHLIST / HISTORY ===================== */
function switchLibTab(btn: HTMLElement): void {
  document.querySelectorAll('#page-mylibrary .tab-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  currentLibTab = btn.dataset.tab || 'borrowed';
  renderMyLibrary(currentLibTab);
}

function renderMyLibrary(tab: string): void {
  currentLibTab = tab;
  let items: CatalogItem[] = [];
  if (tab === 'borrowed') {
    items = Object.entries(state.borrowed)
      .filter(([, v]) => !v.returned)
      .map(([id]) => getItem(id))
      .filter((x): x is CatalogItem => Boolean(x));
  }
  if (tab === 'reading') {
    items = Object.keys(state.readingProgress)
      .filter((k) => state.readingProgress[k].chapter > 0)
      .map((id) => getItem(id))
      .filter((x): x is CatalogItem => Boolean(x));
  }
  if (tab === 'completed') {
    items = Object.keys(state.readingProgress)
      .filter((id) => {
        const p = state.readingProgress[id];
        const it = getItem(id);
        return it && (p.completed || p.chapter >= it.chapters);
      })
      .map((id) => getItem(id))
      .filter((x): x is CatalogItem => Boolean(x));
  }
  if (tab === 'favorites') {
    items = Object.keys(state.favorites)
      .map((id) => getItem(id))
      .filter((x): x is CatalogItem => Boolean(x));
  }
  if (tab === 'wishlist') {
    items = Object.keys(state.wishlist)
      .map((id) => getItem(id))
      .filter((x): x is CatalogItem => Boolean(x));
  }
  renderCardsGrid(items, 'myLibraryGrid', true);
  const empty = document.getElementById('myLibraryEmpty');
  const emptyMsgs: Record<string, [string, string, string]> = {
    borrowed: ['fa-layer-group', 'Empty Shelf', 'Start borrowing books to build your library!'],
    reading: ['fa-book-open-reader', 'Nothing In Progress', 'Open a book to start reading — your progress will show here!'],
    completed: ['fa-check-circle', 'No Completed Books', 'Finish at least one book to see it here!'],
    favorites: ['fa-heart', 'No Favorites Yet', 'Click the heart icon on any book to save it here.'],
    wishlist: ['fa-bookmark', 'Wishlist is Empty', 'Explore the library and save items you want to read later!'],
  };
  const m = emptyMsgs[tab] || emptyMsgs.borrowed;
  if (empty) {
    empty.innerHTML = `<i class="fas ${m[0]}"></i><h3>${m[1]}</h3><p>${m[2]}</p>`;
    empty.style.display = items.length ? 'none' : 'flex';
  }
}

function renderFavorites(): void {
  const items = Object.keys(state.favorites)
    .map((id) => getItem(id))
    .filter((x): x is CatalogItem => Boolean(x));
  renderCardsGrid(items, 'favoritesGrid', true);
  const empty = document.getElementById('favoritesEmpty');
  if (empty) empty.style.display = items.length ? 'none' : 'flex';
}

function renderWishlist(): void {
  const items = Object.keys(state.wishlist)
    .map((id) => getItem(id))
    .filter((x): x is CatalogItem => Boolean(x));
  renderCardsGrid(items, 'wishlistGrid', true);
  const empty = document.getElementById('wishlistEmpty');
  if (empty) empty.style.display = items.length ? 'none' : 'flex';
}

function renderHistory(): void {
  const hist = [...state.readingHistory].sort((a, b) => b.date.localeCompare(a.date));
  const target = document.getElementById('historyList');
  const empty = document.getElementById('historyEmpty');
  if (!target || !empty) return;
  if (hist.length === 0) {
    target.innerHTML = '';
    empty.style.display = 'flex';
    return;
  }
  empty.style.display = 'none';
  target.innerHTML = hist
    .map((h) => {
      const it = getItem(h.id);
      const c = it?.coverClass || 'c1';
      const initials = (h.title || '?')
        .split(' ')
        .map((s) => s[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
      return `<div class="history-item" ${it ? `onclick="openBookModal('${escapeAttr(it.id)}')" style="cursor:pointer"` : ''}>
        <div class="history-thumb ${escapeAttr(c)}">${escapeHtml(initials)}</div>
        <div class="history-info">
          <div class="history-title">${escapeHtml(h.title)}</div>
          <div class="history-type">${escapeHtml(h.type || 'Book')} • Read ${escapeHtml(fmtDate(h.date))}</div>
        </div>
        <div class="history-meta">
          <div class="history-date">${escapeHtml(fmtDate(h.date))}</div>
          <div class="history-minutes"><i class="fas fa-clock"></i> ${Number(h.minutes || 0)} min</div>
        </div>
      </div>`;
    })
    .join('');
}

/* ===================== FINES ===================== */
function filterFines(filter: 'all' | 'pending' | 'paid', btn: HTMLElement): void {
  currentFineFilter = filter;
  document.querySelectorAll('#page-fines .tab-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  renderFines();
}

function renderFines(): void {
  const fines = state.fines || [];
  const totalFine = fines.reduce((s, f) => s + f.fineAmount, 0);
  const paidFine = fines.filter((f) => f.finePaid).reduce((s, f) => s + f.fineAmount, 0);
  const pendingFine = totalFine - paidFine;

  const setT = (id: string, val: string) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setT('totalFineAmount', `₹${totalFine}`);
  setT('pendingFineAmount', `₹${pendingFine}`);
  setT('paidFineAmount', `₹${paidFine}`);
  setT('fineItemCount', String(fines.length));

  const filtered = fines.filter((f) => {
    if (currentFineFilter === 'pending') return !f.finePaid && f.fineAmount > 0;
    if (currentFineFilter === 'paid') return f.finePaid;
    return true;
  });

  const list = document.getElementById('finesList');
  const empty = document.getElementById('finesEmpty');
  if (!list || !empty) return;

  if (filtered.length === 0) {
    list.innerHTML = '';
    empty.style.display = 'flex';
    return;
  }

  empty.style.display = 'none';
  list.innerHTML = filtered
    .map(
      (f) => `<div class="book-card">
      <div class="book-cover ${escapeAttr(f.coverClass)}">
        <span class="book-status-pill ${f.finePaid ? 'available' : 'borrowed'}">${f.finePaid ? 'Paid' : 'Pending'}</span>
        <div style="position:relative;z-index:0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px">
          <div style="font-family:'Fraunces',Georgia,serif;font-size:32px;font-weight:700;font-variant-numeric:tabular-nums">₹${f.fineAmount}</div>
          <div style="font-size:12.5px;line-height:1.3;opacity:.9">${escapeHtml(f.title)}</div>
        </div>
      </div>
      <div class="book-body">
        <div class="book-title">${escapeHtml(f.title)}</div>
        <div class="book-author">${escapeHtml(f.author || f.category)}</div>
        <div class="book-meta-line">
          <span>${escapeHtml(f.category)}</span>
          <span aria-hidden="true">·</span>
          <span>₹5/day rate</span>
        </div>
        <div class="due-date-info">
          <i class="fas fa-calendar-alt"></i>
          <span>Due: ${escapeHtml(fmtDate(f.dueDate))}</span>
          <strong>${f.overdueDays} days overdue</strong>
        </div>
        <div class="book-actions">
          ${
            f.finePaid
              ? `<button class="action-return" disabled><i class="fas fa-check-circle"></i> Paid</button>`
              : `<button class="action-borrow" onclick="payFine('${escapeAttr(f.borrowId)}')"><i class="fas fa-wallet"></i> Pay ₹${f.fineAmount}</button>`
          }
        </div>
      </div>
    </div>`
    )
    .join('');
}

async function payFine(borrowId: string): Promise<void> {
  try {
    const res = await apiRequest('/api/fines/pay', {
      method: 'POST',
      body: { borrowId },
    });
    await loadBootstrap();
    updateNotifBadge();
    showToast(res.message || 'Fine paid successfully!', 'success');
    renderFines();
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Unable to pay fine', 'error');
  }
}

/* ===================== SHARE ===================== */
function shareItem(id: string): void {
  const it = getItem(id);
  if (!it) return;
  const text = `Check out "${it.title}" ${it.author ? `by ${it.author}` : ''} on LibraX!`;
  if (navigator.share) {
    navigator.share({ title: it.title, text }).catch(() => {});
    showToast('Shared successfully!', 'success');
  } else {
    try {
      navigator.clipboard?.writeText(text);
      showToast('Share text copied to clipboard!', 'success');
    } catch {
      showToast(`Share ready — use the text: ${text}`, 'info', 5000);
    }
  }
  pushNotification(`Shared "${it.title}"`, 'fa-share', '', false);
}

/* ===================== BOOK MODAL ===================== */
function openBookModal(id: string): void {
  const b = getItem(id);
  if (!b) return;
  const borrowed = isBorrowed(id);
  const fav = isFavorite(id);
  const wl = isWishlisted(id);
  const type = b.itemType === 'newspaper' ? 'Newspaper' : b.itemType === 'magazine' ? 'Magazine' : 'Book';
  const subTypeLine1 = b.author
    ? `by <strong>${escapeHtml(b.author)}</strong>`
    : `Published by <strong>${escapeHtml(b.publisher || type)}</strong>`;
  const subTypeLine2 = b.date ? `${escapeHtml(b.date)}${b.issue ? ` · Issue #${b.issue}` : ''}` : '';
  const prog = state.readingProgress[id]?.chapter || 0;
  const chapters = b.chapters || 5;
  const safeId = escapeAttr(id);

  const extraStats =
    b.year && b.pages && b.language
      ? `<div class="bm-stat"><div class="bm-stat-val">${b.year}</div><div class="bm-stat-lbl">Year</div></div>
         <div class="bm-stat"><div class="bm-stat-val">${b.pages}</div><div class="bm-stat-lbl">Pages</div></div>
         <div class="bm-stat"><div class="bm-stat-val">${escapeHtml(b.language || 'EN')}</div><div class="bm-stat-lbl">Lang</div></div>`
      : `<div class="bm-stat"><div class="bm-stat-val">${escapeHtml(b.date || 'Latest')}</div><div class="bm-stat-lbl">Edition</div></div>
         <div class="bm-stat"><div class="bm-stat-val">${b.pages || 'N/A'}</div><div class="bm-stat-lbl">Pages</div></div>
         <div class="bm-stat"><div class="bm-stat-val">${b.issue || 'N/A'}</div><div class="bm-stat-lbl">Issue</div></div>`;

  const headlines =
    b.headlines && b.headlines.length
      ? `<div style="margin-bottom:16px;padding:14px;background:var(--bg);border:1px solid var(--border);border-radius:10px">
          <div style="font-size:13px;font-weight:700;margin-bottom:8px;color:var(--primary)"><i class="fas fa-newspaper" style="margin-right:6px"></i>Today's Headlines</div>
          <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:6px">
            ${b.headlines.map((h) => `<li style="font-size:13px;color:var(--text2);display:flex;gap:8px;align-items:flex-start"><i class="fas fa-angle-right" style="color:var(--primary);margin-top:3px"></i><span>${escapeHtml(h)}</span></li>`).join('')}
          </ul>
        </div>`
      : '';

  const readingTime = b.pages ? `≈ ${Math.max(2, Math.round(b.pages / 40))} hr read` : '';
  const modalBody = document.getElementById('bookModalBody');
  if (!modalBody) return;
  modalBody.innerHTML = `
    <div class="bm-cover ${escapeAttr(b.coverClass)}" style="position:relative;overflow:hidden">${coverContentHTML(b)}
      ${readingTime ? `<div style="position:absolute;bottom:12px;left:14px;z-index:2;padding:5px 10px;border-radius:8px;background:rgba(15,23,42,.72);backdrop-filter:blur(6px);font-size:11px;font-weight:600;color:#fff"><i class="fas fa-clock" style="margin-right:5px"></i>${readingTime}</div>` : ''}
    </div>
    <div class="bm-info">
      <div class="bm-title">${escapeHtml(b.title)}</div>
      <div class="bm-author">${subTypeLine1} ${subTypeLine2 ? `· ${subTypeLine2}` : ''}</div>
      <div class="bm-meta">
        <span>${escapeHtml(b.category)}</span>
        <span aria-hidden="true">·</span>
        <span class="book-meta-rating"><i class="fas fa-star"></i>${Number(b.rating || 0).toFixed(1)}</span>
        <span aria-hidden="true">·</span>
        <span>${borrowed ? 'On Loan' : `${b.availableCopies}/${b.totalCopies} copies available`}</span>
        <span aria-hidden="true">·</span>
        <span>Catalog #${escapeHtml(b.id)}</span>
      </div>
      <p class="bm-desc">${escapeHtml(b.description)}</p>
      ${headlines}
      <div class="bm-stats">
        <div class="bm-stat"><div class="bm-stat-val">${chapters}</div><div class="bm-stat-lbl">Chapters</div></div>
        <div class="bm-stat"><div class="bm-stat-val">${Math.round(b.rating * 20)}%</div><div class="bm-stat-lbl">Score</div></div>
        <div class="bm-stat"><div class="bm-stat-val">${prog}/${chapters}</div><div class="bm-stat-lbl">${prog > 0 ? 'Progress' : 'Read'}</div></div>
        ${extraStats}
      </div>
      ${
        !borrowed
          ? `<div class="modal-loan-row">
              <label for="modalLoanDays"><i class="fas fa-calendar-check" style="margin-right:6px;color:var(--primary)"></i>Loan Period</label>
              <select id="modalLoanDays" class="modal-loan-select">
                <option value="7">7 Days</option>
                <option value="14" selected>14 Days (Standard)</option>
                <option value="21">21 Days</option>
                <option value="30">30 Days</option>
              </select>
            </div>`
          : ''
      }
      <div class="bm-actions">
        ${
          borrowed
            ? `<button class="btn-danger" onclick="toggleBorrow('${safeId}');closeBookModal()"><i class="fas fa-undo"></i> Return</button>`
            : `<button class="btn-primary" onclick="borrowWithDuration('${safeId}')"><i class="fas fa-hand-holding"></i> Borrow Copy</button>`
        }
        <button class="btn-outline" onclick="openReader('${safeId}');closeBookModal()"><i class="fas fa-book-open"></i> Read Now</button>
        <button class="btn-ghost" onclick="toggleFavorite('${safeId}');closeBookModal()"><i class="fas fa-heart"></i> ${fav ? 'Favorited' : 'Favorite'}</button>
        <button class="btn-ghost" onclick="toggleWishlist('${safeId}');closeBookModal()"><i class="fas fa-bookmark"></i> ${wl ? 'Wishlisted' : 'Wishlist'}</button>
        <button class="btn-ghost" onclick="shareItem('${safeId}')"><i class="fas fa-share-alt"></i> Share</button>
      </div>
    </div>`;
  document.getElementById('bookModal')?.classList.add('show');
}

function closeBookModal(event?: MouseEvent): void {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById('bookModal')?.classList.remove('show');
}

/* ===================== ADMIN ADD BOOK MODAL ===================== */
function openAddBookModal(): void {
  document.getElementById('addBookModal')?.classList.add('show');
}
function closeAddBookModal(event?: MouseEvent): void {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById('addBookModal')?.classList.remove('show');
}

/* ===================== ONLINE READER ===================== */
function openReader(id: string): void {
  const item = getItem(id);
  if (!item) return;
  const prog = state.readingProgress[id] || { chapter: 1, minutes: 0 };
  const chapters =
    item.itemType === 'newspaper'
      ? SAMPLE_CHAPTERS_NEWS
      : item.itemType === 'magazine'
        ? SAMPLE_CHAPTERS_MAG
        : SAMPLE_CHAPTERS_BOOK;
  const maxCh = Math.min(item.chapters || chapters.length, chapters.length);

  reader = {
    item,
    chapters,
    chapter: Math.min(Math.max(prog.chapter, 1), maxCh),
    elapsed: 0,
    lastSavedMinute: 0,
  };

  const titleEl = document.getElementById('readerTitle');
  const overlay = document.getElementById('readerOverlay');
  if (titleEl) titleEl.textContent = item.title;
  if (overlay) overlay.style.display = 'flex';
  document.documentElement.setAttribute('data-reader-theme', state.settings.readerTheme);
  document.body.style.overflow = 'hidden';
  setFontSizeUI(state.settings.fontSize);
  setReaderTheme(state.settings.readerTheme, false);
  updateReaderBookmark();
  renderReaderChapter();

  if (readerInterval) clearInterval(readerInterval);
  readerInterval = setInterval(() => {
    if (!reader) return;
    reader.elapsed++;
    const m = Math.floor(reader.elapsed / 60);
    const s = reader.elapsed % 60;
    const rt = document.getElementById('readerTimer');
    if (rt) rt.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, 1000);

  pushNotification(`Now reading: "${item.title}" 📖`, 'fa-book-open', '', false);
}

async function closeReader(): Promise<void> {
  if (!reader) return;
  const currentReader = reader;
  const readMin = Math.max(1, Math.floor(currentReader.elapsed / 60));
  const id = currentReader.item.id;
  const chapter = currentReader.chapter;

  if (readerInterval) clearInterval(readerInterval);
  readerInterval = null;
  reader = null;
  const overlay = document.getElementById('readerOverlay');
  if (overlay) overlay.style.display = 'none';
  document.getElementById('readerSettingsPanel')?.classList.remove('show');
  document.body.style.overflow = '';

  try {
    const res = await apiRequest<{ streak: StreakState }>('/api/reading/progress', {
      method: 'POST',
      body: { itemCode: id, chapter, minutesAdded: readMin },
    });
    if (res.streak) state.streak = { ...DEFAULT_STREAK, ...res.streak };
    await loadBootstrap();
    updateNotifBadge();
  } catch {
    // ignore transient save error
  }
  refreshCurrent();
}

function renderReaderChapter(): void {
  if (!reader) return;
  const chap = reader.chapters[reader.chapter - 1] || SAMPLE_CHAPTERS_BOOK[0];
  const inner = document.getElementById('readerInner');
  if (inner) {
    inner.innerHTML = `<h2 class="reader-chapter-title">${escapeHtml(chap.title)}</h2><div class="reader-text">${chap.content
      .split('\n\n')
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join('')}</div>`;
  }
  const cNum = document.getElementById('readerChapNum');
  const cTot = document.getElementById('readerChapTotal');
  if (cNum) cNum.textContent = String(reader.chapter);
  if (cTot) cTot.textContent = String(reader.chapters.length);
  const pct = Math.round(((reader.chapter - 1) / Math.max(1, reader.chapters.length - 1)) * 100);
  const pFill = document.getElementById('readerProgressFill');
  const pTxt = document.getElementById('readerProgressText');
  if (pFill) pFill.style.width = `${pct}%`;
  if (pTxt) pTxt.textContent = `${pct}%`;
  setFontSizeUI(state.settings.fontSize);
  updateReaderBookmark();
  setTimeout(() => document.querySelector('.reader-content')?.scrollTo({ top: 0, behavior: 'smooth' }), 100);
}

function readerPrev(): void {
  if (reader && reader.chapter > 1) {
    reader.chapter--;
    renderReaderChapter();
  }
}

async function readerNext(): Promise<void> {
  if (!reader) return;
  if (reader.chapter < reader.chapters.length) {
    reader.chapter++;
    renderReaderChapter();
  } else {
    try {
      const res = await apiRequest<{ alreadyCompleted: boolean; xp: number }>('/api/reading/complete', {
        method: 'POST',
        body: { itemCode: reader.item.id, chapters: reader.chapters.length },
      });
      state.streak.xp = res.xp;
      if (!state.readingProgress[reader.item.id]) {
        state.readingProgress[reader.item.id] = { chapter: reader.chapters.length, minutes: 0 };
      }
      state.readingProgress[reader.item.id].completed = true;
      showToast('🎉 You finished this title! Great job!', 'success');
      await refreshNotifications();
    } catch {
      showToast('🎉 You finished this title!', 'success');
    }
  }
}

function toggleReaderSettings(): void {
  document.getElementById('readerSettingsPanel')?.classList.toggle('show');
}
function changeFontSize(delta: number): void {
  const curr = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--reader-fs') || String(state.settings.fontSize),
    10
  );
  const fs = Math.max(12, Math.min(26, curr + delta));
  state.settings.fontSize = fs;
  setFontSizeUI(fs);
  saveSettingsToServer();
}
function setFontSizeUI(fs: number): void {
  document.documentElement.style.setProperty('--reader-fs', `${fs}px`);
  document.querySelector<HTMLElement>('.reader-text')?.style.setProperty('font-size', `${fs}px`);
  const l = document.getElementById('fontSizeLabel');
  if (l) l.textContent = `${fs}px`;
}
function setReaderTheme(t: 'light' | 'sepia' | 'dark', write = true): void {
  document.documentElement.setAttribute('data-reader-theme', t);
  if (write) {
    state.settings.readerTheme = t;
    const s = document.getElementById('setReaderTheme') as HTMLSelectElement | null;
    if (s) s.value = t;
    saveSettingsToServer();
  }
}
function updateReaderBookmark(): void {
  if (!reader) return;
  const prog = state.readingProgress[reader.item.id] || {};
  const marked = prog.bookmark === reader.chapter;
  const btn = document.getElementById('readerBookmarkBtn');
  if (!btn) return;
  btn.innerHTML = marked
    ? '<i class="fas fa-bookmark" style="color:var(--primary)"></i>'
    : '<i class="far fa-bookmark"></i>';
}
async function toggleReaderBookmark(): Promise<void> {
  if (!reader) return;
  const id = reader.item.id;
  try {
    const res = await apiRequest<{ bookmarkChapter: number | null; message: string }>('/api/reading/bookmark', {
      method: 'POST',
      body: { itemCode: id, chapter: reader.chapter },
    });
    if (!state.readingProgress[id]) state.readingProgress[id] = { chapter: reader.chapter, minutes: 0 };
    state.readingProgress[id].bookmark = res.bookmarkChapter ?? undefined;
    showToast(res.message, res.bookmarkChapter ? 'success' : 'info');
    updateReaderBookmark();
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Unable to save bookmark', 'error');
  }
}

/* ===================== STREAK / TIMING / SETTINGS / PROFILE ===================== */
function renderStreak(): void {
  const setT = (id: string, v: string | number) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(v);
  };
  setT('heroStreak', state.streak.current);
  setT('heroLongest', state.streak.longest);
  setT('heroReadDays', Object.keys(state.streak.readingDays || {}).length);
  setT('heroReadMin', state.streak.totalMinutes || 0);
  setT('heroLastDate', fmtDate(state.streak.lastDate || '--'));
  renderCalendar();
  renderAchievements();
  updateGoalCard();
  updateXPCard();
  setT('streakBadge', `🔥${state.streak.current}`);
}

function renderCalendar(): void {
  const cal = document.getElementById('streakCalendar');
  if (!cal) return;
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const first = new Date(y, m, 1);
  const startDay = first.getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = todayStr();
  const labels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  let html = labels.map((l) => `<div class="cal-head">${l}</div>`).join('');
  for (let i = 0; i < startDay; i++) html += `<div class="cal-day other"></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const k = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const done = Boolean(state.streak.readingDays[k]);
    const isToday = k === today;
    html += `<div class="cal-day ${done ? 'done' : ''} ${isToday ? 'today' : ''}" title="${k}${done ? ` • ${state.streak.readingDays[k]} min` : ''}">${d}</div>`;
  }
  cal.innerHTML = html;
}

function renderAchievements(): void {
  const grid = document.getElementById('achievementsGrid');
  if (!grid) return;
  grid.innerHTML = ACHIEVEMENTS.map((a) => {
    const unlocked = Boolean(state.streak.unlockedAch[a.id]) || state.streak.longest >= a.days;
    return `<div class="achievement ${unlocked ? 'unlocked' : ''}" title="${escapeAttr(a.desc)}">
      <div class="ach-icon">${a.icon}</div>
      <div class="ach-name">${escapeHtml(a.name)}</div>
      <div class="ach-desc">${a.days} days</div>
    </div>`;
  }).join('');
  const count = ACHIEVEMENTS.filter(
    (a) => Boolean(state.streak.unlockedAch[a.id]) || state.streak.longest >= a.days
  ).length;
  const achEl = document.getElementById('achCount');
  if (achEl) achEl.textContent = `${count}/${ACHIEVEMENTS.length}`;
}

function renderTiming(): void {
  checkLibraryStatus();
}
function renderSettings(): void {
  applySettings();
}
function renderProfile(): void {
  updateProfileUI();
  const myB = Object.keys(state.borrowed).filter((k) => !state.borrowed[k].returned).length;
  const myF = Object.keys(state.favorites).length;
  const setT = (id: string, v: string | number) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(v);
  };
  setT('psBorrowed', myB);
  setT('psFavs', myF);
  setT('psStreak', state.streak.current);
  setT('psXP', state.streak.xp);
}

/* ===================== DEMO & RESET CONTROLS ===================== */
async function demoAddStreak7(): Promise<void> {
  try {
    const res = await apiRequest<{ streak: StreakState }>('/api/streak/demo', {
      method: 'POST',
      body: { action: 'streak7' },
    });
    if (res.streak) state.streak = { ...DEFAULT_STREAK, ...res.streak };
    await refreshNotifications();
    showToast('🔥 7-Day Streak activated!', 'success');
    refreshCurrent();
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Unable to update streak', 'error');
  }
}

async function demoAddToday(): Promise<void> {
  try {
    const res = await apiRequest<{ streak: StreakState }>('/api/streak/demo', {
      method: 'POST',
      body: { action: 'today' },
    });
    if (res.streak) state.streak = { ...DEFAULT_STREAK, ...res.streak };
    await refreshNotifications();
    showToast('✅ Today marked as reading complete!', 'success');
    refreshCurrent();
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Unable to mark today complete', 'error');
  }
}

async function demoResetStreak(): Promise<void> {
  try {
    const res = await apiRequest<{ streak: StreakState }>('/api/streak/demo', {
      method: 'POST',
      body: { action: 'reset' },
    });
    if (res.streak) state.streak = { ...DEFAULT_STREAK, ...res.streak };
    showToast('Streak reset', 'info');
    refreshCurrent();
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Unable to reset streak', 'error');
  }
}

function demoShowOTP(): void {
  if (lastDemoOtp) {
    showToast(`Last Demo OTP: ${lastDemoOtp}`, 'info', 5000);
  } else {
    showToast('Demo OTPs are generated fresh on registration or password reset.', 'info', 4000);
  }
}

function confirmResetAll(): void {
  showConfirm(
    'Reset All Data',
    'This will reset your personal borrowed books, streak, favorites, wishlist, reading history, and settings in MongoDB. This cannot be undone.',
    async () => {
      await apiRequest('/api/settings/reset-all', { method: 'POST' });
      await loadBootstrap();
      applySettings();
      showToast('💥 Personal data reset in MongoDB!', 'success');
      refreshCurrent();
    },
    'danger',
    true
  );
}

/* ===================== EVENT SETUP & INITIALIZATION ===================== */
function setupNav(): void {
  document.querySelectorAll<HTMLElement>('.nav-item').forEach((n) => {
    n.addEventListener('click', (e) => {
      e.preventDefault();
      if (n.dataset.page) showPage(n.dataset.page);
    });
  });
}

function setupForms(): void {
  document.getElementById('loginForm')?.addEventListener('submit', onLogin);
  document.getElementById('registerForm')?.addEventListener('submit', onRegister);
  document.getElementById('otpForm')?.addEventListener('submit', onVerifyOTP);
  document.getElementById('forgotEmailForm')?.addEventListener('submit', onForgotEmail);
  document.getElementById('forgotOtpForm')?.addEventListener('submit', onForgotOTP);
  document.getElementById('resetPasswordForm')?.addEventListener('submit', onResetPassword);

  document.getElementById('profileEditForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = (document.getElementById('editProfileName') as HTMLInputElement).value.trim();
    const phone = (document.getElementById('editProfilePhone') as HTMLInputElement).value.trim();
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/profile/update', {
        method: 'POST',
        body: { name, phone },
      });
      state.user = res.user;
      updateProfileUI();
      showToast('Profile saved to MongoDB!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update profile', 'error');
    }
  });

  document.getElementById('addBookForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = (document.getElementById('addBookTitle') as HTMLInputElement).value.trim();
    const author = (document.getElementById('addBookAuthor') as HTMLInputElement).value.trim();
    const category = (document.getElementById('addBookCategory') as HTMLInputElement).value.trim();
    const pages = Number((document.getElementById('addBookPages') as HTMLInputElement).value || 220);
    const year = Number((document.getElementById('addBookYear') as HTMLInputElement).value || 2026);
    const copies = Number((document.getElementById('addBookCopies') as HTMLInputElement).value || 5);
    const description = (document.getElementById('addBookDesc') as HTMLTextAreaElement).value.trim();
    try {
      await apiRequest('/api/books/add', {
        method: 'POST',
        body: { title, author, category, pages, year, copies, description, itemType: 'book' },
      });
      await loadBootstrap();
      populateCategories();
      closeAddBookModal();
      (document.getElementById('addBookForm') as HTMLFormElement).reset();
      showToast('Book added to MongoDB catalog!', 'success');
      renderBooks();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to add book', 'error');
    }
  });
}

function setupOTP(): void {
  const setupGroup = (selector: string) => {
    const boxes = document.querySelectorAll<HTMLInputElement>(selector);
    boxes.forEach((b, i) => {
      b.addEventListener('input', () => {
        b.value = b.value.replace(/\D/g, '').slice(0, 1);
        if (b.value) {
          b.classList.add('filled');
          if (i < boxes.length - 1) boxes[i + 1].focus();
        } else {
          b.classList.remove('filled');
        }
      });
      b.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !b.value && i > 0) {
          boxes[i - 1].focus();
          boxes[i - 1].value = '';
          boxes[i - 1].classList.remove('filled');
        }
        if (e.key === 'ArrowLeft' && i > 0) boxes[i - 1].focus();
        if (e.key === 'ArrowRight' && i < boxes.length - 1) boxes[i + 1].focus();
      });
    });
    if (boxes[0]) {
      boxes[0].addEventListener('paste', (e) => {
        e.preventDefault();
        const data = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
        [...data].forEach((c, idx) => {
          if (boxes[idx]) {
            boxes[idx].value = c;
            boxes[idx].classList.add('filled');
          }
        });
        if (data.length === 6) boxes[5]?.blur();
      });
    }
  };
  setupGroup('#otpForm .otp-box');
  setupGroup('#forgotOtpForm .forgot-otp-box');
}

function setupAvatar(): void {
  document.getElementById('avatarInput')?.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0];
    if (!f) return;
    if (f.size > 1_200_000) {
      showToast('Image too large (max 1.2MB)', 'warning');
      return;
    }
    const r = new FileReader();
    r.onload = async () => {
      const avatar = typeof r.result === 'string' ? r.result : null;
      if (!avatar) return;
      try {
        const res = await apiRequest<{ user: UserProfile }>('/api/profile/avatar', {
          method: 'POST',
          body: { avatar },
        });
        state.user = res.user;
        updateProfileUI();
        showToast('Profile picture saved to MongoDB!', 'success');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to update avatar', 'error');
      }
    };
    r.readAsDataURL(f);
  });
}

function setupGoalSelect(): void {
  document.getElementById('goalSelect')?.addEventListener('change', async (e) => {
    const dailyGoal = parseInt((e.target as HTMLSelectElement).value, 10);
    try {
      await apiRequest('/api/streak/goal', {
        method: 'POST',
        body: { dailyGoal },
      });
      state.streak.dailyGoal = dailyGoal;
      renderStreak();
      renderDashboard();
      showToast('Daily reading goal updated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update goal', 'error');
    }
  });
}

function setupFilters(): void {
  ['categoryFilter', 'statusFilter', 'sortFilter'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', renderBooks);
  });
  document.getElementById('bookSearch')?.addEventListener('input', renderBooks);
  document.getElementById('globalSearch')?.addEventListener('input', () => {
    const active = document.querySelector<HTMLElement>('.nav-item.active')?.dataset.page;
    if (active === 'books') renderBooks();
    else if (active === 'newspapers') renderNewspapers();
    else if (active === 'magazines') renderMagazines();
  });
  document.getElementById('globalSearch')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = ((e.target as HTMLInputElement).value || '').trim().toLowerCase();
      if (!q) return;
      const book = getBooks().find((b) => `${b.title} ${b.author || ''}`.toLowerCase().includes(q));
      if (book) {
        showPage('books');
        setTimeout(() => openBookModal(book.id), 300);
        return;
      }
      const mag = getMagazines().find((m) => m.title.toLowerCase().includes(q));
      if (mag) {
        showPage('magazines');
        return;
      }
      const news = getNewspapers().find((n) => n.title.toLowerCase().includes(q));
      if (news) {
        showPage('newspapers');
        return;
      }
      showToast('No exact match — showing all results', 'info');
    }
  });
  ['newsCategoryFilter', 'newsSortFilter'].forEach((id) =>
    document.getElementById(id)?.addEventListener('change', renderNewspapers)
  );
  document.getElementById('newsSearch')?.addEventListener('input', renderNewspapers);
  ['magCategoryFilter', 'magSortFilter'].forEach((id) =>
    document.getElementById(id)?.addEventListener('change', renderMagazines)
  );
  document.getElementById('magSearch')?.addEventListener('input', renderMagazines);
}

function setupSettingsInputs(): void {
  ['setEmail', 'setSms', 'setDark', 'setFont', 'setReaderTheme'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', () => {
      state.settings = {
        notifEmail: (document.getElementById('setEmail') as HTMLInputElement).checked,
        notifSms: (document.getElementById('setSms') as HTMLInputElement).checked,
        darkMode: (document.getElementById('setDark') as HTMLInputElement).checked,
        fontSize: parseInt((document.getElementById('setFont') as HTMLSelectElement).value, 10),
        readerTheme: (document.getElementById('setReaderTheme') as HTMLSelectElement).value as
          | 'light'
          | 'sepia'
          | 'dark',
        rememberLogin: state.settings.rememberLogin,
      };
      applySettings();
      saveSettingsToServer();
    });
  });
}

function setupGlobalNotifListener(): void {
  document.addEventListener('click', (e) => {
    const wrapper = document.querySelector('.notif-wrapper');
    const dd = document.getElementById('notifDropdown');
    if (wrapper && dd && !wrapper.contains(e.target as Node)) {
      dd.classList.remove('show');
    }
  });
}

function exposeWindowHandlers(): void {
  const w = window as unknown as Record<string, unknown>;
  w.navigate = navigate;
  w.togglePassword = togglePassword;
  w.checkStrength = checkStrength;
  w.showForgotPassword = showForgotPassword;
  w.resendOtp = resendOtp;
  w.toggleSidebar = toggleSidebar;
  w.toggleMobileSearch = toggleMobileSearch;
  w.toggleDarkMode = toggleDarkMode;
  w.toggleNotifDropdown = toggleNotifDropdown;
  w.clearAllNotifs = clearAllNotifs;
  w.markNotifRead = markNotifRead;
  w.switchLibTab = switchLibTab;
  w.filterFines = filterFines;
  w.payFine = payFine;
  w.demoAddStreak7 = demoAddStreak7;
  w.demoAddToday = demoAddToday;
  w.demoResetStreak = demoResetStreak;
  w.demoShowOTP = demoShowOTP;
  w.confirmResetAll = confirmResetAll;
  w.closeBookModal = closeBookModal;
  w.openBookModal = openBookModal;
  w.openAddBookModal = openAddBookModal;
  w.closeAddBookModal = closeAddBookModal;
  w.openReader = openReader;
  w.closeReader = closeReader;
  w.toggleReaderBookmark = toggleReaderBookmark;
  w.toggleReaderSettings = toggleReaderSettings;
  w.changeFontSize = changeFontSize;
  w.setReaderTheme = setReaderTheme;
  w.readerPrev = readerPrev;
  w.readerNext = readerNext;
  w.closeConfirmModal = closeConfirmModal;
  w.logout = logout;
  w.toggleBorrow = toggleBorrow;
  w.borrowWithDuration = borrowWithDuration;
  w.quickBrowseCategory = quickBrowseCategory;
  w.toggleFavorite = toggleFavorite;
  w.toggleWishlist = toggleWishlist;
  w.shareItem = shareItem;
}

export {
  navigate,
  quickBrowseCategory,
  borrowWithDuration,
  togglePassword,
  checkStrength,
  showForgotPassword,
  resendOtp,
  toggleSidebar,
  toggleMobileSearch,
  toggleDarkMode,
  toggleNotifDropdown,
  clearAllNotifs,
  switchLibTab,
  filterFines,
  demoAddStreak7,
  demoAddToday,
  demoResetStreak,
  demoShowOTP,
  confirmResetAll,
  closeBookModal,
  openAddBookModal,
  closeAddBookModal,
  closeReader,
  toggleReaderBookmark,
  toggleReaderSettings,
  changeFontSize,
  setReaderTheme,
  readerPrev,
  readerNext,
  closeConfirmModal,
  logout,
};

export async function initLibraX(): Promise<void> {
  if (initialized) return;
  initialized = true;
  exposeWindowHandlers();
  applySettings();
  setupNav();
  setupForms();
  setupFilters();
  setupOTP();
  setupAvatar();
  setupGoalSelect();
  setupSettingsInputs();
  setupGlobalNotifListener();

  try {
    const health = await fetch('/api/health').then((r) => r.json()).catch(() => null);
    if (health && !health.configured) {
      showToast('MongoDB Atlas URI not configured yet. Add MONGODB_URI in Secrets.', 'warning', 6000);
    } else if (health && health.configured && !health.connected && health.error) {
      showToast(String(health.error), 'warning', 7000);
    }
    const sess = await apiRequest<{ authenticated: boolean; user: UserProfile | null }>('/api/auth/check-session');
    if (sess.authenticated && sess.user) {
      await loadBootstrap();
      applySettings();
      showApp(true);
      return;
    }
  } catch {
    // Fall back to login view
  }
  navigate('login');
}
