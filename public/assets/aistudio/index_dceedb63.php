<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>LibraX - Premium Digital Library</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div id="toastContainer"></div>

    <!-- ===================== LOGIN PAGE ===================== -->
    <div id="loginPage" class="auth-page">
        <div class="auth-container">
            <div class="auth-left">
                <div class="brand-logo"><i class="fas fa-book-open"></i></div>
                <h1>LibraTech</h1>
                <p class="tagline">Your Premium Digital Library Experience</p>
                <div class="auth-features">
                    <div class="feature-item"><i class="fas fa-book"></i><span>50,000+ Books</span></div>
                    <div class="feature-item"><i class="fas fa-newspaper"></i><span>Newspapers & Magazines</span></div>
                    <div class="feature-item"><i class="fas fa-fire"></i><span>Reading Streaks</span></div>
                </div>
            </div>
            <div class="auth-right">
                <div class="auth-card">
                    <h2>Welcome Back!</h2>
                    <p class="subtitle">Sign in to continue your reading journey</p>
                    <form id="loginForm">
                        <div class="form-group">
                            <label>Email Address</label>
                            <div class="input-with-icon">
                                <i class="fas fa-envelope"></i>
                                <input type="email" id="loginEmail" placeholder="your@email.com" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <div class="input-with-icon">
                                <i class="fas fa-lock"></i>
                                <input type="password" id="loginPassword" placeholder="Enter password" required>
                                <button type="button" class="toggle-password" onclick="togglePassword('loginPassword',this)"><i class="fas fa-eye"></i></button>
                            </div>
                        </div>
                        <div class="form-row">
                            <label class="checkbox-label"><input type="checkbox" id="rememberMe"><span>Remember Me</span></label>
                            <a href="#" class="link-text" onclick="showForgotPassword(event)">Forgot Password?</a>
                        </div>
                        <button type="submit" class="btn-primary btn-block"><i class="fas fa-sign-in-alt"></i> Sign In</button>
                    </form>
                    <div class="divider"><span>or</span></div>
                    <button class="btn-ghost btn-block" onclick="navigate('register')"><i class="fas fa-user-plus"></i> Create New Account</button>
                    <p class="demo-hint">Demo: Use email demo@libra.tech / pass: demo123 or Register new</p>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================== REGISTER PAGE ===================== -->
    <div id="registerPage" class="auth-page" style="display:none;">
        <div class="auth-container">
            <div class="auth-left">
                <div class="brand-logo"><i class="fas fa-book-open"></i></div>
                <h1>Join LibraTech</h1>
                <p class="tagline">Unlock a world of knowledge today</p>
                <div class="auth-stats">
                    <div class="stat-item"><div class="stat-num">100K+</div><div class="stat-label">Readers</div></div>
                    <div class="stat-item"><div class="stat-num">50K+</div><div class="stat-label">Books</div></div>
                    <div class="stat-item"><div class="stat-num">500+</div><div class="stat-label">Achievements</div></div>
                </div>
            </div>
            <div class="auth-right">
                <div class="auth-card">
                    <h2>Create Account</h2>
                    <p class="subtitle">Join our premium reading community</p>
                    <form id="registerForm">
                        <div class="form-group">
                            <label>Full Name</label>
                            <div class="input-with-icon">
                                <i class="fas fa-user"></i>
                                <input type="text" id="regName" placeholder="John Doe" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Email Address</label>
                            <div class="input-with-icon">
                                <i class="fas fa-envelope"></i>
                                <input type="email" id="regEmail" placeholder="your@email.com" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Phone Number</label>
                            <div class="input-with-icon">
                                <i class="fas fa-phone"></i>
                                <input type="tel" id="regPhone" placeholder="+1 234 567 890" required>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <div class="input-with-icon">
                                <i class="fas fa-lock"></i>
                                <input type="password" id="regPassword" placeholder="Create password" required oninput="checkStrength(this.value)">
                                <button type="button" class="toggle-password" onclick="togglePassword('regPassword',this)"><i class="fas fa-eye"></i></button>
                            </div>
                            <div class="strength-bar"><div id="strengthFill" class="strength-fill"></div></div>
                            <p id="strengthText" class="strength-text">Password strength</p>
                        </div>
                        <div class="form-group">
                            <label>Confirm Password</label>
                            <div class="input-with-icon">
                                <i class="fas fa-check-double"></i>
                                <input type="password" id="regConfirmPass" placeholder="Confirm password" required>
                                <button type="button" class="toggle-password" onclick="togglePassword('regConfirmPass',this)"><i class="fas fa-eye"></i></button>
                            </div>
                        </div>
                        <button type="submit" class="btn-primary btn-block"><i class="fas fa-user-plus"></i> Create Account</button>
                    </form>
                    <p class="auth-switch">Already have an account? <a href="#" onclick="navigate('login')">Sign In</a></p>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================== OTP PAGE ===================== -->
    <div id="otpPage" class="auth-page" style="display:none;">
        <div class="auth-container">
            <div class="auth-left">
                <div class="brand-logo"><i class="fas fa-shield-alt"></i></div>
                <h1>Secure Verification</h1>
                <p class="tagline">We protect your account with OTP verification</p>
                <div class="otp-illustration">
                    <i class="fas fa-mobile-alt"></i>
                    <div class="otp-bubble"><i class="fas fa-check-circle"></i> Secure</div>
                </div>
            </div>
            <div class="auth-right">
                <div class="auth-card otp-card">
                    <div class="otp-success-icon"><i class="fas fa-envelope-open-text"></i></div>
                    <h2>Verify Your Account</h2>
                    <p class="subtitle">We've sent a 6-digit code to your email</p>
                    <p class="otp-email" id="otpEmailDisplay">your@email.com</p>
                    <div class="demo-otp-box">
                        <i class="fas fa-info-circle"></i>
                        Demo OTP: <span class="demo-otp-code" id="demoOtpCode"></span>
                    </div>
                    <form id="otpForm">
                        <div class="otp-inputs">
                            <input type="text" maxlength="1" class="otp-box" data-index="0" autocomplete="off">
                            <input type="text" maxlength="1" class="otp-box" data-index="1" autocomplete="off">
                            <input type="text" maxlength="1" class="otp-box" data-index="2" autocomplete="off">
                            <input type="text" maxlength="1" class="otp-box" data-index="3" autocomplete="off">
                            <input type="text" maxlength="1" class="otp-box" data-index="4" autocomplete="off">
                            <input type="text" maxlength="1" class="otp-box" data-index="5" autocomplete="off">
                        </div>
                        <button type="submit" class="btn-primary btn-block"><i class="fas fa-check-circle"></i> Verify OTP</button>
                    </form>
                    <div class="otp-resend">
                        <span id="otpTimer">Resend OTP in 30s</span>
                        <button id="resendBtn" class="link-text" disabled onclick="resendOtp()">Resend OTP</button>
                    </div>
                    <a href="#" class="back-link" onclick="navigate('register')"><i class="fas fa-arrow-left"></i> Back to Register</a>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================== FORGOT PASSWORD PAGE ===================== -->
