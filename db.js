// db.js - Mock Database layer using localStorage for AK Campaign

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

export class AKDB {
  static init() {
    if (!localStorage.getItem("ak_db_initialized")) {
      localStorage.setItem("ak_users", JSON.stringify(INITIAL_USERS));
      localStorage.setItem("ak_offers", JSON.stringify(INITIAL_OFFERS));
      localStorage.setItem("ak_transactions", JSON.stringify(INITIAL_TRANSACTIONS));
      localStorage.setItem("ak_withdrawals", JSON.stringify(INITIAL_WITHDRAWALS));
      localStorage.setItem("ak_current_user_id", "user-1");
      localStorage.setItem("ak_db_initialized", "true");
    }
  }

  // Users API
  static getUsers() {
    this.init();
    return JSON.parse(localStorage.getItem("ak_users")) || [];
  }

  static saveUsers(users) {
    localStorage.setItem("ak_users", JSON.stringify(users));
  }

  static getCurrentUser() {
    this.init();
    const users = this.getUsers();
    const currentId = localStorage.getItem("ak_current_user_id");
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
    return JSON.parse(localStorage.getItem("ak_offers")) || [];
  }

  static saveOffers(offers) {
    localStorage.setItem("ak_offers", JSON.stringify(offers));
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
    const txs = JSON.parse(localStorage.getItem("ak_transactions")) || [];
    // Sort transactions by date descending
    return txs.sort((a, b) => new Date(b.rawDate) - new Date(a.rawDate));
  }

  static addTransaction(tx) {
    const txs = JSON.parse(localStorage.getItem("ak_transactions")) || [];
    tx.id = "tx-" + Date.now();
    tx.rawDate = new Date().toISOString();
    tx.date = this.formatDate(new Date());
    txs.push(tx);
    localStorage.setItem("ak_transactions", JSON.stringify(txs));
    window.dispatchEvent(new Event("storage"));
    return tx;
  }

  // Withdrawals API
  static getWithdrawals() {
    this.init();
    return JSON.parse(localStorage.getItem("ak_withdrawals")) || [];
  }

  static addWithdrawal(w) {
    const withdrawals = this.getWithdrawals();
    w.id = "wdr-" + Date.now();
    w.date = this.formatDate(new Date());
    w.status = "PENDING";
    withdrawals.push(w);
    localStorage.setItem("ak_withdrawals", JSON.stringify(withdrawals));
    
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
    const txs = JSON.parse(localStorage.getItem("ak_transactions")) || [];
    const txIndex = txs.findIndex(t => t.withdrawalId === withdrawalId);
    if (txIndex !== -1) {
      txs[txIndex].status = status;
      localStorage.setItem("ak_transactions", JSON.stringify(txs));
    }

    // Update user balance if success or if rejected (refund)
    const users = this.getUsers();
    const uIndex = users.findIndex(u => u.id === withdrawal.userId);
    if (uIndex !== -1) {
      const user = users[uIndex];
      if (status === "SUCCESS") {
        user.totalWithdrawn += withdrawal.amount;
        // User balance was already deducted on request creation
      } else if (status === "REJECTED") {
        // Refund balance since it failed
        user.balance += withdrawal.amount;
      }
      users[uIndex] = user;
      this.saveUsers(users);
    }
    
    localStorage.setItem("ak_withdrawals", JSON.stringify(withdrawals));
    window.dispatchEvent(new Event("storage"));
    return true;
  }

  // Verification Tasks (Offer claim proofs) API
  static getOfferSubmissions() {
    this.init();
    return JSON.parse(localStorage.getItem("ak_offer_submissions")) || [];
  }

  static addOfferSubmission(submission) {
    this.init();
    const subs = JSON.parse(localStorage.getItem("ak_offer_submissions")) || [];
    submission.id = "sub-" + Date.now();
    submission.date = this.formatDate(new Date());
    submission.status = "PENDING";
    subs.push(submission);
    localStorage.setItem("ak_offer_submissions", JSON.stringify(subs));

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
    const subs = JSON.parse(localStorage.getItem("ak_offer_submissions")) || [];
    const index = subs.findIndex(s => s.id === submissionId);
    if (index === -1) return false;

    const sub = subs[index];
    sub.status = status;
    if (rejectReason) sub.rejectReason = rejectReason;
    subs[index] = sub;
    localStorage.setItem("ak_offer_submissions", JSON.stringify(subs));

    // Update matching transaction status
    const txs = JSON.parse(localStorage.getItem("ak_transactions")) || [];
    const txIndex = txs.findIndex(t => t.submissionId === submissionId);
    if (txIndex !== -1) {
      txs[txIndex].status = status;
      localStorage.setItem("ak_transactions", JSON.stringify(txs));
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
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? "0" + minutes : minutes;
    return `${day} ${month}, ${hours}:${minutes} ${ampm}`;
  }
}
