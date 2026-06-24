// app.js - Main Application logic for user app and admin panel

// Safe localStorage wrapper to prevent crashes when running via file:// protocol or in sandboxed webviews
let dbStorage = window.localStorage;
try {
  const testKey = "__ak_test_storage__";
  window.localStorage.setItem(testKey, "test");
  window.localStorage.removeItem(testKey);
} catch (e) {
  console.warn("localStorage is not available. Using in-memory fallback storage.");
  const memoryStore = {};
  dbStorage = {
    getItem(key) {
      return key in memoryStore ? memoryStore[key] : null;
    },
    setItem(key, value) {
      memoryStore[key] = String(value);
    },
    removeItem(key) {
      delete memoryStore[key];
    },
    clear() {
      for (const key in memoryStore) {
        delete memoryStore[key];
      }
    },
    key(index) {
      return Object.keys(memoryStore)[index] || null;
    },
    get length() {
      return Object.keys(memoryStore).length;
    }
  };
}

// ==========================================================================
// MOCK DATABASE LAYER (dbStorage Helper)
// ==========================================================================
const INITIAL_OFFERS = [
  {
    id: "off-tide",
    title: "Tide",
    subtitle: "Video KYC Completion",
    coins: 150.00,
    rating: 5.0,
    category: "Demat Account",
    isTrending: false,
    logoColor: "#1e3a8a",
    logoText: "tide",
    description: "Complete your Video KYC on Tide Business Account to unlock rewards.",
    steps: [
      "Click on 'Start Campaign' below to visit Tide.",
      "Register using your mobile number and email.",
      "Complete your online Video KYC using PAN & Aadhaar.",
      "Once your account is successfully activated, take a screenshot of your dashboard.",
      "Submit the screenshot name or registered email in the proof section."
    ],
    active: true
  },
  {
    id: "off-coinswitch",
    title: "CoinSwitch",
    subtitle: "Trade",
    coins: 200.00,
    rating: 5.0,
    category: "Trending",
    isTrending: true,
    logoColor: "#059669",
    logoText: "coinswitch",
    description: "Create an account on CoinSwitch and complete a trade to earn points.",
    steps: [
      "Click 'Start Campaign' and download the CoinSwitch app.",
      "Sign up and complete your basic KYC verification.",
      "Link your bank account and deposit any amount.",
      "Execute your first trade (buy/sell any crypto).",
      "Submit your registered mobile number and transaction ID below."
    ],
    active: true
  },
  {
    id: "off-upstox",
    title: "Upstox",
    subtitle: "Account Opening",
    coins: 300.00,
    rating: 5.0,
    category: "Demat Account",
    isTrending: true,
    logoColor: "#4b0082",
    logoText: "upstox",
    description: "Open a free Demat and Trading account with Upstox today.",
    steps: [
      "Click 'Start Campaign' to open the Upstox registration page.",
      "Enter details and verify OTP.",
      "Submit Aadhaar, PAN card, and bank account for verification.",
      "Complete the E-sign process using Aadhaar OTP.",
      "Once the account is opened, submit your client ID (UCC) and full name."
    ],
    active: true
  }
];

const INITIAL_USERS = [
  {
    id: "user-1",
    name: "MOLUGURI AKSHAY",
    email: "moluguri.akshay@example.com",
    phone: "+91 98765 43210",
    password: "password123",
    upiId: "moluguri@ybl",
    bankName: "State Bank of India",
    bankAccount: "31245678901",
    bankIfsc: "SBIN0001234",
    balance: 6.00,
    totalEarned: 6.00,
    totalWithdrawn: 0.00,
    referCode: "AK9928",
    status: "Active", // "Active", "Banned"
    referrals: [
      { name: "Srinivas Reddy", status: "Completed", reward: 10.00, date: "12 Mar 2026" },
      { name: "Anil Kumar", status: "Pending", reward: 0.00, date: "15 Mar 2026" }
    ]
  }
];

const INITIAL_TRANSACTIONS = [
  {
    id: "tx-1",
    userId: "user-1",
    title: "Day 1 Check-In",
    amount: 1.00,
    type: "credit", // credit, debit
    status: "SUCCESS", // SUCCESS, PENDING, REJECTED
    date: "16 Mar, 11:05 AM",
    rawDate: new Date("2026-03-16T11:05:00")
  },
  {
    id: "tx-2",
    userId: "user-1",
    title: "Lucky Scratch Card",
    amount: 5.00,
    type: "credit",
    status: "SUCCESS",
    date: "15 Mar, 04:30 PM",
    rawDate: new Date("2026-03-15T16:30:00")
  }
];

const INITIAL_WITHDRAWALS = [];

class AKDB {
  static init() {
    if (!dbStorage.getItem("ak_db_initialized")) {
      dbStorage.setItem("ak_users", JSON.stringify(INITIAL_USERS));
      dbStorage.setItem("ak_offers", JSON.stringify(INITIAL_OFFERS));
      dbStorage.setItem("ak_transactions", JSON.stringify(INITIAL_TRANSACTIONS));
      dbStorage.setItem("ak_withdrawals", JSON.stringify(INITIAL_WITHDRAWALS));
      dbStorage.setItem("ak_current_user_id", "user-1");
      dbStorage.setItem("ak_user_logged_in", "true"); // Auto-login default user for immediate preview!
      dbStorage.setItem("ak_db_initialized", "true");
    }
    // Set default system settings if they do not exist
    if (!dbStorage.getItem("ak_settings_refer_bonus")) {
      dbStorage.setItem("ak_settings_refer_bonus", "10.00");
    }
    if (!dbStorage.getItem("ak_settings_signup_bonus")) {
      dbStorage.setItem("ak_settings_signup_bonus", "5.00");
    }
    if (!dbStorage.getItem("ak_settings_admin_passcode")) {
      dbStorage.setItem("ak_settings_admin_passcode", "akshay123M@");
    }
    // Set default ad settings
    if (!dbStorage.getItem("ak_settings_ads_enabled")) {
      dbStorage.setItem("ak_settings_ads_enabled", "true");
    }
    if (!dbStorage.getItem("ak_settings_ads_script_code")) {
      dbStorage.setItem("ak_settings_ads_script_code", '<div style="background:rgba(75,73,233,0.1); color:#4B49E9; border:1px dashed #4B49E9; padding:10px; width:100%; border-radius:6px; font-weight:700; font-size:11px;">Programmatic Ad Slot - Integration Successful</div>');
    }
    if (!dbStorage.getItem("ak_settings_ads_script_position")) {
      dbStorage.setItem("ak_settings_ads_script_position", "bottom");
    }
    if (!dbStorage.getItem("ak_settings_ads_video_reward")) {
      dbStorage.setItem("ak_settings_ads_video_reward", "1.50");
    }
    if (!dbStorage.getItem("ak_settings_ads_video_limit")) {
      dbStorage.setItem("ak_settings_ads_video_limit", "5");
    }
    if (!dbStorage.getItem("ak_settings_ads_video_duration")) {
      dbStorage.setItem("ak_settings_ads_video_duration", "10");
    }
    if (!dbStorage.getItem("ak_settings_ads_sponsorships")) {
      const defaultSponsors = [
        {
          id: "sponsor-1",
          title: "Join Telegram Channel",
          subtitle: "Get instant campaign updates & loot alerts",
          image: "https://img.icons8.com/color/96/telegram-app.png",
          link: "https://t.me/ak_campaigns",
          reward: 0.50,
          active: true
        },
        {
          id: "sponsor-2",
          title: "Premium Upstox Offer",
          subtitle: "Open Upstox account & get direct 300 AK coins",
          image: "https://img.icons8.com/color/96/upstox.png",
          link: "https://upstox.com",
          reward: 1.00,
          active: true
        },
        {
          id: "sponsor-3",
          title: "Partner Monetag Ad Network",
          subtitle: "Complete survey tasks to claim bonus payout",
          image: "https://img.icons8.com/color/96/web-ad.png",
          link: "https://monetag.com",
          reward: 0.25,
          active: false
        }
      ];
      dbStorage.setItem("ak_settings_ads_sponsorships", JSON.stringify(defaultSponsors));
    }
  }

  // Users API
  static getUsers() {
    this.init();
    return JSON.parse(dbStorage.getItem("ak_users")) || [];
  }

  static saveUsers(users) {
    dbStorage.setItem("ak_users", JSON.stringify(users));
  }

  static getCurrentUser() {
    this.init();
    const users = this.getUsers();
    const currentId = dbStorage.getItem("ak_current_user_id");
    return users.find(u => u.id === currentId) || users[0];
  }

  static updateCurrentUser(userData) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userData.id);
    if (index !== -1) {
      users[index] = { ...users[index], ...userData };
      this.saveUsers(users);
      // Dispatch storage event to trigger real-time updates in other views
      window.dispatchEvent(new Event("storage"));
      return true;
    }
    return false;
  }

  // Offers API
  static getOffers() {
    this.init();
    return JSON.parse(dbStorage.getItem("ak_offers")) || [];
  }

  static saveOffers(offers) {
    dbStorage.setItem("ak_offers", JSON.stringify(offers));
    window.dispatchEvent(new Event("storage"));
  }

  static addOffer(offer) {
    const offers = this.getOffers();
    offer.id = "off-" + Date.now();
    offers.push(offer);
    this.saveOffers(offers);
    return offer;
  }

  static updateOffer(updatedOffer) {
    const offers = this.getOffers();
    const index = offers.findIndex(o => o.id === updatedOffer.id);
    if (index !== -1) {
      offers[index] = updatedOffer;
      this.saveOffers(offers);
      return true;
    }
    return false;
  }

  // Transactions API
  static getTransactions() {
    this.init();
    const txs = JSON.parse(dbStorage.getItem("ak_transactions")) || [];
    return txs.sort((a, b) => new Date(b.rawDate) - new Date(a.rawDate));
  }

  static addTransaction(tx) {
    const txs = JSON.parse(dbStorage.getItem("ak_transactions")) || [];
    tx.id = "tx-" + Date.now();
    tx.rawDate = new Date().toISOString();
    tx.date = this.formatDate(new Date());
    txs.push(tx);
    dbStorage.setItem("ak_transactions", JSON.stringify(txs));
    window.dispatchEvent(new Event("storage"));
    return tx;
  }

  // Withdrawals API
  static getWithdrawals() {
    this.init();
    return JSON.parse(dbStorage.getItem("ak_withdrawals")) || [];
  }

  static addWithdrawal(w) {
    const withdrawals = this.getWithdrawals();
    w.id = "wdr-" + Date.now();
    w.date = this.formatDate(new Date());
    w.status = "PENDING";
    withdrawals.push(w);
    dbStorage.setItem("ak_withdrawals", JSON.stringify(withdrawals));
    
    // Add pending transaction
    this.addTransaction({
      userId: w.userId,
      title: `Withdrawal to ${w.method.toUpperCase()}`,
      amount: w.amount,
      type: "debit",
      status: "PENDING",
      withdrawalId: w.id
    });
    
    window.dispatchEvent(new Event("storage"));
    return w;
  }

  static updateWithdrawalStatus(withdrawalId, status, rejectReason = "") {
    const withdrawals = this.getWithdrawals();
    const wIndex = withdrawals.findIndex(w => w.id === withdrawalId);
    if (wIndex === -1) return false;
    
    const withdrawal = withdrawals[wIndex];
    withdrawal.status = status;
    if (rejectReason) withdrawal.rejectReason = rejectReason;
    
    // Update matching transaction status
    const txs = JSON.parse(dbStorage.getItem("ak_transactions")) || [];
    const txIndex = txs.findIndex(t => t.withdrawalId === withdrawalId);
    if (txIndex !== -1) {
      txs[txIndex].status = status;
      dbStorage.setItem("ak_transactions", JSON.stringify(txs));
    }

    // Update user balance if success or if rejected (refund)
    const users = this.getUsers();
    const uIndex = users.findIndex(u => u.id === withdrawal.userId);
    if (uIndex !== -1) {
      const user = users[uIndex];
      if (status === "SUCCESS") {
        user.totalWithdrawn += withdrawal.amount;
      } else if (status === "REJECTED") {
        user.balance += withdrawal.amount;
      }
      users[uIndex] = user;
      this.saveUsers(users);
    }
    
    dbStorage.setItem("ak_withdrawals", JSON.stringify(withdrawals));
    window.dispatchEvent(new Event("storage"));
    return true;
  }

  // Verification Tasks (Offer claim proofs) API
  static getOfferSubmissions() {
    this.init();
    return JSON.parse(dbStorage.getItem("ak_offer_submissions")) || [];
  }

  static addOfferSubmission(submission) {
    this.init();
    const subs = JSON.parse(dbStorage.getItem("ak_offer_submissions")) || [];
    submission.id = "sub-" + Date.now();
    submission.date = this.formatDate(new Date());
    submission.status = "PENDING";
    subs.push(submission);
    dbStorage.setItem("ak_offer_submissions", JSON.stringify(subs));

    // Also add to transactions as PENDING
    this.addTransaction({
      userId: submission.userId,
      title: `${submission.offerTitle} Claim`,
      amount: submission.coins,
      type: "credit",
      status: "PENDING",
      submissionId: submission.id
    });

    window.dispatchEvent(new Event("storage"));
    return submission;
  }

  static updateOfferSubmissionStatus(submissionId, status, rejectReason = "") {
    this.init();
    const subs = JSON.parse(dbStorage.getItem("ak_offer_submissions")) || [];
    const index = subs.findIndex(s => s.id === submissionId);
    if (index === -1) return false;

    const sub = subs[index];
    sub.status = status;
    if (rejectReason) sub.rejectReason = rejectReason;
    subs[index] = sub;
    dbStorage.setItem("ak_offer_submissions", JSON.stringify(subs));

    // Update matching transaction status
    const txs = JSON.parse(dbStorage.getItem("ak_transactions")) || [];
    const txIndex = txs.findIndex(t => t.submissionId === submissionId);
    if (txIndex !== -1) {
      txs[txIndex].status = status;
      dbStorage.setItem("ak_transactions", JSON.stringify(txs));
    }

    // Update user balance if success
    if (status === "SUCCESS") {
      const users = this.getUsers();
      const uIndex = users.findIndex(u => u.id === sub.userId);
      if (uIndex !== -1) {
        users[uIndex].balance += sub.coins;
        users[uIndex].totalEarned += sub.coins;
        this.saveUsers(users);
      }
    }

    window.dispatchEvent(new Event("storage"));
    return true;
  }

  // Utilities
  static formatDate(date) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const day = date.getDate();
    const month = months[date.getMonth()];
    let hours = date.getHours();
    let minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    minutes = minutes < 10 ? "0" + minutes : minutes;
    return `${day} ${month}, ${hours}:${minutes} ${ampm}`;
  }
}

