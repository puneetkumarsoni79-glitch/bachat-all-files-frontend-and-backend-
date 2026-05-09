let data = { income: 0, goal: 0, expenses: [], reminders: [] };
let chart;
let currentLang = 'en';
let isLoginMode = true; 
const API_URL = "https://bachat-backend-bgsj.onrender.com/api";

const translations = {
    en: {
        welcomeTitle: "Welcome to Bachat", welcomeDesc: "Your personal assistant for smart savings in ₹ (INR).",
        startBtn: "Start Saving", appTitle: "Bachat Overview", btnExport: "Export CSV",
        btnConfig: "Configure Month", btnAdd: "+ Add Expense", lblIncome: "Expected Income",
        lblSpent: "Total Spent", lblGoal: "Savings Goal", lblSafe: "Safe to Spend",
        lblChart: "Spending Breakdown", lblBills: "Bill & Insurance Setup 📝",
        lblRecent: "Recent Transactions", btnSetBill: "Set",
        tableHead: "<th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th>Action</th>",
        modalConfig: "Configure Month (₹)", btnSave: "Save Settings", btnCancel: "Cancel",
        modalExp: "Add Expense", dueIn: "Due in", daysLeft: "days",
        phIncome: "Monthly Income (₹)", phGoal: "Savings Goal (₹)", phDesc: "Description", 
        phAmt: "Amount (₹)", btnLang: "🌐 Language", btnLogout: "Logout",
        months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
    },
    hi: {
        welcomeTitle: "बचत में आपका स्वागत है", welcomeDesc: "स्मार्ट बचत के लिए आपका व्यक्तिगत सहायक।",
        startBtn: "बचत शुरू करें", appTitle: "बचत विवरण", btnExport: "CSV एक्सपोर्ट",
        btnConfig: "महीना सेट करें", btnAdd: "+ खर्चा जोड़ें", lblIncome: "अनुमानित आय",
        lblSpent: "कुल खर्च", lblGoal: "बचत लक्ष्य", lblSafe: "खर्च के लिए सुरक्षित",
        lblChart: "खर्चों का विश्लेषण", lblBills: "बिल और बीमा सेटअप 📝",
        lblRecent: "हाल के लेन-देन", btnSetBill: "सेट करें",
        tableHead: "<th>तारीख</th><th>विवरण</th><th>श्रेणी</th><th>राशि</th><th>ऐक्शन</th>",
        modalConfig: "महीना कॉन्फ़िगर करें (₹)", btnSave: "सेटिंग्स सेव करें", btnCancel: "रद्द करें",
        modalExp: "खर्चा जोड़ें", dueIn: "अगले", daysLeft: "दिनों में",
        phIncome: "मासिक आय (₹)", phGoal: "बचत लक्ष्य (₹)", phDesc: "विवरण", 
        phAmt: "राशि (₹)", btnLang: "🌐 भाषा", btnLogout: "लॉगआउट",
        months: ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"]
    },
    te: {
        welcomeTitle: "బచత్ కి స్వాగతం", welcomeDesc: "తెలివైన పొదుపు కోసం మీ వ్యక్తిగత సహాయకుడు.",
        startBtn: "పొదుపు ప్రారంభించండి", appTitle: "బచత్ అవలోకనం", btnExport: "CSV ఎగుమతి",
        btnConfig: "నెలను సెట్ చేయండి", btnAdd: "+ ఖర్చును జోడించండి", lblIncome: "అంచనా ఆదాయం",
        lblSpent: "మొత్తం ఖర్చు", lblGoal: "పొదుపు లక్ష్యం", lblSafe: "ఖర్చుకు సురక్షితం",
        lblChart: "ఖర్చుల వివరాలు", lblBills: "బిల్లు & ఇన్సూరెన్స్ సెటప్ 📝",
        lblRecent: "ఇటీవలి లావాదేవీలు", btnSetBill: "సెట్ చేయండి",
        tableHead: "<th>తేదీ</th><th>వివరణ</th><th>వర్గం</th><th>మొత్తం</th><th>చర్య</th>",
        modalConfig: "నెలను కాన్ఫిగర్ చేయండి (₹)", btnSave: "సేవ్ చేయండి", btnCancel: "రద్దు",
        modalExp: "ఖర్చును జోడించండి", dueIn: "ఇంకా", daysLeft: "రోజుల్లో",
        phIncome: "నెలవారీ ఆదాయం (₹)", phGoal: "పొదుపు లక్ష్యం (₹)", phDesc: "వివరణ", 
        phAmt: "మొత్తం (₹)", btnLang: "🌐 భాష", btnLogout: "లాగ్ అవుట్",
        months: ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"]
    }
};

window.onload = async () => {
    const token = localStorage.getItem('token');
    if (token) {
        try {
            const res = await fetch(`${API_URL}/data`, { headers: { 'Authorization': token } });
            if (res.ok) {
                data = await res.json();
                document.getElementById('auth-page').style.display = 'none';
                document.getElementById('main-app').style.display = 'block';
                applyLanguage(currentLang);
                setTimeout(() => { renderChart(); updateUI(false); }, 100);
            } else { logout(); }
        } catch (e) { console.error("Server connection error."); }
    }
};

