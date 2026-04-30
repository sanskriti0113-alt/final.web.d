// ============================================
// STATE MANAGEMENT
// ============================================
let state = {
    user: {
        name: 'Sanskriti',
        email: 'sanskriti@email.com',
        photo: 'user-avatar.png',
        monthlyIncome: 50000,
        currency: 'INR'
    },
    transactions: [],
    goals: []
};

// Category icons mapping
const categoryIcons = {
    food: '🍔',
    transport: '🚗',
    entertainment: '🎬',
    shopping: '🛍️',
    bills: '📄',
    other: '📦',
    income: '💰'
};

const categoryColors = {
    food: '#ef4444',
    transport: '#f59e0b',
    entertainment: '#8b5cf6',
    shopping: '#ec4899',
    bills: '#06b6d4',
    other: '#6b7280'
};

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    initializeApp();
    setupEventListeners();
    updateAllDisplays();
});

function initializeApp() {
    // Set current date
    const dateEl = document.getElementById('currentDate');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateEl.textContent = new Date().toLocaleDateString('en-IN', options);
    
    // Set default date for transaction form
    document.getElementById('transactionDate').valueAsDate = new Date();
    
    // Set minimum date for goal deadline (today)
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('goalDeadline').setAttribute('min', today);
    
    // Load saved income
    document.getElementById('monthlyIncomeInput').value = state.user.monthlyIncome;
}

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => handleNavigation(item));
    });
    
    // Modal controls
    document.getElementById('addTransactionBtn').addEventListener('click', () => {
        openModal('transactionModal');
    });
    
    document.getElementById('addGoalBtn').addEventListener('click', () => {
        openModal('goalModal');
    });
    
    document.getElementById('closeTransactionModal').addEventListener('click', () => {
        closeModal('transactionModal');
    });
    
    document.getElementById('closeGoalModal').addEventListener('click', () => {
        closeModal('goalModal');
    });
    
    // Close modal on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Form submissions
    document.getElementById('transactionForm').addEventListener('submit', handleTransactionSubmit);
    document.getElementById('goalForm').addEventListener('submit', handleGoalSubmit);
    document.getElementById('settingsForm').addEventListener('submit', handleSettingsSubmit);
    
    // Transaction type change
    document.getElementById('transactionType').addEventListener('change', (e) => {
        const categoryGroup = document.getElementById('categoryGroup');
        categoryGroup.style.display = e.target.value === 'income' ? 'none' : 'block';
    });
    
    // Profile photo change
    document.getElementById('profilePhoto').addEventListener('change', handleProfilePhotoChange);
    
    // Goal image preview
    document.getElementById('goalImage').addEventListener('change', handleGoalImagePreview);
    
    // Filters
    document.getElementById('filterPeriod').addEventListener('change', updateTransactionsTable);
    document.getElementById('filterCategory').addEventListener('change', updateTransactionsTable);
}

// ============================================
// NAVIGATION
// ============================================
function handleNavigation(item) {
    // Update nav items
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    item.classList.add('active');
    
    // Update sections
    const sectionId = item.dataset.section;
    document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    
    // Update page title
    document.querySelector('.page-title').textContent = 
        sectionId.charAt(0).toUpperCase() + sectionId.slice(1);
}

// ============================================
// MODAL HANDLING
// ============================================
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    // Reset forms
    if (modalId === 'transactionModal') {
        document.getElementById('transactionForm').reset();
        document.getElementById('transactionDate').valueAsDate = new Date();
        document.getElementById('categoryGroup').style.display = 'block';
    }
    if (modalId === 'goalModal') {
        document.getElementById('goalForm').reset();
        document.getElementById('goalImagePreview').style.display = 'none';
    }
}

// ============================================
// TRANSACTION HANDLING
// ============================================
function handleTransactionSubmit(e) {
    e.preventDefault();
    
    const type = document.getElementById('transactionType').value;
    const amount = parseFloat(document.getElementById('transactionAmount').value);
    const description = document.getElementById('transactionDescription').value;
    const category = type === 'income' ? 'income' : document.getElementById('transactionCategory').value;
    const date = document.getElementById('transactionDate').value;
    
    const transaction = {
        id: Date.now(),
        type,
        amount,
        description,
        category,
        date
    };
    
    state.transactions.unshift(transaction);
    saveToStorage();
    updateAllDisplays();
    closeModal('transactionModal');
}