// ==========================================================================
// CORE APPLICATION CONTROLLER
// ==========================================================================

// Global variables for game states
let scratchCanvas, scratchCtx, isScratching = false;
let wheelCanvas, wheelCtx;
let isSpinning = false;
let adTimerInterval, adTimeRemaining = 10, isAdPlaying = false;
let currentClaimOffer = null;

// Slices for the Spin Wheel
const WHEEL_SLICES = [
  { text: "0.50", value: 0.50, color: "#4B49E9" },
  { text: "2.00", value: 2.00, color: "#10B981" },
  { text: "TRY AGAIN", value: 0.00, color: "#64748B" },
  { text: "5.00", value: 5.00, color: "#F97316" },
  { text: "1.00", value: 1.00, color: "#4B49E9" },
  { text: "10.0", value: 10.00, color: "#EF4444" },
  { text: "0.10", value: 0.10, color: "#FACC15" },
  { text: "1.50", value: 1.50, color: "#10B981" }
];

document.addEventListener("DOMContentLoaded", () => {
  // Initialize Database
  AKDB.init();

  // Initialize UI components
  initViewRouting();
  initSidebarDrawer();
  initInteractiveGames();
  initOffersSection();
  initWalletSection();
  initReferSection();
  initAuthFlow();
  
  // Initialize Admin Panel
  initAdminPanel();

  // Boot Routing Check
  // Auto-login default user on first visit/load for an immediate dashboard preview
  if (dbStorage.getItem("ak_user_logged_in") !== "true" && dbStorage.getItem("ak_preview_logged_out") !== "true") {
    dbStorage.setItem("ak_user_logged_in", "true");
    dbStorage.setItem("ak_current_user_id", "user-1");
  }

  const isLoggedIn = dbStorage.getItem("ak_user_logged_in") === "true";
  if (isLoggedIn) {
    const user = AKDB.getCurrentUser();
    if (user && user.status === "Active") {
      document.getElementById("app-bottom-navigation").style.display = "grid";
      switchUserView("view-home");
      syncAllData();
    } else {
      handleUserSignOut();
    }
  } else {
    document.getElementById("app-bottom-navigation").style.display = "none";
    switchUserView("view-auth");
  }

  // Listen to local changes across screens
  window.addEventListener("storage", () => {
    syncAllData();
  });
});

// 2. USER ROUTING
function initViewRouting() {
  const tabs = {
    "tab-offers": "view-offers",
    "tab-rewards": "view-rewards",
    "tab-home": "view-home",
    "tab-wallet": "view-wallet",
    "tab-refer": "view-refer"
  };

  Object.keys(tabs).forEach(tabId => {
    const tabEl = document.getElementById(tabId);
    tabEl.addEventListener("click", () => {
      // Set active nav class
      document.querySelectorAll(".nav-tab").forEach(t => t.classList.remove("active"));
      tabEl.classList.add("active");

      // Switch view
      switchUserView(tabs[tabId]);
    });
  });

  // Links in home dashboard
  document.getElementById("home-view-all-offers").addEventListener("click", () => {
    triggerTab("tab-offers");
  });
  document.getElementById("home-go-wallet-btn").addEventListener("click", () => {
    triggerTab("tab-wallet");
  });
  
  // Drawer menu navigations
  document.getElementById("menu-link-wallet").addEventListener("click", () => {
    closeSidebarDrawer();
    triggerTab("tab-wallet");
  });
  document.getElementById("menu-link-refer").addEventListener("click", () => {
    closeSidebarDrawer();
    triggerTab("tab-refer");
  });
  document.getElementById("menu-link-rewards").addEventListener("click", () => {
    closeSidebarDrawer();
    triggerTab("tab-rewards");
  });
  document.getElementById("menu-link-transactions").addEventListener("click", () => {
    closeSidebarDrawer();
    triggerTab("tab-wallet");
    openModal("modal-history-list");
  });
  document.getElementById("menu-link-settings").addEventListener("click", () => {
    closeSidebarDrawer();
    openModal("modal-methods");
  });
  document.getElementById("menu-link-signout").addEventListener("click", () => {
    closeSidebarDrawer();
    handleUserSignOut();
  });
}

function switchUserView(viewId) {
  document.querySelectorAll(".app-view").forEach(v => v.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");
  
  if (viewId === "view-offers") {
    renderOffersList("offers-view-list", "All");
  } else if (viewId === "view-wallet") {
    renderRecentActivity();
  }
}

function triggerTab(tabId) {
  const tabEl = document.getElementById(tabId);
  if (tabEl) {
    tabEl.click();
  }
}

// 3. SIDEBAR DRAWER CONTROLLER
function initSidebarDrawer() {
  const triggers = ["home-menu-trigger", "offers-menu-trigger", "rewards-menu-trigger", "wallet-menu-trigger", "refer-menu-trigger"];
  
  triggers.forEach(tId => {
    const trigger = document.getElementById(tId);
    if (trigger) {
      trigger.addEventListener("click", openSidebarDrawer);
    }
  });

  document.getElementById("user-sidebar-overlay").addEventListener("click", closeSidebarDrawer);
  document.getElementById("menu-view-profile").addEventListener("click", () => {
    closeSidebarDrawer();
    openModal("modal-methods");
  });
}

function openSidebarDrawer() {
  document.getElementById("user-sidebar-drawer").classList.add("open");
  document.getElementById("user-sidebar-overlay").classList.add("active");
}

function closeSidebarDrawer() {
  document.getElementById("user-sidebar-drawer").classList.remove("open");
  document.getElementById("user-sidebar-overlay").classList.remove("active");
}

// 4. AUTHENTICATION & LOGIN FLOW
function initAuthFlow() {
  const btnSignIn = document.getElementById("btn-auth-toggle-signin");
  const btnSignUp = document.getElementById("btn-auth-toggle-signup");
  const panelSignIn = document.getElementById("auth-signin-form-panel");
  const panelSignUp = document.getElementById("auth-signup-form-panel");

  // Auth toggle click handlers
  btnSignIn.addEventListener("click", () => {
    btnSignIn.style.background = "var(--primary)";
    btnSignIn.style.color = "white";
    btnSignUp.style.background = "transparent";
    btnSignUp.style.color = "var(--text-secondary)";
    panelSignIn.style.display = "flex";
    panelSignUp.style.display = "none";
  });

  btnSignUp.addEventListener("click", () => {
    btnSignUp.style.background = "var(--primary)";
    btnSignUp.style.color = "white";
    btnSignIn.style.background = "transparent";
    btnSignIn.style.color = "var(--text-secondary)";
    panelSignUp.style.display = "flex";
    panelSignIn.style.display = "none";
  });

  // Action Buttons
  document.getElementById("btn-auth-login").addEventListener("click", handleUserSignIn);
  document.getElementById("btn-auth-register").addEventListener("click", handleUserSignUp);
  
  // Admin Gateway buttons (Secret Trigger: tap Golden AK Logo 5 times quickly on Login screen)
  let logoClickCount = 0;
  let logoClickTimer;
  const logoTrigger = document.getElementById("auth-logo-trigger");
  if (logoTrigger) {
    logoTrigger.addEventListener("click", () => {
      logoClickCount++;
      clearTimeout(logoClickTimer);
      if (logoClickCount >= 5) {
        logoClickCount = 0;
        openModal("modal-admin-auth");
      } else {
        logoClickTimer = setTimeout(() => {
          logoClickCount = 0;
        }, 2000);
      }
    });
  }
  
  document.getElementById("btn-admin-auth-submit").addEventListener("click", handleAdminSignIn);
  document.getElementById("btn-admin-signout").addEventListener("click", handleAdminSignOut);
}

function handleUserSignIn() {
  const identifier = document.getElementById("auth-login-identifier").value.trim().toLowerCase();
  const password = document.getElementById("auth-login-password").value.trim();

  // Secret admin code trigger: type "/admin" or "admin" in email field and click login to open passcode prompt
  if (identifier === "/admin" || identifier === "admin") {
    document.getElementById("auth-login-identifier").value = "";
    document.getElementById("auth-login-password").value = "";
    openModal("modal-admin-auth");
    return;
  }

  if (!identifier || !password) {
    alert("Please enter your email/phone and password!");
    return;
  }

  const users = AKDB.getUsers();
  const user = users.find(u => (u.email.toLowerCase() === identifier || u.phone === identifier) && u.password === password);

  if (!user) {
    alert("Invalid email/phone or password!");
    return;
  }

  if (user.status !== "Active") {
    alert("This account has been suspended by the administrator.");
    return;
  }

  // Set active session
  dbStorage.setItem("ak_current_user_id", user.id);
  dbStorage.setItem("ak_user_logged_in", "true");
  dbStorage.removeItem("ak_preview_logged_out");

  // Reset inputs
  document.getElementById("auth-login-identifier").value = "";
  document.getElementById("auth-login-password").value = "";

  // Launch User Portal
  document.getElementById("app-bottom-navigation").style.display = "grid";
  switchUserView("view-home");
  syncAllData();
  
  alert(`Welcome back, ${user.name}!`);
}

function handleUserSignUp() {
  const name = document.getElementById("auth-reg-name").value.trim();
  const email = document.getElementById("auth-reg-email").value.trim();
  const phone = document.getElementById("auth-reg-phone").value.trim();
  const password = document.getElementById("auth-reg-password").value.trim();
  const referCodeEntered = document.getElementById("auth-reg-refer").value.trim().toUpperCase();

  if (!name || !email || !phone || !password) {
    alert("Please fill in all fields (Name, Email, Phone, Password)!");
    return;
  }

  if (password.length < 6) {
    alert("Password must be at least 6 characters long!");
    return;
  }

  const users = AKDB.getUsers();
  
  // Check duplicates
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    alert("Email address is already registered!");
    return;
  }
  if (users.find(u => u.phone === phone)) {
    alert("Mobile number is already registered!");
    return;
  }

  const newUserId = "user-" + Date.now();
  const myReferCode = "AK" + Math.floor(1000 + Math.random() * 9000);
  let startingBalance = 0.00;

  const newUser = {
    id: newUserId,
    name: name,
    email: email,
    phone: phone,
    password: password,
    upiId: "",
    bankName: "",
    bankAccount: "",
    bankIfsc: "",
    balance: startingBalance,
    totalEarned: startingBalance,
    totalWithdrawn: 0.00,
    referCode: myReferCode,
    status: "Active",
    referrals: []
  };

  // Referral processing
  const signupBonus = parseFloat(dbStorage.getItem("ak_settings_signup_bonus") || "5.00");
  const referBonus = parseFloat(dbStorage.getItem("ak_settings_refer_bonus") || "10.00");

  if (referCodeEntered) {
    const referrer = users.find(u => u.referCode.toUpperCase() === referCodeEntered);
    if (referrer) {
      // Reward referrer
      referrer.balance += referBonus;
      referrer.totalEarned += referBonus;
      
      // Add referral log
      referrer.referrals.push({
        name: name,
        status: "Completed",
        reward: referBonus,
        date: AKDB.formatDate(new Date()).split(",")[0]
      });
      
      // Add transaction for referrer
      const txs = JSON.parse(dbStorage.getItem("ak_transactions")) || [];
      txs.push({
        id: "tx-" + Date.now() + "-ref",
        userId: referrer.id,
        title: `Referral Bonus: ${name}`,
        amount: referBonus,
        type: "credit",
        status: "SUCCESS",
        date: AKDB.formatDate(new Date()),
        rawDate: new Date().toISOString()
      });
      dbStorage.setItem("ak_transactions", JSON.stringify(txs));

      const rIdx = users.findIndex(u => u.id === referrer.id);
      users[rIdx] = referrer;

      // Reward new user
      newUser.balance = signupBonus;
      newUser.totalEarned = signupBonus;
      
      alert(`Referral code applied! You received a +${signupBonus.toFixed(2)} AK signup bonus.`);
    } else {
      alert("Invalid referral code entered. Proceeding with standard registration.");
    }
  }

  // Save new user
  users.push(newUser);
  AKDB.saveUsers(users);

  if (newUser.balance > 0) {
    AKDB.addTransaction({
      userId: newUserId,
      title: "Referral Signup Bonus",
      amount: signupBonus,
      type: "credit",
      status: "SUCCESS"
    });
  }

  // Set active session
  dbStorage.setItem("ak_current_user_id", newUserId);
  dbStorage.setItem("ak_user_logged_in", "true");
  dbStorage.removeItem("ak_preview_logged_out");

  // Reset fields
  document.getElementById("auth-reg-name").value = "";
  document.getElementById("auth-reg-email").value = "";
  document.getElementById("auth-reg-phone").value = "";
  document.getElementById("auth-reg-password").value = "";
  document.getElementById("auth-reg-refer").value = "";

  // Route to home
  document.getElementById("app-bottom-navigation").style.display = "grid";
  switchUserView("view-home");
  syncAllData();
  
  createConfetti();
}

