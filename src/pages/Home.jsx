import { Link } from "react-router-dom";

const features = [
  {
    title: "Instant Transfers",
    description:
      "Move money between accounts and to anyone in seconds — no waiting, no hidden delays.",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M13 10V3L4 14h7v7l9-11h-7z"
      />
    ),
  },
  {
    title: "Smart Budgeting",
    description:
      "Auto-categorize spending and get a clear picture of where your money goes each month.",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M11 3v18M7 7h6.5a3.5 3.5 0 010 7H7M7 14h7.5a3.5 3.5 0 010 7H7"
      />
    ),
  },
  {
    title: "Bank-Grade Security",
    description:
      "256-bit encryption, real-time fraud monitoring, and biometric login keep you protected.",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M9 12l2 2 4-4m5.6 0a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    ),
  },
  {
    title: "Zero Monthly Fees",
    description:
      "No maintenance charges, no minimum balance. Keep more of what you earn.",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    ),
  },
  {
    title: "24/7 Support",
    description:
      "Real people, around the clock. Reach us by chat or phone whenever you need help.",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M18 10a6 6 0 10-12 0v4a2 2 0 002 2h1a1 1 0 001-1v-4a1 1 0 00-1-1H7a6 6 0 0110 0h-2a1 1 0 00-1 1v4a1 1 0 001 1h1" 
      />
    ),
  },
  {
    title: "Spend Anywhere",
    description:
      "Your virtual and physical cards work worldwide, with instant freeze and unfreeze.",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M3 10h18M7 15h4m-8 4h18a1 1 0 001-1V6a1 1 0 00-1-1H3a1 1 0 00-1 1v12a1 1 0 001 1z"
      />
    ),
  },
];

const stats = [
  { value: "2M+", label: "Customers trust us" },
  { value: "$48B", label: "Assets managed" },
  { value: "99.99%", label: "Uptime guaranteed" },
  { value: "4.9/5", label: "App store rating" },
];