<div id="forgotPasswordPage" class="auth-page" style="display:none;">
    <div class="auth-container">

        <div class="auth-left">
            <div class="brand-logo">
                <i class="fas fa-key"></i>
            </div>

            <h1>Password Recovery</h1>
            <p class="tagline">Reset your password securely</p>

            <div class="otp-illustration">
                <i class="fas fa-lock"></i>
                <div class="otp-bubble">
                    <i class="fas fa-shield-alt"></i> Secure
                </div>
            </div>
        </div>

        <div class="auth-right">
            <div class="auth-card">

                <!-- EMAIL STEP -->
                <div id="forgotEmailStep">

                    <div class="otp-success-icon">
                        <i class="fas fa-unlock-alt"></i>
                    </div>

                    <h2>Forgot Password?</h2>

                    <p class="subtitle">
                        Enter your registered email address
                    </p>

                    <form id="forgotEmailForm">

                        <div class="form-group">
                            <label>Email Address</label>

                            <div class="input-with-icon">
                                <i class="fas fa-envelope"></i>
                                <input
                                    type="email"
                                    id="forgotEmail"
                                    placeholder="your@email.com"
                                    required
                                >
                            </div>
                        </div>

                        <button
                            type="submit"
                            class="btn-primary btn-block"
                        >
                            <i class="fas fa-paper-plane"></i>
                            Send OTP
                        </button>

                    </form>

                </div>


                <!-- OTP STEP -->
                <div id="forgotOtpStep" style="display:none;">

                    <div class="otp-success-icon">
                        <i class="fas fa-shield-alt"></i>
                    </div>

                    <h2>Verify OTP</h2>

                    <p class="subtitle">
                        Enter the 6-digit OTP sent to
                    </p>

                    <p class="otp-email" id="forgotOtpEmail">
                        your@email.com
                    </p>

                    <div class="demo-otp-box">
                        <i class="fas fa-info-circle"></i>
                        Demo OTP:
                        <span id="forgotDemoOtp"></span>
                    </div>

                    <form id="forgotOtpForm">

                        <div class="otp-inputs">

                            <input type="text" maxlength="1"
                                class="forgot-otp-box otp-box">

                            <input type="text" maxlength="1"
                                class="forgot-otp-box otp-box">

                            <input type="text" maxlength="1"
                                class="forgot-otp-box otp-box">

                            <input type="text" maxlength="1"
                                class="forgot-otp-box otp-box">

                            <input type="text" maxlength="1"
                                class="forgot-otp-box otp-box">

                            <input type="text" maxlength="1"
                                class="forgot-otp-box otp-box">

                        </div>

                        <button
                            type="submit"
                            class="btn-primary btn-block"
                        >
                            <i class="fas fa-check-circle"></i>
                            Verify OTP
                        </button>

                    </form>

                </div>


                <!-- NEW PASSWORD STEP -->
                <div id="forgotPasswordStep" style="display:none;">

                    <div class="otp-success-icon">
                        <i class="fas fa-lock"></i>
                    </div>

                    <h2>Set New Password</h2>

                    <p class="subtitle">
                        Create a new password for your account
                    </p>

                    <form id="resetPasswordForm">

                        <div class="form-group">

                            <label>New Password</label>

                            <div class="input-with-icon">

                                <i class="fas fa-lock"></i>

                                <input
                                    type="password"
                                    id="newPassword"
                                    placeholder="Enter new password"
                                    required
                                >

                                <button
                                    type="button"
                                    class="toggle-password"
                                    onclick="togglePassword('newPassword',this)"
                                >
                                    <i class="fas fa-eye"></i>
                                </button>

                            </div>

                        </div>


                        <div class="form-group">

                            <label>Confirm Password</label>

                            <div class="input-with-icon">

                                <i class="fas fa-lock"></i>

                                <input
                                    type="password"
                                    id="confirmNewPassword"
                                    placeholder="Confirm new password"
                                    required
                                >

                                <button
                                    type="button"
                                    class="toggle-password"
                                    onclick="togglePassword('confirmNewPassword',this)"
                                >
                                    <i class="fas fa-eye"></i>
                                </button>

                            </div>

                        </div>


                        <button
                            type="submit"
                            class="btn-primary btn-block"
                        >
                            <i class="fas fa-save"></i>
                            Reset Password
                        </button>

                    </form>

                </div>


                <a
                    href="#"
                    class="back-link"
                    onclick="navigate('login')"
                >
                    <i class="fas fa-arrow-left"></i>
                    Back to Login
                </a>

            </div>
        </div>

    </div>
