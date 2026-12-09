
const loginForm = document.getElementById('loginForm');
const loginContainer = document.getElementById('loginContainer');
const dashboardContainer = document.getElementById('dashboardContainer');
const logoutBtn = document.getElementById('logoutBtn');
const resetBtn = document.getElementById('resetBtn');
const toggleDark = document.getElementById('toggleDark');

let totalIncome = 500000;
let totalExpenses = 0;
let expenses = [];
let currentUser = "";

const incomeEl = document.getElementById('income');
const expensesEl = document.getElementById('expenses');
const balanceEl = document.getElementById('balance');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const warningBox = document.getElementById('warningBox');
const historyList = document.getElementById('historyList');
const categorySummary = document.getElementById('categorySummary');

// Apply saved dark mode
if (localStorage.getItem('darkMode') === 'true') {
  document.body.classList.add('dark');
  toggleDark.checked = true;
}

toggleDark.addEventListener('change', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('darkMode', toggleDark.checked);
});

// LOGIN
loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!username || !password) {
    alert("Please enter username and password!");
    return;
  }

  currentUser = username.toLowerCase();
  loginContainer.style.display = "none";
  dashboardContainer.style.display = "flex";

  // Load data specific to this user
  loadUserData();
});

// LOGOUT
logoutBtn.addEventListener('click', () => {
  dashboardContainer.style.display = "none";
  loginContainer.style.display = "flex";
  loginForm.reset();
  currentUser = "";
});

// RESET
resetBtn.addEventListener('click', () => {
  if (confirm("Reset all data for this month?")) {
    localStorage.removeItem(`expenses_${currentUser}`);
    localStorage.removeItem(`totalExpenses_${currentUser}`);
    loadUserData();
  }
});

// ADD EXPENSE
document.getElementById('expenseForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const amount = parseInt(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const date = new Date().toLocaleString();

  if (amount > 0) {
    const expense = { title, amount, category, date };
    expenses.push(expense);
    totalExpenses += amount;
    updateUI();
    saveUserData();
    document.getElementById('expenseForm').reset();
  }
});

// UPDATE UI
function updateUI() {
  const balance = totalIncome - totalExpenses;
  expensesEl.textContent = `₹${totalExpenses}`;
  balanceEl.textContent = `₹${balance}`;

  const percent = Math.min(Math.round((totalExpenses / totalIncome) * 100), 100);
  progressFill.style.width = percent + "%";
  progressFill.textContent = percent + "%";
  progressText.textContent = `You’ve used ${percent}% of your monthly budget.`;
  warningBox.style.display = percent >= 85 ? "block" : "none";

  // History
  historyList.innerHTML = "";
  expenses.forEach(e => {
    const li = document.createElement('li');
    li.textContent = `${e.title} - ₹${e.amount} [${e.category}] (${e.date})`;
    historyList.appendChild(li);
  });

  updateCategorySummary();
}

// CATEGORY SUMMARY
function updateCategorySummary() {
  const summary = {};
  expenses.forEach(e => {
    summary[e.category] = (summary[e.category] || 0) + e.amount;
  });

  categorySummary.innerHTML = "";
  for (let cat in summary) {
    const li = document.createElement('li');
    li.textContent = `${cat}: ₹${summary[cat]}`;
    categorySummary.appendChild(li);
  }
}

// SAVE USER DATA
function saveUserData() {
  if (!currentUser) return;
  localStorage.setItem(`expenses_${currentUser}`, JSON.stringify(expenses));
  localStorage.setItem(`totalExpenses_${currentUser}`, totalExpenses);
}

// LOAD USER DATA
function loadUserData() {
  if (!currentUser) return;
  const savedExpenses = localStorage.getItem(`expenses_${currentUser}`);
  expenses = savedExpenses ? JSON.parse(savedExpenses) : [];
  totalExpenses = parseInt(localStorage.getItem(`totalExpenses_${currentUser}`)) || 0;
  updateUI();
}