function handleUserSignOut() {
  dbStorage.setItem("ak_user_logged_in", "false");
  dbStorage.setItem("ak_preview_logged_out", "true");
  document.getElementById("app-bottom-navigation").style.display = "none";
  switchUserView("view-auth");
  // Clean up drawer state
  closeSidebarDrawer();
}

// 4.1 ADMIN GATEWAY PASSCODE CHECK
function handleAdminSignIn() {
  const passcode = document.getElementById("admin-passcode-input").value;
  const adminPasscode = dbStorage.getItem("ak_settings_admin_passcode") || "akshay123M@";
  
  if (passcode === adminPasscode) {
    // Clear Admin Inputs
    document.getElementById("admin-passcode-input").value = "";
    closeModal("modal-admin-auth");

    // Hide User App Simulator pane
    document.getElementById("user-simulator-pane").style.display = "none";

    // Show Admin Dashboard pane full screen
    const adminPane = document.getElementById("admin-dashboard-pane");
    adminPane.style.display = "flex";
    adminPane.classList.add("active");

    // Trigger Admin Data Pull
    syncAdminData();
    alert("Administrator Dashboard Unlocked!");
  } else {
    alert("Invalid administrator security passcode!");
  }
}

function handleAdminSignOut() {
  // Hide Admin Panel
  const adminPane = document.getElementById("admin-dashboard-pane");
  adminPane.style.display = "none";
  adminPane.classList.remove("active");

  // Show User App Simulator Pane
  document.getElementById("user-simulator-pane").style.display = "flex";
  
  // Clear User Sessions and force login auth
  handleUserSignOut();
}

// 5. INTERACTIVE GAMES & POPUPS
function initInteractiveGames() {
  document.querySelectorAll("[data-close-modal]").forEach(btn => {
    btn.addEventListener("click", () => {
      closeModal(btn.getAttribute("data-close-modal"));
    });
  });

  // Home Quick Action triggers
  document.getElementById("act-daily").addEventListener("click", () => {
    openModal("modal-daily");
    renderDailyCheckinGrid();
  });
  document.getElementById("act-spin").addEventListener("click", () => {
    openModal("modal-spin");
    initSpinWheelCanvas();
  });
  document.getElementById("act-lucky").addEventListener("click", () => {
    openModal("modal-scratch");
    initScratchCardCanvas();
  });
  document.getElementById("act-watch").addEventListener("click", () => {
    openModal("modal-watch");
    resetVideoAdState();
  });

  // YouTube Banner triggers
  document.getElementById("youtube-banner-btn").addEventListener("click", () => {
    openModal("modal-youtube");
  });
  document.getElementById("home-alert-btn").addEventListener("click", () => {
    openModal("modal-youtube");
  });

  document.getElementById("btn-submit-yt").addEventListener("click", () => {
    const username = document.getElementById("yt-username").value.trim();
    if (!username) {
      alert("Please enter your YouTube username!");
      return;
    }

    const user = AKDB.getCurrentUser();
    
    AKDB.addOfferSubmission({
      userId: user.id,
      userName: user.name,
      offerId: "off-youtube",
      offerTitle: "YouTube Subscribe",
      coins: 5.00,
      proof: username,
      date: new Date().toISOString()
    });

    alert("Subscription proof submitted successfully! Admin will verify and credit coins soon.");
    document.getElementById("yt-username").value = "";
    closeModal("modal-youtube");
    syncAllData();
  });

  document.getElementById("btn-claim-daily").addEventListener("click", () => {
    const user = AKDB.getCurrentUser();
    const day = getTodayCheckinDay();
    const rewards = [1.00, 2.00, 3.00, 4.00, 5.00, 6.00, 10.00];
    const rewardAmt = rewards[day - 1];

    let checkinState = JSON.parse(dbStorage.getItem("ak_checkin_streak")) || { lastClaim: null, streak: 0 };
    const todayStr = new Date().toDateString();
    
    if (checkinState.lastClaim === todayStr) {
      alert("You have already claimed today's reward!");
      return;
    }

    user.balance += rewardAmt;
    user.totalEarned += rewardAmt;
    AKDB.updateCurrentUser(user);

    checkinState.lastClaim = todayStr;
    checkinState.streak = (checkinState.streak % 7) + 1;
    dbStorage.setItem("ak_checkin_streak", JSON.stringify(checkinState));

    AKDB.addTransaction({
      userId: user.id,
      title: `Day ${day} Check-In`,
      amount: rewardAmt,
      type: "credit",
      status: "SUCCESS"
    });

    createConfetti();
    alert(`Success! Credited +${rewardAmt.toFixed(2)} AK coins to your wallet!`);
    closeModal("modal-daily");
    syncAllData();
  });

  document.getElementById("btn-spin-wheel").addEventListener("click", () => {
    if (isSpinning) return;
    isSpinning = true;
    
    const randomSliceIdx = Math.floor(Math.random() * WHEEL_SLICES.length);
    const selectedSlice = WHEEL_SLICES[randomSliceIdx];
    
    const degreesPerSlice = 360 / WHEEL_SLICES.length;
    const sliceAngle = randomSliceIdx * degreesPerSlice;
    const targetRotation = 360 * 5 - sliceAngle - (degreesPerSlice / 2);
    
    const wheelCanvasEl = document.getElementById("spin-wheel-canvas");
    wheelCanvasEl.style.transform = `rotate(${targetRotation}deg)`;

    document.getElementById("spin-result-text").innerText = "Spinning...";

    setTimeout(() => {
      isSpinning = false;
      const value = selectedSlice.value;
      const text = selectedSlice.text;
      
      if (value > 0) {
        const user = AKDB.getCurrentUser();
        user.balance += value;
        user.totalEarned += value;
        AKDB.updateCurrentUser(user);

        AKDB.addTransaction({
          userId: user.id,
          title: `Spin Wheel Reward`,
          amount: value,
          type: "credit",
          status: "SUCCESS"
        });

        createConfetti();
        document.getElementById("spin-result-text").innerHTML = `<span style="color:var(--accent-green);">Congratulations! You won +${value.toFixed(2)} AK Coins!</span>`;
      } else {
        document.getElementById("spin-result-text").innerHTML = `<span style="color:var(--text-secondary);">${text}! Better luck next time!</span>`;
      }
      
      syncAllData();
      
      setTimeout(() => {
        if (!isSpinning) {
          wheelCanvasEl.style.transition = 'none';
          wheelCanvasEl.style.transform = `rotate(${-sliceAngle - (degreesPerSlice / 2)}deg)`;
          setTimeout(() => {
            wheelCanvasEl.style.transition = 'transform 4s cubic-bezier(0.1, 0.8, 0.1, 1)';
          }, 50);
        }
      }, 3000);

    }, 4100);
  });

  document.getElementById("btn-play-video").addEventListener("click", () => {
    if (isAdPlaying) return;

    const user = AKDB.getCurrentUser();
    if (!user) {
      alert("Please log in first!");
      return;
    }

    const videoReward = parseFloat(dbStorage.getItem("ak_settings_ads_video_reward") || "1.50");
    const videoLimit = parseInt(dbStorage.getItem("ak_settings_ads_video_limit") || "5", 10);
    const videoDuration = parseInt(dbStorage.getItem("ak_settings_ads_video_duration") || "10", 10);

    const todayStr = new Date().toDateString();
    let watchedToday = 0;
    if (user.lastAdDate === todayStr) {
      watchedToday = user.adCount || 0;
    }

    if (watchedToday >= videoLimit) {
      alert(`You have reached the daily limit of ${videoLimit} video ads! Check back tomorrow.`);
      return;
    }

    isAdPlaying = true;
    adTimeRemaining = videoDuration;

    const playBtn = document.getElementById("btn-play-video");
    const videoOverlay = document.getElementById("video-playing-overlay");
    const timerDisplay = document.getElementById("video-timer-display");
    const videoPlayer = document.getElementById("ad-video-player");
    const videoSpinner = document.getElementById("ad-video-spinner");
    const muteBtn = document.getElementById("btn-ad-mute");
    const closeBtn = document.querySelector("#modal-watch .modal-close-btn");

    if (playBtn) playBtn.style.display = "none";
    if (videoOverlay) videoOverlay.style.display = "block";
    if (timerDisplay) timerDisplay.innerText = `${adTimeRemaining}s`;
    if (closeBtn) closeBtn.style.display = "none"; // Lock close button during ad play

    // Initialize Video Player
    if (videoPlayer && videoSpinner) {
      videoSpinner.style.display = "block";
      videoPlayer.style.display = "block";
      
      // Select a sample video (uses Google sample video)
      videoPlayer.src = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";
      videoPlayer.load();
      videoPlayer.muted = false; // default unmuted
      
      videoPlayer.oncanplay = () => {
        videoSpinner.style.display = "none";
        videoPlayer.play().catch(e => {
          console.warn("Autoplay audio blocked. Muting video and playing.", e);
          videoPlayer.muted = true;
          updateMuteButtonUI(true);
        });
        if (muteBtn) muteBtn.style.display = "flex";
      };

      videoPlayer.onerror = (e) => {
        console.error("Video load error", e);
        // Fallback to offline mock image/animation if video fails
        videoSpinner.style.display = "none";
        videoPlayer.style.display = "none";
        if (videoOverlay) videoOverlay.innerText = "Playing Sponsored Media (Fallback)...";
      };
    }

    // Set up Countdown Timer Interval
    adTimerInterval = setInterval(() => {
      adTimeRemaining--;
      if (timerDisplay) timerDisplay.innerText = `${adTimeRemaining}s`;

      if (adTimeRemaining <= 0) {
        clearInterval(adTimerInterval);
        isAdPlaying = false;
        
        if (videoPlayer) {
          videoPlayer.pause();
          videoPlayer.style.display = "none";
        }
        if (muteBtn) muteBtn.style.display = "none";
        if (closeBtn) closeBtn.style.display = "block";

        // Credit user and save count
        const currentUser = AKDB.getCurrentUser();
        const curToday = new Date().toDateString();
        if (currentUser.lastAdDate === curToday) {
          currentUser.adCount = (currentUser.adCount || 0) + 1;
        } else {
          currentUser.lastAdDate = curToday;
          currentUser.adCount = 1;
        }

        currentUser.balance += videoReward;
        currentUser.totalEarned += videoReward;
        AKDB.updateCurrentUser(currentUser);

        AKDB.addTransaction({
          userId: currentUser.id,
          title: "Watch & Earn Ad Reward",
          amount: videoReward,
          type: "credit",
          status: "SUCCESS"
        });

        alert(`Ad Completed! You earned +${videoReward.toFixed(2)} AK coins.`);
        createConfetti();
        closeModal("modal-watch");
        syncAllData();
      }
    }, 1000);
  });

  // Mute/Unmute audio handler
  const muteBtn = document.getElementById("btn-ad-mute");
  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      const player = document.getElementById("ad-video-player");
      if (player) {
        player.muted = !player.muted;
        updateMuteButtonUI(player.muted);
      }
    });
  }

  function updateMuteButtonUI(isMuted) {
    const icon = document.getElementById("ad-mute-icon");
    if (icon) {
      if (isMuted) {
        // Mute icon SVG path
        icon.innerHTML = `<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.21.05-.42.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77zM4.27 3L3 4.27 7.73 9H4v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>`;
      } else {
        // Unmute icon SVG path
        icon.innerHTML = `<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>`;
      }
    }
  }
}