</div>

    <!-- ===================== MAIN APP ===================== -->
    <div id="mainApp" class="main-app" style="display:none;">
        <!-- MOBILE HEADER -->
        <div class="mobile-header">
            <button class="hamburger-btn" onclick="toggleSidebar()"><i class="fas fa-bars"></i></button>
            <div class="mobile-logo"><i class="fas fa-book-open"></i> LibraTech</div>
            <button class="mobile-search-btn" onclick="toggleMobileSearch()"><i class="fas fa-search"></i></button>
        </div>

        <!-- SIDEBAR OVERLAY (mobile) -->
        <div class="sidebar-overlay" onclick="toggleSidebar()"></div>

        <!-- SIDEBAR -->
        <aside class="sidebar" id="sidebar">
            <div class="sidebar-brand">
                <div class="brand-logo"><i class="fas fa-book-open"></i></div>
                <div>
                    <div class="brand-name">LibraX</div>
                    <div class="brand-sub">Digital Library</div>
                </div>
            </div>
            <nav class="sidebar-nav">
                <div class="nav-section">Menu</div>
                <a href="#" class="nav-item active" data-page="dashboard"><i class="fas fa-home"></i><span>Dashboard</span></a>
                <a href="#" class="nav-item" data-page="books"><i class="fas fa-book"></i><span>Books</span></a>
                <a href="#" class="nav-item" data-page="newspapers"><i class="fas fa-newspaper"></i><span>Newspapers</span></a>
                <a href="#" class="nav-item" data-page="magazines"><i class="fas fa-book-open"></i><span>Magazines</span></a>
                <div class="nav-section">My Space</div>
                <a href="#" class="nav-item" data-page="mylibrary"><i class="fas fa-layer-group"></i><span>My Library</span></a>
                <a href="#" class="nav-item" data-page="favorites"><i class="fas fa-heart"></i><span>Favorites</span></a>
                <a href="#" class="nav-item" data-page="wishlist"><i class="fas fa-bookmark"></i><span>Wishlist</span></a>
                <a href="#" class="nav-item" data-page="history"><i class="fas fa-history"></i><span>Reading History</span></a>
                <div class="nav-section">Activity</div>
                <a href="#" class="nav-item" data-page="streak"><i class="fas fa-fire"></i><span>Reading Streak<span class="badge badge-fire" id="streakBadge">🔥0</span></span></a>
                <a href="#" class="nav-item" data-page="timing"><i class="fas fa-clock"></i><span>Timing</span><span class="status-dot" id="libStatusDot"></span></a>
               <a href="#" class="nav-item" data-page="fines">
