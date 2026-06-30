let transactions = [];
let nextId = 1;
let filterType = "all";
let darkMode = false;
let currentUser = null;
let currentCurrency = "$";
let chartInstance = null;

const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Transportation",
  "Shopping",
  "Bills & Utilities",
  "Entertainment",
  "Healthcare",
  "Insurance",
  "Education",
  "Rent/Mortgage",
  "Groceries",
  "Clothing",
  "Electronics",
  "Gifts",
  "Travel",
  "Other",
];

const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Dividends",
  "Gifts",
  "Interest",
  "Refunds",
  "Rental Income",
  "Business Income",
  "Bonuses",
  "Investment Returns",
  "Royalties",
  "Other",
];

const appContainer = document.getElementById("appContainer");
const authContainer = document.getElementById("authContainer");
const loginBox = document.getElementById("loginBox");
const registerBox = document.getElementById("registerBox");
const loginError = document.getElementById("loginError");
const registerError = document.getElementById("registerError");
const loginUsername = document.getElementById("loginUsername");
const loginPassword = document.getElementById("loginPassword");
const loginBtn = document.getElementById("loginBtn");
const registerUsername = document.getElementById("registerUsername");
const registerPassword = document.getElementById("registerPassword");
const registerBtn = document.getElementById("registerBtn");
const switchToRegister = document.getElementById("switchToRegister");
const switchToLogin = document.getElementById("switchToLogin");

const sidebarNav = document.querySelectorAll(".sidebar-nav button");
const pageTitle = document.getElementById("pageTitle");
const headerUsername = document.getElementById("headerUsername");
const settingsUsername = document.getElementById("settingsUsername");
const logoutBtnHeader = document.getElementById("logoutBtnHeader");

const themeToggleBtn = document.getElementById("themeToggleBtn");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");
const darkToggle = document.getElementById("darkToggle");

const transactionBody = document.getElementById("transactionBody");
const balanceDisplay = document.getElementById("balanceDisplay");
const incomeDisplay = document.getElementById("incomeDisplay");
const expenseDisplay = document.getElementById("expenseDisplay");
const countDisplay = document.getElementById("countDisplay");
const searchInput = document.getElementById("searchInput");
const filterTypeBtn = document.getElementById("filterTypeBtn");
const filterLabel = document.getElementById("filterLabel");
const dashboardAddBtn = document.getElementById("dashboardAddBtn");

const typeOptions = document.querySelectorAll("#typeToggle .type-option");
const txDescription = document.getElementById("txDescription");
const txAmount = document.getElementById("txAmount");
const txDate = document.getElementById("txDate");
const txCategory = document.getElementById("txCategory");
const saveTxBtn = document.getElementById("saveTxBtn");

const resetDataBtn = document.getElementById("resetDataBtn");
const saveSettingsBtn = document.getElementById("saveSettingsBtn");
const currencySelector = document.getElementById("currencySelector");

const ctx = document.getElementById("cashFlowChart").getContext("2d");

function formatCurrency(amount) {
  return currentCurrency + Math.abs(amount).toFixed(2);
}

function getCurrencySymbol() {
  return currentCurrency;
}

function populateCategories(type) {
  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  txCategory.innerHTML = "";

  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    txCategory.appendChild(option);
  });
}

function getLast6Months() {
  const months = [];
  const today = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    months.push({
      year: d.getFullYear(),
      month: d.getMonth(),
      label: d.toLocaleString("default", { month: "short" }), // "Jan", "Feb", etc.
    });
  }
  return months;
}

function getMonthlyData() {
  const months = getLast6Months();

  const data = months.map((m) => ({
    label: m.label,
    income: 0,
    expense: 0,
  }));

  transactions.forEach((tx) => {
    const date = new Date(tx.date);
    const monthIdx = months.findIndex(
      (m) => m.year === date.getFullYear() && m.month === date.getMonth(),
    );

    if (monthIdx !== -1) {
      if (tx.type === "income") {
        data[monthIdx].income += tx.amount;
      } else {
        data[monthIdx].expense += tx.amount;
      }
    }
  });

  return data;
}

