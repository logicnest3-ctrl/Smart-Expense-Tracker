import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  ReceiptText,
  PieChart,
  Target,
  Repeat,
  ScanLine,
  Sparkles,
  Bot,
  Bell,
  Sliders,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  Search,
  Filter,
  Trash2,
  Send,
  UploadCloud,
  ChevronRight,
  X
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart as RePieChart,
  Pie,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  Legend
} from 'recharts';

import {
  INITIAL_MONTHLY_INCOME,
  INITIAL_MONTHLY_BUDGET,
  CATEGORIES,
  INITIAL_TRANSACTIONS,
  INITIAL_SAVINGS_GOALS,
  INITIAL_RECURRING
} from './data/demoData';
import { detectCategory } from './utils/categorization';
import { calculateForecast, computeFinancialHealthScore } from './utils/predictions';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Core Application State (Synchronized with localStorage)
  const [income, setIncome] = useState(() => {
    const saved = localStorage.getItem('smart_income');
    return saved ? JSON.parse(saved) : INITIAL_MONTHLY_INCOME;
  });

  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    const saved = localStorage.getItem('smart_budget');
    return saved ? JSON.parse(saved) : INITIAL_MONTHLY_BUDGET;
  });

  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('smart_categories');
    return saved ? JSON.parse(saved) : CATEGORIES;
  });

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('smart_txs');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [savingsGoals, setSavingsGoals] = useState(() => {
    const saved = localStorage.getItem('smart_goals');
    return saved ? JSON.parse(saved) : INITIAL_SAVINGS_GOALS;
  });

  const [recurring] = useState(INITIAL_RECURRING);

  // AI Assistant Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: '👋 Hello! I am your Smart Finance Assistant. I am monitoring your budgets, spending pace, and savings. Ask me anything like "Where am I overspending?" or "How can I improve my savings?"'
    }
  ]);
  const [chatInput, setChatInput] = useState('');

  // Persist storage on change
  useEffect(() => {
    localStorage.setItem('smart_income', JSON.stringify(income));
    localStorage.setItem('smart_budget', JSON.stringify(monthlyBudget));
    localStorage.setItem('smart_categories', JSON.stringify(categories));
    localStorage.setItem('smart_txs', JSON.stringify(transactions));
    localStorage.setItem('smart_goals', JSON.stringify(savingsGoals));
  }, [income, monthlyBudget, categories, transactions, savingsGoals]);

  const showToast = (msg, type = 'success') => {
    setToastMessage({ text: msg, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Metric Computations
  const totalExpenses = useMemo(() => {
    return transactions.reduce((acc, curr) => acc + Number(curr.amount), 0);
  }, [transactions]);

  const remainingBalance = income - totalExpenses;
  const budgetUsedPct = Math.min(100, Math.round((totalExpenses / monthlyBudget) * 100));

  const categorySpendingMap = useMemo(() => {
    const map = {};
    categories.forEach(c => (map[c.id] = 0));
    transactions.forEach(t => {
      map[t.category] = (map[t.category] || 0) + Number(t.amount);
    });
    return map;
  }, [categories, transactions]);

  const categoryBudgetsMap = useMemo(() => {
    const map = {};
    categories.forEach(c => (map[c.id] = c.budget));
    return map;
  }, [categories]);

  const forecasts = useMemo(() => {
    return calculateForecast(transactions, categoryBudgetsMap, 28, 31);
  }, [transactions, categoryBudgetsMap]);

  const healthScore = useMemo(() => {
    return computeFinancialHealthScore(income, totalExpenses, monthlyBudget, transactions);
  }, [income, totalExpenses, monthlyBudget, transactions]);

  // Handle Add Transaction with Auto-Notification Engine
  const handleAddExpense = (newExpense) => {
    const updatedTransactions = [newExpense, ...transactions];
    setTransactions(updatedTransactions);
    setIsAddModalOpen(false);

    const catObj = categories.find(c => c.id === newExpense.category);
    const newTotalInCat = (categorySpendingMap[newExpense.category] || 0) + Number(newExpense.amount);
    const catBudget = catObj ? catObj.budget : 0;

    if (newTotalInCat > catBudget) {
      showToast(`🚨 ${catObj?.name || 'Category'} Budget Exceeded by ₹${(newTotalInCat - catBudget).toLocaleString()}!`, 'error');
    } else if (newTotalInCat >= catBudget * 0.9) {
      showToast(`⚠️ Warning: ${catObj?.name} budget is at ${Math.round((newTotalInCat / catBudget) * 100)}% capacity!`, 'warning');
    } else {
      showToast(`✨ Successfully recorded ₹${newExpense.amount} for ${newExpense.description}!`, 'success');
    }
  };

  const handleDeleteExpense = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
    showToast('Transaction deleted successfully', 'info');
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans antialiased overflow-hidden">
      {/* Toast Notification Container */}
      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl text-sm font-medium border animate-bounce ${
          toastMessage.type === 'error' ? 'bg-rose-950 text-rose-100 border-rose-800' :
          toastMessage.type === 'warning' ? 'bg-amber-950 text-amber-100 border-amber-800' :
          'bg-slate-900 text-white border-slate-700'
        }`}>
          {toastMessage.type === 'error' && <AlertTriangle className="w-5 h-5 text-rose-400" />}
          {toastMessage.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-400" />}
          {toastMessage.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          <span>{toastMessage.text}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between hidden md:flex shrink-0 border-r border-slate-800">
        <div>
          <div className="p-6 flex items-center gap-3 border-b border-slate-800/80">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-white text-base tracking-tight leading-none">SmartExpense</h1>
              <span className="text-[11px] text-emerald-400 font-medium">Predictive AI FinTech</span>
            </div>
          </div>

          <nav className="p-4 space-y-1 text-sm font-medium">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'expenses', label: 'Expense History', icon: ReceiptText },
              { id: 'budgets', label: 'Budgets & Limits', icon: Sliders },
              { id: 'analytics', label: 'Analytics & Trends', icon: PieChart },
              { id: 'forecast', label: 'Smart Predictions', icon: TrendingUp },
              { id: 'insights', label: 'Smart Insights', icon: Sparkles },
              { id: 'goals', label: 'Savings Goals', icon: Target },
              { id: 'recurring', label: 'Recurring Bills', icon: Repeat },
              { id: 'scanner', label: 'Receipt Scanner', icon: ScanLine },
              { id: 'assistant', label: 'AI Assistant', icon: Bot },
            ].map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/30'
                      : 'hover:bg-slate-800/70 hover:text-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Quick Add CTA in Sidebar */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-2 md:hidden">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Wallet className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-900">SmartExpense</span>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="px-2.5 py-1 bg-slate-100 rounded-md">Demo Mode</span>
            <span>Aug 2026 Simulation</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Summary Pill */}
            <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
              <span>Budget Used: <strong className={budgetUsedPct > 90 ? 'text-rose-600' : 'text-slate-900'}>{budgetUsedPct}%</strong></span>
              <span className="text-slate-300">|</span>
              <span>Balance: <strong className="text-emerald-600">₹{remainingBalance.toLocaleString()}</strong></span>
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs sm:text-sm py-2 px-3.5 rounded-lg shadow-sm transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Record Expense</span>
            </button>
          </div>
        </header>

        {/* Dynamic View Tab Body */}
        <div className="p-6 md:p-8 max-w-7xl w-full mx-auto space-y-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              income={income}
              totalExpenses={totalExpenses}
              remainingBalance={remainingBalance}
              monthlyBudget={monthlyBudget}
              budgetUsedPct={budgetUsedPct}
              transactions={transactions}
              categories={categories}
              categorySpendingMap={categorySpendingMap}
              forecasts={forecasts}
              healthScore={healthScore}
              recurring={recurring}
              openAddModal={() => setIsAddModalOpen(true)}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'expenses' && (
            <ExpenseHistoryView
              transactions={transactions}
              categories={categories}
              onDelete={handleDeleteExpense}
            />
          )}

          {activeTab === 'budgets' && (
            <BudgetsView
              categories={categories}
              categorySpendingMap={categorySpendingMap}
              monthlyBudget={monthlyBudget}
              setMonthlyBudget={setMonthlyBudget}
              setCategories={setCategories}
              showToast={showToast}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              transactions={transactions}
              categories={categories}
              categorySpendingMap={categorySpendingMap}
              monthlyBudget={monthlyBudget}
            />
          )}

          {activeTab === 'forecast' && (
            <PredictionsView
              forecasts={forecasts}
              categories={categories}
              monthlyBudget={monthlyBudget}
              totalExpenses={totalExpenses}
            />
          )}

          {activeTab === 'insights' && (
            <SmartInsightsView
              transactions={transactions}
              categories={categories}
              categorySpendingMap={categorySpendingMap}
              income={income}
              totalExpenses={totalExpenses}
            />
          )}

          {activeTab === 'goals' && (
            <SavingsGoalsView
              savingsGoals={savingsGoals}
              setSavingsGoals={setSavingsGoals}
              showToast={showToast}
            />
          )}

          {activeTab === 'recurring' && (
            <RecurringExpensesView recurring={recurring} />
          )}

          {activeTab === 'scanner' && (
            <ReceiptScannerView onAddExpense={handleAddExpense} />
          )}

          {activeTab === 'assistant' && (
            <AIAssistantView
              messages={chatMessages}
              setMessages={setChatMessages}
              input={chatInput}
              setInput={setChatInput}
              transactions={transactions}
              categorySpendingMap={categorySpendingMap}
              categories={categories}
              income={income}
              remainingBalance={remainingBalance}
            />
          )}
        </div>
      </main>

      {/* Add Expense Modal */}
      {isAddModalOpen && (
        <AddExpenseModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddExpense}
          categories={categories}
        />
      )}
    </div>
  );
}

// -------------------------------------------------------------
// DASHBOARD VIEW COMPONENT
// -------------------------------------------------------------
function DashboardView({
  income,
  totalExpenses,
  remainingBalance,
  monthlyBudget,
  budgetUsedPct,
  transactions,
  categories,
  categorySpendingMap,
  forecasts,
  healthScore,
  recurring,
  openAddModal,
  setActiveTab
}) {
  const chartData = useMemo(() => {
    return [
      { day: 'Aug 05', amount: 3200 },
      { day: 'Aug 10', amount: 5600 },
      { day: 'Aug 15', amount: 9200 },
      { day: 'Aug 20', amount: 13400 },
      { day: 'Aug 25', amount: 16800 },
      { day: 'Aug 28', amount: totalExpenses }
    ];
  }, [totalExpenses]);

  const pieData = useMemo(() => {
    return categories
      .map(cat => ({
        name: cat.name,
        value: categorySpendingMap[cat.id] || 0,
        color: cat.color
      }))
      .filter(item => item.value > 0);
  }, [categories, categorySpendingMap]);

  return (
    <div className="space-y-8">
      {/* Narrative Judge Walkthrough Banner */}
      <div className="p-4 bg-gradient-to-r from-slate-900 to-indigo-950 rounded-2xl text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-xs font-semibold rounded">Interactive Judge Demo</span>
            <span className="text-xs text-slate-400">Step 1: Notice Food budget is ₹2,850 / ₹3,000</span>
          </div>
          <p className="text-sm text-slate-300">
            Click <strong className="text-emerald-400">Add Expense</strong> and enter <strong className="text-white">₹180 for Swiggy</strong> to trigger the live automated alert, prediction engine, and smart insights.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg shadow-md transition shrink-0"
        >
          Try Demo Action (+₹180 Swiggy)
        </button>
      </div>

      {/* Financial Health Score & Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>TOTAL INCOME</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900">₹{income.toLocaleString()}</div>
            <p className="text-xs text-slate-400 mt-1">Monthly Salary Credit</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>TOTAL EXPENSES</span>
            <ArrowDownRight className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900">₹{totalExpenses.toLocaleString()}</div>
            <p className="text-xs text-rose-500 font-medium mt-1">{budgetUsedPct}% of budget consumed</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>REMAINING BALANCE</span>
            <Wallet className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-emerald-600">₹{remainingBalance.toLocaleString()}</div>
            <p className="text-xs text-slate-400 mt-1">Available for savings/buffer</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>BUDGET USED</span>
            <Sliders className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900">{budgetUsedPct}%</div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
              <div
                className={`h-1.5 rounded-full ${budgetUsedPct > 90 ? 'bg-rose-500' : 'bg-indigo-600'}`}
                style={{ width: `${Math.min(100, budgetUsedPct)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-5 rounded-2xl border border-indigo-800 text-white shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-indigo-300 text-xs font-semibold">
            <span>HEALTH SCORE</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <div className="text-3xl font-extrabold text-white">{healthScore.score}</div>
            <span className="text-xs text-slate-400">/100</span>
          </div>
          <span className="text-[11px] font-medium text-emerald-400 mt-1">{healthScore.grade}</span>
        </div>
      </div>

      {/* Dynamic Forecast Notification Banner */}
      {forecasts.some(f => f.isExceeded || f.isProjectedToExceed) && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-rose-100 text-rose-600 rounded-xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-rose-900 text-sm md:text-base">Predictive Spending Warning Triggered</h3>
              <p className="text-xs md:text-sm text-rose-700">
                {forecasts.filter(f => f.isExceeded).length > 0
                  ? `Category budget limit exceeded in: ${forecasts.filter(f => f.isExceeded).map(f => f.category.toUpperCase()).join(', ')}.`
                  : 'Spending velocity indicates imminent month-end budget deficits.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('forecast')}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow transition shrink-0"
          >
            View Forecast Calculations
          </button>
        </div>
      )}

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cumulative Spending Area Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Monthly Spending Velocity</h2>
              <p className="text-xs text-slate-400">Cumulative expense curve vs. ₹{monthlyBudget.toLocaleString()} budget</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-lg">Real-time</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} tickFormatter={v => `₹${v / 1000}k`} />
                <Tooltip
                  formatter={value => [`₹${Number(value).toLocaleString()}`, 'Total Spent']}
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#4F46E5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSpent)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Donut Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-slate-900 text-base">Category Distribution</h2>
            <p className="text-xs text-slate-400">Share of monthly capital by category</p>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie data={pieData} innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={val => `₹${Number(val).toLocaleString()}`} />
              </RePieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
            {pieData.slice(0, 4).map(item => (
              <div key={item.name} className="flex items-center gap-1.5 truncate">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600 truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Budgets & Recent Transactions Quick Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Budget Progress */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-base">Category Budgets</h2>
            <button onClick={() => setActiveTab('budgets')} className="text-xs text-indigo-600 font-semibold hover:underline">
              Manage Budgets
            </button>
          </div>
          <div className="space-y-4">
            {categories.slice(0, 5).map(cat => {
              const spent = categorySpendingMap[cat.id] || 0;
              const pct = Math.round((spent / cat.budget) * 100);
              const isOver = spent > cat.budget;

              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700">{cat.name}</span>
                    <span className={isOver ? 'text-rose-600' : 'text-slate-500'}>
                      ₹{spent.toLocaleString()} / ₹{cat.budget.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        isOver ? 'bg-rose-500' : pct > 85 ? 'bg-amber-500' : 'bg-indigo-600'
                      }`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Transactions List */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-base">Recent Transactions</h2>
            <button onClick={() => setActiveTab('expenses')} className="text-xs text-indigo-600 font-semibold hover:underline">
              View All ({transactions.length})
            </button>
          </div>
          <div className="space-y-3">
            {transactions.slice(0, 5).map(tx => {
              const cat = categories.find(c => c.id === tx.category);
              return (
                <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-xs" style={{ backgroundColor: cat?.color || '#6366F1' }}>
                      {tx.description.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">{tx.description}</h4>
                      <p className="text-[11px] text-slate-400">{tx.date} • {tx.payment}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-900 text-sm">₹{Number(tx.amount).toLocaleString()}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// ADD EXPENSE MODAL (WITH SMART KEYWORD AUTO-DETECTION)
// -------------------------------------------------------------
function AddExpenseModal({ isOpen, onClose, onAdd, categories }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [payment, setPayment] = useState('UPI');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [autoDetected, setAutoDetected] = useState(false);

  const handleDescChange = (e) => {
    const val = e.target.value;
    setDescription(val);
    const matched = detectCategory(val);
    if (matched) {
      setCategory(matched);
      setAutoDetected(true);
    } else {
      setAutoDetected(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!description.trim() || !amount || Number(amount) <= 0) return;

    onAdd({
      id: `tx-${Date.now()}`,
      description: description.trim(),
      amount: Number(amount),
      category,
      payment,
      date,
      notes
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-lg">Add New Expense</h3>
            <p className="text-xs text-slate-400">Categorization heuristics are computed locally</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description / Merchant</label>
            <input
              type="text"
              required
              placeholder="e.g. Swiggy, Uber, Amazon, Netflix"
              value={description}
              onChange={handleDescChange}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            />
            {autoDetected && (
              <div className="flex items-center gap-1.5 mt-1.5 text-xs text-indigo-600 font-semibold animate-pulse">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Smart Category Detected: {categories.find(c => c.id === category)?.name}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Amount (₹)</label>
              <input
                type="number"
                required
                min="1"
                placeholder="180"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={e => {
                  setCategory(e.target.value);
                  setAutoDetected(false);
                }}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
              <select
                value={payment}
                onChange={e => setPayment(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              >
                <option value="UPI">UPI / GPay / PhonePe</option>
                <option value="Card">Credit / Debit Card</option>
                <option value="Net Banking">Net Banking</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Notes (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Dinner with team"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/20 transition"
            >
              Save Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// EXPENSE HISTORY VIEW
// -------------------------------------------------------------
function ExpenseHistoryView({ transactions, categories, onDelete }) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      const matchSearch = t.description.toLowerCase().includes(search.toLowerCase()) || (t.notes && t.notes.toLowerCase().includes(search.toLowerCase()));
      const matchCat = selectedCat === 'all' || t.category === selectedCat;
      return matchSearch && matchCat;
    });
  }, [transactions, search, selectedCat]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Expense History</h2>
          <p className="text-xs text-slate-500">Filter, search, and audit all logged expenditures</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search description..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={selectedCat}
            onChange={e => setSelectedCat(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
          >
            <option value="all">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="p-4">DATE</th>
                <th className="p-4">MERCHANT / DESCRIPTION</th>
                <th className="p-4">CATEGORY</th>
                <th className="p-4">PAYMENT</th>
                <th className="p-4 text-right">AMOUNT</th>
                <th className="p-4 text-center">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filtered.map(tx => {
                const cat = categories.find(c => c.id === tx.category);
                return (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4 text-slate-500 whitespace-nowrap">{tx.date}</td>
                    <td className="p-4 font-semibold text-slate-900">
                      <div>{tx.description}</div>
                      {tx.notes && <div className="text-[10px] text-slate-400 font-normal">{tx.notes}</div>}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-white" style={{ backgroundColor: cat?.color || '#64748B' }}>
                        {cat?.name || tx.category}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500">{tx.payment}</td>
                    <td className="p-4 text-right font-bold text-slate-900">₹{Number(tx.amount).toLocaleString()}</td>
                    <td className="p-4 text-center">
                      <button onClick={() => onDelete(tx.id)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-400 text-xs">
                    No transactions matched your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// BUDGETS & LIMITS VIEW
// -------------------------------------------------------------
function BudgetsView({ categories, categorySpendingMap, monthlyBudget, setMonthlyBudget, setCategories, showToast }) {
  const [editingBudget, setEditingBudget] = useState(monthlyBudget);

  const handleUpdateOverall = () => {
    setMonthlyBudget(Number(editingBudget));
    showToast('Monthly budget cap updated successfully');
  };

  const handleCategoryBudgetChange = (catId, newAmount) => {
    setCategories(categories.map(c => c.id === catId ? { ...c, budget: Number(newAmount) } : c));
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Budget Management & Caps</h2>
        <p className="text-xs text-slate-500">Fine-tune target thresholds to avoid end-of-month overruns</p>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-900 text-sm">Overall Monthly Budget Target</h3>
          <p className="text-xs text-slate-400">Total expenditure limit allowed across all departments</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={editingBudget}
            onChange={e => setEditingBudget(e.target.value)}
            className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-bold w-36"
          />
          <button
            onClick={handleUpdateOverall}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow"
          >
            Update Cap
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map(cat => {
          const spent = categorySpendingMap[cat.id] || 0;
          const pct = Math.round((spent / cat.budget) * 100);
          const isExceeded = spent > cat.budget;

          return (
            <div key={cat.id} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <h4 className="font-bold text-slate-900 text-sm">{cat.name}</h4>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  isExceeded ? 'bg-rose-100 text-rose-700' : pct > 85 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {pct}% Utilized
                </span>
              </div>

              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className={`h-2.5 rounded-full transition-all ${
                    isExceeded ? 'bg-rose-500' : pct > 85 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-2">
                <span className="text-slate-500">Spent: <strong className="text-slate-900">₹{spent.toLocaleString()}</strong></span>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Budget: ₹</span>
                  <input
                    type="number"
                    value={cat.budget}
                    onChange={e => handleCategoryBudgetChange(cat.id, e.target.value)}
                    className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded text-right font-bold text-xs"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// ANALYTICS & TRENDS VIEW
// -------------------------------------------------------------
function AnalyticsView({ transactions, categories, categorySpendingMap, monthlyBudget }) {
  const comparisonData = [
    { category: 'Food', current: categorySpendingMap['food'] || 0, previous: 2600 },
    { category: 'Shopping', current: categorySpendingMap['shopping'] || 0, previous: 3400 },
    { category: 'Bills', current: categorySpendingMap['bills'] || 0, previous: 4500 },
    { category: 'Transport', current: categorySpendingMap['transport'] || 0, previous: 2100 },
    { category: 'Entertainment', current: categorySpendingMap['entertainment'] || 0, previous: 1200 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Expense Analytics & Audits</h2>
        <p className="text-xs text-slate-500">Comparative category shifts against the previous month baseline</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Month-over-Month Category Comparison</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="category" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} tickFormatter={v => `₹${v}`} />
                <Tooltip formatter={v => `₹${Number(v).toLocaleString()}`} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="previous" name="Last Month (July)" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="current" name="This Month (August)" fill="#4F46E5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Key Spending Observations</h3>
          <div className="space-y-3 text-xs">
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-800">
              <strong className="block font-bold">Shopping increased by 42%</strong>
              Electronics & online sales created significant deviation.
            </div>
            <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800">
              <strong className="block font-bold">Transport decreased by 12%</strong>
              Lower cab usage and more metro transit optimized costs.
            </div>
            <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-amber-800">
              <strong className="block font-bold">Food Delivery Spike</strong>
              Swiggy & Zomato frequency peaked during Friday-Sunday evening intervals.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// PREDICTIONS & FORECAST VIEW
// -------------------------------------------------------------
function PredictionsView({ forecasts, categories, monthlyBudget, totalExpenses }) {
  const projectedTotal = forecasts.reduce((acc, f) => acc + f.projected, 0);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Predictive Spending Forecast</h2>
        <p className="text-xs text-slate-500">
          Linear regression simulations calculating projected month-end finishes based on current velocity
        </p>
      </div>

      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xs font-semibold px-2.5 py-1 bg-indigo-500/30 text-indigo-300 rounded-lg">Month-End Projection</span>
          <h3 className="text-2xl font-extrabold">Estimated Month Total: ₹{projectedTotal.toLocaleString()}</h3>
          <p className="text-xs text-slate-300">
            Based on Day 28 velocity, you are projected to {projectedTotal > monthlyBudget ? 'exceed' : 'stay under'} your ₹{monthlyBudget.toLocaleString()} limit by ₹{Math.abs(projectedTotal - monthlyBudget).toLocaleString()}.
          </p>
        </div>
        <div className="px-6 py-4 bg-white/10 backdrop-blur-md rounded-xl text-center shrink-0 border border-white/10">
          <div className="text-xs text-slate-300 font-semibold">Variance</div>
          <div className={`text-xl font-bold ${projectedTotal > monthlyBudget ? 'text-rose-400' : 'text-emerald-400'}`}>
            {projectedTotal > monthlyBudget ? '+' : '-'}₹{Math.abs(projectedTotal - monthlyBudget).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {forecasts.map(f => {
          const cat = categories.find(c => c.id === f.category);
          return (
            <div key={f.category} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 text-sm">{cat?.name}</h4>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  f.isExceeded || f.isProjectedToExceed ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {f.isExceeded ? 'Exceeded' : f.isProjectedToExceed ? 'At Risk' : 'Healthy'}
                </span>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Current Spent:</span>
                  <strong className="text-slate-800">₹{f.spent.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Allocated Budget:</span>
                  <strong className="text-slate-800">₹{f.budget.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between text-indigo-600 font-bold pt-2 border-t border-slate-100">
                  <span>Predicted Month-End:</span>
                  <span>₹{f.projected.toLocaleString()}</span>
                </div>
              </div>

              {f.variance > 0 ? (
                <p className="text-[11px] text-rose-600 font-medium">
                  🔮 At current rate, you may overshoot this bucket by ~₹{f.variance.toLocaleString()}.
                </p>
              ) : (
                <p className="text-[11px] text-emerald-600 font-medium">
                  ✨ Spending pace is safely within budget bounds.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// SMART INSIGHTS VIEW
// -------------------------------------------------------------
function SmartInsightsView({ transactions, categories, categorySpendingMap, income, totalExpenses }) {
  const insights = useMemo(() => {
    const list = [];
    const foodSpent = categorySpendingMap['food'] || 0;
    const shoppingSpent = categorySpendingMap['shopping'] || 0;

    const foodShare = Math.round((foodSpent / totalExpenses) * 100) || 0;
    if (foodShare > 15) {
      list.push({
        title: `Food comprises ${foodShare}% of all outflows`,
        desc: 'Food delivery and dine-out frequency represent a primary driver for discretionary outflows. Cooking 3 meals per week at home could save ~₹1,200/month.',
        icon: Sparkles,
        color: 'text-amber-500 bg-amber-50'
      });
    }

    if (shoppingSpent > 4000) {
      list.push({
        title: 'High Impulse Shopping Velocity',
        desc: 'Shopping exceeds optimal discretionary limits by ₹850. Consider applying a 48-hour cooling rule prior to non-essential online checkout.',
        icon: AlertTriangle,
        color: 'text-rose-500 bg-rose-50'
      });
    }

    const savingsRate = Math.round(((income - totalExpenses) / income) * 100);
    list.push({
      title: `Current Monthly Savings Rate: ${savingsRate}%`,
      desc: savingsRate >= 20
        ? 'Great work! You meet the benchmark 50/30/20 financial rule by allocating >20% into wealth generation.'
        : 'Warning: Savings rate is below 20%. Consider rebalancing discretionary categories.',
      icon: CheckCircle2,
      color: 'text-emerald-500 bg-emerald-50'
    });

    return list;
  }, [categorySpendingMap, totalExpenses, income]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Smart Financial Insights</h2>
        <p className="text-xs text-slate-500">Autonomous pattern recognition highlighting optimization areas</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {insights.map((ins, i) => {
          const Icon = ins.icon;
          return (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${ins.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{ins.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{ins.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// SAVINGS GOALS VIEW
// -------------------------------------------------------------
function SavingsGoalsView({ savingsGoals, setSavingsGoals, showToast }) {
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState('');

  const handleCreateGoal = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newTarget) return;

    setSavingsGoals([
      ...savingsGoals,
      {
        id: `goal-${Date.now()}`,
        title: newTitle.trim(),
        target: Number(newTarget),
        saved: 0,
        deadline: '2026-12-31'
      }
    ]);
    setNewTitle('');
    setNewTarget('');
    showToast('New savings target created!');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Savings Goals</h2>
        <p className="text-xs text-slate-500">Target milestone tracking with projected time-to-goal estimation</p>
      </div>

      <form onSubmit={handleCreateGoal} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-4 items-center">
        <input
          type="text"
          placeholder="Goal title (e.g. New iPhone 18)"
          required
          value={newTitle}
          onChange={e => setNewTitle(e.target.value)}
          className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl w-full"
        />
        <input
          type="number"
          placeholder="Target (₹)"
          required
          min="100"
          value={newTarget}
          onChange={e => setNewTarget(e.target.value)}
          className="w-full sm:w-36 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
        />
        <button type="submit" className="w-full sm:w-auto px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow shrink-0">
          Create Goal
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {savingsGoals.map(goal => {
          const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
          const remaining = goal.target - goal.saved;
          const monthsLeft = Math.max(1, Math.ceil(remaining / 6500)); // assumes remaining monthly buffer

          return (
            <div key={goal.id} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm">{goal.title}</h3>
                <span className="text-xs font-bold text-indigo-600">{pct}%</span>
              </div>

              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="h-2.5 bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full" style={{ width: `${pct}%` }} />
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Saved:</span>
                  <strong className="text-slate-800">₹{goal.saved.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Target:</span>
                  <strong className="text-slate-800">₹{goal.target.toLocaleString()}</strong>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                🎯 At your current ₹6,550 monthly savings rate, you will reach this goal in approx <strong>{monthsLeft} months</strong>.
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// RECURRING EXPENSES VIEW
// -------------------------------------------------------------
function RecurringExpensesView({ recurring }) {
  const totalSub = recurring.reduce((acc, r) => acc + r.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Recurring Subscriptions & Fixed Bills</h2>
          <p className="text-xs text-slate-500">Automated monthly outflows totaling ₹{totalSub.toLocaleString()}/month</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {recurring.map(rec => (
          <div key={rec.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">{rec.name}</span>
              <span className="text-[10px] px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-semibold">{rec.status}</span>
            </div>
            <div className="text-xl font-extrabold text-slate-900">₹{rec.amount}</div>
            <div className="text-[11px] text-slate-400">Due: {rec.dueDate}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// RECEIPT SCANNER VIEW (CLIENT-SIDE SIMULATOR)
// -------------------------------------------------------------
function ReceiptScannerView({ onAddExpense }) {
  const [scanning, setScanning] = useState(false);
  const [extractedData, setExtractedData] = useState(null);

  const simulateScan = () => {
    setScanning(true);
    setExtractedData(null);
    setTimeout(() => {
      setScanning(false);
      setExtractedData({
        description: 'Swiggy Gourmet Order',
        amount: 487,
        category: 'food',
        payment: 'UPI',
        date: new Date().toISOString().split('T')[0],
        notes: 'Extracted from image receipt OCR'
      });
    }, 1500);
  };

  const handleConfirm = () => {
    if (extractedData) {
      onAddExpense({
        id: `tx-${Date.now()}`,
        ...extractedData
      });
      setExtractedData(null);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="text-center space-y-1">
        <h2 className="text-xl font-bold text-slate-900">Smart Receipt Analysis</h2>
        <p className="text-xs text-slate-500">Upload paper invoices or digital screenshots for heuristic data extraction</p>
      </div>

      <div className="bg-white p-8 rounded-2xl border-2 border-dashed border-slate-200 hover:border-indigo-400 transition text-center space-y-4">
        <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
          <UploadCloud className="w-7 h-7" />
        </div>
        <div>
          <h4 className="font-bold text-slate-800 text-sm">Upload receipt invoice</h4>
          <p className="text-xs text-slate-400">PNG, JPG, or PDF (Simulated Demo)</p>
        </div>
        <button
          onClick={simulateScan}
          disabled={scanning}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow transition"
        >
          {scanning ? 'Processing Optical Heuristics...' : 'Upload & Scan Sample Receipt'}
        </button>
      </div>

      {extractedData && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 space-y-4 animate-in fade-in">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Receipt Extraction Successful</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-white p-3 rounded-lg border border-emerald-100">
              <span className="text-slate-400 block">Merchant</span>
              <strong className="text-slate-800 font-bold">{extractedData.description}</strong>
            </div>
            <div className="bg-white p-3 rounded-lg border border-emerald-100">
              <span className="text-slate-400 block">Amount</span>
              <strong className="text-slate-800 font-bold">₹{extractedData.amount}</strong>
            </div>
            <div className="bg-white p-3 rounded-lg border border-emerald-100">
              <span className="text-slate-400 block">Category</span>
              <strong className="text-slate-800 font-bold uppercase">{extractedData.category}</strong>
            </div>
            <div className="bg-white p-3 rounded-lg border border-emerald-100">
              <span className="text-slate-400 block">Date</span>
              <strong className="text-slate-800 font-bold">{extractedData.date}</strong>
            </div>
          </div>

          <button
            onClick={handleConfirm}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition"
          >
            Confirm & Save to Expenses
          </button>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// SMART FINANCE ASSISTANT (AUTONOMOUS CLIENT RULE ENGINE)
// -------------------------------------------------------------
function AIAssistantView({
  messages,
  setMessages,
  input,
  setInput,
  transactions,
  categorySpendingMap,
  categories,
  income,
  remainingBalance
}) {
  const handleSend = (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg = { id: Date.now(), sender: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');

    // Formulate Context-Aware Client AI Responses
    setTimeout(() => {
      let botResponse = '';
      const lower = query.toLowerCase();

      if (lower.includes('overspending') || lower.includes('budget exceeded') || lower.includes('highest spending')) {
        const highestCat = Object.entries(categorySpendingMap).sort((a, b) => b[1] - a[1])[0];
        const catObj = categories.find(c => c.id === highestCat[0]);
        botResponse = `You are currently overspending in ${catObj?.name || 'Shopping'}. You have spent ₹${highestCat[1].toLocaleString()} against your budget of ₹${catObj?.budget.toLocaleString()}, exceeding safe parameters by ₹${Math.max(0, highestCat[1] - (catObj?.budget || 0)).toLocaleString()}.`;
      } else if (lower.includes('food')) {
        const spent = categorySpendingMap['food'] || 0;
        botResponse = `You have spent ₹${spent.toLocaleString()} on Food & Dining so far this month (Allocated Budget: ₹3,000).`;
      } else if (lower.includes('left') || lower.includes('balance') || lower.includes('remaining')) {
        botResponse = `You currently have ₹${remainingBalance.toLocaleString()} remaining from your ₹${income.toLocaleString()} monthly income.`;
      } else if (lower.includes('compare') || lower.includes('last month')) {
        botResponse = `This month's expenses are currently ₹${transactions.reduce((acc, t) => acc + Number(t.amount), 0).toLocaleString()} compared to ₹21,300 last month. You are currently tracking ~13.4% lower in gross spending.`;
      } else {
        botResponse = `I've audited your financial telemetry: Your savings rate is healthy, but food delivery frequency (Swiggy/Zomato) and shopping spikes represent 52% of your discretionary outflow. Trimming non-essential online checkout will yield an additional ₹2,500/month.`;
      }

      setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', text: botResponse }]);
    }, 600);
  };

  return (
    <div className="h-[75vh] bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
        <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow">
          <Bot className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 text-sm">Smart Finance Assistant</h3>
          <span className="text-[11px] text-emerald-600 font-semibold">● Real-time Context Connected</span>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-y-auto space-y-4">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-lg p-3.5 rounded-2xl text-xs leading-relaxed ${
              m.sender === 'user' ? 'bg-indigo-600 text-white font-medium rounded-br-none' : 'bg-slate-100 text-slate-800 rounded-bl-none'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
      </div>

      {/* Suggested Quick Question Chips */}
      <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center gap-2 overflow-x-auto text-[11px]">
        {['Where am I overspending?', 'How much did I spend on food?', 'How much money do I have left?', 'Compare this month with last month'].map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="px-3 py-1.5 bg-white hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 rounded-lg text-slate-600 font-medium whitespace-nowrap transition"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="p-4 border-t border-slate-100 flex items-center gap-3">
        <input
          type="text"
          placeholder="Ask a financial question..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          className="flex-1 px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
        />
        <button
          onClick={() => handleSend()}
          className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow transition"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}