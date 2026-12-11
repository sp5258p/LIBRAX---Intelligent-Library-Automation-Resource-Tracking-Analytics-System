import { useEffect } from 'react';
import {
  changeFontSize,
  checkStrength,
  clearAllNotifs,
  closeAddBookModal,
  closeBookModal,
  closeConfirmModal,
  closeReader,
  confirmResetAll,
  demoAddStreak7,
  demoAddToday,
  demoResetStreak,
  demoShowOTP,
  filterFines,
  initLibraX,
  logout,
  navigate,
  openAddBookModal,
  quickBrowseCategory,
  readerNext,
  readerPrev,
  resendOtp,
  setReaderTheme,
  showForgotPassword,
  switchLibTab,
  toggleDarkMode,
  toggleMobileSearch,
  toggleNotifDropdown,
  togglePassword,
  toggleReaderBookmark,
  toggleReaderSettings,
  toggleSidebar,
} from './librax/controller.ts';

export default function App() {
  useEffect(() => {
    void initLibraX();
  }, []);

  return (
    <>
      <div id="toastContainer"></div>

      {/* ===================== LOGIN PAGE ===================== */}
      <div id="loginPage" className="auth-page">
        <div className="auth-container">
          <div className="auth-left">
            <img
              className="auth-backdrop-img"
              src="/src/assets/images/librax_library_backdrop_1796990361639.jpg"
              alt="LibraX architectural reading room"
              referrerPolicy="no-referrer"
            />
            <div className="auth-brand-head">
              <div className="brand-logo">
                <i className="fas fa-book-open"></i>
              </div>
              <h1 className="auth-display-title">LibraX</h1>
              <p className="tagline">Your Intelligent Digital Library &amp; Reading Studio</p>
            </div>

            <div className="auth-features">
              <div className="feature-item">
                <span className="feature-icon" aria-hidden="true">
                  <i className="fas fa-book"></i>
                </span>
                <div className="feature-copy">
                  <strong>Curated Digital Catalog</strong>
                  <span>Books, newspapers, and magazines with live availability</span>
                </div>
              </div>
              <div className="feature-item">
                <span className="feature-icon" aria-hidden="true">
                  <i className="fas fa-clock"></i>
                </span>
                <div className="feature-copy">
                  <strong>Smart Borrowings &amp; Fines</strong>
                  <span>Automated due-date tracking and instant return updates</span>
                </div>
              </div>
              <div className="feature-item">
                <span className="feature-icon" aria-hidden="true">
                  <i className="fas fa-fire"></i>
                </span>
                <div className="feature-copy">
                  <strong>Reading Studio &amp; Streaks</strong>
                  <span>Interactive chapter reader, focus timer, and daily goals</span>
                </div>
              </div>
            </div>

            <div className="auth-left-meta">
              <span>88+ Curated Titles</span>
              <span aria-hidden="true">·</span>
              <span>Cloud Synced</span>
              <span aria-hidden="true">·</span>
              <span>24/7 Access</span>
            </div>
          </div>
          <div className="auth-right">
            <div className="auth-card">
              <div className="auth-card-header">
                <h2>Welcome back</h2>
                <p className="subtitle">Sign in to your LibraX account to continue your reading journey.</p>
              </div>
              <form id="loginForm">
                <div className="form-group">
                  <label htmlFor="loginEmail">Email Address</label>
                  <div className="input-with-icon">
                    <i className="fas fa-envelope"></i>
                    <input type="email" id="loginEmail" placeholder="your@email.com" required />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="loginPassword">Password</label>
                  <div className="input-with-icon">
                    <i className="fas fa-lock"></i>
                    <input type="password" id="loginPassword" placeholder="Enter your password" required />
                    <button
                      type="button"
                      className="toggle-password"
                      aria-label="Toggle password visibility"
                      onClick={(e) => togglePassword('loginPassword', e.currentTarget)}
                    >
                      <i className="fas fa-eye"></i>
                    </button>
                  </div>
                </div>
                <div className="form-row">
                  <label className="checkbox-label">
                    <input type="checkbox" id="rememberMe" />
                    <span>Remember me</span>
                  </label>
                  <a href="#" className="link-text" onClick={(e) => showForgotPassword(e.nativeEvent)}>
                    Forgot password?
                  </a>
                </div>
                <button type="submit" className="btn-primary btn-block auth-submit-btn">
                  <i className="fas fa-arrow-right-to-bracket"></i> Sign In to LibraX
                </button>
              </form>
              <div className="divider">
                <span>New to LibraX?</span>
              </div>
              <button
                type="button"
                className="btn-outline btn-block auth-secondary-btn"
                onClick={() => navigate('register')}
              >
                <i className="fas fa-user-plus"></i> Create New Account
              </button>
              <div className="demo-access-box">
                <div className="demo-access-info">
                  <span className="demo-access-title">Demo Reader Account</span>
                  <span className="demo-access-creds">demo@libra.tech · demo123</span>
                </div>
                <button
                  type="button"
                  className="demo-fill-btn"
                  onClick={() => {
                    const emailInput = document.getElementById('loginEmail') as HTMLInputElement | null;
                    const passInput = document.getElementById('loginPassword') as HTMLInputElement | null;
                    if (emailInput) emailInput.value = 'demo@libra.tech';
                    if (passInput) passInput.value = 'demo123';
                    emailInput?.focus();
                  }}
                >
                  Use Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===================== REGISTER PAGE ===================== */}
      <div id="registerPage" className="auth-page" style={{ display: 'none' }}>
        <div className="auth-container">
          <div className="auth-left">
            <img
              className="auth-backdrop-img"
              src="/src/assets/images/librax_library_backdrop_1796990361639.jpg"
              alt="LibraX architectural reading room"
              referrerPolicy="no-referrer"
            />
            <div className="auth-brand-head">
              <div className="brand-logo">
                <i className="fas fa-book-open"></i>
              </div>
              <h1 className="auth-display-title">Join LibraX</h1>
              <p className="tagline">Unlock a world of curated books, periodicals, and study streaks.</p>
            </div>
            <div className="auth-stats">
              <div className="stat-item">
                <div className="stat-num">100K+</div>
                <div className="stat-label">Readers</div>
              </div>
              <div className="stat-item">
                <div className="stat-num">50K+</div>
                <div className="stat-label">Books</div>
              </div>
              <div className="stat-item">
                <div className="stat-num">500+</div>
                <div className="stat-label">Achievements</div>
              </div>
            </div>
          </div>
          <div className="auth-right">
            <div className="auth-card">
              <h2>Create Account</h2>
              <p className="subtitle">Join our premium reading community</p>
              <form id="registerForm">
                <div className="form-group">
                  <label>Full Name</label>
                  <div className="input-with-icon">
                    <i className="fas fa-user"></i>
                    <input type="text" id="regName" placeholder="John Doe" required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <div className="input-with-icon">
                    <i className="fas fa-envelope"></i>
                    <input type="email" id="regEmail" placeholder="your@email.com" required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <div className="input-with-icon">
                    <i className="fas fa-phone"></i>
                    <input type="tel" id="regPhone" placeholder="+1 234 567 890" required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <div className="input-with-icon">
                    <i className="fas fa-lock"></i>
                    <input
                      type="password"
                      id="regPassword"
                      placeholder="Create password"
                      required
                      onInput={(e) => checkStrength(e.currentTarget.value)}
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={(e) => togglePassword('regPassword', e.currentTarget)}
                    >
                      <i className="fas fa-eye"></i>
                    </button>
                  </div>
                  <div className="strength-bar">
                    <div id="strengthFill" className="strength-fill"></div>
                  </div>
                  <p id="strengthText" className="strength-text">
                    Password strength
                  </p>
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <div className="input-with-icon">
                    <i className="fas fa-check-double"></i>
                    <input type="password" id="regConfirmPass" placeholder="Confirm password" required />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={(e) => togglePassword('regConfirmPass', e.currentTarget)}
                    >
                      <i className="fas fa-eye"></i>
                    </button>
                  </div>
                </div>
                <button type="submit" className="btn-primary btn-block">
                  <i className="fas fa-user-plus"></i> Create Account
                </button>
              </form>
              <p className="auth-switch">
                Already have an account?{' '}
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('login');
                  }}
                >
                  Sign In
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ===================== OTP PAGE ===================== */}
      <div id="otpPage" className="auth-page" style={{ display: 'none' }}>
        <div className="auth-container">
          <div className="auth-left">
            <img
              className="auth-backdrop-img"
              src="/src/assets/images/librax_library_backdrop_1796990361639.jpg"
              alt="LibraX architectural reading room"
              referrerPolicy="no-referrer"
            />
            <div className="auth-brand-head">
              <div className="brand-logo">
                <i className="fas fa-shield-alt"></i>
              </div>
              <h1 className="auth-display-title">Secure Verification</h1>
              <p className="tagline">We protect your LibraX account with OTP verification</p>
            </div>
            <div className="otp-illustration">
              <i className="fas fa-mobile-alt"></i>
              <div className="otp-bubble">
                <i className="fas fa-check-circle"></i> Secure
              </div>
            </div>
          </div>
          <div className="auth-right">
            <div className="auth-card otp-card">
              <div className="otp-success-icon">
                <i className="fas fa-envelope-open-text"></i>
              </div>
              <h2>Verify Your Account</h2>
              <p className="subtitle">We&apos;ve sent a 6-digit code to your email</p>
              <p className="otp-email" id="otpEmailDisplay">
                your@email.com
              </p>
              <div className="demo-otp-box">
                <i className="fas fa-info-circle"></i>
                Demo OTP: <span className="demo-otp-code" id="demoOtpCode"></span>
              </div>
              <form id="otpForm">
                <div className="otp-inputs">
                  <input type="text" maxLength={1} className="otp-box" data-index="0" autoComplete="off" />
                  <input type="text" maxLength={1} className="otp-box" data-index="1" autoComplete="off" />
                  <input type="text" maxLength={1} className="otp-box" data-index="2" autoComplete="off" />
                  <input type="text" maxLength={1} className="otp-box" data-index="3" autoComplete="off" />
                  <input type="text" maxLength={1} className="otp-box" data-index="4" autoComplete="off" />
                  <input type="text" maxLength={1} className="otp-box" data-index="5" autoComplete="off" />
                </div>
                <button type="submit" className="btn-primary btn-block">
                  <i className="fas fa-check-circle"></i> Verify OTP
                </button>
              </form>
              <div className="otp-resend">
                <span id="otpTimer">Resend OTP in 30s</span>
                <button type="button" id="resendBtn" className="link-text" disabled onClick={() => void resendOtp()}>
                  Resend OTP
                </button>
              </div>
              <a
                href="#"
                className="back-link"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('register');
                }}
              >
                <i className="fas fa-arrow-left"></i> Back to Register
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ===================== FORGOT PASSWORD PAGE ===================== */}
      <div id="forgotPasswordPage" className="auth-page" style={{ display: 'none' }}>
        <div className="auth-container">
          <div className="auth-left">
            <img
              className="auth-backdrop-img"
              src="/src/assets/images/librax_library_backdrop_1796990361639.jpg"
              alt="LibraX architectural reading room"
              referrerPolicy="no-referrer"
            />
            <div className="auth-brand-head">
              <div className="brand-logo">
                <i className="fas fa-key"></i>
              </div>
              <h1 className="auth-display-title">Password Recovery</h1>
              <p className="tagline">Reset your LibraX password securely</p>
            </div>
            <div className="otp-illustration">
              <i className="fas fa-lock"></i>
              <div className="otp-bubble">
                <i className="fas fa-shield-alt"></i> Secure
              </div>
            </div>
          </div>
          <div className="auth-right">
            <div className="auth-card">
              <div id="forgotEmailStep">
                <div className="otp-success-icon">
                  <i className="fas fa-unlock-alt"></i>
                </div>
                <h2>Forgot Password?</h2>
                <p className="subtitle">Enter your registered email address</p>
                <form id="forgotEmailForm">
                  <div className="form-group">
                    <label>Email Address</label>
                    <div className="input-with-icon">
                      <i className="fas fa-envelope"></i>
                      <input type="email" id="forgotEmail" placeholder="your@email.com" required />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary btn-block">
                    <i className="fas fa-paper-plane"></i> Send OTP
                  </button>
                </form>
              </div>

              <div id="forgotOtpStep" style={{ display: 'none' }}>
                <div className="otp-success-icon">
                  <i className="fas fa-shield-alt"></i>
                </div>
                <h2>Verify OTP</h2>
                <p className="subtitle">Enter the 6-digit OTP sent to</p>
                <p className="otp-email" id="forgotOtpEmail">
                  your@email.com
                </p>
                <div className="demo-otp-box">
                  <i className="fas fa-info-circle"></i>
                  Demo OTP: <span id="forgotDemoOtp"></span>
                </div>
                <form id="forgotOtpForm">
                  <div className="otp-inputs">
                    <input type="text" maxLength={1} className="forgot-otp-box otp-box" />
                    <input type="text" maxLength={1} className="forgot-otp-box otp-box" />
                    <input type="text" maxLength={1} className="forgot-otp-box otp-box" />
                    <input type="text" maxLength={1} className="forgot-otp-box otp-box" />
                    <input type="text" maxLength={1} className="forgot-otp-box otp-box" />
                    <input type="text" maxLength={1} className="forgot-otp-box otp-box" />
                  </div>
                  <button type="submit" className="btn-primary btn-block">
                    <i className="fas fa-check-circle"></i> Verify OTP
                  </button>
                </form>
              </div>

              <div id="forgotPasswordStep" style={{ display: 'none' }}>
                <div className="otp-success-icon">
                  <i className="fas fa-lock"></i>
                </div>
                <h2>Set New Password</h2>
                <p className="subtitle">Create a new password for your account</p>
                <form id="resetPasswordForm">
                  <div className="form-group">
                    <label>New Password</label>
                    <div className="input-with-icon">
                      <i className="fas fa-lock"></i>
                      <input type="password" id="newPassword" placeholder="Enter new password" required />
                      <button
                        type="button"
                        className="toggle-password"
                        onClick={(e) => togglePassword('newPassword', e.currentTarget)}
                      >
                        <i className="fas fa-eye"></i>
                      </button>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Confirm Password</label>
                    <div className="input-with-icon">
                      <i className="fas fa-lock"></i>
                      <input type="password" id="confirmNewPassword" placeholder="Confirm new password" required />
                      <button
                        type="button"
                        className="toggle-password"
                        onClick={(e) => togglePassword('confirmNewPassword', e.currentTarget)}
                      >
                        <i className="fas fa-eye"></i>
                      </button>
                    </div>
                  </div>
                  <button type="submit" className="btn-primary btn-block">
                    <i className="fas fa-save"></i> Reset Password
                  </button>
                </form>
              </div>

              <a
                href="#"
                className="back-link"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('login');
                }}
              >
                <i className="fas fa-arrow-left"></i> Back to Login
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ===================== MAIN APP ===================== */}
      <div id="mainApp" className="main-app" style={{ display: 'none' }}>
        <div className="mobile-header">
          <button type="button" className="hamburger-btn" onClick={toggleSidebar}>
            <i className="fas fa-bars"></i>
          </button>
          <div className="mobile-logo">
            <i className="fas fa-book-open"></i> LibraX
          </div>
          <button type="button" className="mobile-search-btn" onClick={toggleMobileSearch}>
            <i className="fas fa-search"></i>
          </button>
        </div>

        <div className="sidebar-overlay" onClick={toggleSidebar}></div>

        <aside className="sidebar" id="sidebar">
          <div className="sidebar-brand">
            <div className="brand-logo">
              <i className="fas fa-book-open"></i>
            </div>
            <div>
              <div className="brand-name">LibraX</div>
              <div className="brand-sub">Digital Library</div>
            </div>
          </div>
          <nav className="sidebar-nav">
            <div className="nav-section">Discover</div>
            <a href="#" className="nav-item active" data-page="dashboard">
              <i className="fas fa-home"></i>
              <span>Dashboard</span>
            </a>
            <a href="#" className="nav-item" data-page="books">
              <i className="fas fa-book"></i>
              <span>Books</span>
            </a>
            <a href="#" className="nav-item" data-page="newspapers">
              <i className="fas fa-newspaper"></i>
              <span>Newspapers</span>
            </a>
            <a href="#" className="nav-item" data-page="magazines">
              <i className="fas fa-book-open"></i>
              <span>Magazines</span>
            </a>
            <div className="nav-section">Personal Shelf</div>
            <a href="#" className="nav-item" data-page="mylibrary">
              <i className="fas fa-layer-group"></i>
              <span>My Library</span>
            </a>
            <a href="#" className="nav-item" data-page="favorites">
              <i className="fas fa-heart"></i>
              <span>Favorites</span>
            </a>
            <a href="#" className="nav-item" data-page="wishlist">
              <i className="fas fa-bookmark"></i>
              <span>Wishlist</span>
            </a>
            <a href="#" className="nav-item" data-page="history">
              <i className="fas fa-history"></i>
              <span>Reading History</span>
            </a>
            <div className="nav-section">Member Activity</div>
            <a href="#" className="nav-item" data-page="streak">
              <i className="fas fa-fire"></i>
              <span>
                Reading Streak
                <span className="badge badge-fire" id="streakBadge">
                  0d
                </span>
              </span>
            </a>
            <a href="#" className="nav-item" data-page="timing">
              <i className="fas fa-clock"></i>
              <span>Library Hours</span>
              <span className="status-dot" id="libStatusDot"></span>
            </a>
            <a href="#" className="nav-item" data-page="fines">
              <span className="fine-nav-icon">₹</span>
              <span>Fines &amp; Dues</span>
            </a>
            <a href="#" className="nav-item" data-page="settings">
              <i className="fas fa-cog"></i>
              <span>Settings</span>
            </a>
          </nav>
          <div className="sidebar-profile" id="sidebarProfile" onClick={() => navigate('profile')}>
            <div className="profile-avatar" id="sidebarAvatar">
              JD
            </div>
            <div className="profile-info">
              <div className="profile-name" id="sidebarName">
                John Doe
              </div>
              <div className="profile-email" id="sidebarEmail">
                demo@libra.tech
              </div>
              <div className="profile-member">
                <i className="fas fa-crown"></i> <span id="sidebarRoleLabel">Premium Member</span>
              </div>
            </div>
            <button
              type="button"
              className="logout-btn"
              onClick={(e) => {
                e.stopPropagation();
                logout();
              }}
            >
              <i className="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </aside>

        <main className="main-content">
          <div className="topbar">
            <div className="search-bar">
              <i className="fas fa-search"></i>
              <input type="text" id="globalSearch" placeholder="Search books, authors, newspapers, magazines..." />
            </div>
            <div className="topbar-actions">
              <button type="button" className="icon-btn" onClick={toggleDarkMode}>
                <i className="fas fa-moon" id="darkModeIcon"></i>
              </button>
              <div className="notif-wrapper">
                <button type="button" className="icon-btn" onClick={toggleNotifDropdown}>
                  <i className="fas fa-bell"></i>
                  <span className="notif-dot" id="notifCountDot">
                    3
                  </span>
                </button>
                <div className="notif-dropdown" id="notifDropdown">
                  <div className="notif-head">
                    <h4>Notifications</h4>
                    <button type="button" className="link-text" onClick={() => void clearAllNotifs()}>
                      Clear all
                    </button>
                  </div>
                  <div className="notif-list" id="notifList"></div>
                </div>
              </div>
              <div className="library-status" id="libStatus">
                <span className="status-indicator"></span>
                <span id="libStatusText">Checking...</span>
              </div>
            </div>
          </div>

          {/* ============= DASHBOARD ============= */}
          <div className="page" id="page-dashboard">
            <div className="dash-hero">
              <img
                className="dash-hero-img"
                src="/src/assets/images/librax_library_backdrop_1796990361639.jpg"
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
              />
              <div className="dash-hero-copy">
                <div className="dash-hero-kicker">LibraX Reading Desk</div>
                <h1 className="welcome-text" id="welcomeText">
                  Good Day, Reader!
                </h1>
                <p className="welcome-sub" id="welcomeSub">
                  Explore curated digital volumes, borrow copies with one click, and track your daily reading streak.
                </p>
                <div className="dash-member-meta" id="dashMemberMeta">
                  <span>14-Day Standard Loan</span>
                  <span aria-hidden="true">·</span>
                  <span>₹5/day Overdue Fee</span>
                </div>
              </div>
              <div className="dash-hero-actions">
                <button type="button" className="dash-hero-btn-primary" onClick={() => navigate('books')}>
                  <i className="fas fa-compass"></i> Explore Catalog
                </button>
                <button type="button" className="dash-hero-btn-secondary" onClick={() => navigate('mylibrary')}>
                  <i className="fas fa-layer-group"></i> My Borrowed
                </button>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card grad-purple">
                <div className="stat-icon">
                  <i className="fas fa-book"></i>
                </div>
                <div>
                  <div className="stat-value" id="statTotalBooks">
                    0
                  </div>
                  <div className="stat-label">Total Collection</div>
                </div>
              </div>
              <div className="stat-card grad-blue">
                <div className="stat-icon">
                  <i className="fas fa-book-open"></i>
                </div>
                <div>
                  <div className="stat-value" id="statAvailable">
                    0
                  </div>
                  <div className="stat-label">Available Copies</div>
                </div>
              </div>
              <div className="stat-card grad-pink">
                <div className="stat-icon">
                  <i className="fas fa-star"></i>
                </div>
                <div>
                  <div className="stat-value" id="statRating">
                    0
                  </div>
                  <div className="stat-label">Catalog Rating</div>
                </div>
              </div>
              <div className="stat-card grad-green">
                <div className="stat-icon">
                  <i className="fas fa-bookmark"></i>
                </div>
                <div>
                  <div className="stat-value" id="statBorrowed">
                    0
                  </div>
                  <div className="stat-label">Active Loans</div>
                </div>
              </div>
            </div>

            <div className="subject-shelf" aria-label="Quick shelf categories">
              <button type="button" className="subject-btn" onClick={() => quickBrowseCategory('', 'book')}>
                <i className="fas fa-layer-group"></i> All Books
              </button>
              <button
                type="button"
                className="subject-btn"
                onClick={() => quickBrowseCategory('Self Development', 'book')}
              >
                <i className="fas fa-seedling"></i> Self Development
              </button>
              <button type="button" className="subject-btn" onClick={() => quickBrowseCategory('Programming', 'book')}>
                <i className="fas fa-code"></i> Programming
              </button>
              <button type="button" className="subject-btn" onClick={() => quickBrowseCategory('Fiction', 'book')}>
                <i className="fas fa-feather-pointed"></i> Fiction
              </button>
              <button type="button" className="subject-btn" onClick={() => quickBrowseCategory('Science', 'book')}>
                <i className="fas fa-atom"></i> Science
              </button>
              <button type="button" className="subject-btn" onClick={() => quickBrowseCategory('History', 'book')}>
                <i className="fas fa-landmark"></i> History
              </button>
              <button type="button" className="subject-btn" onClick={() => quickBrowseCategory('Business', 'book')}>
                <i className="fas fa-briefcase"></i> Business
              </button>
              <button type="button" className="subject-btn" onClick={() => quickBrowseCategory('', 'newspaper')}>
                <i className="fas fa-newspaper"></i> Newspapers
              </button>
              <button type="button" className="subject-btn" onClick={() => quickBrowseCategory('', 'magazine')}>
                <i className="fas fa-book-open"></i> Magazines
              </button>
            </div>

            <div className="section-row">
              <div className="section-row-main">
                <div className="section">
                  <div className="section-header">
                    <h2>
                      <i className="fas fa-star"></i> Featured Collection
                    </h2>
                    <a
                      href="#"
                      className="view-all"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('books');
                      }}
                    >
                      View All <i className="fas fa-chevron-right"></i>
                    </a>
                  </div>
                  <div className="cards-grid" id="featuredBooks"></div>
                </div>

                <div className="section" id="continueReadingSec">
                  <div className="section-header">
                    <h2>
                      <i className="fas fa-play-circle"></i> Continue Reading
                    </h2>
                  </div>
                  <div id="continueReadingGrid" className="cards-grid"></div>
                </div>

                <div className="section">
                  <div className="section-header">
                    <h2>
                      <i className="fas fa-clock-rotate-left"></i> Active Loans &amp; Recent
                    </h2>
                    <a
                      href="#"
                      className="view-all"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('mylibrary');
                      }}
                    >
                      My Shelf <i className="fas fa-chevron-right"></i>
                    </a>
                  </div>
                  <div id="recentlyBorrowedGrid" className="cards-grid"></div>
                </div>

                <div className="section">
                  <div className="section-header">
                    <h2>
                      <i className="fas fa-fire"></i> Popular Reads
                    </h2>
                    <a
                      href="#"
                      className="view-all"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('books');
                      }}
                    >
                      Browse All <i className="fas fa-chevron-right"></i>
                    </a>
                  </div>
                  <div id="popularBooksGrid" className="cards-grid"></div>
                </div>
              </div>
              <aside className="section-row-side">
                <div className="streak-side-card">
                  <div className="streak-fire">
                    <i className="fas fa-fire"></i>
                  </div>
                  <div className="streak-days" id="sideStreakDays">
                    0
                  </div>
                  <div className="streak-label">Day Reading Streak</div>
                  <div className="streak-week" id="sideStreakWeek"></div>
                </div>
                <div className="goal-card">
                  <h3>Daily Reading Goal</h3>
                  <div className="goal-circle">
                    <svg viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="52" className="goal-bg" />
                      <circle cx="60" cy="60" r="52" className="goal-progress" id="goalProgress" />
                      <text x="60" y="55" className="goal-num" id="goalMin">
                        0
                      </text>
                      <text x="60" y="75" className="goal-unit">
                        min
                      </text>
                    </svg>
                  </div>
                  <p id="goalText">of 30 min goal</p>
                </div>
                <div className="xp-card">
                  <div className="xp-top">
                    <span>Reading XP</span>
                    <span id="xpTotal">0 XP</span>
                  </div>
                  <div className="xp-bar">
                    <div className="xp-fill" id="xpFill"></div>
                  </div>
                  <div className="xp-level">
                    <span>
                      Level <span id="xpLevel">1</span>
                    </span>
                    <span>
                      Next: <span id="xpNext">500</span> XP
                    </span>
                  </div>
                </div>
                <div className="lib-hours-card">
                  <div className="lib-hours-icon">
                    <i className="fas fa-building-columns"></i>
                  </div>
                  <h3>Digital Desk Hours</h3>
                  <div className="hours-status">
                    <span className="status-indicator" id="sideLibDot"></span>
                    <span id="sideLibText">Open</span>
                  </div>
                  <div className="hours-list">
                    <div>
                      <span>Monday – Sunday</span>
                      <span>Open 24 Hours</span>
                    </div>
                    <div>
                      <span>All Holidays</span>
                      <span>Open 24/7</span>
                    </div>
                    <div>
                      <span>Digital Loans</span>
                      <span>Instant Issue</span>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </div>

          {/* ============= BOOKS ============= */}
          <div className="page" id="page-books" style={{ display: 'none' }}>
            <div className="page-header">
              <div>
                <h1>All Books</h1>
                <p className="welcome-sub">
                  Explore our collection of <span id="booksCount">0</span> books
                </p>
              </div>
              <button
                type="button"
                id="adminAddBookBtn"
                className="btn-primary"
                style={{ display: 'none' }}
                onClick={openAddBookModal}
              >
                <i className="fas fa-plus"></i> Add Book
              </button>
            </div>
            <div className="filter-bar">
              <div className="filters">
                <select id="categoryFilter" className="filter-select">
                  <option value="">All Categories</option>
                </select>
                <select id="statusFilter" className="filter-select">
                  <option value="">All Status</option>
                  <option value="available">Available</option>
                  <option value="borrowed">Borrowed</option>
                </select>
                <select id="sortFilter" className="filter-select" defaultValue="rating">
                  <option value="rating">Sort: Rating</option>
                  <option value="title-az">Title A-Z</option>
                  <option value="title-za">Title Z-A</option>
                </select>
              </div>
              <div className="search-bar compact">
                <i className="fas fa-search"></i>
                <input type="text" id="bookSearch" placeholder="Search books..." />
              </div>
            </div>
            <div className="cards-grid" id="booksGrid"></div>
            <div className="empty-state" id="booksEmpty" style={{ display: 'none' }}>
              <i className="fas fa-book"></i>
              <h3>No books found</h3>
              <p>Try adjusting your filters</p>
            </div>
          </div>

          {/* ============= NEWSPAPERS ============= */}
          <div className="page" id="page-newspapers" style={{ display: 'none' }}>
            <div className="page-header">
              <div>
                <h1>Newspapers</h1>
                <p className="welcome-sub">
                  Stay informed with today&apos;s top stories · <span id="newspapersCount">0</span> newspapers
                </p>
              </div>
            </div>
            <div className="filter-bar">
              <div className="filters">
                <select id="newsCategoryFilter" className="filter-select">
                  <option value="">All Categories</option>
                  <option value="National">National</option>
                  <option value="International">International</option>
                  <option value="Business">Business</option>
                  <option value="Technology">Technology</option>
                  <option value="Sports">Sports</option>
                </select>
                <select id="newsSortFilter" className="filter-select" defaultValue="rating">
                  <option value="rating">Sort: Rating</option>
                  <option value="title-az">Title A-Z</option>
                  <option value="title-za">Title Z-A</option>
                </select>
              </div>
              <div className="search-bar compact">
                <i className="fas fa-search"></i>
                <input type="text" id="newsSearch" placeholder="Search newspapers..." />
              </div>
            </div>
            <div className="cards-grid" id="newspapersGrid"></div>
            <div className="empty-state" id="newspapersEmpty" style={{ display: 'none' }}>
              <i className="fas fa-newspaper"></i>
              <h3>No newspapers found</h3>
              <p>Try adjusting your filters</p>
            </div>
          </div>

          {/* ============= MAGAZINES ============= */}
          <div className="page" id="page-magazines" style={{ display: 'none' }}>
            <div className="page-header">
              <div>
                <h1>Magazines</h1>
                <p className="welcome-sub">
                  Curated reads for every interest · <span id="magazinesCount">0</span> magazines
                </p>
              </div>
            </div>
            <div className="filter-bar">
              <div className="filters">
                <select id="magCategoryFilter" className="filter-select">
                  <option value="">All Categories</option>
                  <option value="Science">Science</option>
                  <option value="Technology">Technology</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Business">Business</option>
                  <option value="Lifestyle">Lifestyle</option>
                  <option value="News">News</option>
                </select>
                <select id="magSortFilter" className="filter-select" defaultValue="rating">
                  <option value="rating">Sort: Rating</option>
                  <option value="title-az">Title A-Z</option>
                  <option value="title-za">Title Z-A</option>
                </select>
              </div>
              <div className="search-bar compact">
                <i className="fas fa-search"></i>
                <input type="text" id="magSearch" placeholder="Search magazines..." />
              </div>
            </div>
            <div className="cards-grid" id="magazinesGrid"></div>
            <div className="empty-state" id="magazinesEmpty" style={{ display: 'none' }}>
              <i className="fas fa-book-open"></i>
              <h3>No magazines found</h3>
              <p>Try adjusting your filters</p>
            </div>
          </div>

          {/* ============= MY LIBRARY ============= */}
          <div className="page" id="page-mylibrary" style={{ display: 'none' }}>
            <div className="page-header">
              <div>
                <h1>My Library</h1>
                <p className="welcome-sub">Manage your personal collection</p>
              </div>
            </div>
            <div className="tab-bar">
              <button
                type="button"
                className="tab-btn active"
                data-tab="borrowed"
                onClick={(e) => switchLibTab(e.currentTarget)}
              >
                Borrowed
              </button>
              <button
                type="button"
                className="tab-btn"
                data-tab="reading"
                onClick={(e) => switchLibTab(e.currentTarget)}
              >
                Reading Now
              </button>
              <button
                type="button"
                className="tab-btn"
                data-tab="completed"
                onClick={(e) => switchLibTab(e.currentTarget)}
              >
                Completed
              </button>
              <button
                type="button"
                className="tab-btn"
                data-tab="favorites"
                onClick={(e) => switchLibTab(e.currentTarget)}
              >
                Favorites
              </button>
              <button
                type="button"
                className="tab-btn"
                data-tab="wishlist"
                onClick={(e) => switchLibTab(e.currentTarget)}
              >
                Wishlist
              </button>
            </div>
            <div className="cards-grid" id="myLibraryGrid"></div>
            <div className="empty-state" id="myLibraryEmpty" style={{ display: 'none' }}>
              <i className="fas fa-layer-group"></i>
              <h3>Empty Shelf</h3>
              <p>Start borrowing books to build your library!</p>
            </div>
          </div>

          {/* ============= FAVORITES ============= */}
          <div className="page" id="page-favorites" style={{ display: 'none' }}>
            <div className="page-header">
              <div>
                <h1>
                  <i className="fas fa-heart heart-icon"></i> Favorites
                </h1>
                <p className="welcome-sub">Your bookmarked collection</p>
              </div>
            </div>
            <div className="cards-grid" id="favoritesGrid"></div>
            <div className="empty-state" id="favoritesEmpty" style={{ display: 'none' }}>
              <i className="fas fa-heart"></i>
              <h3>No favorites yet</h3>
              <p>Click the heart on any item to save it here</p>
            </div>
          </div>

          {/* ============= WISHLIST ============= */}
          <div className="page" id="page-wishlist" style={{ display: 'none' }}>
            <div className="page-header">
              <div>
                <h1>
                  <i className="fas fa-bookmark" style={{ color: 'var(--primary)' }}></i> Wishlist
                </h1>
                <p className="welcome-sub">Items you want to read later</p>
              </div>
            </div>
            <div className="cards-grid" id="wishlistGrid"></div>
            <div className="empty-state" id="wishlistEmpty" style={{ display: 'none' }}>
              <i className="fas fa-bookmark"></i>
              <h3>Your Wishlist is Empty</h3>
              <p>Explore the library and save books you want to read later.</p>
            </div>
          </div>

          {/* ============= HISTORY ============= */}
          <div className="page" id="page-history" style={{ display: 'none' }}>
            <div className="page-header">
              <div>
                <h1>
                  <i className="fas fa-history"></i> Reading History
                </h1>
                <p className="welcome-sub">Track your reading journey</p>
              </div>
            </div>
            <div className="history-list" id="historyList"></div>
            <div className="empty-state" id="historyEmpty" style={{ display: 'none' }}>
              <i className="fas fa-history"></i>
              <h3>No history yet</h3>
              <p>Start reading to build your history</p>
            </div>
          </div>

          {/* ============= STREAK ============= */}
          <div className="page" id="page-streak" style={{ display: 'none' }}>
            <div className="page-header">
              <div>
                <h1>
                  <i className="fas fa-fire fire-icon"></i> Reading Streak
                </h1>
                <p className="welcome-sub">Keep the flame burning every day</p>
              </div>
            </div>

            <div className="streak-hero">
              <div className="streak-hero-main">
                <div className="big-fire">
                  <i className="fas fa-fire"></i>
                </div>
                <div>
                  <div className="streak-hero-num" id="heroStreak">
                    0
                  </div>
                  <div className="streak-hero-text">Day Streak</div>
                </div>
              </div>
              <div className="streak-hero-stats">
                <div className="hero-stat">
                  <div className="hero-stat-val" id="heroLongest">
                    0
                  </div>
                  <div className="hero-stat-lbl">Longest Streak</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-val" id="heroReadDays">
                    0
                  </div>
                  <div className="hero-stat-lbl">Reading Days</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-val" id="heroReadMin">
                    0
                  </div>
                  <div className="hero-stat-lbl">Total Minutes</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-val" id="heroLastDate">
                    --
                  </div>
                  <div className="hero-stat-lbl">Last Read</div>
                </div>
              </div>
            </div>

            <div className="section-row">
              <div className="section-row-main">
                <div className="section">
                  <div className="section-header">
                    <h2>This Month</h2>
                  </div>
                  <div className="streak-calendar" id="streakCalendar"></div>
                </div>
                <div className="section">
                  <div className="section-header">
                    <h2>Achievements</h2>
                    <span className="ach-count" id="achCount">
                      0/6
                    </span>
                  </div>
                  <div className="achievements-grid" id="achievementsGrid"></div>
                </div>
              </div>
              <aside className="section-row-side">
                <div className="goal-card">
                  <h3>Daily Reading Goal</h3>
                  <select className="goal-select" id="goalSelect" defaultValue="30">
                    <option value="10">10 minutes</option>
                    <option value="20">20 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">60 minutes</option>
                  </select>
                  <div className="goal-circle">
                    <svg viewBox="0 0 120 120">
                      <circle cx="60" cy="60" r="52" className="goal-bg" />
                      <circle cx="60" cy="60" r="52" className="goal-progress" id="goalProgress2" />
                      <text x="60" y="55" className="goal-num" id="goalMin2">
                        0
                      </text>
                      <text x="60" y="75" className="goal-unit">
                        min
                      </text>
                    </svg>
                  </div>
                  <p id="goalText2">of 30 min goal</p>
                </div>
                <div className="xp-card">
                  <div className="xp-top">
                    <span>Reading XP</span>
                    <span id="xpTotal2">0 XP</span>
                  </div>
                  <div className="xp-bar">
                    <div className="xp-fill" id="xpFill2"></div>
                  </div>
                  <div className="xp-level">
                    <span>
                      Level <span id="xpLevel2">1</span>
                    </span>
                    <span>
                      Next: <span id="xpNext2">500</span> XP
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          </div>

          {/* ============= TIMING ============= */}
          <div className="page" id="page-timing" style={{ display: 'none' }}>
            <div className="page-header">
              <div>
                <h1>
                  <i className="fas fa-clock"></i> Library Hours
                </h1>
                <p className="welcome-sub">24/7 digital circulation, catalog, and reader studio availability</p>
              </div>
            </div>
            <div className="timing-card">
              <div className="timing-status-big">
                <span className="status-indicator big" id="timingDot"></span>
                <h2 id="timingHeader">Checking...</h2>
                <p id="timingSub">--</p>
              </div>
              <div className="timing-table">
                <div className="timing-row head">
                  <span>Day</span>
                  <span>Opening Time</span>
                  <span>Status</span>
                </div>
                <div className="timing-row">
                  <span>Monday</span>
                  <span>Open 24 Hours</span>
                  <span className="status-open">Open 24/7</span>
                </div>
                <div className="timing-row">
                  <span>Tuesday</span>
                  <span>Open 24 Hours</span>
                  <span className="status-open">Open 24/7</span>
                </div>
                <div className="timing-row">
                  <span>Wednesday</span>
                  <span>Open 24 Hours</span>
                  <span className="status-open">Open 24/7</span>
                </div>
                <div className="timing-row">
                  <span>Thursday</span>
                  <span>Open 24 Hours</span>
                  <span className="status-open">Open 24/7</span>
                </div>
                <div className="timing-row">
                  <span>Friday</span>
                  <span>Open 24 Hours</span>
                  <span className="status-open">Open 24/7</span>
                </div>
                <div className="timing-row">
                  <span>Saturday</span>
                  <span>Open 24 Hours</span>
                  <span className="status-open">Open 24/7</span>
                </div>
                <div className="timing-row">
                  <span>Sunday</span>
                  <span>Open 24 Hours</span>
                  <span className="status-open">Open 24/7</span>
                </div>
              </div>
            </div>
          </div>

          {/* ============= FINES ============= */}
          <div className="page" id="page-fines" style={{ display: 'none' }}>
            <div className="page-header">
              <div>
                <h1>
                  <span className="fine-nav-icon fine-heading-icon">₹</span> Fines &amp; Dues
                </h1>
                <p className="welcome-sub">Track overdue charges (₹5/day) and settle pending library dues</p>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card grad-purple">
                <div className="stat-icon">
                  <i className="fas fa-wallet"></i>
                </div>
                <div>
                  <div className="stat-value" id="totalFineAmount">
                    ₹0
                  </div>
                  <div className="stat-label">Total Fine</div>
                </div>
              </div>
              <div className="stat-card grad-pink">
                <div className="stat-icon">
                  <i className="fas fa-exclamation-triangle"></i>
                </div>
                <div>
                  <div className="stat-value" id="pendingFineAmount">
                    ₹0
                  </div>
                  <div className="stat-label">Pending Fine</div>
                </div>
              </div>
              <div className="stat-card grad-green">
                <div className="stat-icon">
                  <i className="fas fa-check-circle"></i>
                </div>
                <div>
                  <div className="stat-value" id="paidFineAmount">
                    ₹0
                  </div>
                  <div className="stat-label">Paid Fine</div>
                </div>
              </div>
              <div className="stat-card grad-blue">
                <div className="stat-icon">
                  <i className="fas fa-book"></i>
                </div>
                <div>
                  <div className="stat-value" id="fineItemCount">
                    0
                  </div>
                  <div className="stat-label">Items With Fine</div>
                </div>
              </div>
            </div>

            <div className="filter-bar">
              <div className="filters">
                <button
                  type="button"
                  className="tab-btn active"
                  onClick={(e) => filterFines('all', e.currentTarget)}
                >
                  All
                </button>
                <button
                  type="button"
                  className="tab-btn"
                  onClick={(e) => filterFines('pending', e.currentTarget)}
                >
                  Pending
                </button>
                <button
                  type="button"
                  className="tab-btn"
                  onClick={(e) => filterFines('paid', e.currentTarget)}
                >
                  Paid
                </button>
              </div>
            </div>

            <div id="finesList" className="cards-grid"></div>
            <div className="empty-state" id="finesEmpty" style={{ display: 'none' }}>
              <i className="fas fa-circle-check"></i>
              <h3>No fines found</h3>
              <p>You currently don&apos;t have any fines.</p>
            </div>
          </div>

          {/* ============= SETTINGS ============= */}
          <div className="page" id="page-settings" style={{ display: 'none' }}>
            <div className="page-header">
              <div>
                <h1>
                  <i className="fas fa-cog"></i> Settings
                </h1>
                <p className="welcome-sub">Customize your experience</p>
              </div>
            </div>

            <div className="settings-section">
              <h3>
                <i className="fas fa-bell"></i> Notifications
              </h3>
              <div className="settings-list">
                <div className="setting-row">
                  <div>
                    <div className="setting-title">Email Notifications</div>
                    <div className="setting-sub">Receive updates via email</div>
                  </div>
                  <label className="switch">
                    <input type="checkbox" id="setEmail" defaultChecked />
                    <span className="slider"></span>
                  </label>
                </div>
                <div className="setting-row">
                  <div>
                    <div className="setting-title">SMS Notifications</div>
                    <div className="setting-sub">Get alerts on your phone</div>
                  </div>
                  <label className="switch">
                    <input type="checkbox" id="setSms" />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>
            </div>

            <div className="settings-section">
              <h3>
                <i className="fas fa-palette"></i> Appearance
              </h3>
              <div className="settings-list">
                <div className="setting-row">
                  <div>
                    <div className="setting-title">Dark Mode</div>
                    <div className="setting-sub">Switch to dark theme</div>
                  </div>
                  <label className="switch">
                    <input type="checkbox" id="setDark" />
                    <span className="slider"></span>
                  </label>
                </div>
                <div className="setting-row">
                  <div>
                    <div className="setting-title">Reading Font Size</div>
                    <div className="setting-sub">Adjust reader text size</div>
                  </div>
                  <select id="setFont" className="setting-select" defaultValue="16">
                    <option value="14">Small (14px)</option>
                    <option value="16">Medium (16px)</option>
                    <option value="18">Large (18px)</option>
                    <option value="20">Extra Large (20px)</option>
                  </select>
                </div>
                <div className="setting-row">
                  <div>
                    <div className="setting-title">Reader Theme</div>
                    <div className="setting-sub">Choose your reading mode</div>
                  </div>
                  <select id="setReaderTheme" className="setting-select" defaultValue="light">
                    <option value="light">Light</option>
                    <option value="sepia">Sepia</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="settings-section demo-section">
              <h3>
                <i className="fas fa-flask"></i> Demo / Development
              </h3>
              <p className="demo-notice">These controls let you demo features instantly without waiting days.</p>
              <div className="demo-controls">
                <button type="button" className="btn-primary" onClick={() => void demoAddStreak7()}>
                  <i className="fas fa-fire"></i> Start 7-Day Streak
                </button>
                <button type="button" className="btn-outline" onClick={() => void demoAddToday()}>
                  <i className="fas fa-calendar-check"></i> Add Today&apos;s Reading
                </button>
                <button type="button" className="btn-danger" onClick={() => void demoResetStreak()}>
                  <i className="fas fa-redo"></i> Reset Streak
                </button>
                <button type="button" className="btn-outline" onClick={demoShowOTP}>
                  <i className="fas fa-key"></i> Show Demo OTP
                </button>
              </div>
            </div>

            <div className="settings-section danger-section">
              <h3>
                <i className="fas fa-exclamation-triangle"></i> Danger Zone
              </h3>
              <div className="settings-list">
                <div className="setting-row">
                  <div>
                    <div className="setting-title">Clear All Data</div>
                    <div className="setting-sub">Reset account, books, streak, settings</div>
                  </div>
                  <button type="button" className="btn-danger-outline" onClick={confirmResetAll}>
                    <i className="fas fa-trash"></i> Reset All
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ============= PROFILE ============= */}
          <div className="page" id="page-profile" style={{ display: 'none' }}>
            <div className="profile-banner">
              <div className="profile-banner-overlay"></div>
              <div className="profile-banner-content">
                <div className="profile-avatar big" id="profileAvatar">
                  JD
                </div>
                <div className="profile-main-info">
                  <h2 id="profileName">John Doe</h2>
                  <div className="profile-verified">
                    <i className="fas fa-check-circle"></i> Verified Member
                  </div>
                  <div className="profile-contact-mini">
                    <span>
                      <i className="fas fa-envelope"></i> <span id="profileEmail">demo@libra.tech</span>
                    </span>
                    <span>
                      <i className="fas fa-phone"></i> <span id="profilePhone">--</span>
                    </span>
                    <span>
                      <i className="fas fa-id-badge"></i> Member ID: <span id="profileMemberId">--</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="profile-stats-row">
              <div className="profile-stat">
                <div className="ps-num" id="psBorrowed">
                  0
                </div>
                <div className="ps-label">Borrowed</div>
              </div>
              <div className="profile-stat">
                <div className="ps-num" id="psFavs">
                  0
                </div>
                <div className="ps-label">Favorites</div>
              </div>
              <div className="profile-stat">
                <div className="ps-num" id="psStreak">
                  0
                </div>
                <div className="ps-label">Day Streak</div>
              </div>
              <div className="profile-stat">
                <div className="ps-num" id="psXP">
                  0
                </div>
                <div className="ps-label">XP Earned</div>
              </div>
            </div>
            <div className="settings-section">
              <h3>
                <i className="fas fa-user-edit"></i> Change Profile Picture
              </h3>
              <div className="profile-pic-change">
                <div className="profile-avatar medium" id="profileAvatarMed">
                  JD
                </div>
                <label className="btn-primary">
                  <i className="fas fa-upload"></i> Upload Image
                  <input type="file" id="avatarInput" accept="image/*" hidden />
                </label>
              </div>
            </div>
            <div className="settings-section">
              <h3>
                <i className="fas fa-id-card"></i> Update Profile Details
              </h3>
              <form id="profileEditForm" className="profile-edit-grid">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Full Name</label>
                  <div className="input-with-icon">
                    <i className="fas fa-user"></i>
                    <input type="text" id="editProfileName" placeholder="Full Name" required />
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Phone Number</label>
                  <div className="input-with-icon">
                    <i className="fas fa-phone"></i>
                    <input type="tel" id="editProfilePhone" placeholder="+1 234 567 890" />
                  </div>
                </div>
                <div>
                  <button type="submit" className="btn-primary">
                    <i className="fas fa-save"></i> Save Profile
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>

      {/* ===================== BOOK DETAILS MODAL ===================== */}
      <div className="modal-overlay" id="bookModal" onClick={(e) => closeBookModal(e.nativeEvent)}>
        <div className="modal book-modal" onClick={(e) => e.stopPropagation()}>
          <button type="button" className="modal-close" onClick={() => closeBookModal()}>
            <i className="fas fa-times"></i>
          </button>
          <div className="modal-body" id="bookModalBody"></div>
        </div>
      </div>

      {/* ===================== ADMIN ADD BOOK MODAL ===================== */}
      <div className="modal-overlay" id="addBookModal" onClick={(e) => closeAddBookModal(e.nativeEvent)}>
        <div className="modal" style={{ padding: '28px' }} onClick={(e) => e.stopPropagation()}>
          <button type="button" className="modal-close" onClick={() => closeAddBookModal()}>
            <i className="fas fa-times"></i>
          </button>
          <h2 style={{ marginBottom: '18px', fontSize: '20px' }}>Add New Book</h2>
          <form id="addBookForm">
            <div className="form-group">
              <label>Title</label>
              <div className="input-with-icon">
                <i className="fas fa-book"></i>
                <input type="text" id="addBookTitle" placeholder="Book title" required />
              </div>
            </div>
            <div className="form-group">
              <label>Author</label>
              <div className="input-with-icon">
                <i className="fas fa-user"></i>
                <input type="text" id="addBookAuthor" placeholder="Author name" required />
              </div>
            </div>
            <div className="form-group">
              <label>Category</label>
              <div className="input-with-icon">
                <i className="fas fa-tag"></i>
                <input type="text" id="addBookCategory" placeholder="e.g. Sci-Fi, Classic, Programming" required />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Pages</label>
                <input
                  type="number"
                  id="addBookPages"
                  defaultValue={240}
                  min={1}
                  style={{ width: '100%', padding: '10px', border: '2px solid var(--border)', borderRadius: '8px', background: 'var(--bg)', color: 'var(--text)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Year</label>
                <input
                  type="number"
                  id="addBookYear"
                  defaultValue={2026}
                  min={1000}
                  max={2100}
                  style={{ width: '100%', padding: '10px', border: '2px solid var(--border)', borderRadius: '8px', background: 'var(--bg)', color: 'var(--text)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>Copies</label>
                <input
                  type="number"
                  id="addBookCopies"
                  defaultValue={5}
                  min={1}
                  style={{ width: '100%', padding: '10px', border: '2px solid var(--border)', borderRadius: '8px', background: 'var(--bg)', color: 'var(--text)' }}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                id="addBookDesc"
                rows={3}
                placeholder="Brief book description..."
                style={{ width: '100%', padding: '12px', border: '2px solid var(--border)', borderRadius: '8px', background: 'var(--bg)', color: 'var(--text)' }}
              ></textarea>
            </div>
            <button type="submit" className="btn-primary btn-block">
              <i className="fas fa-plus"></i> Save Book to MongoDB
            </button>
          </form>
        </div>
      </div>

      {/* ===================== ONLINE READER ===================== */}
      <div className="reader-overlay" id="readerOverlay" style={{ display: 'none' }}>
        <div className="reader-header" id="readerHeader">
          <button type="button" className="reader-btn" onClick={() => void closeReader()}>
            <i className="fas fa-arrow-left"></i>
          </button>
          <div className="reader-title" id="readerTitle">
            Reading
          </div>
          <div className="reader-actions">
            <div className="reader-progress-mini">
              <span id="readerProgressText">0%</span>
              <div className="reader-progress-bar">
                <div className="reader-progress-fill" id="readerProgressFill"></div>
              </div>
            </div>
            <button
              type="button"
              className="reader-btn"
              id="readerBookmarkBtn"
              onClick={() => void toggleReaderBookmark()}
              title="Bookmark"
            >
              <i className="far fa-bookmark"></i>
            </button>
            <button type="button" className="reader-btn" onClick={toggleReaderSettings} title="Settings">
              <i className="fas fa-cog"></i>
            </button>
          </div>
        </div>
        <div className="reader-settings-panel" id="readerSettingsPanel">
          <div className="rs-group">
            <label>Font Size</label>
            <div className="rs-controls">
              <button type="button" onClick={() => changeFontSize(-2)}>
                <i className="fas fa-minus"></i>
              </button>
              <span id="fontSizeLabel">16px</span>
              <button type="button" onClick={() => changeFontSize(2)}>
                <i className="fas fa-plus"></i>
              </button>
            </div>
          </div>
          <div className="rs-group">
            <label>Theme</label>
            <div className="rs-theme-buttons">
              <button type="button" onClick={() => setReaderTheme('light')} className="theme-btn theme-light">
                A
              </button>
              <button type="button" onClick={() => setReaderTheme('sepia')} className="theme-btn theme-sepia">
                A
              </button>
              <button type="button" onClick={() => setReaderTheme('dark')} className="theme-btn theme-dark">
                A
              </button>
            </div>
          </div>
          <div className="rs-group">
            <label>Reading Time</label>
            <div className="rs-timer" id="readerTimer">
              00:00
            </div>
          </div>
        </div>
        <div className="reader-content" id="readerContent">
          <div className="reader-inner" id="readerInner"></div>
        </div>
        <div className="reader-footer">
          <button type="button" className="reader-nav-btn" onClick={readerPrev}>
            <i className="fas fa-chevron-left"></i> Previous
          </button>
          <div className="reader-chapter-info">
            Chapter <span id="readerChapNum">1</span> of <span id="readerChapTotal">5</span>
          </div>
          <button type="button" className="reader-nav-btn" onClick={() => void readerNext()}>
            Next <i className="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>

      {/* ===================== CONFIRMATION MODAL ===================== */}
      <div className="modal-overlay" id="confirmModal" onClick={(e) => closeConfirmModal(undefined, e.nativeEvent)}>
        <div className="modal confirm-modal" onClick={(e) => e.stopPropagation()}>
          <div className="confirm-icon" id="confirmIcon">
            <i className="fas fa-question-circle"></i>
          </div>
          <h3 id="confirmTitle">Are you sure?</h3>
          <p id="confirmMsg">This action cannot be undone.</p>
          <div className="confirm-actions">
            <button type="button" className="btn-ghost" onClick={() => closeConfirmModal(false)}>
              Cancel
            </button>
            <button type="button" className="btn-primary" id="confirmOkBtn" onClick={() => closeConfirmModal(true)}>
              Confirm
            </button>
          </div>
        </div>
      </div>

      {/* ===================== LOADING OVERLAY ===================== */}
      <div className="loading-overlay" id="loadingOverlay" style={{ display: 'none' }}>
        <div className="spinner"></div>
      </div>
    </>
  );
}