function openModal(modalId) {
  document.getElementById(modalId).classList.add("active");
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove("active");
  if (modalId === "modal-watch") {
    clearInterval(adTimerInterval);
    isAdPlaying = false;
    const player = document.getElementById("ad-video-player");
    if (player) {
      player.pause();
      player.src = "";
    }
  }
}

function getTodayCheckinDay() {
  const checkinState = JSON.parse(dbStorage.getItem("ak_checkin_streak")) || { lastClaim: null, streak: 0 };
  const todayStr = new Date().toDateString();
  
  if (checkinState.lastClaim === todayStr) {
    return checkinState.streak;
  }
  return (checkinState.streak % 7) + 1;
}

function renderDailyCheckinGrid() {
  const grid = document.getElementById("checkin-days-grid");
  grid.innerHTML = "";
  const rewards = [1.00, 2.00, 3.00, 4.00, 5.00, 6.00, 10.00];
  const activeDay = getTodayCheckinDay();
  const checkinState = JSON.parse(dbStorage.getItem("ak_checkin_streak")) || { lastClaim: null, streak: 0 };
  const todayClaimed = checkinState.lastClaim === new Date().toDateString();

  for (let i = 1; i <= 7; i++) {
    const isClaimed = i < activeDay || (i === activeDay && todayClaimed);
    const isActive = i === activeDay && !todayClaimed;
    
    const dayBox = document.createElement("div");
    dayBox.className = `checkin-day-box ${isClaimed ? 'claimed' : ''} ${isActive ? 'active-claim' : ''}`;
    
    dayBox.innerHTML = `
      <div class="checkin-day-num">Day ${i}</div>
      <div class="checkin-day-coins">
        <svg width="10" height="10" fill="currentColor" viewBox="0 0 20 20"><path d="M8.433 7.418c.554-.589 1.448-.589 2.002 0l.207.22 1.213-.933-.207-.22a3.542 3.542 0 00-4.99-.077 3.53 3.53 0 00-.087 4.985l.235.25 1.205-.944-.236-.25a1.53 1.53 0 01.057-2.162z"/><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-5H9v2h2v-2zm-2-2h2v-2H9v2z" clip-rule="evenodd"/></svg>
        +${rewards[i-1].toFixed(0)}
      </div>
    `;
    grid.appendChild(dayBox);
  }

  const btn = document.getElementById("btn-claim-daily");
  if (todayClaimed) {
    btn.disabled = true;
    btn.innerText = "Already Claimed Today";
    btn.style.opacity = 0.5;
  } else {
    btn.disabled = false;
    btn.innerText = "Claim Today's Reward";
    btn.style.opacity = 1;
  }
}

function createConfetti() {
  const container = document.getElementById("phone-viewport");
  const colors = ["#4B49E9", "#10B981", "#F97316", "#FACC15", "#EF4444", "#8B5CF6"];
  
  for (let i = 0; i < 40; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = `${Math.random() * 1.5}s`;
    piece.style.width = `${Math.random() * 8 + 5}px`;
    piece.style.height = piece.style.width;
    container.appendChild(piece);
    
    setTimeout(() => {
      piece.remove();
    }, 4000);
  }
}

// 5.1 SPIN WHEEL CANVAS DRAW
function initSpinWheelCanvas() {
  wheelCanvas = document.getElementById("spin-wheel-canvas");
  wheelCtx = wheelCanvas.getContext("2d");
  
  const width = wheelCanvas.width;
  const height = wheelCanvas.height;
  const cx = width / 2;
  const cy = height / 2;
  const radius = width / 2;
  
  wheelCtx.clearRect(0,0,width,height);
  
  const arcSize = (2 * Math.PI) / WHEEL_SLICES.length;
  
  WHEEL_SLICES.forEach((slice, idx) => {
    const angle = idx * arcSize;
    
    wheelCtx.beginPath();
    wheelCtx.fillStyle = slice.color;
    wheelCtx.moveTo(cx, cy);
    wheelCtx.arc(cx, cy, radius, angle, angle + arcSize);
    wheelCtx.lineTo(cx, cy);
    wheelCtx.fill();
    
    wheelCtx.save();
    wheelCtx.translate(cx, cy);
    wheelCtx.rotate(angle + arcSize / 2);
    wheelCtx.textAlign = "right";
    wheelCtx.fillStyle = "#ffffff";
    wheelCtx.font = "bold 11px Outfit, sans-serif";
    wheelCtx.fillText(slice.text, radius - 15, 4);
    wheelCtx.restore();
  });

  wheelCtx.beginPath();
  wheelCtx.fillStyle = "#ffffff";
  wheelCtx.arc(cx, cy, 18, 0, 2 * Math.PI);
  wheelCtx.fill();
  
  wheelCtx.beginPath();
  wheelCtx.fillStyle = "#F97316";
  wheelCtx.arc(cx, cy, 10, 0, 2 * Math.PI);
  wheelCtx.fill();
}

// 5.2 SCRATCH CARD CANVAS DRAW
function initScratchCardCanvas() {
  scratchCanvas = document.getElementById("scratch-canvas");
  scratchCtx = scratchCanvas.getContext("2d");
  
  const width = scratchCanvas.width;
  const height = scratchCanvas.height;
  
  scratchCtx.fillStyle = "#cbd5e1";
  scratchCtx.fillRect(0, 0, width, height);
  
  scratchCtx.font = "600 13px Outfit, sans-serif";
  scratchCtx.fillStyle = "#475569";
  scratchCtx.textAlign = "center";
  scratchCtx.fillText("SCRATCH CARD", width / 2, height / 2 - 10);
  scratchCtx.font = "500 10px Outfit, sans-serif";
  scratchCtx.fillText("Swipe to scratch and win", width / 2, height / 2 + 10);

  const randVal = Math.floor(Math.random() * 5) + 1;
  document.getElementById("scratch-win-value").innerText = `+${randVal.toFixed(2)} AK`;

  scratchCanvas.addEventListener("mousedown", scratchStart);
  scratchCanvas.addEventListener("mousemove", scratching);
  window.addEventListener("mouseup", scratchEnd);
  
  scratchCanvas.addEventListener("touchstart", scratchStart, { passive: true });
  scratchCanvas.addEventListener("touchmove", scratching, { passive: true });
  window.addEventListener("touchend", scratchEnd);
}

function scratchStart(e) {
  isScratching = true;
  scratch(e);
}

function scratching(e) {
  if (!isScratching) return;
  scratch(e);
}

function scratchEnd() {
  if (!isScratching) return;
  isScratching = false;
  
  const imgData = scratchCtx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height);
  const pixels = imgData.data;
  let transparentCount = 0;
  
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] === 0) {
      transparentCount++;
    }
  }
  
  const percentScratched = (transparentCount / (pixels.length / 4)) * 100;
  
  if (percentScratched > 50) {
    scratchCtx.clearRect(0, 0, scratchCanvas.width, scratchCanvas.height);
    
    const rewardValStr = document.getElementById("scratch-win-value").innerText;
    const value = parseFloat(rewardValStr);
    
    const user = AKDB.getCurrentUser();
    user.balance += value;
    user.totalEarned += value;
    AKDB.updateCurrentUser(user);

    AKDB.addTransaction({
      userId: user.id,
      title: "Scratch Lucky Draw",
      amount: value,
      type: "credit",
      status: "SUCCESS"
    });

    createConfetti();
    alert(`Woohoo! You scratched and won +${value.toFixed(2)} AK Coins!`);
    closeModal("modal-scratch");
    syncAllData();
  }
}

function scratch(e) {
  const rect = scratchCanvas.getBoundingClientRect();
  let clientX, clientY;
  
  if (e.touches && e.touches.length > 0) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
  } else {
    clientX = e.clientX;
    clientY = e.clientY;
  }
  
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  
  scratchCtx.globalCompositeOperation = 'destination-out';
  scratchCtx.beginPath();
  scratchCtx.arc(x, y, 16, 0, Math.PI * 2);
  scratchCtx.fill();
}

