import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';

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
              Manage your accounts, balances, and everyday transactions.
            </p>
          </div>
          <span className="inline-flex items-center self-start sm:self-auto gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Account Active
          </span>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-5 text-white shadow-lg shadow-slate-900/10">
            <p className="text-xs font-medium uppercase tracking-wider text-blue-200/80">
              Total Balance
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">
              ₹{userInfo.total_balance || 0}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Total Accounts
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {userInfo.accounts?.length || 0}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Customer ID
            </p>
            <div className="mt-2 flex items-center gap-3">
              <p className="text-2xl font-bold tracking-tight text-slate-900 font-mono">
                #{userInfo.user_id}
              </p>
              <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-700">
                {userInfo.role}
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
        </div>

        {/* Right Side - Individual Account Cards */}
        <div className="lg:col-span-2">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">My Accounts</h2>
              <p className="text-xs text-slate-500">
                View and manage your linked bank accounts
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
              {userInfo.accounts.map((account) => (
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
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {account.branch} &middot; IFSC:{" "}
                        <span className="font-mono font-medium text-slate-700">{account.ifsc_code}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                          Available Balance
                        </p>
                        <span className="text-2xl font-bold text-emerald-600 tabular-nums">
                          ₹{account.balance}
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
                  )}
                </div>
              ))}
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
      </div>
    </div>
  );
};

export default Dashboard;