<span class="fine-nav-icon">₹</span>
<span>Fines</span>
                <a href="#" class="nav-item" data-page="settings"><i class="fas fa-cog"></i><span>Settings</span></a>
            </nav>
            <div class="sidebar-profile" id="sidebarProfile" onclick="navigate('profile')">
                <div class="profile-avatar" id="sidebarAvatar">JD</div>
                <div class="profile-info">
                    <div class="profile-name" id="sidebarName">John Doe</div>
                    <div class="profile-email" id="sidebarEmail">demo@libra.tech</div>
                    <div class="profile-member"><i class="fas fa-crown"></i> Premium Member</div>
                </div>
                <button class="logout-btn" onclick="event.stopPropagation();logout()"><i class="fas fa-sign-out-alt"></i></button>
            </div>
        </aside>

        <!-- MAIN CONTENT -->
        <main class="main-content">
            <!-- TOP BAR -->
            <div class="topbar">
                <div class="search-bar">
                    <i class="fas fa-search"></i>
                    <input type="text" id="globalSearch" placeholder="Search books, newspapers, magazines...">
                </div>
                <div class="topbar-actions">
                    <button class="icon-btn" onclick="toggleDarkMode()"><i class="fas fa-moon" id="darkModeIcon"></i></button>
                    <div class="notif-wrapper">
                        <button class="icon-btn" onclick="toggleNotifDropdown()"><i class="fas fa-bell"></i><span class="notif-dot" id="notifCountDot">3</span></button>
                        <div class="notif-dropdown" id="notifDropdown">
                            <div class="notif-head"><h4>Notifications</h4><button class="link-text" onclick="clearAllNotifs()">Clear all</button></div>
                            <div class="notif-list" id="notifList"></div>
                        </div>
                    </div>
                    <div class="library-status" id="libStatus"><span class="status-indicator"></span><span id="libStatusText">Checking...</span></div>
                </div>
            </div>

            <!-- ============= DASHBOARD ============= -->
            <div class="page" id="page-dashboard">
                <div class="page-header">
                    <div>
                        <h1 class="welcome-text" id="welcomeText">Good Day, Reader!</h1>
                        <p class="welcome-sub" id="welcomeSub">Let's dive into a great book today</p>
                    </div>
                </div>

                <div class="stats-grid">
                    <div class="stat-card grad-purple"><div class="stat-icon"><i class="fas fa-books"></i></div><div><div class="stat-value" id="statTotalBooks">0</div><div class="stat-label">Total Books</div></div></div>
                    <div class="stat-card grad-blue"><div class="stat-icon"><i class="fas fa-book-open"></i></div><div><div class="stat-value" id="statAvailable">0</div><div class="stat-label">Available Books</div></div></div>
                    <div class="stat-card grad-pink"><div class="stat-icon"><i class="fas fa-star"></i></div><div><div class="stat-value" id="statRating">0</div><div class="stat-label">Average Rating</div></div></div>
                    <div class="stat-card grad-green"><div class="stat-icon"><i class="fas fa-bookmark"></i></div><div><div class="stat-value" id="statBorrowed">0</div><div class="stat-label">My Borrowed</div></div></div>
                </div>

                <div class="section-row">
                    <div class="section-row-main">
                        <div class="section">
                            <div class="section-header">
                                <h2><i class="fas fa-featured"></i> Featured Books</h2>
                                <a href="#" class="view-all" onclick="navigate('books')">View All <i class="fas fa-chevron-right"></i></a>
                            </div>
                            <div class="cards-grid" id="featuredBooks"></div>
                        </div>

                        <div class="section" id="continueReadingSec">
                            <div class="section-header"><h2><i class="fas fa-play-circle"></i> Continue Reading</h2></div>
                            <div id="continueReadingGrid" class="cards-grid"></div>
                        </div>

                        <div class="section">
                            <div class="section-header"><h2><i class="fas fa-clock-rotate-left"></i> Recently Borrowed</h2></div>
                            <div id="recentlyBorrowedGrid" class="cards-grid"></div>
                        </div>

                        <div class="section">
                            <div class="section-header"><h2><i class="fas fa-fire"></i> Popular Books</h2></div>
                            <div id="popularBooksGrid" class="cards-grid"></div>
                        </div>
                    </div>
                    <aside class="section-row-side">
                        <div class="streak-side-card">
                            <div class="streak-fire"><i class="fas fa-fire"></i></div>
                            <div class="streak-days" id="sideStreakDays">0</div>
                            <div class="streak-label">Day Reading Streak</div>
                            <div class="streak-week" id="sideStreakWeek"></div>
                        </div>
                        <div class="goal-card">
                            <h3>Daily Reading Goal</h3>
                            <div class="goal-circle"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="goal-bg"/><circle cx="60" cy="60" r="52" class="goal-progress" id="goalProgress"/><text x="60" y="55" class="goal-num" id="goalMin">0</text><text x="60" y="75" class="goal-unit">min</text></svg></div>
                            <p id="goalText">of 30 min goal</p>
                        </div>
                        <div class="xp-card">
                            <div class="xp-top"><span>Reading XP</span><span id="xpTotal">0 XP</span></div>
                            <div class="xp-bar"><div class="xp-fill" id="xpFill"></div></div>
                            <div class="xp-level"><span>Level <span id="xpLevel">1</span></span><span>Next: <span id="xpNext">500</span> XP</span></div>
                        </div>
                        <div class="lib-hours-card">
                            <div class="lib-hours-icon"><i class="fas fa-building"></i></div>
                            <h3>Library Hours</h3>
                            <div class="hours-status"><span class="status-indicator" id="sideLibDot"></span><span id="sideLibText">Open</span></div>
                            <div class="hours-list">
                                <div><span>Mon - Fri</span><span>8:00 AM - 8:00 PM</span></div>
                                <div><span>Saturday</span><span>9:00 AM - 5:00 PM</span></div>
                                <div><span>Sunday</span><span class="closed">Closed</span></div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>

            <!-- ============= BOOKS ============= -->
            <div class="page" id="page-books" style="display:none;">
                <div class="page-header">
                    <div><h1>All Books</h1><p class="welcome-sub">Explore our collection of <span id="booksCount">0</span> books</p></div>
                </div>
                <div class="filter-bar">
                    <div class="filters">
                        <select id="categoryFilter" class="filter-select"><option value="">All Categories</option></select>
                        <select id="statusFilter" class="filter-select"><option value="">All Status</option><option value="available">Available</option><option value="borrowed">Borrowed</option></select>
                        <select id="sortFilter" class="filter-select"><option value="rating">Sort: Rating</option><option value="title-az">Title A-Z</option><option value="title-za">Title Z-A</option></select>
                    </div>
                    <div class="search-bar compact"><i class="fas fa-search"></i><input type="text" id="bookSearch" placeholder="Search books..."></div>
                </div>
                <div class="cards-grid" id="booksGrid"></div>
                <div class="empty-state" id="booksEmpty" style="display:none;"><i class="fas fa-book"></i><h3>No books found</h3><p>Try adjusting your filters</p></div>
            </div>

            <!-- ============= NEWSPAPERS ============= -->
            <div class="page" id="page-newspapers" style="display:none;">
                <div class="page-header"><div><h1>Newspapers</h1><p class="welcome-sub">Stay informed with today's top stories · <span id="newspapersCount">0</span> newspapers</p></div></div>
                <div class="filter-bar">
                    <div class="filters">
                        <select id="newsCategoryFilter" class="filter-select"><option value="">All Categories</option><option value="National">National</option><option value="International">International</option><option value="Business">Business</option><option value="Technology">Technology</option><option value="Sports">Sports</option></select>
                        <select id="newsSortFilter" class="filter-select"><option value="rating">Sort: Rating</option><option value="title-az">Title A-Z</option><option value="title-za">Title Z-A</option></select>
                    </div>
                    <div class="search-bar compact"><i class="fas fa-search"></i><input type="text" id="newsSearch" placeholder="Search newspapers..."></div>
                </div>
                <div class="cards-grid" id="newspapersGrid"></div>
                <div class="empty-state" id="newspapersEmpty" style="display:none;"><i class="fas fa-newspaper"></i><h3>No newspapers found</h3><p>Try adjusting your filters</p></div>
            </div>

            <!-- ============= MAGAZINES ============= -->
            <div class="page" id="page-magazines" style="display:none;">
                <div class="page-header"><div><h1>Magazines</h1><p class="welcome-sub">Curated reads for every interest · <span id="magazinesCount">0</span> magazines</p></div></div>
                <div class="filter-bar">
                    <div class="filters">
                        <select id="magCategoryFilter" class="filter-select"><option value="">All Categories</option><option value="Science">Science</option><option value="Technology">Technology</option><option value="Fashion">Fashion</option><option value="Business">Business</option><option value="Lifestyle">Lifestyle</option><option value="News">News</option></select>
                        <select id="magSortFilter" class="filter-select"><option value="rating">Sort: Rating</option><option value="title-az">Title A-Z</option><option value="title-za">Title Z-A</option></select>
                    </div>
                    <div class="search-bar compact"><i class="fas fa-search"></i><input type="text" id="magSearch" placeholder="Search magazines..."></div>
                </div>
                <div class="cards-grid" id="magazinesGrid"></div>
                <div class="empty-state" id="magazinesEmpty" style="display:none;"><i class="fas fa-book-open"></i></i><h3>No magazines found</h3><p>Try adjusting your filters</p></div>
            </div>
  
            <!-- ============= MY LIBRARY ============= -->
            <div class="page" id="page-mylibrary" style="display:none;">
                <div class="page-header"><div><h1>My Library</h1><p class="welcome-sub">Manage your personal collection</p></div></div>
                <div class="tab-bar">
                    <button class="tab-btn active" data-tab="borrowed" onclick="switchLibTab(this)">Borrowed</button>
                    <button class="tab-btn" data-tab="reading" onclick="switchLibTab(this)">Reading Now</button>
                    <button class="tab-btn" data-tab="completed" onclick="switchLibTab(this)">Completed</button>
                    <button class="tab-btn" data-tab="favorites" onclick="switchLibTab(this)">Favorites</button>
                    <button class="tab-btn" data-tab="wishlist" onclick="switchLibTab(this)">Wishlist</button>
                </div>
                <div class="cards-grid" id="myLibraryGrid"></div>
                <div class="empty-state" id="myLibraryEmpty" style="display:none;"><i class="fas fa-shelf-empty"></i><h3>Empty Shelf</h3><p>Start borrowing books to build your library!</p></div>
            </div>

            <!-- ============= FAVORITES ============= -->
            <div class="page" id="page-favorites" style="display:none;">
                <div class="page-header"><div><h1><i class="fas fa-heart heart-icon"></i> Favorites</h1><p class="welcome-sub">Your bookmarked collection</p></div></div>
                <div class="cards-grid" id="favoritesGrid"></div>
                <div class="empty-state" id="favoritesEmpty" style="display:none;"><i class="fas fa-heart"></i><h3>No favorites yet</h3><p>Click the heart on any item to save it here</p></div>
            </div>

            <!-- ============= WISHLIST ============= -->
            <div class="page" id="page-wishlist" style="display:none;">
                <div class="page-header"><div><h1><i class="fas fa-bookmark" style="color:var(--primary)"></i> Wishlist</h1><p class="welcome-sub">Items you want to read later</p></div></div>
                <div class="cards-grid" id="wishlistGrid"></div>
                <div class="empty-state" id="wishlistEmpty" style="display:none;"><i class="fas fa-bookmark"></i><h3>Your Wishlist is Empty</h3><p>Explore the library and save books you want to read later.</p></div>
            </div>

            <!-- ============= HISTORY ============= -->
            <div class="page" id="page-history" style="display:none;">
                <div class="page-header"><div><h1><i class="fas fa-history"></i> Reading History</h1><p class="welcome-sub">Track your reading journey</p></div></div>
                <div class="history-list" id="historyList"></div>
                <div class="empty-state" id="historyEmpty" style="display:none;"><i class="fas fa-history"></i><h3>No history yet</h3><p>Start reading to build your history</p></div>
            </div>

            <!-- ============= STREAK ============= -->
            <div class="page" id="page-streak" style="display:none;">
                <div class="page-header"><div><h1><i class="fas fa-fire fire-icon"></i> Reading Streak</h1><p class="welcome-sub">Keep the flame burning every day</p></div></div>

                <div class="streak-hero">
                    <div class="streak-hero-main">
                        <div class="big-fire"><i class="fas fa-fire"></i></div>
                        <div><div class="streak-hero-num" id="heroStreak">0</div><div class="streak-hero-text">Day Streak</div></div>
                    </div>
                    <div class="streak-hero-stats">
                        <div class="hero-stat"><div class="hero-stat-val" id="heroLongest">0</div><div class="hero-stat-lbl">Longest Streak</div></div>
                        <div class="hero-stat"><div class="hero-stat-val" id="heroReadDays">0</div><div class="hero-stat-lbl">Reading Days</div></div>
                        <div class="hero-stat"><div class="hero-stat-val" id="heroReadMin">0</div><div class="hero-stat-lbl">Total Minutes</div></div>
                        <div class="hero-stat"><div class="hero-stat-val" id="heroLastDate">--</div><div class="hero-stat-lbl">Last Read</div></div>
                    </div>
                </div>

                <div class="section-row">
                    <div class="section-row-main">
                        <div class="section">
                            <div class="section-header"><h2>This Month</h2></div>
                            <div class="streak-calendar" id="streakCalendar"></div>
                        </div>
                        <div class="section">
                            <div class="section-header"><h2>Achievements</h2><span class="ach-count" id="achCount">0/6</span></div>
                            <div class="achievements-grid" id="achievementsGrid"></div>
                        </div>
                    </div>
                    <aside class="section-row-side">
                        <div class="goal-card">
                            <h3>Daily Reading Goal</h3>
                            <select class="goal-select" id="goalSelect">
                                <option value="10">10 minutes</option>
                                <option value="20">20 minutes</option>
                                <option value="30" selected>30 minutes</option>
                                <option value="45">45 minutes</option>
                                <option value="60">60 minutes</option>
                            </select>
                            <div class="goal-circle"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="goal-bg"/><circle cx="60" cy="60" r="52" class="goal-progress" id="goalProgress2"/><text x="60" y="55" class="goal-num" id="goalMin2">0</text><text x="60" y="75" class="goal-unit">min</text></svg></div>
                            <p id="goalText2">of 30 min goal</p>
                        </div>
                        <div class="xp-card">
                            <div class="xp-top"><span>Reading XP</span><span id="xpTotal2">0 XP</span></div>
                            <div class="xp-bar"><div class="xp-fill" id="xpFill2"></div></div>
                            <div class="xp-level"><span>Level <span id="xpLevel2">1</span></span><span>Next: <span id="xpNext2">500</span> XP</span></div>
                        </div>
                    </aside>
                </div>
            </div>

            <!-- ============= TIMING ============= -->
            <div class="page" id="page-timing" style="display:none;">
                <div class="page-header"><div><h1><i class="fas fa-clock"></i> Library Timing</h1><p class="welcome-sub">Plan your visit accordingly</p></div></div>
                <div class="timing-card">
                    <div class="timing-status-big"><span class="status-indicator big" id="timingDot"></span><h2 id="timingHeader">Checking...</h2><p id="timingSub">--</p></div>
                    <div class="timing-table">
                        <div class="timing-row head"><span>Day</span><span>Opening Time</span><span>Status</span></div>
                        <div class="timing-row"><span>Monday</span><span>8:00 AM - 8:00 PM</span><span class="status-open">Open</span></div>
                        <div class="timing-row"><span>Tuesday</span><span>8:00 AM - 8:00 PM</span><span class="status-open">Open</span></div>
                        <div class="timing-row"><span>Wednesday</span><span>8:00 AM - 8:00 PM</span><span class="status-open">Open</span></div>
                        <div class="timing-row"><span>Thursday</span><span>8:00 AM - 8:00 PM</span><span class="status-open">Open</span></div>
                        <div class="timing-row"><span>Friday</span><span>8:00 AM - 8:00 PM</span><span class="status-open">Open</span></div>
                        <div class="timing-row"><span>Saturday</span><span>9:00 AM - 5:00 PM</span><span class="status-open">Open</span></div>
                        <div class="timing-row closed-row"><span>Sunday</span><span>--</span><span class="status-closed">Closed</span></div>
                    </div>
                </div>
            </div>

