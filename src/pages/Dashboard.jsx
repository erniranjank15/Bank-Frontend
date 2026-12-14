import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  LOAN_PRODUCTS,
  calculateAccountInterest,
  calculateEMI,
  formatINR,
  loadStoredList,
  saveStoredList,
  appendTransaction,
} from '../utils/bankingHelpers';

const Dashboard = () => {
  const { logout } = useAuth();
  const [userInfo, setUserInfo] = useState(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');

  // Account management states
  const [showCreateAccount, setShowCreateAccount] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [newAccountData, setNewAccountData] = useState({
    acc_holder_name: '',
    acc_holder_address: '',
    dob: '',
    gender: '',
    acc_type: 'savings'
  });
  const [editAccountData, setEditAccountData] = useState({});

  // Dashboard section tab ('accounts' | 'transactions' | 'loans')
  const [activeTab, setActiveTab] = useState('accounts');

  // Transaction history states
  const [transactions, setTransactions] = useState([]);
  const [txFilterType, setTxFilterType] = useState('all');
  const [txFilterAccount, setTxFilterAccount] = useState('all');

  // Loan account states
  const [loans, setLoans] = useState([]);
  const [showLoanForm, setShowLoanForm] = useState(false);
  const [newLoanData, setNewLoanData] = useState({
    loan_type: 'personal',
    amount: '100000',
    tenure_months: '24',
    purpose: ''
  });

  const API_URL = import.meta.env.VITE_API_URL || "https://bank-4-yt2f.onrender.com";

  // Get user profile when page loads
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }
    getUserProfile();
  }, []);

  const getUserProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const res = await axios.get(`${API_URL}/users/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      setUserInfo(res.data);

      // Load persisted transactions & loans for this user
      const uid = res.data.user_id;
      setTransactions(loadStoredList(`sb_transactions_${uid}`));
      setLoans(loadStoredList(`sb_loans_${uid}`));
    } catch (error) {
      if (error.response?.status === 401) {
        // Token expired or invalid
        localStorage.removeItem("token");
        toast.error("Session expired. Please login again.");
        window.location.href = "/login";
      } else {
        toast.error("Failed to load profile data");
      }
    }
  };

  const handleDeposit = async (accountId) => {
    if (!accountId) {
      toast.warning('Please select an account');
      return;
    }
    if (!depositAmount) {
      toast.warning('Please enter deposit amount');
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.post(`${API_URL}/accounts/${accountId}/deposit?amount=${depositAmount}`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const updatedTx = appendTransaction(`sb_transactions_${userInfo.user_id}`, {
        accountId,
        type: 'deposit',
        amount: Number(depositAmount),
        note: 'Account Deposit',
      });
      setTransactions(updatedTx);

      toast.success('Deposit successful!');
      setDepositAmount('');
      setSelectedAccountId('');
      getUserProfile(); // Refresh data
    } catch (error) {
      toast.error('Deposit failed! Please try again.');
    }
  };

  const handleWithdraw = async (accountId) => {
    if (!accountId) {
      toast.warning('Please select an account');
      return;
    }
    if (!withdrawAmount) {
      toast.warning('Please enter withdrawal amount');
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.post(`${API_URL}/accounts/${accountId}/withdraw?amount=${withdrawAmount}`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const updatedTx = appendTransaction(`sb_transactions_${userInfo.user_id}`, {
        accountId,
        type: 'withdraw',
        amount: Number(withdrawAmount),
        note: 'Account Withdrawal',
      });
      setTransactions(updatedTx);

      toast.success('Withdrawal successful!');
      setWithdrawAmount('');
      setSelectedAccountId('');
      getUserProfile(); // Refresh data
    } catch (error) {
      toast.error('Withdrawal failed! Please try again.');
    }
  };

  // Create new account
  const handleCreateAccount = async () => {
    if (!newAccountData.acc_holder_name || !newAccountData.acc_holder_address || !newAccountData.dob || !newAccountData.gender) {
      toast.warning('Please fill all required fields');
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.post(`${API_URL}/accounts/`, newAccountData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      toast.success('Account created successfully!');
      setShowCreateAccount(false);
      setNewAccountData({
        acc_holder_name: '',
        acc_holder_address: '',
        dob: '',
        gender: '',
        acc_type: 'savings'
      });
      getUserProfile(); // Refresh data
    } catch (error) {
      toast.error('Failed to create account');
    }
  };

  // Edit account
  const handleEditAccount = (account) => {
    setEditingAccount(account.acc_no);
    setEditAccountData({
      acc_holder_name: account.acc_holder_name,
      acc_holder_address: account.acc_holder_address,
      acc_type: account.acc_type
    });
  };

  // Save account changes
  const handleSaveAccount = async (accountId) => {
    try {
      const token = localStorage.getItem("token");

      await axios.patch(`${API_URL}/accounts/${accountId}`, editAccountData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      toast.success('Account updated successfully!');
      setEditingAccount(null);
      setEditAccountData({});
      getUserProfile(); // Refresh data
    } catch (error) {
      toast.error('Failed to update account');
    }
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditingAccount(null);
    setEditAccountData({});
  };

  // Create Loan Account (UI + local persistence)
  const handleCreateLoan = (e) => {
    e.preventDefault();
    const principal = Number(newLoanData.amount);
    const tenure = Number(newLoanData.tenure_months);
    if (!principal || principal < 1000) {
      toast.warning('Please enter a loan amount of at least ₹1,000');
      return;
    }
    if (!tenure || tenure < 3) {
      toast.warning('Please enter a valid tenure (at least 3 months)');
      return;
    }

    const product = LOAN_PRODUCTS[newLoanData.loan_type] || LOAN_PRODUCTS.personal;
    const { emi, totalPayable, totalInterest } = calculateEMI(principal, product.rate, tenure);

    const newLoan = {
      loan_id: `LN-${Date.now().toString().slice(-6)}`,
      loan_type: newLoanData.loan_type,
      label: product.label,
      interest_rate: product.rate,
      principal,
      tenure_months: tenure,
      emi,
      total_payable: totalPayable,
      total_interest: totalInterest,
      remaining_balance: totalPayable,
      paid_emis: 0,
      purpose: newLoanData.purpose.trim() || `${product.label} Facility`,
      created_at: new Date().toISOString(),
      status: 'Active',
    };

    const updatedLoans = [newLoan, ...loans];
    setLoans(updatedLoans);
    saveStoredList(`sb_loans_${userInfo.user_id}`, updatedLoans);

    toast.success(`${product.label} account created!`);
    setShowLoanForm(false);
    setNewLoanData({
      loan_type: 'personal',
      amount: '100000',
      tenure_months: '24',
      purpose: ''
    });
  };

  // Pay Loan EMI
  const handlePayEMI = (loanId) => {
    const updatedLoans = loans.map((loan) => {
      if (loan.loan_id !== loanId || loan.status === 'Closed') return loan;
      const nextPaid = loan.paid_emis + 1;
      const nextRemaining = Math.max(0, Number((loan.remaining_balance - loan.emi).toFixed(2)));
      const closed = nextPaid >= loan.tenure_months || nextRemaining <= 0;

      const updatedTx = appendTransaction(`sb_transactions_${userInfo.user_id}`, {
        accountId: loan.loan_id,
        type: 'emi',
        amount: loan.emi,
        note: `${loan.label} EMI (${nextPaid}/${loan.tenure_months})`,
      });
      setTransactions(updatedTx);

      return {
        ...loan,
        paid_emis: nextPaid,
        remaining_balance: closed ? 0 : nextRemaining,
        status: closed ? 'Closed' : 'Active',
      };
    });

    setLoans(updatedLoans);
    saveStoredList(`sb_loans_${userInfo.user_id}`, updatedLoans);
    toast.success('EMI payment recorded!');
  };

  if (!userInfo) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-4rem)] gap-3 text-slate-500">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        <p className="text-sm font-medium">Loading your accounts...</p>
      </div>
    );
  }

  const inputClass =
    "w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-xl transition-all focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15";

  // Savings interest totals
  const savingsAccounts = (userInfo.accounts || []).filter(
    (acc) => acc.acc_type?.toLowerCase() === 'savings'
  );
  const totalSavingsBalance = savingsAccounts.reduce(
    (sum, acc) => sum + (Number(acc.balance) || 0),
    0
  );
  const totalSavingsInterest = calculateAccountInterest(totalSavingsBalance, 'savings');

  // Filtered transactions
  const filteredTransactions = transactions.filter((tx) => {
    const matchType = txFilterType === 'all' || tx.type === txFilterType;
    const matchAcc =
      txFilterAccount === 'all' || String(tx.accountId) === String(txFilterAccount);
    return matchType && matchAcc;
  });

  // Live EMI preview for loan form
  const selectedLoanProduct = LOAN_PRODUCTS[newLoanData.loan_type] || LOAN_PRODUCTS.personal;
  const loanPreview = calculateEMI(
    newLoanData.amount,
    selectedLoanProduct.rate,
    newLoanData.tenure_months
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Summary Strip */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, {userInfo.username}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your accounts, savings interest, transactions, and loans.
            </p>
          </div>
          <span className="inline-flex items-center self-start sm:self-auto gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Account Active
          </span>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="min-w-0 rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-5 text-white shadow-lg shadow-slate-900/10">
            <p className="text-xs font-medium uppercase tracking-wider text-blue-200/80">
              Total Balance
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums break-all">
              ₹{formatINR(userInfo.total_balance || 0)}
            </p>
          </div>

          <div className="min-w-0 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Total Accounts
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {userInfo.accounts?.length || 0}
            </p>
          </div>

          <div className="min-w-0 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Savings Interest (4.5% p.a.)
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-600 tabular-nums break-all">
              +₹{formatINR(totalSavingsInterest.annual)}
              <span className="text-xs font-medium text-slate-400 ml-1">/yr</span>
            </p>
          </div>

          <div className="min-w-0 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Active Loans
            </p>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {loans.filter((l) => l.status === 'Active').length}
              </p>
              <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-700">
                ID #{userInfo.user_id}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Side - User Info with Actions */}
        <div className="lg:col-span-1 space-y-6">
          {/* Profile Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            <div className="flex items-center gap-3.5 pb-5 border-b border-slate-100">
              <div className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-base font-bold uppercase text-white shadow-md shadow-blue-600/20">
                {userInfo.username?.slice(0, 2) || "U"}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900 truncate">
                  {userInfo.username}
                </h2>
                <p className="text-xs text-slate-500 truncate">{userInfo.email}</p>
              </div>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">User ID</dt>
                <dd className="font-mono font-semibold text-slate-900">#{userInfo.user_id}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Mobile</dt>
                <dd className="font-medium text-slate-900 tabular-nums">{userInfo.mob_no}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Role</dt>
                <dd className="capitalize font-medium text-slate-900">{userInfo.role}</dd>
              </div>
            </dl>
          </div>

          {/* Deposit/Withdraw Actions */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-1">Banking Actions</h3>
            <p className="text-xs text-slate-500 mb-5">
              Select an account to deposit or withdraw funds.
            </p>

            {/* Account Selection */}
            <div className="mb-5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                Select Account <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className={inputClass}
                required
              >
                <option value="">Choose Account</option>
                {userInfo.accounts && userInfo.accounts.map(account => (
                  <option key={account.acc_no} value={account.acc_no}>
                    #{account.acc_no} — ₹{account.balance}
                  </option>
                ))}
              </select>
            </div>

            {/* Deposit */}
            <div className="mb-5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                Deposit Amount <span className="text-rose-500">*</span>
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className={`${inputClass} pl-8 tabular-nums`}
                    min="1"
                    required
                  />
                </div>
                <button
                  onClick={() => handleDeposit(selectedAccountId)}
                  disabled={!selectedAccountId}
                  className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  Deposit
                </button>
              </div>
            </div>

            {/* Withdraw */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                Withdraw Amount <span className="text-rose-500">*</span>
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className={`${inputClass} pl-8 tabular-nums`}
                    min="1"
                    required
                  />
                </div>
                <button
                  onClick={() => handleWithdraw(selectedAccountId)}
                  disabled={!selectedAccountId}
                  className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  Withdraw
                </button>
              </div>
            </div>
          </div>

          {/* Savings Interest Summary */}
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50/60 rounded-2xl border border-emerald-200/80 p-5 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="text-sm font-bold text-emerald-950">Savings Interest</h3>
              <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                4.5% p.a.
              </span>
            </div>
            <p className="text-xs text-emerald-800/80 mb-4 break-words">
              Estimated earnings across {savingsAccounts.length} savings account(s) (₹{formatINR(totalSavingsBalance)} total).
            </p>
            <div className="space-y-3 pt-3 border-t border-emerald-200/70">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[11px] uppercase tracking-wider text-emerald-700 font-semibold shrink-0">
                  Monthly Est.
                </span>
                <span className="text-base font-bold text-emerald-900 tabular-nums break-all text-right">
                  ₹{formatINR(totalSavingsInterest.monthly)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[11px] uppercase tracking-wider text-emerald-700 font-semibold shrink-0">
                  Annual Est.
                </span>
                <span className="text-base font-bold text-emerald-900 tabular-nums break-all text-right">
                  ₹{formatINR(totalSavingsInterest.annual)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Accounts, Transactions & Loans */}
        <div className="lg:col-span-2">
          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 mb-5 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab('accounts')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'accounts'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              My Accounts ({userInfo.accounts?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('transactions')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'transactions'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Transactions ({transactions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('loans')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'loans'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Loan Accounts ({loans.length})
            </button>
          </div>

          {/* ── TAB 1: MY ACCOUNTS ── */}
          {activeTab === 'accounts' && (
            <div>
              <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">My Accounts</h2>
                  <p className="text-xs text-slate-500">
                    View and manage your linked bank accounts &amp; interest rates
                  </p>
                </div>
                <button
                  onClick={() => setShowCreateAccount(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:from-blue-700 hover:to-indigo-700"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Create Account
                </button>
              </div>

              {/* Create Account Form */}
              {showCreateAccount && (
                <div className="bg-white rounded-2xl border border-blue-200 p-6 shadow-md mb-6">
                  <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Create New Account</h3>
                      <p className="text-xs text-slate-500">Fill in the account holder details below</p>
                    </div>
                    <button
                      onClick={() => setShowCreateAccount(false)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      aria-label="Close form"
                    >
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Account Holder Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newAccountData.acc_holder_name}
                        onChange={(e) => setNewAccountData({...newAccountData, acc_holder_name: e.target.value})}
                        className={inputClass}
                        placeholder="Enter full name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Account Type <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={newAccountData.acc_type}
                        onChange={(e) => setNewAccountData({...newAccountData, acc_type: e.target.value})}
                        className={inputClass}
                        required
                      >
                        <option value="">Select Account Type</option>
                        <option value="savings">Savings</option>
                        <option value="current">Current</option>
                        <option value="fixed">Fixed Deposit</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Address <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        value={newAccountData.acc_holder_address}
                        onChange={(e) => setNewAccountData({...newAccountData, acc_holder_address: e.target.value})}
                        className={inputClass}
                        rows="2"
                        placeholder="Enter complete address"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Date of Birth <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={newAccountData.dob}
                        onChange={(e) => setNewAccountData({...newAccountData, dob: e.target.value})}
                        className={inputClass}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Gender <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={newAccountData.gender}
                        onChange={(e) => setNewAccountData({...newAccountData, gender: e.target.value})}
                        className={inputClass}
                        required
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2.5 mt-5 pt-4 border-t border-slate-100">
                    <button
                      onClick={handleCreateAccount}
                      className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      Create Account
                    </button>
                    <button
                      onClick={() => setShowCreateAccount(false)}
                      className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Account Cards */}
              {userInfo.accounts && userInfo.accounts.length > 0 ? (
                <div className="space-y-4">
                  {userInfo.accounts.map((account) => {
                    const interest = calculateAccountInterest(account.balance, account.acc_type);
                    return (
                      <div
                        key={account.acc_no}
                        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm transition-shadow hover:shadow-md"
                      >
                        <div className="flex flex-wrap justify-between items-start gap-4 pb-4 mb-4 border-b border-slate-100">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <h3 className="text-base font-bold text-slate-900 font-mono">
                                Account #{account.acc_no}
                              </h3>
                              <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-700">
                                {account.acc_type}
                              </span>
                              {interest.rate > 0 && (
                                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                  {interest.rate}% p.a.
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {account.branch} &middot; IFSC:{" "}
                              <span className="font-mono font-medium text-slate-700">{account.ifsc_code}</span>
                            </p>
                          </div>

                          <div className="flex items-center gap-3 min-w-0">
                            <div className="text-right min-w-0">
                              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                                Available Balance
                              </p>
                              <span className="text-xl sm:text-2xl font-bold text-emerald-600 tabular-nums break-all">
                                ₹{formatINR(account.balance)}
                              </span>
                            </div>
                            {editingAccount !== account.acc_no && (
                              <button
                                onClick={() => handleEditAccount(account)}
                                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700"
                              >
                                Edit
                              </button>
                            )}
                          </div>
                        </div>

                        {editingAccount === account.acc_no ? (
                          // Edit Mode
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                                Account Holder Name <span className="text-rose-500">*</span>
                              </label>
                              <input
                                type="text"
                                value={editAccountData.acc_holder_name || ''}
                                onChange={(e) => setEditAccountData({...editAccountData, acc_holder_name: e.target.value})}
                                className={inputClass}
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                                Account Type <span className="text-rose-500">*</span>
                              </label>
                              <select
                                value={editAccountData.acc_type || ''}
                                onChange={(e) => setEditAccountData({...editAccountData, acc_type: e.target.value})}
                                className={inputClass}
                                required
                              >
                                <option value="">Select Account Type</option>
                                <option value="savings">Savings</option>
                                <option value="current">Current</option>
                                <option value="fixed">Fixed Deposit</option>
                              </select>
                            </div>
                            <div className="md:col-span-2">
                              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                                Address <span className="text-rose-500">*</span>
                              </label>
                              <textarea
                                value={editAccountData.acc_holder_address || ''}
                                onChange={(e) => setEditAccountData({...editAccountData, acc_holder_address: e.target.value})}
                                className={inputClass}
                                rows="2"
                                required
                              />
                            </div>
                            <div className="md:col-span-2 flex gap-2.5 pt-2">
                              <button
                                onClick={() => handleSaveAccount(account.acc_no)}
                                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                              >
                                Save Changes
                              </button>
                              <button
                                onClick={handleCancelEdit}
                                className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          // View Mode
                          <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-sm">
                              <div>
                                <p className="text-xs text-slate-400">Account Holder</p>
                                <p className="font-medium text-slate-900">{account.acc_holder_name}</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-400">Date of Birth</p>
                                <p className="font-medium text-slate-900">{account.dob}</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-400">Gender</p>
                                <p className="font-medium text-slate-900 capitalize">{account.gender}</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-400">Opened On</p>
                                <p className="font-medium text-slate-900">
                                  {new Date(account.created_at).toLocaleDateString()}
                                </p>
                              </div>
                              <div className="sm:col-span-2">
                                <p className="text-xs text-slate-400">Registered Address</p>
                                <p className="font-medium text-slate-900">{account.acc_holder_address}</p>
                              </div>
                            </div>

                            {interest.rate > 0 && (
                              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50/60 px-4 py-3 text-xs">
                                <span className="font-medium text-emerald-900">
                                  Projected {account.acc_type} interest ({interest.rate}% p.a.)
                                </span>
                                <div className="flex flex-wrap items-center gap-4 tabular-nums">
                                  <span className="text-emerald-800">
                                    Monthly: <strong>₹{formatINR(interest.monthly)}</strong>
                                  </span>
                                  <span className="text-emerald-800">
                                    Annual: <strong>₹{formatINR(interest.annual)}</strong>
                                  </span>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h4m-8 4h18a1 1 0 001-1V6a1 1 0 00-1-1H3a1 1 0 00-1 1v12a1 1 0 001 1z" />
                    </svg>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">No accounts found</h3>
                  <p className="mt-1 text-sm text-slate-500 mb-5">
                    Get started by opening your first SecureBank account.
                  </p>
                  <button
                    onClick={() => setShowCreateAccount(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700"
                  >
                    Create Your First Account
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── TAB 2: TRANSACTION HISTORY ── */}
          {activeTab === 'transactions' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Transaction History</h2>
                  <p className="text-xs text-slate-500">
                    Recent deposits, withdrawals, and EMI payments
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={txFilterType}
                    onChange={(e) => setTxFilterType(e.target.value)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option value="all">All Types</option>
                    <option value="deposit">Deposits</option>
                    <option value="withdraw">Withdrawals</option>
                    <option value="emi">Loan EMIs</option>
                  </select>

                  <select
                    value={txFilterAccount}
                    onChange={(e) => setTxFilterAccount(e.target.value)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option value="all">All Accounts</option>
                    {(userInfo.accounts || []).map((acc) => (
                      <option key={acc.acc_no} value={acc.acc_no}>
                        #{acc.acc_no}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredTransactions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-3.5">Transaction ID</th>
                        <th className="px-5 py-3.5">Account</th>
                        <th className="px-5 py-3.5">Type</th>
                        <th className="px-5 py-3.5">Date &amp; Time</th>
                        <th className="px-5 py-3.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredTransactions.map((tx) => {
                        const isCredit = tx.type === 'deposit';
                        return (
                          <tr key={tx.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700">
                              {tx.id}
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                              #{tx.accountId}
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                  tx.type === 'deposit'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : tx.type === 'emi'
                                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                {tx.type}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums">
                              {new Date(tx.timestamp).toLocaleString()}
                            </td>
                            <td
                              className={`px-5 py-3.5 text-right font-bold tabular-nums ${
                                isCredit ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                            >
                              {isCredit ? '+' : '-'}₹{tx.amount}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-10 text-center">
                  <p className="text-sm font-semibold text-slate-900">No transactions yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Make a deposit, withdrawal, or EMI payment to see your transaction history here.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ── TAB 3: LOAN ACCOUNTS UI ── */}
          {activeTab === 'loans' && (
            <div>
              <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Loan Accounts</h2>
                  <p className="text-xs text-slate-500">
                    Apply for personal, home, auto, or education loans and manage EMIs
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLoanForm(!showLoanForm)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:from-blue-700 hover:to-indigo-700"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Apply for Loan
                </button>
              </div>

              {/* Loan Application & EMI Calculator Form */}
              {showLoanForm && (
                <form
                  onSubmit={handleCreateLoan}
                  className="bg-white rounded-2xl border border-blue-200 p-6 shadow-md mb-6"
                >
                  <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Loan Application &amp; EMI Calculator</h3>
                      <p className="text-xs text-slate-500">Preview your monthly EMI before opening a loan account</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowLoanForm(false)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Loan Type
                      </label>
                      <select
                        value={newLoanData.loan_type}
                        onChange={(e) => {
                          const key = e.target.value;
                          setNewLoanData({
                            ...newLoanData,
                            loan_type: key,
                            tenure_months: String(LOAN_PRODUCTS[key].defaultTenure),
                          });
                        }}
                        className={inputClass}
                      >
                        {Object.entries(LOAN_PRODUCTS).map(([key, prod]) => (
                          <option key={key} value={key}>
                            {prod.label} ({prod.rate}% p.a.)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Loan Amount (₹)
                      </label>
                      <input
                        type="number"
                        min="1000"
                        value={newLoanData.amount}
                        onChange={(e) => setNewLoanData({ ...newLoanData, amount: e.target.value })}
                        className={`${inputClass} tabular-nums`}
                        placeholder="100000"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Tenure (Months)
                      </label>
                      <input
                        type="number"
                        min="3"
                        max="360"
                        value={newLoanData.tenure_months}
                        onChange={(e) => setNewLoanData({ ...newLoanData, tenure_months: e.target.value })}
                        className={`${inputClass} tabular-nums`}
                        placeholder="24"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                        Purpose (Optional)
                      </label>
                      <input
                        type="text"
                        value={newLoanData.purpose}
                        onChange={(e) => setNewLoanData({ ...newLoanData, purpose: e.target.value })}
                        className={inputClass}
                        placeholder="e.g. Home renovation, Tuition"
                      />
                    </div>
                  </div>

                  {/* Live EMI Preview */}
                  <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200/80 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Monthly EMI</p>
                      <p className="mt-1 text-lg font-bold text-blue-600 tabular-nums break-all">₹{formatINR(loanPreview.emi)}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Interest</p>
                      <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums break-all">₹{formatINR(loanPreview.totalInterest)}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Payable</p>
                      <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums break-all">₹{formatINR(loanPreview.totalPayable)}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 mt-5 pt-4 border-t border-slate-100">
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      Open Loan Account
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowLoanForm(false)}
                      className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Loan Cards */}
              {loans.length > 0 ? (
                <div className="space-y-4">
                  {loans.map((loan) => {
                    const progress = Math.min(
                      100,
                      Math.round((loan.paid_emis / loan.tenure_months) * 100)
                    );
                    return (
                      <div
                        key={loan.loan_id}
                        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm"
                      >
                        <div className="flex flex-wrap justify-between items-start gap-4 pb-4 mb-4 border-b border-slate-100">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <h3 className="text-base font-bold text-slate-900 font-mono">
                                {loan.loan_id}
                              </h3>
                              <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                                {loan.label}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                  loan.status === 'Closed'
                                    ? 'bg-slate-100 text-slate-600'
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}
                              >
                                {loan.status}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {loan.purpose} &middot; {loan.interest_rate}% p.a. &middot; {loan.tenure_months} months
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                              Remaining Balance
                            </p>
                            <p className="text-2xl font-bold text-slate-900 tabular-nums">
                              ₹{loan.remaining_balance}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm mb-4">
                          <div>
                            <p className="text-xs text-slate-400">Principal</p>
                            <p className="font-semibold text-slate-900 tabular-nums">₹{loan.principal}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">Monthly EMI</p>
                            <p className="font-semibold text-blue-600 tabular-nums">₹{loan.emi}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">EMIs Paid</p>
                            <p className="font-semibold text-slate-900 tabular-nums">
                              {loan.paid_emis} / {loan.tenure_months}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-400">Total Interest</p>
                            <p className="font-semibold text-slate-900 tabular-nums">₹{loan.total_interest}</p>
                          </div>
                        </div>

                        {/* Repayment Progress */}
                        <div className="mb-4">
                          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                            <span>Repayment Progress</span>
                            <span className="font-semibold tabular-nums">{progress}%</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>

                        {loan.status !== 'Closed' && (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => handlePayEMI(loan.loan_id)}
                              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-600"
                            >
                              Pay Monthly EMI (₹{loan.emi})
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                  <h3 className="text-base font-semibold text-slate-900">No loan accounts</h3>
                  <p className="mt-1 text-sm text-slate-500 mb-5">
                    Use the EMI calculator to apply for a personal, home, auto, or education loan.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowLoanForm(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700"
                  >
                    Apply for a Loan
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