function deleteTransaction(id) {
    state.transactions = state.transactions.filter(t => t.id !== id);
    saveToStorage();
    updateAllDisplays();
}

// ============================================
// GOAL HANDLING
// ============================================
function handleGoalSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('goalName').value;
    const icon = document.getElementById('goalIcon').value;
    const target = parseFloat(document.getElementById('goalTarget').value);
    const deadline = document.getElementById('goalDeadline').value;
    
    // Handle goal image
    const imageInput = document.getElementById('goalImage');
    let image = null;
    
    if (imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const goal = {
                id: Date.now(),
                name,
                icon,
                image: e.target.result,
                target,
                saved: 0,
                deadline
            };
            state.goals.push(goal);
            saveToStorage();
            updateAllDisplays();
            closeModal('goalModal');
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        const goal = {
            id: Date.now(),
            name,
            icon,
            image: null,
            target,
            saved: 0,
            deadline
        };
        state.goals.push(goal);
        saveToStorage();
        updateAllDisplays();
        closeModal('goalModal');
    }
}

function handleGoalImagePreview(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('goalImagePreview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

function addToGoal(goalId, amount) {
    const goal = state.goals.find(g => g.id === goalId);
    if (goal) {
        const addAmount = parseFloat(prompt(`How much do you want to add to "${goal.name}"?`, '1000'));
        if (addAmount && addAmount > 0) {
            goal.saved = Math.min(goal.saved + addAmount, goal.target);
            saveToStorage();
            updateAllDisplays();
        }
    }
}

function deleteGoal(id) {
    if (confirm('Are you sure you want to delete this goal?')) {
        state.goals = state.goals.filter(g => g.id !== id);
        saveToStorage();
        updateAllDisplays();
    }
}

// ============================================
// SETTINGS HANDLING
// ============================================
function handleSettingsSubmit(e) {
    e.preventDefault();
    
    state.user.name = document.getElementById('userName').value;
    state.user.email = document.getElementById('userEmail').value;
    state.user.monthlyIncome = parseFloat(document.getElementById('monthlyIncomeInput').value) || 0;
    state.user.currency = document.getElementById('currency').value;
    
    saveToStorage();
    updateAllDisplays();
    
    // Update sidebar user info
    document.querySelector('.user-name').textContent = state.user.name;
    document.querySelector('.user-email').textContent = state.user.email;
    
    alert('Settings saved successfully!');
}

function handleProfilePhotoChange(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            state.user.photo = e.target.result;
            document.getElementById('profilePreview').src = e.target.result;
            document.querySelector('.avatar').src = e.target.result;
            saveToStorage();
        };
        reader.readAsDataURL(file);
    }
}

// ============================================
// CALCULATIONS
// ============================================
function calculateStats() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Monthly transactions
    const monthlyTransactions = state.transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
    
    // Total spent this month
    const totalSpent = monthlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    // Additional income this month
    const additionalIncome = monthlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalIncome = state.user.monthlyIncome + additionalIncome;
    const totalSavings = totalIncome - totalSpent;
    const spendingPercentage = totalIncome > 0 ? (totalSpent / totalIncome) * 100 : 0;
    
    // Calculate daily allowance
    const daysRemaining = getDaysRemainingInMonth();
    const budgetRemaining = totalIncome - totalSpent;
    const dailyAllowance = daysRemaining > 0 ? Math.max(0, budgetRemaining / daysRemaining) : 0;
    
    return {
        totalIncome,
        totalSpent,
        totalSavings,
        spendingPercentage,
        dailyAllowance,
        daysRemaining
    };
}

function getDaysRemainingInMonth() {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return lastDay.getDate() - now.getDate() + 1;
}

