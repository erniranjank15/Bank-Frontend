export const formatINR = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0";
  if (Math.abs(num) >= 1e12) {
    return new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(num);
  }
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(num);
};

export const ACCOUNT_INTEREST_RATES = {
  savings: 4.5,
  current: 0,
  fixed: 7.5,
};

export const LOAN_PRODUCTS = {
  personal: { label: "Personal Loan", rate: 10.5, defaultTenure: 24 },
  home: { label: "Home Loan", rate: 8.5, defaultTenure: 120 },
  auto: { label: "Auto Loan", rate: 9.2, defaultTenure: 48 },
  education: { label: "Education Loan", rate: 7.8, defaultTenure: 60 },
};

export const calculateAccountInterest = (balance, accType) => {
  const rate = ACCOUNT_INTEREST_RATES[accType?.toLowerCase()] ?? 0;
  const principal = Number(balance) || 0;
  const annual = (principal * rate) / 100;
  const monthly = annual / 12;
  return {
    rate,
    annual: Number(annual.toFixed(2)),
    monthly: Number(monthly.toFixed(2)),
  };
};

export const calculateEMI = (principal, annualRate, tenureMonths) => {
  const p = Number(principal) || 0;
  const n = Number(tenureMonths) || 0;
  const r = (Number(annualRate) || 0) / 12 / 100;

  if (p <= 0 || n <= 0) {
    return { emi: 0, totalPayable: 0, totalInterest: 0 };
  }

  if (r === 0) {
    const emi = p / n;
    return {
      emi: Number(emi.toFixed(2)),
      totalPayable: Number(p.toFixed(2)),
      totalInterest: 0,
    };
  }

  const factor = Math.pow(1 + r, n);
  const emi = (p * r * factor) / (factor - 1);
  const totalPayable = emi * n;
  const totalInterest = totalPayable - p;

  return {
    emi: Number(emi.toFixed(2)),
    totalPayable: Number(totalPayable.toFixed(2)),
    totalInterest: Number(totalInterest.toFixed(2)),
  };
};

export const loadStoredList = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveStoredList = (key, items) => {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
};

export const appendTransaction = (key, tx) => {
  const current = loadStoredList(key);
  const entry = {
    id: `TXN-${Date.now().toString().slice(-6)}`,
    timestamp: new Date().toISOString(),
    status: "Completed",
    ...tx,
  };
  const updated = [entry, ...current].slice(0, 100);
  saveStoredList(key, updated);
  return updated;
};