function renderChart() {
  const data = getMonthlyData();
  const labels = data.map((d) => d.label);
  const incomeData = data.map((d) => d.income);
  const expenseData = data.map((d) => d.expense);

  const isDark = appContainer.classList.contains("dark-mode");
  const textColor = isDark ? "#eef2f6" : "#0b1f34";
  const gridColor = isDark ? "#3d4f60" : "#e2eaf3";

  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Income",
          data: incomeData,
          backgroundColor: "#2a6b4b",
          borderColor: "#1f5a3a",
          borderWidth: 1,
          borderRadius: 4,
          barThickness: 32,
        },
        {
          label: "Expense",
          data: expenseData,
          backgroundColor: "#b13e4b",
          borderColor: "#8f323d",
          borderWidth: 1,
          borderRadius: 4,
          barThickness: 32,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: isDark ? "#2d3f50" : "white",
          titleColor: textColor,
          bodyColor: textColor,
          borderColor: isDark ? "#3d4f60" : "#e2eaf3",
          borderWidth: 1,
          callbacks: {
            label: function (context) {
              return context.dataset.label + ": " + formatCurrency(context.raw);
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: gridColor,
          },
          ticks: {
            color: textColor,
            callback: function (value) {
              return currentCurrency + value.toFixed(0);
            },
          },
        },
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: textColor,
          },
        },
      },
      animation: {
        duration: 500,
        easing: "easeOutQuart",
      },
    },
  });
}

function applyTheme(isDark) {
  darkMode = isDark;

  if (isDark) {
    appContainer.classList.add("dark-mode");
    document.body.classList.add("dark-mode-body");
    themeIcon.className = "fas fa-sun";
    themeLabel.textContent = "Light";
    if (darkToggle) {
      darkToggle.classList.add("active-toggle");
    }
    const chartSub = document.getElementById("chartSubtext");
    if (chartSub) chartSub.style.color = "#a0b8d0";
  } else {
    appContainer.classList.remove("dark-mode");
    document.body.classList.remove("dark-mode-body");
    themeIcon.className = "fas fa-moon";
    themeLabel.textContent = "Dark";
    if (darkToggle) {
      darkToggle.classList.remove("active-toggle");
    }
    const chartSub = document.getElementById("chartSubtext");
    if (chartSub) chartSub.style.color = "#52718f";
  }

  localStorage.setItem("fintrack_darkmode", isDark ? "true" : "false");

  renderChart();
}

function toggleTheme() {
  applyTheme(!darkMode);
}

function loadThemePreference() {
  const saved = localStorage.getItem("fintrack_darkmode");
  if (saved === "true") {
    applyTheme(true);
  } else {
    applyTheme(false);
  }
}

function loadCurrencyPreference() {
  const saved = localStorage.getItem("fintrack_currency_" + currentUser);
  if (saved) {
    currentCurrency = saved;
    currencySelector.value = saved;
  } else {
    currentCurrency = "$";
    currencySelector.value = "$";
  }
}

function saveCurrencyPreference() {
  if (currentUser) {
    localStorage.setItem("fintrack_currency_" + currentUser, currentCurrency);
  }
}

function updateCurrencyDisplay() {
  renderTransactions();
  renderChart();
  currencySelector.value = currentCurrency;
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("fintrack_users")) || {};
  } catch {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem("fintrack_users", JSON.stringify(users));
}

function getLoggedInUser() {
  return localStorage.getItem("fintrack_current_user") || null;
}

function setLoggedInUser(username) {
  if (username) {
    localStorage.setItem("fintrack_current_user", username);
  } else {
    localStorage.removeItem("fintrack_current_user");
  }
  currentUser = username;
}

function loadUserData(username) {
  try {
    const data =
      JSON.parse(localStorage.getItem("fintrack_data_" + username)) || null;
    if (data) {
      transactions = data.transactions || [];
      nextId = data.nextId || 1;
    } else {
      transactions = [];
      nextId = 1;
    }
  } catch {
    transactions = [];
    nextId = 1;
  }
  loadCurrencyPreference();
  renderTransactions();
  renderChart();
}

function saveUserData(username) {
  const data = {
    transactions: transactions,
    nextId: nextId,
  };
  localStorage.setItem("fintrack_data_" + username, JSON.stringify(data));
  saveCurrencyPreference();
}

function showAuth(show) {
  if (show) {
    authContainer.classList.add("active-auth");
  } else {
    authContainer.classList.remove("active-auth");
  }
}

function showLogin() {
  loginBox.style.display = "block";
  registerBox.style.display = "none";
  loginError.style.display = "none";
  registerError.style.display = "none";
}

function showRegister() {
  loginBox.style.display = "none";
  registerBox.style.display = "block";
  loginError.style.display = "none";
  registerError.style.display = "none";
}

function handleLogin() {
  const username = loginUsername.value.trim();
  const password = loginPassword.value.trim();

  if (!username || !password) {
    loginError.textContent = "Please enter username and password";
    loginError.style.display = "block";
    return;
  }

  const users = getUsers();

  if (users[username] && users[username] === password) {
    loginError.style.display = "none";
    setLoggedInUser(username);
    showAuth(false);
    headerUsername.textContent = username;
    settingsUsername.textContent = username;
    loadUserData(username);
    switchPage("dashboard");
  } else {
    loginError.textContent = "Invalid username or password";
    loginError.style.display = "block";
  }
}