function resetVideoAdState() {
  const videoReward = parseFloat(dbStorage.getItem("ak_settings_ads_video_reward") || "1.50");
  const videoLimit = parseInt(dbStorage.getItem("ak_settings_ads_video_limit") || "5", 10);
  const videoDuration = parseInt(dbStorage.getItem("ak_settings_ads_video_duration") || "10", 10);
  
  // Set ad instructions and duration text
  const instructions = document.getElementById("ad-instructions-text");
  if (instructions) {
    instructions.innerHTML = `Watch the video for <b>${videoDuration} seconds</b> to receive <b>+${videoReward.toFixed(2)} AK</b> coins.`;
  }
  
  // Get user ad watch quota
  const user = AKDB.getCurrentUser();
  let watchedToday = 0;
  if (user) {
    const todayStr = new Date().toDateString();
    if (user.lastAdDate === todayStr) {
      watchedToday = user.adCount || 0;
    }
  }
  const quotaText = document.getElementById("ad-quota-text");
  if (quotaText) {
    quotaText.innerText = `Daily limit: ${watchedToday}/${videoLimit} watched today`;
  }

  // UI elements reset
  const playBtn = document.getElementById("btn-play-video");
  const videoOverlay = document.getElementById("video-playing-overlay");
  const timerDisplay = document.getElementById("video-timer-display");
  const videoPlayer = document.getElementById("ad-video-player");
  const videoSpinner = document.getElementById("ad-video-spinner");
  const muteBtn = document.getElementById("btn-ad-mute");
  const closeBtn = document.querySelector("#modal-watch .modal-close-btn");

  if (playBtn) playBtn.style.display = "flex";
  if (videoOverlay) {
    videoOverlay.style.display = "none";
    videoOverlay.innerText = "Playing Sponsor Ad...";
  }
  if (timerDisplay) timerDisplay.innerText = `${videoDuration}s`;
  if (videoPlayer) {
    videoPlayer.style.display = "none";
    videoPlayer.src = "";
  }
  if (videoSpinner) videoSpinner.style.display = "none";
  if (muteBtn) muteBtn.style.display = "none";
  if (closeBtn) closeBtn.style.display = "block";
}

// 6. OFFERS & CAMPAIGNS CONTROLLER
function initOffersSection() {
  document.getElementById("home-offers-tabs").addEventListener("click", (e) => {
    if (e.target.classList.contains("category-tab")) {
      document.querySelectorAll("#home-offers-tabs .category-tab").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      
      const cat = e.target.getAttribute("data-category");
      renderOffersList("home-offers-list", cat);
    }
  });

  document.getElementById("all-offers-tabs").addEventListener("click", (e) => {
    if (e.target.classList.contains("category-tab")) {
      document.querySelectorAll("#all-offers-tabs .category-tab").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      
      const cat = e.target.getAttribute("data-category");
      renderOffersList("offers-view-list", cat);
    }
  });

  document.getElementById("offers-search-bar").addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase();
    const offers = AKDB.getOffers().filter(o => o.active);
    const filtered = offers.filter(o => o.title.toLowerCase().includes(query) || o.subtitle.toLowerCase().includes(query));
    populateOffersDOM("offers-view-list", filtered);
  });

  document.getElementById("btn-submit-campaign-proof").addEventListener("click", () => {
    const proofText = document.getElementById("campaign-proof-text").value.trim();
    if (!proofText) {
      alert("Please enter verification details / registration proof!");
      return;
    }

    const user = AKDB.getCurrentUser();
    
    AKDB.addOfferSubmission({
      userId: user.id,
      userName: user.name,
      offerId: currentClaimOffer.id,
      offerTitle: currentClaimOffer.title,
      coins: currentClaimOffer.coins,
      proof: proofText,
      date: new Date().toISOString()
    });

    alert("Task verification proof submitted successfully! Verification takes 12-24 hours.");
    document.getElementById("campaign-proof-text").value = "";
    closeModal("modal-claim-campaign");
    syncAllData();
  });
}

function renderOffersList(containerId, category) {
  const offers = AKDB.getOffers().filter(o => o.active);
  let filtered = offers;
  
  if (category === "Trending") {
    filtered = offers.filter(o => o.isTrending || o.category === "Trending");
  } else if (category === "Demat Account") {
    filtered = offers.filter(o => o.category === "Demat Account");
  } else if (category !== "All") {
    filtered = offers.filter(o => o.category === category);
  }

  populateOffersDOM(containerId, filtered);
}

function populateOffersDOM(containerId, offers) {
  const list = document.getElementById(containerId);
  list.innerHTML = "";

  if (offers.length === 0) {
    list.innerHTML = `<div style="text-align:center; font-size:13px; color:var(--text-secondary); padding:20px 0;">No active offers found</div>`;
    return;
  }

  offers.forEach(o => {
    const card = document.createElement("div");
    card.className = "offer-card";
    
    const logoContent = o.imageUrl 
      ? `<img src="${o.imageUrl}" alt="${o.title}" class="offer-logo-img">`
      : (o.logoText || o.title.substring(0,3));

    card.innerHTML = `
      <div class="offer-logo-container" style="background-color: ${o.logoColor || '#4B49E9'};">
        ${logoContent}
      </div>
      <div class="offer-details">
        <div class="offer-title">${o.title}</div>
        <div class="offer-subtitle">${o.subtitle}</div>
        <div class="offer-rating-row">
          <svg class="star-icon" width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
          <span>${o.rating ? o.rating.toFixed(1) : "5.0"}</span>
        </div>
        <div class="offer-actions-row">
          <div class="offer-reward-badge">
            <div class="coin-icon" style="width:12px; height:12px; font-size:5px;">AK</div>
            <span>${o.coins.toFixed(2)}</span>
          </div>
          <button class="offer-claim-btn" data-claim-id="${o.id}">Claim &rarr;</button>
        </div>
      </div>
    `;
    list.appendChild(card);
  });

  list.querySelectorAll("[data-claim-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const oId = btn.getAttribute("data-claim-id");
      const offer = AKDB.getOffers().find(o => o.id === oId);
      triggerClaimCampaignModal(offer);
    });
  });
}

function triggerClaimCampaignModal(offer) {
  currentClaimOffer = offer;
  document.getElementById("claim-campaign-title").innerText = `${offer.title} Claim`;
  
  const stepsList = document.getElementById("campaign-steps-list");
  stepsList.innerHTML = "";
  
  const steps = offer.steps || [
    "Open the campaign application links", 
    "Verify profile and complete registration details", 
    "Upload validation screenshot"
  ];
  
  steps.forEach((step, idx) => {
    const stepRow = document.createElement("div");
    stepRow.style = "display:flex; gap:10px; font-size:12px; line-height:1.4;";
    stepRow.innerHTML = `
      <div style="width:20px; height:20px; border-radius:50%; background:var(--primary); color:white; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:10px; flex-shrink:0;">
        ${idx + 1}
      </div>
      <div style="color:var(--text-primary); font-weight:500;">${step}</div>
    `;
    stepsList.appendChild(stepRow);
  });

  openModal("modal-claim-campaign");
}

// 7. WALLET SECTION CONTROLLER
function initWalletSection() {
  document.getElementById("wallet-btn-withdraw").addEventListener("click", () => {
    const user = AKDB.getCurrentUser();
    document.getElementById("withdraw-upi-input").value = user.upiId || "";
    document.getElementById("withdraw-bank-account").value = user.bankAccount || "";
    document.getElementById("withdraw-bank-ifsc").value = user.bankIfsc || "";
    
    const method = document.getElementById("withdraw-method").value;
    toggleWithdrawMethodFields(method);

    openModal("modal-withdraw");
  });

  document.getElementById("withdraw-method").addEventListener("change", (e) => {
    toggleWithdrawMethodFields(e.target.value);
  });

  document.getElementById("wallet-btn-methods").addEventListener("click", () => {
    const user = AKDB.getCurrentUser();
    document.getElementById("settings-upi-id").value = user.upiId || "";
    document.getElementById("settings-bank-holder").value = user.name || "";
    document.getElementById("settings-bank-account").value = user.bankAccount || "";
    document.getElementById("settings-bank-ifsc").value = user.bankIfsc || "";
    
    openModal("modal-methods");
  });

  document.getElementById("wallet-btn-history").addEventListener("click", () => {
    openModal("modal-history-list");
    renderModalHistoryList();
  });
  
  document.getElementById("wallet-view-all-activity").addEventListener("click", () => {
    openModal("modal-history-list");
    renderModalHistoryList();
  });

  document.getElementById("btn-save-payment-settings").addEventListener("click", () => {
    const upi = document.getElementById("settings-upi-id").value.trim();
    const holder = document.getElementById("settings-bank-holder").value.trim();
    const account = document.getElementById("settings-bank-account").value.trim();
    const ifsc = document.getElementById("settings-bank-ifsc").value.trim();

    if (!upi && (!account || !ifsc)) {
      alert("Please enter either UPI ID or Bank account details!");
      return;
    }

    const user = AKDB.getCurrentUser();
    user.upiId = upi;
    user.bankAccount = account;
    user.bankIfsc = ifsc;
    user.name = holder;
    
    AKDB.updateCurrentUser(user);
    alert("Payment settings updated successfully!");
    closeModal("modal-methods");
    syncAllData();
  });

  document.getElementById("btn-submit-withdrawal").addEventListener("click", () => {
    const amount = parseFloat(document.getElementById("withdraw-coins-amount").value);
    const method = document.getElementById("withdraw-method").value;
    
    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid coin withdrawal amount!");
      return;
    }

    const user = AKDB.getCurrentUser();
    if (amount > user.balance) {
      alert("Insufficient wallet balance for withdrawal!");
      return;
    }

    if (method === "upi" && !user.upiId) {
      alert("Please save a UPI ID under Payment Settings first!");
      return;
    }
    if (method === "bank" && (!user.bankAccount || !user.bankIfsc)) {
      alert("Please save Bank details under Payment Settings first!");
      return;
    }

    user.balance -= amount;
    AKDB.updateCurrentUser(user);

    AKDB.addWithdrawal({
      userId: user.id,
      userName: user.name,
      amount: amount,
      method: method,
      details: method === "upi" ? user.upiId : `A/C: ${user.bankAccount} | IFSC: ${user.bankIfsc}`
    });

    alert("Withdrawal request submitted successfully! Settlement will process shortly.");
    document.getElementById("withdraw-coins-amount").value = "";
    closeModal("modal-withdraw");
    syncAllData();
  });
}

function toggleWithdrawMethodFields(method) {
  if (method === "upi") {
    document.getElementById("withdraw-upi-group").style.display = "flex";
    document.getElementById("withdraw-bank-group").style.display = "none";
  } else {
    document.getElementById("withdraw-upi-group").style.display = "none";
    document.getElementById("withdraw-bank-group").style.display = "flex";
  }
}