function changeLanguage() {
    const selector = document.getElementById('lang-selector');
    if (selector) {
        currentLang = selector.value;
        applyLanguage(currentLang);
    }
}

function applyLanguage(lang) {
    const t = translations[lang];
    if (!t) return;

    const elementsToTranslate = {
        'welcome-title': t.welcomeTitle, 'welcome-desc': t.welcomeDesc, 'start-btn': t.startBtn,
        'app-title': t.appTitle, 'btn-lang-change': t.btnLang, 'btn-export': t.btnExport,
        'btn-config': t.btnConfig, 'btn-add': t.btnAdd, 'lbl-income': t.lblIncome,
        'lbl-spent': t.lblSpent, 'lbl-goal': t.lblGoal, 'lbl-safe': t.lblSafe,
        'lbl-chart': t.lblChart, 'lbl-bills': t.lblBills, 'lbl-recent': t.lblRecent,
        'btn-set-bill': t.btnSetBill, 'modal-config-title': t.modalConfig,
        'btn-save-config': t.btnSave, 'btn-cancel-config': t.btnCancel,
        'modal-exp-title': t.modalExp, 'btn-add-final': t.btnAdd, 'btn-cancel-exp': t.btnCancel,
        'btn-logout': t.btnLogout
    };

    for (let id in elementsToTranslate) {
        let el = document.getElementById(id);
        if (el) el.innerText = elementsToTranslate[id];
    }

    if (document.getElementById('table-head')) document.getElementById('table-head').innerHTML = t.tableHead;
    if (document.getElementById('input-income')) document.getElementById('input-income').placeholder = t.phIncome;
    if (document.getElementById('input-goal')) document.getElementById('input-goal').placeholder = t.phGoal;
    if (document.getElementById('exp-desc')) document.getElementById('exp-desc').placeholder = t.phDesc;
    if (document.getElementById('exp-amt')) document.getElementById('exp-amt').placeholder = t.phAmt;

    const now = new Date();
    const monthHeader = document.getElementById('current-month');
    if (monthHeader) monthHeader.innerText = `${t.months[now.getMonth()]} ${now.getFullYear()}`;

    updateBillUI();
    updateUI(false);
}

function backToLanguage() {
    document.getElementById('main-app').style.display = 'none';
    document.getElementById('landing-page').style.display = 'flex';
}

