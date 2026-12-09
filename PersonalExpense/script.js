const $ = (id) => document.getElementById(id);

/* ---------- State ---------- */
let currentUser = null;
let expenses = [];
let income = 500000;
let editingId = null;
let mode = 'login'; // 'login' | 'register'

/* ---------- Helpers ---------- */
const fmt = (n) =>
  '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);

const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch (e) {}
  }
};

// SHA-256 with a fallback for browsers/contexts without crypto.subtle
async function hashPassword(password, salt) {
  const text = salt + password;
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return 'f' + h.toString(16);
}

function randomSalt() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/* ---------- Auth ---------- */
function setMode(newMode) {
  mode = newMode;
  const reg = mode === 'register';
  $('authTitle').textContent = reg ? 'Create Account' : 'Login';
  $('authBtn').textContent = reg ? 'Register' : 'Login';
  $('confirmPassword').style.display = reg ? 'block' : 'none';
  $('confirmPassword').required = reg;
  $('switchLabel').textContent = reg ? 'Already have an account?' : 'New here?';
  $('switchMode').textContent = reg ? 'Login' : 'Create an account';
  $('password').autocomplete = reg ? 'new-password' : 'current-password';
  showMsg('');
}

function showMsg(text, ok = false) {
  $('authMsg').textContent = text;
  $('authMsg').className = 'auth-msg' + (ok ? ' ok' : '');
}

$('switchMode').addEventListener('click', (e) => {
  e.preventDefault();
  setMode(mode === 'login' ? 'register' : 'login');
});

$('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = $('username').value.trim().toLowerCase();
  const password = $('password').value;
  const users = store.get('pbem_users', {});

  if (!/^[a-z0-9_.-]{3,20}$/.test(username)) {
    return showMsg('Username: 3-20 characters (letters, numbers, . _ -).');
  }

  if (mode === 'register') {
    if (users[username]) return showMsg('That username is already taken.');
    if (password.length < 4) return showMsg('Password must be at least 4 characters.');
    if (password !== $('confirmPassword').value) return showMsg('Passwords do not match.');
    const salt = randomSalt();
    users[username] = { salt, hash: await hashPassword(password, salt) };
    store.set('pbem_users', users);
    $('loginForm').reset();
    setMode('login');
    return showMsg('Account created. Please log in.', true);
  }

  const user = users[username];
  if (!user) return showMsg('No account found. Create one first.');
  if ((await hashPassword(password, user.salt)) !== user.hash) {
    return showMsg('Incorrect password.');
  }
  startSession(username);
});

function startSession(username) {
  currentUser = username;
  try { sessionStorage.setItem('pbem_current', username); } catch (e) {}
  $('loginForm').reset();
  showMsg('');
  $('loginContainer').style.display = 'none';
  $('dashboardContainer').style.display = 'block';
  $('welcome').textContent = `Welcome, ${username}! Track your spending smartly.`;
  loadUserData();
}

$('logoutBtn').addEventListener('click', () => {
  currentUser = null;
  expenses = [];
  cancelEdit();
  try { sessionStorage.removeItem('pbem_current'); } catch (e) {}
  $('dashboardContainer').style.display = 'none';
  $('loginContainer').style.display = 'flex';
});

/* ---------- Data ---------- */
function loadUserData() {
  expenses = store.get('expenses_' + currentUser, []);
  income = Number(store.get('income_' + currentUser, 500000)) || 500000;
  // give older entries (from the previous version) an id
  expenses.forEach((x, i) => {
    if (!x.id) x.id = Date.now() + i;
    x.amount = Number(x.amount) || 0;
  });
  updateUI();
}

function saveUserData() {
  store.set('expenses_' + currentUser, expenses);
  store.set('income_' + currentUser, income);
}

/* ---------- Income ---------- */
$('incomeBtn').addEventListener('click', () => {
  const val = parseFloat($('incomeInput').value);
  if (!(val > 0)) return alert('Please enter a valid income greater than 0.');
  income = val;
  $('incomeInput').value = '';
  saveUserData();
  updateUI();
});

/* ---------- Add / Edit expense ---------- */
$('expenseForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = $('title').value.trim();
  const amount = parseFloat($('amount').value);
  const category = $('category').value;

  if (!title) return alert('Please enter a title.');
  if (!(amount > 0)) return alert('Amount must be greater than 0.');

  if (editingId !== null) {
    const item = expenses.find((x) => x.id === editingId);
    if (item) { item.title = title; item.amount = amount; item.category = category; }
    cancelEdit();
  } else {
    expenses.push({
      id: Date.now(),
      title,
      amount,
      category,
      date: new Date().toLocaleString('en-IN')
    });
  }
  $('expenseForm').reset();
  saveUserData();
  updateUI();
});