function renderRecentActivity() {
  const container = document.getElementById("activity-list-container");
  container.innerHTML = "";
  
  const txs = AKDB.getTransactions().filter(t => t.userId === AKDB.getCurrentUser().id);
  
  if (txs.length === 0) {
    container.innerHTML = `<div style="text-align:center; font-size:12px; color:var(--text-muted); padding:10px 0;">No transactions yet</div>`;
    return;
  }

  const limit = txs.slice(0, 4);

  limit.forEach(t => {
    const item = document.createElement("div");
    item.className = `activity-item ${t.type === 'debit' ? 'debit' : ''}`;
    
    const isCredit = t.type === 'credit';
    const statusClass = t.status.toLowerCase();
    
    item.innerHTML = `
      <div class="activity-item-left">
        <div class="activity-icon-check">
          ${isCredit ? 
            `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>` : 
            `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4"/></svg>`
          }
        </div>
        <div class="activity-item-info">
          <div class="activity-item-title">${t.title}</div>
          <div class="activity-item-time">${t.date}</div>
        </div>
      </div>
      <div class="activity-item-right">
        <div class="activity-item-amount ${t.type}">
          ${isCredit ? '+' : '-'}${t.amount.toFixed(2)}
        </div>
        <span class="activity-status-tag ${statusClass}">${t.status}</span>
      </div>
    `;
    container.appendChild(item);
  });
}

// 8. REFER AND EARN SECTION
function initReferSection() {
  document.getElementById("btn-share-code").addEventListener("click", () => {
    const code = document.getElementById("referral-code-display").innerText;
    navigator.clipboard.writeText(code).then(() => {
      alert("Referral code copied to clipboard!");
    }).catch(err => {
      alert(`Share Code: ${code}`);
    });
  });
}

function renderReferralsList() {
  const container = document.getElementById("referrals-container");
  container.innerHTML = "";
  const user = AKDB.getCurrentUser();
  
  if (!user.referrals || user.referrals.length === 0) {
    container.innerHTML = `<div style="font-size:11px; text-align:center; color:var(--text-muted);">No friends referred yet</div>`;
    return;
  }

  user.referrals.forEach(ref => {
    const row = document.createElement("div");
    row.className = "referral-user-row";
    row.innerHTML = `
      <span class="referral-user-name">${ref.name}</span>
      <span class="referral-user-status ${ref.status.toLowerCase()}">${ref.status}</span>
    `;
    container.appendChild(row);
  });
}

// 9. HISTORY LIST MODAL FOR USER
function renderModalHistoryList() {
  let historyModal = document.getElementById("modal-history-list");
  if (!historyModal) {
    historyModal = document.createElement("div");
    historyModal.id = "modal-history-list";
    historyModal.className = "ak-modal-backdrop";
    historyModal.innerHTML = `
      <div class="ak-modal">
        <div class="modal-header">
          <span>Transactions History</span>
          <button class="modal-close-btn" data-close-modal="modal-history-list">&times;</button>
        </div>
        <div class="modal-body" style="max-height: 400px; overflow-y: auto; width: 100%;">
          <div class="activity-list" id="modal-history-list-container" style="width: 100%;">
            <!-- List items -->
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(historyModal);
    
    historyModal.querySelector("[data-close-modal]").addEventListener("click", () => {
      closeModal("modal-history-list");
    });
  }

  const container = document.getElementById("modal-history-list-container");
  container.innerHTML = "";
  const txs = AKDB.getTransactions().filter(t => t.userId === AKDB.getCurrentUser().id);
  
  if (txs.length === 0) {
    container.innerHTML = `<div style="text-align:center; font-size:12px; color:var(--text-muted); padding:20px 0;">No transactions yet</div>`;
    return;
  }

  txs.forEach(t => {
    const item = document.createElement("div");
    item.className = `activity-item ${t.type === 'debit' ? 'debit' : ''}`;
    item.style = "margin-bottom: 8px; width: 100%; box-sizing: border-box;";
    const isCredit = t.type === 'credit';
    const statusClass = t.status.toLowerCase();
    
    item.innerHTML = `
      <div class="activity-item-left">
        <div class="activity-icon-check">
          ${isCredit ? 
            `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>` : 
            `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4"/></svg>`
          }
        </div>
        <div class="activity-item-info">
          <div class="activity-item-title">${t.title}</div>
          <div class="activity-item-time">${t.date}</div>
          ${t.rejectReason ? `<div style="font-size:9px; color:var(--danger); font-weight:600; margin-top:2px;">Reason: ${t.rejectReason}</div>` : ""}
        </div>
      </div>
      <div class="activity-item-right">
        <div class="activity-item-amount ${t.type}">
          ${isCredit ? '+' : '-'}${t.amount.toFixed(2)}
        </div>
        <span class="activity-status-tag ${statusClass}">${t.status}</span>
      </div>
    `;
    container.appendChild(item);
  });
}

// 9.5 DYNAMIC CATEGORY TABS RENDERER
function renderCategoryTabs() {
  const offers = AKDB.getOffers();
  const categories = new Set();
  offers.forEach(o => {
    if (o.active && o.category) {
      categories.add(o.category);
    }
  });

  const catList = Array.from(categories);

  const buildTabsHTML = () => {
    let html = `<button class="category-tab active" data-category="All">All</button>`;
    catList.forEach(c => {
      html += `<button class="category-tab" data-category="${c}">${c}</button>`;
    });
    return html;
  };

  const homeTabs = document.getElementById("home-offers-tabs");
  const allTabs = document.getElementById("all-offers-tabs");

  if (homeTabs) {
    const activeBtn = homeTabs.querySelector(".category-tab.active");
    const activeCat = activeBtn ? activeBtn.getAttribute("data-category") : "All";
    homeTabs.innerHTML = buildTabsHTML();
    const targetBtn = homeTabs.querySelector(`.category-tab[data-category="${activeCat}"]`) || homeTabs.querySelector('.category-tab');
    if (targetBtn) {
      homeTabs.querySelectorAll(".category-tab").forEach(b => b.classList.remove("active"));
      targetBtn.classList.add("active");
    }
  }

  if (allTabs) {
    const activeBtn = allTabs.querySelector(".category-tab.active");
    const activeCat = activeBtn ? activeBtn.getAttribute("data-category") : "All";
    allTabs.innerHTML = buildTabsHTML();
    const targetBtn = allTabs.querySelector(`.category-tab[data-category="${activeCat}"]`) || allTabs.querySelector('.category-tab');
    if (targetBtn) {
      allTabs.querySelectorAll(".category-tab").forEach(b => b.classList.remove("active"));
      targetBtn.classList.add("active");
    }
  }

  const datalist = document.getElementById("category-suggestions");
  if (datalist) {
    datalist.innerHTML = "";
    const defaults = [
      "Trending", 
      "Demat Account", 
      "Bank Account", 
      "Crypto Trade", 
      "Credit Card", 
      "Personal Loan",
      "Sign Up Bonus", 
      "Watch & Earn", 
      "Telegram Task", 
      "YouTube Subscribe"
    ];
    const allCats = Array.from(new Set([...defaults, ...catList]));
    allCats.forEach(c => {
      datalist.innerHTML += `<option value="${c}">`;
    });
  }
}

// 10. REAL-TIME DATA SYNCHRONIZATION
function syncAllData() {
  // Always synchronize admin data first so tables and badges update in real-time
  syncAdminData();
  
  // Render programmatic network ad scripts
  renderProgrammaticAds();

  const isLoggedIn = dbStorage.getItem("ak_user_logged_in") === "true";
  if (!isLoggedIn) return;

  const user = AKDB.getCurrentUser();
  if (!user) return;
  
  document.getElementById("welcome-user-name").innerText = user.name.split(" ")[0] + "!";
  document.getElementById("home-wallet-balance").innerText = user.balance.toFixed(2);
  document.getElementById("wallet-balance-amount").innerText = user.balance.toFixed(2);

  document.getElementById("menu-user-name").innerText = user.name;
  document.getElementById("menu-total-earned").innerText = user.totalEarned.toFixed(2);
  document.getElementById("menu-total-withdrawn").innerText = user.totalWithdrawn.toFixed(2);
  document.getElementById("menu-avatar").innerText = user.name.charAt(0);

  const txs = AKDB.getTransactions().filter(t => t.userId === user.id && t.type === 'credit');
  const completedOffersCount = txs.filter(t => t.title.includes("Claim") && t.status === "SUCCESS").length;
  document.getElementById("challenge-offers-count").innerText = completedOffersCount;
  
  renderCategoryTabs();

  const activeHomeTab = document.querySelector("#home-offers-tabs .category-tab.active");
  const homeCat = activeHomeTab ? activeHomeTab.getAttribute("data-category") : "All";
  renderOffersList("home-offers-list", homeCat);

  const activeAllTab = document.querySelector("#all-offers-tabs .category-tab.active");
  const allCat = activeAllTab ? activeAllTab.getAttribute("data-category") : "All";
  renderOffersList("offers-view-list", allCat);

  renderRecentActivity();
  renderReferralsList();
  
  // Render direct sponsorship slide banners
  renderSponsorshipBanners();
}


// ==========================================================================
// ADMIN DASHBOARD LAYER LOGIC
// ==========================================================================
function initAdminPanel() {
  document.querySelectorAll(".admin-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      const viewId = `admin-view-${tab.getAttribute("data-admin-tab")}`;
      document.querySelectorAll(".admin-view").forEach(v => v.classList.remove("active"));
      document.getElementById(viewId).classList.add("active");
      
      syncAdminData();
    });
  });

  document.getElementById("admin-user-search").addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase();
    const users = AKDB.getUsers();
    const filtered = users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone.includes(q));
    populateAdminUsersTable(filtered);
  });

  document.getElementById("btn-admin-submit-offer-edit").addEventListener("click", () => {
    const oId = document.getElementById("admin-offer-id").value;
    const title = document.getElementById("admin-offer-title").value.trim();
    const subtitle = document.getElementById("admin-offer-subtitle").value.trim();
    const coins = parseFloat(document.getElementById("admin-offer-coins").value);
    const category = document.getElementById("admin-offer-category").value;
    const imageUrl = document.getElementById("admin-offer-image").value.trim();
    const rating = parseFloat(document.getElementById("admin-offer-rating").value);
    const desc = document.getElementById("admin-offer-desc").value.trim();
    const stepsStr = document.getElementById("admin-offer-steps").value.trim();

    if (!title || !subtitle || isNaN(coins)) {
      alert("Please fill in Title, Subtitle, and Coins details!");
      return;
    }

    const steps = stepsStr.split("\n").filter(s => s.trim() !== "");

    const offerData = {
      title,
      subtitle,
      coins,
      category,
      imageUrl: imageUrl || undefined,
      rating: isNaN(rating) ? 5.0 : rating,
      description: desc,
      steps: steps.length > 0 ? steps : undefined,
      active: true,
      logoColor: "#4B49E9",
      logoText: title.substring(0, 3)
    };

    if (oId) {
      const orig = AKDB.getOffers().find(o => o.id === oId);
      AKDB.updateOffer({ ...orig, ...offerData });
      alert("Campaign updated successfully!");
    } else {
      AKDB.addOffer(offerData);
      alert("New Campaign added successfully!");
    }

    closeModal("modal-admin-offer-edit");
    syncAllData();
  });

  document.getElementById("admin-btn-add-offer").addEventListener("click", () => {
    document.getElementById("admin-offer-id").value = "";
    document.getElementById("admin-offer-title").value = "";
    document.getElementById("admin-offer-subtitle").value = "";
    document.getElementById("admin-offer-coins").value = "";
    document.getElementById("admin-offer-category").value = "";
    document.getElementById("admin-offer-image").value = "";
    document.getElementById("admin-offer-image-file").value = "";
    document.getElementById("admin-offer-desc").value = "";
    document.getElementById("admin-offer-steps").value = "";
    document.getElementById("admin-offer-modal-title").innerText = "Create Reward Campaign";
    
    openModal("modal-admin-offer-edit");
  });

  // Local Image Upload change listener (Convert file to Base64 data URL)
  const imageFileInput = document.getElementById("admin-offer-image-file");
  if (imageFileInput) {
    imageFileInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          document.getElementById("admin-offer-image").value = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  document.getElementById("btn-admin-submit-user-edit").addEventListener("click", () => {
    const uId = document.getElementById("admin-edit-user-id").value;
    const action = document.getElementById("admin-edit-action-type").value;
    const coins = parseFloat(document.getElementById("admin-edit-coins-val").value);

    if (isNaN(coins) || coins <= 0) {
      alert("Please enter a valid coins amount!");
      return;
    }

    const users = AKDB.getUsers();
    const user = users.find(u => u.id === uId);
    
    if (!user) return;

    if (action === "add") {
      user.balance += coins;
      user.totalEarned += coins;
      AKDB.addTransaction({
        userId: user.id,
        title: "Admin Reward Adjustment",
        amount: coins,
        type: "credit",
        status: "SUCCESS"
      });
    } else {
      if (coins > user.balance) {
        alert("Cannot deduct more than the user's current balance!");
        return;
      }
      user.balance -= coins;
      AKDB.addTransaction({
        userId: user.id,
        title: "Admin Debit Adjustment",
        amount: coins,
        type: "debit",
        status: "SUCCESS"
      });
    }

    AKDB.updateCurrentUser(user);
    alert("User wallet balance adjusted successfully!");
    closeModal("modal-admin-user-edit");
    document.getElementById("admin-edit-coins-val").value = "";
    syncAllData();
  });

  document.getElementById("btn-admin-submit-reject").addEventListener("click", () => {
    const id = document.getElementById("admin-reject-target-id").value;
    const type = document.getElementById("admin-reject-target-type").value;
    const reason = document.getElementById("admin-reject-reason-text").value.trim() || "Details did not match verification criteria";

    if (type === "withdrawal") {
      AKDB.updateWithdrawalStatus(id, "REJECTED", reason);
      alert("Withdrawal request rejected and refunded.");
    } else {
      AKDB.updateOfferSubmissionStatus(id, "REJECTED", reason);
      alert("Campaign claim submission rejected.");
    }

    closeModal("modal-admin-reject");
    document.getElementById("admin-reject-reason-text").value = "";
    syncAllData();
  });

  // Save Settings Button Listener
  const saveSettingsBtn = document.getElementById("btn-admin-save-settings");
  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener("click", () => {
      const referBonus = parseFloat(document.getElementById("admin-settings-refer-bonus").value);
      const signupBonus = parseFloat(document.getElementById("admin-settings-signup-bonus").value);
      const passcode = document.getElementById("admin-settings-passcode").value.trim();

      if (isNaN(referBonus) || isNaN(signupBonus) || referBonus < 0 || signupBonus < 0) {
        alert("Referral and Signup rewards must be valid non-negative numbers!");
        return;
      }
      if (!passcode) {
        alert("Admin passcode cannot be empty!");
        return;
      }

      dbStorage.setItem("ak_settings_refer_bonus", referBonus.toFixed(2));
      dbStorage.setItem("ak_settings_signup_bonus", signupBonus.toFixed(2));
      dbStorage.setItem("ak_settings_admin_passcode", passcode);

      alert("System & Referral Settings saved successfully!");
      syncAdminData();
    });
  }

  // Save Ads Settings Button Listener
  const saveAdsBtn = document.getElementById("btn-admin-save-ads");
  if (saveAdsBtn) {
    saveAdsBtn.addEventListener("click", () => {
      const adsEnabled = document.getElementById("admin-ads-enabled").value;
      const adsScriptCode = document.getElementById("admin-ads-script-code").value;
      const adsScriptPosition = document.getElementById("admin-ads-script-position").value;
      
      const videoReward = parseFloat(document.getElementById("admin-ads-video-reward").value);
      const videoLimit = parseInt(document.getElementById("admin-ads-video-limit").value, 10);
      const videoDuration = parseInt(document.getElementById("admin-ads-video-duration").value, 10);

      if (isNaN(videoReward) || videoReward < 0) {
        alert("Video ad reward must be a valid non-negative number!");
        return;
      }
      if (isNaN(videoLimit) || videoLimit < 1) {
        alert("Daily ad limit must be at least 1!");
        return;
      }
      if (isNaN(videoDuration) || videoDuration < 5) {
        alert("Video ad watch duration must be at least 5 seconds!");
        return;
      }

      // Save Programmatic & Video Settings
      dbStorage.setItem("ak_settings_ads_enabled", adsEnabled);
      dbStorage.setItem("ak_settings_ads_script_code", adsScriptCode);
      dbStorage.setItem("ak_settings_ads_script_position", adsScriptPosition);
      dbStorage.setItem("ak_settings_ads_video_reward", videoReward.toFixed(2));
      dbStorage.setItem("ak_settings_ads_video_limit", videoLimit.toString());
      dbStorage.setItem("ak_settings_ads_video_duration", videoDuration.toString());

      // Save Sponsorship Banners
      const sponsorships = [
        {
          id: "sponsor-1",
          title: document.getElementById("admin-spon1-title").value.trim() || "Telegram Channel",
          subtitle: "Get instant campaign updates & loot alerts",
          image: document.getElementById("admin-spon1-image").value.trim() || "https://img.icons8.com/color/96/telegram-app.png",
          link: document.getElementById("admin-spon1-link").value.trim() || "https://t.me/ak_campaigns",
          reward: parseFloat(document.getElementById("admin-spon1-reward").value) || 0.50,
          active: document.getElementById("admin-spon1-active").checked
        },
        {
          id: "sponsor-2",
          title: document.getElementById("admin-spon2-title").value.trim() || "Premium Upstox Offer",
          subtitle: "Open Upstox account & get direct 300 AK coins",
          image: document.getElementById("admin-spon2-image").value.trim() || "https://img.icons8.com/color/96/upstox.png",
          link: document.getElementById("admin-spon2-link").value.trim() || "https://upstox.com",
          reward: parseFloat(document.getElementById("admin-spon2-reward").value) || 1.00,
          active: document.getElementById("admin-spon2-active").checked
        },
        {
          id: "sponsor-3",
          title: document.getElementById("admin-spon3-title").value.trim() || "Partner Monetag Ad Network",
          subtitle: "Complete survey tasks to claim bonus payout",
          image: document.getElementById("admin-spon3-image").value.trim() || "https://img.icons8.com/color/96/web-ad.png",
          link: document.getElementById("admin-spon3-link").value.trim() || "https://monetag.com",
          reward: parseFloat(document.getElementById("admin-spon3-reward").value) || 0.25,
          active: document.getElementById("admin-spon3-active").checked
        }
      ];

      dbStorage.setItem("ak_settings_ads_sponsorships", JSON.stringify(sponsorships));

      alert("Ads & Monetization Settings saved successfully!");
      syncAllData(); // Force render updates
    });
  }
}

function syncAdminData() {
  const users = AKDB.getUsers();
  const offers = AKDB.getOffers();
  const withdrawals = AKDB.getWithdrawals();
  const submissions = AKDB.getOfferSubmissions();
  
  document.getElementById("admin-stat-users").innerText = users.length;
  
  const totalEarned = users.reduce((sum, u) => sum + u.totalEarned, 0);
  document.getElementById("admin-stat-coins").innerText = totalEarned.toFixed(2);
  
  const pendingWdrs = withdrawals.filter(w => w.status === "PENDING").length;
  document.getElementById("admin-stat-withdrawals").innerText = pendingWdrs;
  
  const activeOffers = offers.filter(o => o.active).length;
  document.getElementById("admin-stat-offers").innerText = activeOffers;

  populateAdminOverviewActivity();
  populateAdminUsersTable(users);
  populateAdminOffersTable();
  populateAdminWithdrawalsTable();
  populateAdminSubmissionsTable();

  // Populate System Settings Inputs
  const settingsRefer = document.getElementById("admin-settings-refer-bonus");
  const settingsSignup = document.getElementById("admin-settings-signup-bonus");
  const settingsPasscode = document.getElementById("admin-settings-passcode");
  
  if (settingsRefer) settingsRefer.value = dbStorage.getItem("ak_settings_refer_bonus") || "10.00";
  if (settingsSignup) settingsSignup.value = dbStorage.getItem("ak_settings_signup_bonus") || "5.00";
  if (settingsPasscode) settingsPasscode.value = dbStorage.getItem("ak_settings_admin_passcode") || "akshay123M@";

  // Populate Ads Manager Inputs
  const adsEnabledEl = document.getElementById("admin-ads-enabled");
  if (adsEnabledEl) {
    adsEnabledEl.value = dbStorage.getItem("ak_settings_ads_enabled") || "true";
    document.getElementById("admin-ads-script-code").value = dbStorage.getItem("ak_settings_ads_script_code") || "";
    document.getElementById("admin-ads-script-position").value = dbStorage.getItem("ak_settings_ads_script_position") || "bottom";
    document.getElementById("admin-ads-video-reward").value = dbStorage.getItem("ak_settings_ads_video_reward") || "1.50";
    document.getElementById("admin-ads-video-limit").value = dbStorage.getItem("ak_settings_ads_video_limit") || "5";
    document.getElementById("admin-ads-video-duration").value = dbStorage.getItem("ak_settings_ads_video_duration") || "10";

    const sponsorships = JSON.parse(dbStorage.getItem("ak_settings_ads_sponsorships") || "[]");
    if (sponsorships.length >= 3) {
      // Sponsor 1
      document.getElementById("admin-spon1-active").checked = sponsorships[0].active;
      document.getElementById("admin-spon1-title").value = sponsorships[0].title;
      document.getElementById("admin-spon1-reward").value = sponsorships[0].reward;
      document.getElementById("admin-spon1-image").value = sponsorships[0].image;
      document.getElementById("admin-spon1-link").value = sponsorships[0].link;

      // Sponsor 2
      document.getElementById("admin-spon2-active").checked = sponsorships[1].active;
      document.getElementById("admin-spon2-title").value = sponsorships[1].title;
      document.getElementById("admin-spon2-reward").value = sponsorships[1].reward;
      document.getElementById("admin-spon2-image").value = sponsorships[1].image;
      document.getElementById("admin-spon2-link").value = sponsorships[1].link;

      // Sponsor 3
      document.getElementById("admin-spon3-active").checked = sponsorships[2].active;
      document.getElementById("admin-spon3-title").value = sponsorships[2].title;
      document.getElementById("admin-spon3-reward").value = sponsorships[2].reward;
      document.getElementById("admin-spon3-image").value = sponsorships[2].image;
      document.getElementById("admin-spon3-link").value = sponsorships[2].link;
    }
  }
}

function populateAdminOverviewActivity() {
  const tbody = document.getElementById("admin-overview-activity-tbody");
  tbody.innerHTML = "";
  const txs = AKDB.getTransactions();
  const users = AKDB.getUsers();

  const limit = txs.slice(0, 6);
  if (limit.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No activity recorded yet</td></tr>`;
    return;
  }

  limit.forEach(t => {
    const user = users.find(u => u.id === t.userId) || { name: "System User" };
    const tr = document.createElement("tr");
    
    tr.innerHTML = `
      <td>${user.name}</td>
      <td>${t.title}</td>
      <td style="font-weight: 700; color: ${t.type === 'credit' ? '#34d399' : '#f87171'}">
        ${t.type === 'credit' ? '+' : '-'}${t.amount.toFixed(2)}
      </td>
      <td>${t.date}</td>
      <td><span class="admin-badge ${t.status.toLowerCase()}">${t.status}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function populateAdminUsersTable(users) {
  const tbody = document.getElementById("admin-users-tbody");
  tbody.innerHTML = "";

  if (users.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No users found</td></tr>`;
    return;
  }

  users.forEach(u => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="user-profile-td">
          <div class="user-profile-avatar">${u.name.charAt(0)}</div>
          <div>
            <div style="font-weight:600; color:white;">${u.name}</div>
            <div style="font-size:10px; color:#94a3b8;">Ref: ${u.referCode}</div>
          </div>
        </div>
      </td>
      <td>
        <div>${u.email}</div>
        <div style="font-size:10px; color:#94a3b8;">${u.phone}</div>
      </td>
      <td style="font-weight:700;">${u.balance.toFixed(2)} AK</td>
      <td>${u.totalEarned.toFixed(2)} AK</td>
      <td><span class="admin-badge ${u.status === 'Active' ? 'success' : 'danger'}">${u.status}</span></td>
      <td>
        <div class="admin-row-actions">
          <button class="admin-btn btn-outline" data-edit-balance-id="${u.id}">Coins</button>
          <button class="admin-btn ${u.status === 'Active' ? 'btn-danger' : 'success'}" data-toggle-ban-id="${u.id}">
            ${u.status === "Active" ? "Ban" : "Unban"}
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-edit-balance-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const uId = btn.getAttribute("data-edit-balance-id");
      const user = AKDB.getUsers().find(u => u.id === uId);
      
      document.getElementById("admin-edit-user-id").value = user.id;
      document.getElementById("admin-edit-user-name").value = user.name;
      document.getElementById("admin-edit-user-balance").value = `${user.balance.toFixed(2)} AK`;
      
      openModal("modal-admin-user-edit");
    });
  });

  tbody.querySelectorAll("[data-toggle-ban-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const uId = btn.getAttribute("data-toggle-ban-id");
      const user = AKDB.getUsers().find(u => u.id === uId);
      
      user.status = user.status === "Active" ? "Banned" : "Active";
      AKDB.updateCurrentUser(user);
      alert(`User status changed to ${user.status}`);
      syncAllData();
    });
  });
}