async function handleAuth() {
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-pass').value;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !password) {
        alert("Please enter both email and password.");
        return;
    }
    if (!emailPattern.test(email)) {
        alert("Please enter a valid email address.");
        return;
    }
    if (password.length < 6) {
        alert("Password must be at least 6 characters long.");
        return;
    }

    try {
        const res = await fetch(API_URL + (isLoginMode ? '/login' : '/signup'), {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const result = await res.json();
        
        if (res.ok) {
            if (isLoginMode) {
                localStorage.setItem('token', result.token);
                data = result.userData;
                document.getElementById('auth-page').style.display = 'none';
                document.getElementById('landing-page').style.display = 'flex';
            } else { 
                alert("Account created successfully! Please login now with your new account."); 
                toggleAuthMode(); // Automatically switch to login mode after signup
            }
        } else { 
            // Better error handling for users who haven't registered yet
            if (isLoginMode && res.status === 404) {
                alert("No account found with this email. Please click 'Create Account' first.");
            } else {
                alert(result.error || "Authentication failed. Check your details.");
            }
        }
    } catch (e) { 
        alert("Cannot connect to server. Please ensure the backend is running."); 
    }
}

function toggleAuthMode() { 
    isLoginMode = !isLoginMode; 
    const title = document.getElementById('auth-title');
    const btn = document.getElementById('auth-btn');
    const msg = document.getElementById('toggle-msg');
    const link = document.getElementById('toggle-link');

    if (isLoginMode) {
        title.innerText = "Welcome to Bachat";
        btn.innerText = "Login";
        msg.innerText = "New User?";
        link.innerText = "Create Account";
    } else {
        title.innerText = "Create Account";
        btn.innerText = "Sign Up";
        msg.innerText = "Already have an account?";
        link.innerText = "Back to Login";
    }
}

function enterApp() {
    const selector = document.getElementById('lang-selector');
    if (selector) currentLang = selector.value;
    applyLanguage(currentLang);
    document.getElementById('landing-page').style.display = 'none';
    document.getElementById('main-app').style.display = 'block';
    setTimeout(() => { renderChart(); updateUI(false); }, 100);
}

function renderChart() {
    const canvas = document.getElementById('spendingChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (chart) chart.destroy();
    chart = new Chart(ctx, {
        type: 'doughnut',
        data: { labels: [], datasets: [{ data: [], backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'] }] },
        options: { responsive: true, cutout: '70%', plugins: { legend: { position: 'bottom' } } }
    });
}

function updateUI(shouldSync = true) {
    const totalSpent = data.expenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0);
    const safeToSpend = (data.income || 0) - (data.goal || 0) - totalSpent;
    const formatRupee = (num) => "₹" + (num || 0).toLocaleString('en-IN');

    document.getElementById('display-income').innerText = formatRupee(data.income);
    document.getElementById('display-goal').innerText = formatRupee(data.goal);
    document.getElementById('display-spent').innerText = formatRupee(totalSpent);
    document.getElementById('display-safe').innerText = formatRupee(safeToSpend);

    const list = document.getElementById('transaction-list');
    if (list) {
        list.innerHTML = '';
        data.expenses.forEach((exp, index) => {
            list.innerHTML += `<tr><td>${exp.date}</td><td>${exp.desc}</td><td>${exp.cat}</td><td>${formatRupee(exp.amount)}</td><td><button onclick="deleteExpense(${index})" style="color:red; border:none; background:none; cursor:pointer;">✕</button></td></tr>`;
        });
    }
    updateChart();
    if (shouldSync) syncWithServer();
}

function updateChart() {
    if (!chart) return;
    const cats = {};
    data.expenses.forEach(e => cats[e.cat] = (cats[e.cat] || 0) + e.amount);
    chart.data.labels = Object.keys(cats);
    chart.data.datasets[0].data = Object.values(cats);
    chart.update();
}

async function syncWithServer() {
    const token = localStorage.getItem('token');
    if (!token) return;
    fetch(`${API_URL}/update`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': token },
        body: JSON.stringify(data)
    });
}

function saveConfig() {
    data.income = parseFloat(document.getElementById('input-income').value) || 0;
    data.goal = parseFloat(document.getElementById('input-goal').value) || 0;
    toggleConfigModal(); updateUI(true);
}

function addExpense() {
    let category = document.getElementById('exp-cat').value;
    if (category === 'Other') category = document.getElementById('exp-custom-cat').value || 'Other';
    const amt = document.getElementById('exp-amt').value;
    const date = document.getElementById('exp-date').value;
    if (date && amt > 0) {
        data.expenses.push({ date, desc: document.getElementById('exp-desc').value, cat: category, amount: parseFloat(amt) });
        toggleExpenseModal(); updateUI(true);
    }
}

function saveBillReminder() {
    const type = document.getElementById('bill-setup-type').value;
    const days = parseInt(document.getElementById('bill-setup-day').value);
    if (!isNaN(days) && days >= 0) {
        if (!data.reminders) data.reminders = [];
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + days);
        data.reminders.push({ type, targetDate: targetDate.toISOString(), id: Date.now() });
        updateBillUI(); syncWithServer();
        document.getElementById('bill-setup-day').value = '';
    }
}

function updateBillUI() {
    const list = document.getElementById('bill-list');
    if (!list) return;
    list.innerHTML = '';
    const t = translations[currentLang];
    if (!data.reminders) return;
    data.reminders.forEach((rem, index) => {
        const diffDays = Math.ceil((new Date(rem.targetDate) - new Date()) / (1000 * 60 * 60 * 24));
        const finalDays = diffDays < 0 ? 0 : diffDays;
        let color = finalDays <= 3 ? "#ef4444" : (finalDays <= 7 ? "#f59e0b" : "#10b981");
        list.innerHTML += `<li style="background:${color}; color:white; margin:8px 0; padding:10px; border-radius:8px; display:flex; justify-content:space-between; align-items:center;">
            <span><strong>${rem.type}</strong>: ${t.dueIn} ${finalDays} ${t.daysLeft}</span>
            <button onclick="deleteBill(${index})" style="background:none; border:none; color:white; cursor:pointer;">✕</button>
        </li>`;
    });
}

function deleteExpense(i) { data.expenses.splice(i, 1); updateUI(true); }
function deleteBill(index) { data.reminders.splice(index, 1); updateBillUI(); syncWithServer(); }
function logout() { localStorage.removeItem('token'); location.reload(); }
function toggleConfigModal() { document.getElementById('config-modal').style.display = (document.getElementById('config-modal').style.display === 'flex' ? 'none' : 'flex'); }
function toggleExpenseModal() { document.getElementById('expense-modal').style.display = (document.getElementById('expense-modal').style.display === 'flex' ? 'none' : 'flex'); }
function checkOther(val) { document.getElementById('exp-custom-cat').style.display = (val === 'Other') ? 'block' : 'none'; }
function exportToCSV() {
    let csv = "Date,Description,Category,Amount\n";
    data.expenses.forEach(e => csv += `${e.date},${e.desc},${e.cat},${e.amount}\n`);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'Bachat_Report.csv'; a.click();
}

// Global Exports
window.handleAuth = handleAuth;
window.saveBillReminder = saveBillReminder;
window.deleteBill = deleteBill;
window.changeLanguage = changeLanguage;
window.enterApp = enterApp;
window.saveConfig = saveConfig;
window.addExpense = addExpense;
window.deleteExpense = deleteExpense;
window.logout = logout;
window.toggleConfigModal = toggleConfigModal;
window.toggleExpenseModal = toggleExpenseModal;
window.checkOther = checkOther;
window.exportToCSV = exportToCSV;
window.toggleAuthMode = toggleAuthMode;
window.backToLanguage = backToLanguage;