function startEdit(id) {
  const item = expenses.find((x) => x.id === id);
  if (!item) return;
  editingId = id;
  $('title').value = item.title;
  $('amount').value = item.amount;
  $('category').value = item.category;
  $('formTitle').textContent = 'Edit Expense';
  $('addBtn').textContent = 'Save Changes';
  $('cancelEdit').style.display = 'inline-block';
  $('title').focus();
  $('expenseForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function cancelEdit() {
  editingId = null;
  $('expenseForm').reset();
  $('formTitle').textContent = 'Add New Expense';
  $('addBtn').textContent = 'Add Expense';
  $('cancelEdit').style.display = 'none';
}
$('cancelEdit').addEventListener('click', cancelEdit);

function deleteExpense(id) {
  if (!confirm('Delete this expense?')) return;
  expenses = expenses.filter((x) => x.id !== id);
  if (editingId === id) cancelEdit();
  saveUserData();
  updateUI();
}

/* ---------- Reset & export ---------- */
$('resetBtn').addEventListener('click', () => {
  if (!confirm('This will delete all your expenses. Continue?')) return;
  expenses = [];
  cancelEdit();
  store.remove('expenses_' + currentUser);
  updateUI();
});

$('exportBtn').addEventListener('click', () => {
  if (!expenses.length) return alert('No expenses to export.');
  const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  const rows = [['Title', 'Amount', 'Category', 'Date'].join(',')].concat(
    expenses.map((x) => [esc(x.title), x.amount, esc(x.category), esc(x.date || '')].join(','))
  );
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `expenses_${currentUser}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
});

/* ---------- Rendering ---------- */
function updateUI() {
  const total = expenses.reduce((s, x) => s + x.amount, 0);
  const balance = income - total;
  const pct = income > 0 ? (total / income) * 100 : 0;
  const shown = Math.min(pct, 100);

  $('income').textContent = fmt(income);
  $('expenses').textContent = fmt(total);
  $('balance').textContent = fmt(balance);
  $('balance').style.color = balance < 0 ? 'var(--red)' : '';

  const fill = $('progressFill');
  fill.style.width = shown + '%';
  fill.textContent = Math.round(pct) + '%';
  fill.classList.toggle('warn', pct >= 85);
  $('progressText').textContent = `You’ve used ${pct.toFixed(1)}% of your monthly budget.`;

  const warn = $('warningBox');
  if (pct >= 100) {
    warn.textContent = `🚨 You’ve exceeded your budget by ${fmt(total - income)}!`;
    warn.style.display = 'block';
  } else if (pct >= 85) {
    warn.textContent = '⚠️ You’ve used more than 85% of your budget!';
    warn.style.display = 'block';
  } else {
    warn.style.display = 'none';
  }

  renderHistory();
  renderCategories(total);
}

function renderHistory() {
  const list = $('historyList');
  list.innerHTML = '';
  if (!expenses.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'No expenses yet. Add your first one above.';
    list.appendChild(li);
    return;
  }
  [...expenses].reverse().forEach((x) => {
    const li = document.createElement('li');

    const info = document.createElement('div');
    info.className = 'exp-info';
    const t = document.createElement('span');
    t.className = 'exp-title';
    t.textContent = x.title;
    const m = document.createElement('span');
    m.className = 'exp-meta';
    m.textContent = `${x.category}${x.date ? ' · ' + x.date : ''}`;
    info.append(t, m);

    const right = document.createElement('div');
    right.className = 'exp-right';
    const amt = document.createElement('span');
    amt.className = 'exp-amount';
    amt.textContent = fmt(x.amount);
    const edit = document.createElement('button');
    edit.className = 'small-btn';
    edit.textContent = 'Edit';
    edit.onclick = () => startEdit(x.id);
    const del = document.createElement('button');
    del.className = 'small-btn del';
    del.textContent = 'Delete';
    del.onclick = () => deleteExpense(x.id);
    right.append(amt, edit, del);

    li.append(info, right);
    list.appendChild(li);
  });
}

function renderCategories(total) {
  const list = $('categorySummary');
  list.innerHTML = '';
  const totals = {};
  expenses.forEach((x) => { totals[x.category] = (totals[x.category] || 0) + x.amount; });
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  if (!entries.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Nothing to summarise yet.';
    list.appendChild(li);
    return;
  }
  entries.forEach(([cat, amt]) => {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = cat;
    const val = document.createElement('span');
    val.className = 'exp-amount';
    val.textContent = `${fmt(amt)} (${((amt / total) * 100).toFixed(0)}%)`;
    li.append(name, val);
    list.appendChild(li);
  });
}

/* ---------- Dark mode ---------- */
const darkToggle = $('toggleDark');
function applyDark(on) {
  document.body.classList.toggle('dark', on);
  darkToggle.checked = on;
}
darkToggle.addEventListener('change', () => {
  applyDark(darkToggle.checked);
  store.set('darkMode', darkToggle.checked);
});

/* ---------- Init ---------- */
applyDark(store.get('darkMode', false) === true);
const saved = (() => { try { return sessionStorage.getItem('pbem_current'); } catch (e) { return null; } })();
if (saved && store.get('pbem_users', {})[saved]) startSession(saved);