function handleRegister() {
  const username = registerUsername.value.trim();
  const password = registerPassword.value.trim();

  if (!username || !password) {
    registerError.textContent = "Please fill all fields";
    registerError.style.display = "block";
    return;
  }

  if (username.length < 3) {
    registerError.textContent = "Username must be at least 3 characters";
    registerError.style.display = "block";
    return;
  }

  const users = getUsers();

  if (users[username]) {
    registerError.textContent = "Username already exists";
    registerError.style.display = "block";
    return;
  }

  users[username] = password;
  saveUsers(users);
  registerError.style.display = "none";

  setLoggedInUser(username);
  showAuth(false);
  headerUsername.textContent = username;
  settingsUsername.textContent = username;

  transactions = [];
  nextId = 1;
  currentCurrency = "$";
  saveUserData(username);
  renderTransactions();
  renderChart();
  switchPage("dashboard");

  registerUsername.value = "";
  registerPassword.value = "";
}

function handleLogout() {
  if (currentUser) {
    saveUserData(currentUser);
  }

  setLoggedInUser(null);
  transactions = [];
  renderTransactions();
  renderChart();

  showAuth(true);
  showLogin();
  loginUsername.value = "";
  loginPassword.value = "";
  loginError.style.display = "none";
}

function switchPage(pageId) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active-page"));

  const target = document.getElementById("page-" + pageId);
  if (target) target.classList.add("active-page");

  sidebarNav.forEach((btn) => {
    btn.classList.remove("active-nav");
    if (btn.dataset.page === pageId) btn.classList.add("active-nav");
  });

  const titles = {
    dashboard: "Dashboard",
    settings: "Settings",
    addTransaction: "Add Transaction",
  };
  pageTitle.textContent = titles[pageId] || "Dashboard";
}

function updateStats() {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  balanceDisplay.textContent = formatCurrency(balance);
  incomeDisplay.textContent = formatCurrency(totalIncome);
  expenseDisplay.textContent = formatCurrency(totalExpense);
  countDisplay.textContent = transactions.length;
}

function renderTransactions() {
  const searchTerm = searchInput.value.toLowerCase().trim();

  let filtered = transactions;

  if (filterType !== "all") {
    filtered = filtered.filter((t) => t.type === filterType);
  }

  if (searchTerm) {
    filtered = filtered.filter((t) =>
      t.description.toLowerCase().includes(searchTerm),
    );
  }

  filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (filtered.length === 0) {
    transactionBody.innerHTML = `<tr class="empty-row"><td colspan="5">No transactions found</td></tr>`;
    updateStats();
    return;
  }

  let html = "";
  filtered.forEach((t) => {
    const dateObj = new Date(t.date);
    const dateStr = dateObj.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    const sign = t.type === "income" ? "+" : "-";
    const color = t.type === "income" ? "#1f7b4a" : "#b13e4b";

    html += `
                    <tr>
                        <td>${dateStr}</td>
                        <td>${t.description}</td>
                        <td><span class="category-badge">${t.category}</span></td>
                        <td style="color:${color}; font-weight:600;">${sign}${formatCurrency(t.amount)}</td>
                        <td class="actions">
                            <i class="fas fa-edit" data-id="${t.id}" data-action="edit"></i>
                            <i class="fas fa-trash-alt" data-id="${t.id}" data-action="delete"></i>
                        </td>
                    </tr>
                `;
  });

  transactionBody.innerHTML = html;
  updateStats();

  document.querySelectorAll('[data-action="delete"]').forEach((el) => {
    el.addEventListener("click", function () {
      const id = parseInt(this.dataset.id);
      if (confirm("Delete this transaction?")) {
        transactions = transactions.filter((t) => t.id !== id);
        if (currentUser) saveUserData(currentUser);
        renderTransactions();
        renderChart();
      }
    });
  });

  document.querySelectorAll('[data-action="edit"]').forEach((el) => {
    el.addEventListener("click", function () {
      const id = parseInt(this.dataset.id);
      const tx = transactions.find((t) => t.id === id);

      if (tx) {
        txDescription.value = tx.description;
        txAmount.value = tx.amount;
        txDate.value = tx.date;

        typeOptions.forEach((opt) => {
          opt.classList.remove("active-type");
          if (opt.dataset.type === tx.type) opt.classList.add("active-type");
        });

        populateCategories(tx.type);
        txCategory.value = tx.category;

        transactions = transactions.filter((t) => t.id !== id);
        if (currentUser) saveUserData(currentUser);

        renderTransactions();
        renderChart();
        switchPage("addTransaction");
      }
    });
  });
}