<!-- ============= FINES ============= -->
<div class="page" id="page-fines" style="display:none;">

    <div class="page-header">
        <div>
            <h1>
                <span class="fine-nav-icon fine-heading-icon">₹</span>
                Fines
            </h1>

            <p class="welcome-sub">
                Manage your overdue fines and payment history
            </p>
        </div>
    </div>


    <!-- FINE SUMMARY -->
    <div class="stats-grid">

        <div class="stat-card grad-purple">
            <div class="stat-icon">
                <i class="fas fa-wallet"></i>
            </div>

            <div>
                <div class="stat-value" id="totalFineAmount">
                    ₹0
                </div>

                <div class="stat-label">
                    Total Fine
                </div>
            </div>
        </div>


        <div class="stat-card grad-pink">
            <div class="stat-icon">
                <i class="fas fa-exclamation-triangle"></i>
            </div>

            <div>
                <div class="stat-value" id="pendingFineAmount">
                    ₹0
                </div>

                <div class="stat-label">
                    Pending Fine
                </div>
            </div>
        </div>


        <div class="stat-card grad-green">
            <div class="stat-icon">
                <i class="fas fa-check-circle"></i>
            </div>

            <div>
                <div class="stat-value" id="paidFineAmount">
                    ₹0
                </div>

                <div class="stat-label">
                    Paid Fine
                </div>
            </div>
        </div>


        <div class="stat-card grad-blue">
            <div class="stat-icon">
                <i class="fas fa-book"></i>
            </div>

            <div>
                <div class="stat-value" id="fineItemCount">
                    0
                </div>

                <div class="stat-label">
                    Items With Fine
                </div>
            </div>
        </div>

    </div>


    <!-- FILTER -->
    <div class="filter-bar">

        <div class="filters">

            <button
                class="tab-btn active"
                onclick="filterFines('all', this)">
                All
            </button>

            <button
                class="tab-btn"
                onclick="filterFines('pending', this)">
                Pending
            </button>

            <button
                class="tab-btn"
                onclick="filterFines('paid', this)">
                Paid
            </button>

        </div>

    </div>


    <!-- FINE LIST -->
    <div
        id="finesList"
        class="cards-grid">
    </div>


    <!-- EMPTY STATE -->
    <div
        class="empty-state"
        id="finesEmpty"
        style="display:none;">

        <i class="fas fa-circle-check"></i>

        <h3>No fines found</h3>

        <p>
            You currently don't have any fines.
        </p>

    </div>

