const Button = ({
  children,
  type = "button",
  onClick,
  loading = false,
  variant = "primary",
}) => {
  const baseStyle =
    "w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-4 active:scale-[0.99]";

  const variants = {
    primary:
      "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/20 hover:from-blue-700 hover:to-indigo-700 hover:shadow-md hover:shadow-blue-600/25 focus:ring-blue-500/25",
    secondary:
      "bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200/80 focus:ring-slate-400/25",
    danger:
      "bg-rose-600 text-white shadow-sm shadow-rose-600/20 hover:bg-rose-700 focus:ring-rose-500/25",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={loading}
      className={`${baseStyle} ${variants[variant]} ${
        loading ? "opacity-75 cursor-not-allowed" : ""
      }`}
    >
      {loading && (
        <svg
          className="h-4 w-4 animate-spin"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      )}
      {loading ? "Loading..." : children}
    </button>
  );
};

export default Button;