const Home = () => {
  return (
    <div className="bg-white text-gray-900">
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white">
        {/* Decorative glows */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 lg:pt-24 lg:pb-32">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Copy */}
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                FDIC insured &middot; Member owned &middot; Trusted since 1994
              </span>

              <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
                Banking that moves
                <span className="block bg-gradient-to-r from-sky-300 to-indigo-300 bg-clip-text text-transparent">
                  as fast as you do.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-lg text-blue-100/90">
                Open an account in minutes, manage everything from your phone,
                and get a real person whenever you need one. No branches. No
                nonsense. No monthly fees.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-semibold text-slate-900 shadow-lg shadow-black/20 transition hover:bg-blue-50 hover:-translate-y-0.5"
                >
                  Open a free account
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/5 px-7 py-3.5 text-base font-semibold text-white backdrop-blur transition hover:bg-white/15"
                >
                  Sign in
                </Link>
              </div>

              <div className="mt-10 flex items-center gap-6 text-sm text-blue-200/80">
                <div className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  No credit check
                </div>
                <div className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Setup in 5 minutes
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <svg className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Zero fees
                </div>
              </div>
            </div>

            {/* App / card mock */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-sky-500/20 to-indigo-400/20 blur-2xl" />

              <div className="relative rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-xl">
                {/* Mini header */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-200/80">Total balance</p>
                    <p className="mt-1 text-3xl font-bold tracking-tight">$24,580.75</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                    +12.4%
                  </span>
                </div>

                {/* Card */}
                <div className="mt-6 rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 p-5 shadow-lg">
                  <div className="flex items-center justify-between text-xs text-blue-100">
                    <span className="font-semibold tracking-widest">SECUREBANK</span>
                    <span>VISA</span>
                  </div>
                  <p className="mt-8 text-lg tracking-[0.3em] text-white/90">
                    •••• •••• •••• 4829
                  </p>
                  <div className="mt-4 flex items-end justify-between text-xs text-blue-100">
                    <span>ALEX MORGAN</span>
                    <span>09/29</span>
                  </div>
                </div>

                {/* Quick actions */}
                <div className="mt-5 grid grid-cols-3 gap-3 text-center text-xs font-medium">
                  {["Send", "Request", "Top up"].map((action) => (
                    <button
                      key={action}
                      type="button"
                      className="rounded-xl border border-white/15 bg-white/5 py-3 text-white transition hover:bg-white/15"
                    >
                      {action}
                    </button>
                  ))}
                </div>

                {/* Recent activity */}
                <div className="mt-5 space-y-3">
                  {[
                    { name: "Salary deposit", amount: "+$4,200.00", positive: true },
                    { name: "Coffee Lab", amount: "-$6.40", positive: false },
                  ].map((tx) => (
                    <div
                      key={tx.name}
                      className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2.5 text-sm"
                    >
                      <span className="text-blue-100">{tx.name}</span>
                      <span
                        className={
                          tx.positive ? "font-semibold text-emerald-300" : "font-semibold text-rose-300"
                        }
                      >
                        {tx.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 inset-x-0">
          <svg viewBox="0 0 1440 60" className="w-full h-10 lg:h-14 fill-white" preserveAspectRatio="none">
            <path d="M0 30C240 60 480 0 720 15s480 45 720 15v30H0V30z" />
          </svg>
        </div>
      </section>

      {/* ---------------- Stats ---------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl sm:text-4xl font-extrabold text-gray-900">{stat.value}</p>
              <p className="mt-1 text-sm text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- Features ---------------- */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              Why SecureBank
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight">
              Everything a modern bank should be
            </h2>
            <p className="mt-4 text-gray-600">
              Thoughtfully designed tools that help you spend smarter, save
              faster, and sleep better.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-gray-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    {feature.icon}
                  </svg>
                </div>
                <h3 className="mt-5 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Security ---------------- */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              Security first
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight">
              Your money, protected at every layer
            </h2>
            <p className="mt-4 text-gray-600">
              We treat your account like we would our own. Deposits are insured,
              transactions are monitored, and your data never leaves a secured
              channel.
            </p>

            <ul className="mt-8 space-y-4">
              {[
                "FDIC insured up to $250,000 per depositor",
                "End-to-end 256-bit encryption",
                "Real-time fraud detection and instant card freeze",
                "Biometric login and two-factor authentication",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span className="text-gray-700">{item}</span>
                </li>
              ))}
            </ul>

            <Link
              to="/register"
              className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              Get started in minutes
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 rounded-3xl bg-blue-50" />
            <div className="relative space-y-4 rounded-3xl border border-gray-200 bg-white p-8 shadow-xl">
              <div className="flex items-center gap-4 rounded-2xl bg-gray-50 p-4">
                <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-blue-600 text-white">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold">Two-factor authentication</p>
                  <p className="text-xs text-gray-500">Enabled on all new accounts</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl bg-gray-50 p-4">
                <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold">24/7 fraud monitoring</p>
                  <p className="text-xs text-gray-500">Suspicious activity flagged instantly</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl bg-gray-50 p-4">
                <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.6 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold">FDIC insured deposits</p>
                  <p className="text-xs text-gray-500">Up to $250,000 per depositor</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 px-8 py-14 text-center text-white shadow-2xl sm:px-16">
            <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
            <h2 className="relative text-3xl sm:text-4xl font-bold tracking-tight">
              Ready to bank better?
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-blue-100">
              Join over two million people who have made the switch. It takes
              five minutes and costs nothing.
            </p>
            <div className="relative mt-8 flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-xl bg-white px-7 py-3.5 text-base font-semibold text-blue-700 shadow-lg transition hover:bg-blue-50"
              >
                Create your free account
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl border border-white/40 px-7 py-3.5 text-base font-semibold text-white transition hover:bg-white/10"
              >
                I already have an account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Footer ---------------- */}
      <footer className="border-t border-gray-200 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M5 10v8m4-8v8m6-8v8m4-8v8M3 18h18M12 3l9 5H3l9-5z" />
                </svg>
              </span>
              <p className="text-lg font-bold tracking-tight text-slate-900">SecureBank</p>
            </div>
            <p className="mt-3 text-sm text-gray-600">
              Modern banking built around you. Insured, secure, and always
              available.
            </p>
          </div>

          {[
            { heading: "Banking", links: ["Accounts", "Cards", "Transfers"] },
            { heading: "Company", links: ["About us", "Careers", "Press"] },
            { heading: "Support", links: ["Help center", "Contact", "Security"] },
          ].map((column) => (
            <div key={column.heading}>
              <p className="text-sm font-semibold text-gray-900">{column.heading}</p>
              <ul className="mt-3 space-y-2 text-sm text-gray-600">
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="hover:text-blue-600">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <p>© {new Date().getFullYear()} SecureBank. All rights reserved.</p>
            <p>Member FDIC · Equal Housing Lender · Deposits insured up to $250,000</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
