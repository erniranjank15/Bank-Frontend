import { useState } from "react";
import Input from "../components/Input";
import Button from "../components/Button";
import axios from "axios";
import { toast } from "react-toastify";

const Register = () => {
  const [data, setData] = useState({
    username: "",
    email: "",
    mob_no: "",
    password: "",
    role: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const registerData = {
        username: data.username,
        email: data.email,
        mob_no: parseInt(data.mob_no),
        hashed_password: data.password,
        role: data.role || "user"
      };

      await axios.post(`${import.meta.env.VITE_API_URL || "https://bank-4-yt2f.onrender.com"}/users/`, registerData);

      toast.success("Registration successful!");
      setData({
        username: "",
        email: "",
        mob_no: "",
        password: "",
        role: "",
      });
    } catch (error) {
      const message =
        error?.response?.data?.detail ||
        (error?.request ? "Server is not responding. Please try again." : "Registration failed! Please try again.");
      toast.error(message);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/40">
      <div className="w-full max-w-md">
        <form
          onSubmit={handleSubmit}
          className="bg-white/95 backdrop-blur p-8 sm:p-9 rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-200/60"
        >
          {/* Header */}
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 mb-4">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Create Account
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Open your SecureBank account in minutes
            </p>
          </div>

          <Input
            label="Username"
            placeholder="Enter Username"
            type="text"
            value={data.username}
            name="username"
            onChange={handleChange}
            required
          />

          <Input
            label="Email"
            placeholder="Enter Email"
            type="email"
            value={data.email}
            name="email"
            onChange={handleChange}
            required
          />

          <Input
            label="Mobile Number"
            placeholder="Enter Mobile Number"
            type="number"
            value={data.mob_no}
            name="mob_no"
            onChange={handleChange}
            required
          />

          <Input
            label="Password"
            placeholder="Enter Password"
            type="password"
            value={data.password}
            name="password"
            onChange={handleChange}
            required
          />

          <div className="mb-6">
            <label className="block mb-1.5 text-sm font-medium text-slate-700">
              Account Role <span className="text-rose-500 ml-1">*</span>
            </label>
            <select
              name="role"
              value={data.role}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50/70 border border-slate-200 rounded-xl transition-all duration-200 hover:border-slate-300 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-500/15"
              required
            >
              <option value="">Select Role</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <Button type="submit">Create Account</Button>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <a
              href="/login"
              className="text-blue-600 hover:text-blue-700 font-semibold transition-colors"
            >
              Sign in here
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