function calculateCategoryBreakdown() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const monthlyExpenses = state.transactions.filter(t => {
        const date = new Date(t.date);
        return t.type === 'expense' && 
               date.getMonth() === currentMonth && 
               date.getFullYear() === currentYear;
    });
    
    const breakdown = {};
    monthlyExpenses.forEach(t => {
        breakdown[t.category] = (breakdown[t.category] || 0) + t.amount;
    });
    
    return breakdown;
}

function getDaysUntilDeadline(deadline) {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function calculateDailySavingNeeded(goal) {
    const remaining = goal.target - goal.saved;
    const daysLeft = getDaysUntilDeadline(goal.deadline);
    return daysLeft > 0 ? remaining / daysLeft : remaining;
}

// ============================================
// UI UPDATES
// ============================================
function updateAllDisplays() {
    updateStatsCards();
    updateSpendingRatio();
    updateGoalsList();
    updateGoalsGrid();
    updateRecentTransactions();
    updateTransactionsTable();
    updateCategoryBreakdown();
    updateInsights();
}

function updateStatsCards() {
    const stats = calculateStats();
    
    document.getElementById('monthlyIncome').textContent = formatCurrency(stats.totalIncome);
    document.getElementById('totalSpent').textContent = formatCurrency(stats.totalSpent);
    document.getElementById('totalSavings').textContent = formatCurrency(stats.totalSavings);
    document.getElementById('dailyAllowance').textContent = formatCurrency(stats.dailyAllowance);
}

function updateSpendingRatio() {
    const stats = calculateStats();
    const percentage = Math.min(Math.round(stats.spendingPercentage), 100);
    
    document.getElementById('spendingPercentage').textContent = `${percentage}%`;
    
    const progressEl = document.getElementById('spendingProgress');
    const degrees = (percentage / 100) * 360;
    progressEl.style.background = `conic-gradient(
        var(--danger) 0deg,
        var(--danger) ${degrees}deg,
        var(--bg-card-hover) ${degrees}deg,
        var(--bg-card-hover) 360deg
    )`;
}

function updateGoalsList() {
    const container = document.getElementById('goalsList');
    
    if (state.goals.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🎯</div>
                <h4>No goals yet</h4>
                <p>Create your first savings goal!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = state.goals.slice(0, 3).map(goal => {
        const progress = (goal.saved / goal.target) * 100;
        const imageOrIcon = goal.image 
            ? `<img src="${goal.image}" alt="${goal.name}" class="goal-image">`
            : `<div class="goal-icon">${goal.icon}</div>`;
        
        return `
            <div class="goal-item">
                ${imageOrIcon}
                <div class="goal-details">
                    <span class="goal-name">${goal.name}</span>
                    <div class="goal-progress-bar">
                        <div class="goal-progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <div class="goal-meta">
                        <span>${formatCurrency(goal.saved)} / ${formatCurrency(goal.target)}</span>
                        <span>${Math.round(progress)}%</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function updateGoalsGrid() {
    const container = document.getElementById('goalsGrid');
    
    if (state.goals.length === 0) {
        container.innerHTML = `
            <div class="card">
                <div class="empty-state">
                    <div class="empty-state-icon">🎯</div>
                    <h4>No savings goals yet</h4>
                    <p>Click "Add Goal" on the dashboard to create your first goal!</p>
                </div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = state.goals.map(goal => {
        const progress = (goal.saved / goal.target) * 100;
        const daysLeft = getDaysUntilDeadline(goal.deadline);
        const dailyNeeded = calculateDailySavingNeeded(goal);
        const imageOrIcon = goal.image 
            ? `<img src="${goal.image}" alt="${goal.name}" class="goal-card-image">`
            : `<div class="goal-card-icon">${goal.icon}</div>`;
        
        return `
            <div class="goal-card">
                <div class="goal-card-header">
                    ${imageOrIcon}
                    <h4 class="goal-card-title">${goal.name}</h4>
                </div>
                <div class="goal-card-progress">
                    <div class="goal-card-bar">
                        <div class="goal-card-fill" style="width: ${progress}%"></div>
                    </div>
                    <div class="goal-card-stats">
                        <span class="goal-card-saved">${formatCurrency(goal.saved)}</span>
                        <span class="goal-card-target">of ${formatCurrency(goal.target)}</span>
                    </div>
                </div>
                <div class="goal-card-footer">
                    <span class="goal-deadline">${daysLeft > 0 ? `${daysLeft} days left` : 'Deadline passed'}</span>
                    <span class="goal-daily">Save ${formatCurrency(dailyNeeded)}/day</span>
                </div>
                <div class="goal-card-actions">
                    <button class="btn btn-primary" onclick="addToGoal(${goal.id})">Add Savings</button>
                    <button class="btn btn-danger" onclick="deleteGoal(${goal.id})">🗑️</button>
                </div>
            </div>
        `;
    }).join('');
}

function updateRecentTransactions() {
    const container = document.getElementById('recentTransactions');
    const recent = state.transactions.slice(0, 5);
    
    if (recent.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">💳</div>
                <h4>No transactions yet</h4>
                <p>Add your first transaction to get started!</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = recent.map(t => `
        <div class="transaction-item">
            <div class="transaction-left">
                <div class="transaction-icon">${categoryIcons[t.category]}</div>
                <div class="transaction-info">
                    <span class="transaction-desc">${t.description}</span>
                    <span class="transaction-date">${formatDate(t.date)}</span>
                </div>
            </div>
            <span class="transaction-amount ${t.type}">
                ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
            </span>
        </div>
    `).join('');
}

function updateTransactionsTable() {
    const container = document.getElementById('allTransactions');
    const periodFilter = document.getElementById('filterPeriod').value;
    const categoryFilter = document.getElementById('filterCategory').value;
    
    let filtered = [...state.transactions];
    
    // Apply period filter
    if (periodFilter !== 'all') {
        const now = new Date();
        filtered = filtered.filter(t => {
            const date = new Date(t.date);
            if (periodFilter === 'today') {
                return date.toDateString() === now.toDateString();
            } else if (periodFilter === 'week') {
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                return date >= weekAgo;
            } else if (periodFilter === 'month') {
                return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
            }
            return true;
        });
    }
    
    // Apply category filter
    if (categoryFilter !== 'all') {
        filtered = filtered.filter(t => t.category === categoryFilter);
    }
    
    if (filtered.length === 0) {
        container.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 40px; color: var(--text-muted);">
                    No transactions found
                </td>
            </tr>
        `;
        return;
    }
    
    container.innerHTML = filtered.map(t => `
        <tr>
            <td>${formatDate(t.date)}</td>
            <td>${t.description}</td>
            <td>${categoryIcons[t.category]} ${t.category}</td>
            <td class="transaction-amount ${t.type}">
                ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
            </td>
            <td>
                <button class="action-btn delete" onclick="deleteTransaction(${t.id})" title="Delete">
                    🗑️
                </button>
            </td>
        </tr>
    `).join('');
}

function updateCategoryBreakdown() {
    const container = document.getElementById('categoryBreakdown');
    const breakdown = calculateCategoryBreakdown();
    
    if (Object.keys(breakdown).length === 0) {
        container.innerHTML = '<p style="color: var(--text-muted); text-align: center;">No expense data yet</p>';
        return;
    }
    
    container.innerHTML = Object.entries(breakdown).map(([category, amount]) => `
        <div class="category-item">
            <div class="category-color" style="background: ${categoryColors[category]}"></div>
            <div class="category-info">
                <span class="category-name">${categoryIcons[category]} ${category}</span>
                <span class="category-amount">${formatCurrency(amount)}</span>
            </div>
        </div>
    `).join('');
}

function updateInsights() {
    const container = document.getElementById('insightsContent');
    const stats = calculateStats();
    const insights = [];
    
    // Daily allowance insight
    if (stats.dailyAllowance > 0) {
        insights.push({
            type: 'info',
            text: `You can spend up to <strong>${formatCurrency(stats.dailyAllowance)}</strong> today to stay on track with your budget.`
        });
    }
    
    // Spending percentage insight
    if (stats.spendingPercentage > 80) {
        insights.push({
            type: 'danger',
            text: `⚠️ You've used <strong>${Math.round(stats.spendingPercentage)}%</strong> of your monthly budget. Consider reducing expenses.`
        });
    } else if (stats.spendingPercentage > 50) {
        insights.push({
            type: 'warning',
            text: `You've spent <strong>${Math.round(stats.spendingPercentage)}%</strong> of your budget with ${stats.daysRemaining} days remaining.`
        });
    } else if (stats.spendingPercentage > 0) {
        insights.push({
            type: 'success',
            text: `✅ Great job! You've only spent <strong>${Math.round(stats.spendingPercentage)}%</strong> of your budget this month.`
        });
    }
    
    // Goals insight
    state.goals.forEach(goal => {
        const progress = (goal.saved / goal.target) * 100;
        const daysLeft = getDaysUntilDeadline(goal.deadline);
        
        if (progress >= 100) {
            insights.push({
                type: 'success',
                text: `🎉 Congratulations! You've reached your <strong>${goal.name}</strong> goal!`
            });
        } else if (daysLeft <= 7 && progress < 90) {
            insights.push({
                type: 'warning',
                text: `⏰ Only ${daysLeft} days left for <strong>${goal.name}</strong>. Save ${formatCurrency(calculateDailySavingNeeded(goal))}/day to reach it.`
            });
        }
    });
    
    if (insights.length === 0) {
        container.innerHTML = '<p>Add your income and transactions to get personalized insights!</p>';
        return;
    }
    
    container.innerHTML = insights.map(insight => `
        <div class="insight-item ${insight.type}">
            <p>${insight.text}</p>
        </div>
    `).join('');
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function formatCurrency(amount) {
    const symbols = { INR: '₹', USD: '$', EUR: '€' };
    const symbol = symbols[state.user.currency] || '₹';
    return `${symbol}${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
    });
}

// ============================================
// LOCAL STORAGE
// ============================================
function saveToStorage() {
    localStorage.setItem('smartspend_state', JSON.stringify(state));
}

function loadFromStorage() {
    const saved = localStorage.getItem('smartspend_state');
    if (saved) {
        state = JSON.parse(saved);
    }
    
    // Update UI with saved data
    if (state.user.photo) {
        document.querySelector('.avatar').src = state.user.photo;
        document.getElementById('profilePreview').src = state.user.photo;
    }
    document.querySelector('.user-name').textContent = state.user.name;
    document.querySelector('.user-email').textContent = state.user.email;
}

// ============================================
// SAMPLE DATA (for demonstration)
// ============================================
function loadSampleData() {
    state.transactions = [
        { id: 1, type: 'expense', amount: 250, description: 'Lunch at restaurant', category: 'food', date: '2024-01-15' },
        { id: 2, type: 'expense', amount: 1500, description: 'Uber rides', category: 'transport', date: '2024-01-14' },
        { id: 3, type: 'expense', amount: 500, description: 'Movie tickets', category: 'entertainment', date: '2024-01-13' },
        { id: 4, type: 'expense', amount: 2000, description: 'New shoes', category: 'shopping', date: '2024-01-12' },
        { id: 5, type: 'expense', amount: 1200, description: 'Electricity bill', category: 'bills', date: '2024-01-10' },
        { id: 6, type: 'income', amount: 5000, description: 'Freelance project', category: 'income', date: '2024-01-08' },
    ];
    
    state.goals = [
        { id: 1, name: 'Trip to Japan', icon: '✈️', image: null, target: 150000, saved: 45000, deadline: '2024-12-01' },
        { id: 2, name: 'New MacBook', icon: '💻', image: null, target: 120000, saved: 80000, deadline: '2024-06-01' },
        { id: 3, name: 'Emergency Fund', icon: '💰', image: null, target: 100000, saved: 25000, deadline: '2024-12-31' },
    ];
    
    saveToStorage();
    updateAllDisplays();
}

// Uncomment the line below to load sample data on first run
// if (state.transactions.length === 0) loadSampleData();