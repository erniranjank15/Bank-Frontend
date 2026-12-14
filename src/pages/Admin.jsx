import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  ACCOUNT_INTEREST_RATES,
  formatINR,
  loadStoredList,
  appendTransaction,
} from '../utils/bankingHelpers';

const Admin = () => {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');

  // Edit states
  const [editingUser, setEditingUser] = useState(null);
  const [editingAccount, setEditingAccount] = useState(null);
  const [editUserData, setEditUserData] = useState({});
  const [editAccountData, setEditAccountData] = useState({});
  const [adminTransactions, setAdminTransactions] = useState([]);

  const API_URL = import.meta.env.VITE_API_URL || "https://bank-4-yt2f.onrender.com";

  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }

      // Get user profile to check role
      const userRes = await axios.get(`${API_URL}/users/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (userRes.data.role !== 'admin') {
        toast.error("Access denied! Admin only.");
        window.location.href = "/dashboard";
        return;
      }

      // If admin, load data
      await loadAdminData();
    } catch (error) {
      toast.error("Access denied!");
      window.location.href = "/login";
    }
  };

  const loadAdminData = async () => {
    try {
      const token = localStorage.getItem("token");

      // Get all users
      const usersRes = await axios.get(`${API_URL}/users/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setUsers(usersRes.data);

      // Get all accounts
      const accountsRes = await axios.get(`${API_URL}/accounts/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setAccounts(accountsRes.data);
      setAdminTransactions(loadStoredList('sb_admin_transactions'));

      setLoading(false);
    } catch (error) {
      toast.error("Failed to load admin data");
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_URL}/users/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      toast.success("User deleted successfully!");
      loadAdminData(); // Refresh data
    } catch (error) {
      toast.error("Failed to delete user");
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user.user_id);
    setEditUserData({
      username: user.username,
      email: user.email,
      mob_no: user.mob_no,
      role: user.role
    });
  };

  const handleSaveUser = async (userId) => {
    try {
      const token = localStorage.getItem("token");
      const updateData = {
        username: editUserData.username,
        email: editUserData.email,
        mob_no: parseInt(editUserData.mob_no),
        hashed_password: "unchanged", // Keep existing password
        role: editUserData.role
      };

      await axios.put(`${API_URL}/users/${userId}`, updateData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      toast.success("User updated successfully!");
      setEditingUser(null);
      setEditUserData({});
      loadAdminData(); // Refresh data
    } catch (error) {
      toast.error("Failed to update user");
    }
  };

  const handleCancelEditUser = () => {
    setEditingUser(null);
    setEditUserData({});
  };

  const handleDeleteAccount = async (accountId) => {
    if (!window.confirm("Are you sure you want to delete this account?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_URL}/accounts/${accountId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      toast.success("Account deleted successfully!");
      loadAdminData(); // Refresh data
    } catch (error) {
      toast.error("Failed to delete account");
    }
  };

  const handleEditAccount = (account) => {
    setEditingAccount(account.acc_no);
    setEditAccountData({
      acc_holder_name: account.acc_holder_name,
      acc_holder_address: account.acc_holder_address,
      dob: account.dob,
      gender: account.gender,
      acc_type: account.acc_type,
      balance: account.balance
    });
  };

  const handleSaveAccount = async (accountId) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(`${API_URL}/accounts/${accountId}/admin`, editAccountData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      toast.success("Account updated successfully!");
      setEditingAccount(null);
      setEditAccountData({});
      loadAdminData(); // Refresh data
    } catch (error) {
      toast.error("Failed to update account");
    }
  };

  const handleCancelEditAccount = () => {
    setEditingAccount(null);
    setEditAccountData({});
  };

  const handleAdminDeposit = async () => {
    if (!selectedAccountId || !depositAmount) {
      toast.warning('Please select account and enter amount');
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_URL}/accounts/${selectedAccountId}/deposit?amount=${depositAmount}`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const updatedTx = appendTransaction('sb_admin_transactions', {
        accountId: selectedAccountId,
        type: 'deposit',
        amount: Number(depositAmount),
        note: 'Admin Deposit',
      });
      setAdminTransactions(updatedTx);

      toast.success('Deposit successful!');
      setDepositAmount('');
      setSelectedAccountId('');
      loadAdminData(); // Refresh data
    } catch (error) {
      toast.error('Deposit failed!');
    }
  };

  const handleAdminWithdraw = async () => {
    if (!selectedAccountId || !withdrawAmount) {
      toast.warning('Please select account and enter amount');
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_URL}/accounts/${selectedAccountId}/withdraw?amount=${withdrawAmount}`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const updatedTx = appendTransaction('sb_admin_transactions', {
        accountId: selectedAccountId,
        type: 'withdraw',
        amount: Number(withdrawAmount),
        note: 'Admin Withdrawal',
      });
      setAdminTransactions(updatedTx);

      toast.success('Withdrawal successful!');
      setWithdrawAmount('');
      setSelectedAccountId('');
      loadAdminData(); // Refresh data
    } catch (error) {
      toast.error('Withdrawal failed!');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-4rem)] gap-3 text-slate-500">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        <p className="text-sm font-medium">Loading admin console...</p>
      </div>
    );
  }

  const totalSystemBalance = accounts.reduce(
    (sum, acc) => sum + (Number(acc.balance) || 0),
    0
  );

  const inputClass =
    "w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-xl transition-all focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15";

  const tableInputClass =
    "w-full px-2.5 py-1.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Summary KPIs */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome Admin
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage users, bank accounts, and system-wide transactions.
            </p>
          </div>
          <span className="inline-flex items-center self-start sm:self-auto gap-2 rounded-full bg-indigo-50 border border-indigo-200 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            Admin Console
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="min-w-0 rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-5 text-white shadow-lg shadow-slate-900/10">
            <p className="text-xs font-medium uppercase tracking-wider text-blue-200/80">
              Total System Balance
            </p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums break-all">
              ₹{formatINR(totalSystemBalance)}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Registered Users
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {users.length}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Active Accounts
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              {accounts.length}
            </p>
          </div>
        </div>
      </div>

      {/* Admin Actions */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">Admin Actions</h2>
          <p className="text-xs text-slate-500">
            Perform instant deposits or withdrawals on any customer account.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Deposit */}
          <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 p-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Deposit to Account
            </h3>
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className={`${inputClass} bg-white mb-3`}
              required
            >
              <option value="">Select Account</option>
              {accounts.map(account => (
                <option key={account.acc_no} value={account.acc_no}>
                  #{account.acc_no} — {account.acc_holder_name}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  ₹
                </span>
                <input
                  type="number"
                  placeholder="Deposit amount"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className={`${inputClass} bg-white pl-8 tabular-nums`}
                  min="1"
                  required
                />
              </div>
              <button
                onClick={handleAdminDeposit}
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Deposit
              </button>
            </div>
          </div>

          {/* Withdraw */}
          <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 p-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Withdraw from Account
            </h3>
            <select
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className={`${inputClass} bg-white mb-3`}
              required
            >
              <option value="">Select Account</option>
              {accounts.map(account => (
                <option key={account.acc_no} value={account.acc_no}>
                  #{account.acc_no} — {account.acc_holder_name}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  ₹
                </span>
                <input
                  type="number"
                  placeholder="Withdraw amount"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className={`${inputClass} bg-white pl-8 tabular-nums`}
                  min="1"
                  required
                />
              </div>
              <button
                onClick={handleAdminWithdraw}
                className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
              >
                Withdraw
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">All Users</h2>
            <p className="text-xs text-slate-500">View, edit, or remove registered users</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 tabular-nums">
            {users.length} total
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">User ID</th>
                <th className="px-5 py-3.5">Username</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Mobile</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Created At</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {users.map(user => (
                <tr key={user.user_id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-500">
                    #{user.user_id}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {editingUser === user.user_id ? (
                      <input
                        type="text"
                        value={editUserData.username || ''}
                        onChange={(e) => setEditUserData({...editUserData, username: e.target.value})}
                        className={tableInputClass}
                        required
                      />
                    ) : (
                      user.username
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {editingUser === user.user_id ? (
                      <input
                        type="email"
                        value={editUserData.email || ''}
                        onChange={(e) => setEditUserData({...editUserData, email: e.target.value})}
                        className={tableInputClass}
                        required
                      />
                    ) : (
                      user.email
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 tabular-nums">
                    {editingUser === user.user_id ? (
                      <input
                        type="number"
                        value={editUserData.mob_no || ''}
                        onChange={(e) => setEditUserData({...editUserData, mob_no: e.target.value})}
                        className={tableInputClass}
                        required
                      />
                    ) : (
                      user.mob_no
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    {editingUser === user.user_id ? (
                      <select
                        value={editUserData.role || ''}
                        onChange={(e) => setEditUserData({...editUserData, role: e.target.value})}
                        className={tableInputClass}
                        required
                      >
                        <option value="">Select Role</option>
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    ) : (
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          user.role === 'admin'
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {user.role}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-slate-500 text-xs tabular-nums">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {editingUser === user.user_id ? (
                      <div className="inline-flex gap-1.5">
                        <button
                          onClick={() => handleSaveUser(user.user_id)}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelEditUser}
                          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex gap-1.5">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.user_id)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white hover:border-rose-600"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Accounts Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">All Accounts</h2>
            <p className="text-xs text-slate-500">Manage customer bank accounts and balances</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 tabular-nums">
            {accounts.length} total
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Account No</th>
                <th className="px-5 py-3.5">Holder Name</th>
                <th className="px-5 py-3.5">User ID</th>
                <th className="px-5 py-3.5">Account Type</th>
                <th className="px-5 py-3.5">Balance</th>
                <th className="px-5 py-3.5">IFSC</th>
                <th className="px-5 py-3.5">Branch</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {accounts.map(account => (
                <tr key={account.acc_no} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700">
                    #{account.acc_no}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {editingAccount === account.acc_no ? (
                      <input
                        type="text"
                        value={editAccountData.acc_holder_name || ''}
                        onChange={(e) => setEditAccountData({...editAccountData, acc_holder_name: e.target.value})}
                        className={tableInputClass}
                        required
                      />
                    ) : (
                      account.acc_holder_name
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                    #{account.user_id}
                  </td>
                  <td className="px-5 py-3.5">
                    {editingAccount === account.acc_no ? (
                      <select
                        value={editAccountData.acc_type || ''}
                        onChange={(e) => setEditAccountData({...editAccountData, acc_type: e.target.value})}
                        className={tableInputClass}
                        required
                      >
                        <option value="">Select Type</option>
                        <option value="savings">Savings</option>
                        <option value="current">Current</option>
                        <option value="fixed">Fixed</option>
                      </select>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-700">
                          {account.acc_type}
                        </span>
                        {ACCOUNT_INTEREST_RATES[account.acc_type?.toLowerCase()] > 0 && (
                          <span className="text-[11px] font-semibold text-emerald-700">
                            {ACCOUNT_INTEREST_RATES[account.acc_type?.toLowerCase()]}%
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-emerald-600 tabular-nums">
                    {editingAccount === account.acc_no ? (
                      <input
                        type="number"
                        value={editAccountData.balance || ''}
                        onChange={(e) => setEditAccountData({...editAccountData, balance: parseFloat(e.target.value)})}
                        className={tableInputClass}
                        min="0"
                        step="0.01"
                        required
                      />
                    ) : (
                      `₹${account.balance}`
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                    {account.ifsc_code}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {account.branch}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {editingAccount === account.acc_no ? (
                      <div className="inline-flex gap-1.5">
                        <button
                          onClick={() => handleSaveAccount(account.acc_no)}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelEditAccount}
                          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex gap-1.5">
                        <button
                          onClick={() => handleEditAccount(account)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteAccount(account.acc_no)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white hover:border-rose-600"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admin Transaction History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Admin Transactions</h2>
            <p className="text-xs text-slate-500">Deposits and withdrawals processed from the admin console</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 tabular-nums">
            {adminTransactions.length} total
          </span>
        </div>

        {adminTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-5 py-3.5">Account No</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Date &amp; Time</th>
                  <th className="px-5 py-3.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {adminTransactions.map((tx) => {
                  const isCredit = tx.type === 'deposit';
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700">{tx.id}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600">#{tx.accountId}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            isCredit
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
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
          <div className="p-8 text-center text-sm text-slate-500">
            No admin transactions recorded in this browser yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