function addTransactionFromForm() {
  const type =
    document.querySelector("#typeToggle .type-option.active-type")?.dataset
      .type || "expense";
  const description = txDescription.value.trim();
  const amount = parseFloat(txAmount.value);
  const date = txDate.value;
  const category = txCategory.value;

  if (!description) {
    alert("Please enter a description.");
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    alert("Please enter a valid positive amount.");
    return;
  }
  if (!date) {
    alert("Please select a date.");
    return;
  }

  const newTx = {
    id: nextId++,
    type: type,
    description: description,
    amount: amount,
    date: date,
    category: category,
  };

  transactions.push(newTx);
  if (currentUser) saveUserData(currentUser);

  renderTransactions();
  renderChart();

  txDescription.value = "";
  txAmount.value = "";
  txDate.value = new Date().toISOString().split("T")[0];

  typeOptions.forEach((opt) => {
    opt.classList.remove("active-type");
    if (opt.dataset.type === "expense") opt.classList.add("active-type");
  });
  populateCategories("expense");

  switchPage("dashboard");
}

function resetAllData() {
  if (confirm("Reset all transactions for this user?")) {
    transactions = [];
    nextId = 1;
    if (currentUser) saveUserData(currentUser);
    renderTransactions();
    renderChart();
  }
}

function init() {
  loadThemePreference();

  const loggedUser = getLoggedInUser();

  if (loggedUser) {
    currentUser = loggedUser;
    headerUsername.textContent = loggedUser;
    settingsUsername.textContent = loggedUser;
    showAuth(false);
    loadUserData(loggedUser);
    switchPage("dashboard");
  } else {
    showAuth(true);
    showLogin();
  }

  txDate.value = new Date().toISOString().split("T")[0];

  populateCategories("expense");
  document
    .querySelector('#typeToggle .type-option[data-type="expense"]')
    ?.classList.add("active-type");

  if (darkMode) {
    darkToggle.classList.add("active-toggle");
  } else {
    darkToggle.classList.remove("active-toggle");
  }
}

loginBtn.addEventListener("click", handleLogin);
loginPassword.addEventListener("keypress", (e) => {
  if (e.key === "Enter") handleLogin();
});
loginUsername.addEventListener("keypress", (e) => {
  if (e.key === "Enter") handleLogin();
});

registerBtn.addEventListener("click", handleRegister);
registerPassword.addEventListener("keypress", (e) => {
  if (e.key === "Enter") handleRegister();
});
registerUsername.addEventListener("keypress", (e) => {
  if (e.key === "Enter") handleRegister();
});

switchToRegister.addEventListener("click", showRegister);
switchToLogin.addEventListener("click", showLogin);

logoutBtnHeader.addEventListener("click", handleLogout);

themeToggleBtn.addEventListener("click", toggleTheme);
darkToggle.addEventListener("click", function () {
  toggleTheme();
});

currencySelector.addEventListener("change", function () {
  currentCurrency = this.value;
  if (currentUser) {
    saveCurrencyPreference();
  }
  updateCurrencyDisplay();
});

sidebarNav.forEach((btn) => {
  btn.addEventListener("click", function () {
    if (!currentUser) return;
    switchPage(this.dataset.page);
  });
});

dashboardAddBtn.addEventListener("click", function () {
  if (!currentUser) return;
  switchPage("addTransaction");
});

searchInput.addEventListener("input", renderTransactions);

filterTypeBtn.addEventListener("click", function () {
  if (filterType === "all") {
    filterType = "income";
    filterLabel.textContent = "Income";
  } else if (filterType === "income") {
    filterType = "expense";
    filterLabel.textContent = "Expense";
  } else {
    filterType = "all";
    filterLabel.textContent = "All Types";
  }
  renderTransactions();
});

typeOptions.forEach((opt) => {
  opt.addEventListener("click", function () {
    typeOptions.forEach((o) => o.classList.remove("active-type"));
    this.classList.add("active-type");

    const type = this.dataset.type;
    populateCategories(type);

    if (type === "income") {
      txCategory.value = INCOME_CATEGORIES[0];
    } else {
      txCategory.value = EXPENSE_CATEGORIES[0];
    }
  });
});

saveTxBtn.addEventListener("click", addTransactionFromForm);

resetDataBtn.addEventListener("click", resetAllData);

saveSettingsBtn.addEventListener("click", function () {
  alert("Settings saved successfully!");
});

let resizeTimeout;
window.addEventListener("resize", function () {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(function () {
    if (chartInstance) {
      chartInstance.resize();
    }
  }, 200);
});

init();

console.log("✅ FinTrack Pro is running!");
console.log("📝 Add transactions, track your finances, and enjoy!");