</div>

            <!-- ============= SETTINGS ============= -->
            <div class="page" id="page-settings" style="display:none;">
                <div class="page-header"><div><h1><i class="fas fa-cog"></i> Settings</h1><p class="welcome-sub">Customize your experience</p></div></div>

                <div class="settings-section">
                    <h3><i class="fas fa-bell"></i> Notifications</h3>
                    <div class="settings-list">
                        <div class="setting-row"><div><div class="setting-title">Email Notifications</div><div class="setting-sub">Receive updates via email</div></div><label class="switch"><input type="checkbox" id="setEmail" checked><span class="slider"></span></label></div>
                        <div class="setting-row"><div><div class="setting-title">SMS Notifications</div><div class="setting-sub">Get alerts on your phone</div></div><label class="switch"><input type="checkbox" id="setSms"><span class="slider"></span></label></div>
                    </div>
                </div>

                <div class="settings-section">
                    <h3><i class="fas fa-palette"></i> Appearance</h3>
                    <div class="settings-list">
                        <div class="setting-row"><div><div class="setting-title">Dark Mode</div><div class="setting-sub">Switch to dark theme</div></div><label class="switch"><input type="checkbox" id="setDark"><span class="slider"></span></label></div>
                        <div class="setting-row"><div><div class="setting-title">Reading Font Size</div><div class="setting-sub">Adjust reader text size</div></div><select id="setFont" class="setting-select"><option value="14">Small (14px)</option><option value="16" selected>Medium (16px)</option><option value="18">Large (18px)</option><option value="20">Extra Large (20px)</option></select></div>
                        <div class="setting-row"><div><div class="setting-title">Reader Theme</div><div class="setting-sub">Choose your reading mode</div></div><select id="setReaderTheme" class="setting-select"><option value="light">Light</option><option value="sepia">Sepia</option><option value="dark">Dark</option></select></div>
                    </div>
                </div>

                <div class="settings-section demo-section">
                    <h3><i class="fas fa-flask"></i> Demo / Development</h3>
                    <p class="demo-notice">These controls let you demo features instantly without waiting days.</p>
                    <div class="demo-controls">
                        <button class="btn-primary" onclick="demoAddStreak7()"><i class="fas fa-fire"></i> Start 7-Day Streak</button>
                        <button class="btn-outline" onclick="demoAddToday()"><i class="fas fa-calendar-check"></i> Add Today's Reading</button>
                        <button class="btn-danger" onclick="demoResetStreak()"><i class="fas fa-redo"></i> Reset Streak</button>
                        <button class="btn-outline" onclick="demoShowOTP()"><i class="fas fa-key"></i> Show Demo OTP</button>
                    </div>
                </div>

                <div class="settings-section danger-section">
                    <h3><i class="fas fa-exclamation-triangle"></i> Danger Zone</h3>
                    <div class="settings-list">
                        <div class="setting-row"><div><div class="setting-title">Clear All Data</div><div class="setting-sub">Reset account, books, streak, settings</div></div><button class="btn-danger-outline" onclick="confirmResetAll()"><i class="fas fa-trash"></i> Reset All</button></div>
                    </div>
                </div>
            </div>

            <!-- ============= PROFILE ============= -->
            <div class="page" id="page-profile" style="display:none;">
                <div class="profile-banner">
                    <div class="profile-banner-overlay"></div>
                    <div class="profile-banner-content">
                        <div class="profile-avatar big" id="profileAvatar">JD</div>
                        <div class="profile-main-info">
                            <h2 id="profileName">John Doe</h2>
                            <div class="profile-verified"><i class="fas fa-check-circle"></i> Verified Member</div>
                            <div class="profile-contact-mini"><span><i class="fas fa-envelope"></i> <span id="profileEmail">demo@libra.tech</span></span><span><i class="fas fa-phone"></i> <span id="profilePhone">--</span></span><span><i class="fas fa-id-badge"></i> Member ID: <span id="profileMemberId">--</span></span></div>
                        </div>
                    </div>
                </div>
                <div class="profile-stats-row">
                    <div class="profile-stat"><div class="ps-num" id="psBorrowed">0</div><div class="ps-label">Borrowed</div></div>
                    <div class="profile-stat"><div class="ps-num" id="psFavs">0</div><div class="ps-label">Favorites</div></div>
                    <div class="profile-stat"><div class="ps-num" id="psStreak">0</div><div class="ps-label">Day Streak</div></div>
                    <div class="profile-stat"><div class="ps-num" id="psXP">0</div><div class="ps-label">XP Earned</div></div>
                </div>
                <div class="settings-section">
                    <h3><i class="fas fa-user-edit"></i> Change Profile Picture</h3>
                    <div class="profile-pic-change">
                        <div class="profile-avatar medium" id="profileAvatarMed">JD</div>
                        <label class="btn-primary"><i class="fas fa-upload"></i> Upload Image<input type="file" id="avatarInput" accept="image/*" hidden></label>
                    </div>
                </div>
            </div>
        </main>
    </div>

    <!-- ===================== BOOK DETAILS MODAL ===================== -->
    <div class="modal-overlay" id="bookModal" onclick="closeBookModal(event)">
        <div class="modal book-modal" onclick="event.stopPropagation()">
            <button class="modal-close" onclick="closeBookModal()"><i class="fas fa-times"></i></button>
            <div class="modal-body" id="bookModalBody"></div>
        </div>
    </div>

    <!-- ===================== ONLINE READER ===================== -->
    <div class="reader-overlay" id="readerOverlay" style="display:none;">
        <div class="reader-header" id="readerHeader">
            <button class="reader-btn" onclick="closeReader()"><i class="fas fa-arrow-left"></i></button>
            <div class="reader-title" id="readerTitle">Reading</div>
            <div class="reader-actions">
                <div class="reader-progress-mini"><span id="readerProgressText">0%</span><div class="reader-progress-bar"><div class="reader-progress-fill" id="readerProgressFill"></div></div></div>
                <button class="reader-btn" id="readerBookmarkBtn" onclick="toggleReaderBookmark()" title="Bookmark"><i class="far fa-bookmark"></i></button>
                <button class="reader-btn" onclick="toggleReaderSettings()" title="Settings"><i class="fas fa-cog"></i></button>
            </div>
        </div>
        <div class="reader-settings-panel" id="readerSettingsPanel">
            <div class="rs-group"><label>Font Size</label><div class="rs-controls"><button onclick="changeFontSize(-2)"><i class="fas fa-minus"></i></button><span id="fontSizeLabel">16px</span><button onclick="changeFontSize(2)"><i class="fas fa-plus"></i></button></div></div>
            <div class="rs-group"><label>Theme</label><div class="rs-theme-buttons"><button onclick="setReaderTheme('light')" class="theme-btn theme-light">A</button><button onclick="setReaderTheme('sepia')" class="theme-btn theme-sepia">A</button><button onclick="setReaderTheme('dark')" class="theme-btn theme-dark">A</button></div></div>
            <div class="rs-group"><label>Reading Time</label><div class="rs-timer" id="readerTimer">00:00</div></div>
        </div>
        <div class="reader-content" id="readerContent">
            <div class="reader-inner" id="readerInner"></div>
        </div>
        <div class="reader-footer">
            <button class="reader-nav-btn" onclick="readerPrev()"><i class="fas fa-chevron-left"></i> Previous</button>
            <div class="reader-chapter-info">Chapter <span id="readerChapNum">1</span> of <span id="readerChapTotal">5</span></div>
            <button class="reader-nav-btn" onclick="readerNext()">Next <i class="fas fa-chevron-right"></i></button>
        </div>
    </div>

    <!-- ===================== CONFIRMATION MODAL ===================== -->
    <div class="modal-overlay" id="confirmModal" onclick="closeConfirmModal(event)">
        <div class="modal confirm-modal" onclick="event.stopPropagation()">
            <div class="confirm-icon" id="confirmIcon"><i class="fas fa-question-circle"></i></div>
            <h3 id="confirmTitle">Are you sure?</h3>
            <p id="confirmMsg">This action cannot be undone.</p>
            <div class="confirm-actions">
                <button class="btn-ghost" onclick="closeConfirmModal(false)">Cancel</button>
                <button class="btn-primary" id="confirmOkBtn" onclick="closeConfirmModal(true)">Confirm</button>
            </div>
        </div>
    </div>

    <!-- ===================== LOADING OVERLAY ===================== -->
    <div class="loading-overlay" id="loadingOverlay" style="display:none;">
        <div class="spinner"></div>
    </div>

    <script src="script.js"></script>
</body>
</html>