function populateAdminOffersTable() {
  const tbody = document.getElementById("admin-offers-tbody");
  tbody.innerHTML = "";
  const offers = AKDB.getOffers();

  if (offers.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No offers created</td></tr>`;
    return;
  }

  offers.forEach(o => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td style="font-weight:700; color:white;">${o.title}</td>
      <td>${o.subtitle}</td>
      <td>${o.category}</td>
      <td style="font-weight:700; color:#34d399;">${o.coins.toFixed(2)} AK</td>
      <td>★ ${o.rating.toFixed(1)}</td>
      <td><span class="admin-badge ${o.active ? 'success' : 'danger'}">${o.active ? 'Active' : 'Disabled'}</span></td>
      <td>
        <div class="admin-row-actions">
          <button class="admin-btn btn-outline" data-admin-offer-edit-id="${o.id}">Edit</button>
          <button class="admin-btn ${o.active ? 'btn-danger' : 'success'}" data-admin-offer-toggle-id="${o.id}">
            ${o.active ? "Disable" : "Enable"}
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-admin-offer-edit-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const oId = btn.getAttribute("data-admin-offer-edit-id");
      const offer = AKDB.getOffers().find(o => o.id === oId);
      
      document.getElementById("admin-offer-id").value = offer.id;
      document.getElementById("admin-offer-title").value = offer.title;
      document.getElementById("admin-offer-subtitle").value = offer.subtitle;
      document.getElementById("admin-offer-coins").value = offer.coins;
      document.getElementById("admin-offer-category").value = offer.category;
      document.getElementById("admin-offer-image").value = offer.imageUrl || "";
      document.getElementById("admin-offer-rating").value = offer.rating;
      document.getElementById("admin-offer-desc").value = offer.description || "";
      document.getElementById("admin-offer-steps").value = (offer.steps || []).join("\n");
      
      document.getElementById("admin-offer-modal-title").innerText = `Edit ${offer.title} Campaign`;
      openModal("modal-admin-offer-edit");
    });
  });

  tbody.querySelectorAll("[data-admin-offer-toggle-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const oId = btn.getAttribute("data-admin-offer-toggle-id");
      const offer = AKDB.getOffers().find(o => o.id === oId);
      
      offer.active = !offer.active;
      AKDB.updateOffer(offer);
      syncAllData();
    });
  });
}

function populateAdminWithdrawalsTable() {
  const tbody = document.getElementById("admin-withdrawals-tbody");
  tbody.innerHTML = "";
  const wdrs = AKDB.getWithdrawals();

  if (wdrs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No withdrawal requests found</td></tr>`;
    return;
  }

  const sorted = wdrs.sort((a,b) => {
    if (a.status === "PENDING" && b.status !== "PENDING") return -1;
    if (a.status !== "PENDING" && b.status === "PENDING") return 1;
    return new Date(b.date) - new Date(a.date);
  });

  sorted.forEach(w => {
    const tr = document.createElement("tr");
    const isPending = w.status === "PENDING";
    
    tr.innerHTML = `
      <td>${w.userName}</td>
      <td style="text-transform:uppercase; font-weight:700;">${w.method}</td>
      <td style="font-family:monospace; font-size:11px;">${w.details}</td>
      <td style="font-weight:700; color:#fb923c;">${w.amount.toFixed(2)} AK</td>
      <td>${w.date}</td>
      <td>
        <span class="admin-badge ${w.status.toLowerCase()}">${w.status}</span>
        ${w.rejectReason ? `<div style="font-size:10px; color:#f87171; margin-top:2px;">Reason: ${w.rejectReason}</div>` : ""}
      </td>
      <td>
        ${isPending ? `
          <div class="admin-row-actions">
            <button class="admin-action-icon-btn approve" data-approve-wdr-id="${w.id}" title="Approve Request">
              <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
            </button>
            <button class="admin-action-icon-btn reject" data-reject-wdr-id="${w.id}" title="Reject Request">
              <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        ` : 'N/A'}
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-approve-wdr-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-approve-wdr-id");
      if (confirm("Are you sure you want to APPROVE this withdrawal? Details will be processed immediately.")) {
        AKDB.updateWithdrawalStatus(id, "SUCCESS");
        alert("Withdrawal request processed successfully!");
        syncAllData();
      }
    });
  });

  tbody.querySelectorAll("[data-reject-wdr-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-reject-wdr-id");
      document.getElementById("admin-reject-target-id").value = id;
      document.getElementById("admin-reject-target-type").value = "withdrawal";
      
      openModal("modal-admin-reject");
    });
  });
}

function populateAdminSubmissionsTable() {
  const tbody = document.getElementById("admin-submissions-tbody");
  tbody.innerHTML = "";
  const subs = AKDB.getOfferSubmissions();

  if (subs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No claim submissions recorded</td></tr>`;
    return;
  }

  const sorted = subs.sort((a,b) => {
    if (a.status === "PENDING" && b.status !== "PENDING") return -1;
    if (a.status !== "PENDING" && b.status === "PENDING") return 1;
    return new Date(b.date) - new Date(a.date);
  });

  sorted.forEach(s => {
    const tr = document.createElement("tr");
    const isPending = s.status === "PENDING";
    
    tr.innerHTML = `
      <td>${s.userName}</td>
      <td style="font-weight:700; color:white;">${s.offerTitle}</td>
      <td style="font-family:monospace; font-size:11px;">${s.proof}</td>
      <td style="font-weight:700; color:#34d399;">${s.coins.toFixed(2)} AK</td>
      <td>${s.date}</td>
      <td>
        <span class="admin-badge ${s.status.toLowerCase()}">${s.status}</span>
        ${s.rejectReason ? `<div style="font-size:10px; color:#f87171; margin-top:2px;">Reason: ${s.rejectReason}</div>` : ""}
      </td>
      <td>
        ${isPending ? `
          <div class="admin-row-actions">
            <button class="admin-action-icon-btn approve" data-approve-sub-id="${s.id}" title="Verify & Approve">
              <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
            </button>
            <button class="admin-action-icon-btn reject" data-reject-sub-id="${s.id}" title="Reject Claim">
              <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        ` : 'N/A'}
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-approve-sub-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-approve-sub-id");
      if (confirm("Are you sure you want to APPROVE this claim? Coins will be credited to user's available balance.")) {
        AKDB.updateOfferSubmissionStatus(id, "SUCCESS");
        alert("Claim approved and rewards credited!");
        syncAllData();
      }
    });
  });

  tbody.querySelectorAll("[data-reject-sub-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-reject-sub-id");
      document.getElementById("admin-reject-target-id").value = id;
      document.getElementById("admin-reject-target-type").value = "submission";
      
      openModal("modal-admin-reject");
    });
  });
}

// 11. MONETIZATION & ADS RENDERING CONTROLLERS
function renderProgrammaticAds() {
  const adsEnabled = dbStorage.getItem("ak_settings_ads_enabled") === "true";
  const adCode = dbStorage.getItem("ak_settings_ads_script_code") || "";
  const adPosition = dbStorage.getItem("ak_settings_ads_script_position") || "bottom";
  
  // Clear previous ads
  const topAdSlot = document.getElementById("app-ad-banner-top");
  const bottomAdSlot = document.getElementById("app-ad-banner-bottom");
  
  if (topAdSlot) {
    topAdSlot.innerHTML = "";
    topAdSlot.style.display = "none";
  }
  if (bottomAdSlot) {
    bottomAdSlot.innerHTML = "";
    bottomAdSlot.style.display = "none";
  }
  
  if (!adsEnabled || !adCode.trim()) return;
  
  // Select designated slot
  const activeSlot = (adPosition === "top") ? topAdSlot : bottomAdSlot;
  if (activeSlot) {
    activeSlot.style.display = "flex";
    
    // Inject HTML / Script safely
    const range = document.createRange();
    const documentFragment = range.createContextualFragment(adCode);
    activeSlot.appendChild(documentFragment);
  }
}

let sponsorshipSlideInterval = null;
let currentSponsorshipSlideIndex = 0;

function renderSponsorshipBanners() {
  const sliderWrapper = document.getElementById("app-sponsorship-slider-wrapper");
  const slider = document.getElementById("app-sponsorship-slider");
  const dotsContainer = document.getElementById("app-sponsorship-dots");
  
  if (!sliderWrapper || !slider || !dotsContainer) return;
  
  // Stop previous interval
  if (sponsorshipSlideInterval) {
    clearInterval(sponsorshipSlideInterval);
    sponsorshipSlideInterval = null;
  }
  
  const sponsorships = JSON.parse(dbStorage.getItem("ak_settings_ads_sponsorships") || "[]");
  const activeBanners = sponsorships.filter(s => s.active);
  
  if (activeBanners.length === 0) {
    sliderWrapper.style.display = "none";
    return;
  }
  
  sliderWrapper.style.display = "block";
  slider.innerHTML = "";
  dotsContainer.innerHTML = "";
  currentSponsorshipSlideIndex = 0;
  slider.style.transform = `translateX(0)`;
  
  activeBanners.forEach((b, index) => {
    // Create item
    const item = document.createElement("div");
    item.className = "sponsorship-banner-item";
    item.innerHTML = `
      <div class="sponsorship-img-container">
        <img src="${b.image}" alt="${b.title}" onerror="this.src='https://img.icons8.com/color/96/web-ad.png'">
      </div>
      <div class="sponsorship-info">
        <div class="sponsorship-title">${b.title}</div>
        <div class="sponsorship-subtitle">${b.subtitle}</div>
      </div>
      <div class="sponsorship-reward-badge">
        +${b.reward.toFixed(2)} AK
      </div>
    `;
    
    // Handle click to claim sponsorship reward
    item.addEventListener("click", () => {
      // Open sponsor URL
      window.open(b.link, "_blank");
      
      // Award user
      const user = AKDB.getCurrentUser();
      if (!user) return;
      
      // Enforce a simple click anti-abuse cooldown: max once per banner per session
      const sessionClickKey = `ak_clicked_sponsor_${b.id}_${user.id}`;
      if (sessionStorage.getItem(sessionClickKey)) {
        return; // Already rewarded in this session
      }
      
      sessionStorage.setItem(sessionClickKey, "true");
      user.balance += b.reward;
      user.totalEarned += b.reward;
      AKDB.updateCurrentUser(user);
      
      AKDB.addTransaction({
        userId: user.id,
        title: `Sponsor: ${b.title}`,
        amount: b.reward,
        type: "credit",
        status: "SUCCESS"
      });
      
      alert(`Thank you for visiting! +${b.reward.toFixed(2)} AK coins added to your wallet.`);
      syncAllData();
    });
    
    slider.appendChild(item);
    
    // Create dot
    const dot = document.createElement("div");
    dot.className = `sponsorship-dot ${index === 0 ? 'active' : ''}`;
    dot.addEventListener("click", () => {
      goToSponsorshipSlide(index, activeBanners.length);
    });
    dotsContainer.appendChild(dot);
  });
  
  // Start sliding auto-interval if there's more than one banner
  if (activeBanners.length > 1) {
    sponsorshipSlideInterval = setInterval(() => {
      let nextIndex = currentSponsorshipSlideIndex + 1;
      if (nextIndex >= activeBanners.length) {
        nextIndex = 0;
      }
      goToSponsorshipSlide(nextIndex, activeBanners.length);
    }, 5000);
  }
}

function goToSponsorshipSlide(index, totalSlides) {
  const slider = document.getElementById("app-sponsorship-slider");
  const dots = document.querySelectorAll("#app-sponsorship-dots .sponsorship-dot");
  
  if (!slider) return;
  currentSponsorshipSlideIndex = index;
  slider.style.transform = `translateX(-${index * 100}%)`;
  
  dots.forEach((dot, idx) => {
    if (idx === index) {
      dot.classList.add("active");
    } else {
      dot.classList.remove("active");
    }
  });
}
