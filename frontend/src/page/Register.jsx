import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../component/Navbar";
import { authService } from "../services/authService";
import { LoadingSpinner } from "../component/LoadingSpinner";

const RegisterForm = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("Buyer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasDigit = /[0-9]/.test(password);
    const hasSpecialChar = /[^A-Za-z0-9]/.test(password);

    if (
      password.length < 6 ||
      !hasUppercase ||
      !hasLowercase ||
      !hasDigit ||
      !hasSpecialChar
    ) {
      setError(
        "Password must be at least 6 characters and include an uppercase letter, lowercase letter, number, and special character."
      );
      setLoading(false);
      return;
    }

    try {
      await authService.register(email, password, fullName, role);
      setSuccess("Registration successful! Redirecting to login...");
      navigate("/login");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <LoadingSpinner text="Creating your account..." />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <section className="bg-slate-50 py-20 w-full">
        <div className="w-full grid lg:grid-cols-2 gap-16 items-center">

          <div className="px-6 lg:px-20">
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6">
              Join CanvasBid
            </h2>

            <p className="text-slate-600 text-lg mb-8 leading-relaxed">
              Create a collector or artist account to bid on exclusive pieces or showcase your original works in live auctions.
            </p>

            <div className="space-y-4 text-slate-600">
              <p>Buyers: instant bidding, watchlists &amp; win alerts</p>
              <p>Artists: dedicated studio to list &amp; manage auctions</p>
              <p>Support: support@canvasbid.art</p>
            </div>
          </div>

          <div className="px-6 lg:px-20">
            <div className="w-full bg-white border border-slate-200 p-6 sm:p-10 rounded-2xl shadow-xl">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-300 text-red-700 rounded-lg">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-4 p-4 bg-green-50 border border-green-300 text-green-700 rounded-lg">
                  {success}
                </div>
              )}

              <form className="space-y-6" onSubmit={handleSubmit}>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">
                    Account Type
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  >
                    <option value="Buyer">Buyer</option>
                    <option value="Artist">Artist</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">
                    Password
                  </label>
                  <input
                    type="password"
                    placeholder="********"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  />
                  <p className="mt-1.5 text-xs text-slate-500">
                    Must be at least 6 characters with uppercase, lowercase, a number, and a special character.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    placeholder="********"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-lg !bg-[#FF9E0C] hover:bg-orange-600 disabled:bg-gray-400 text-white font-semibold transition transform hover:scale-[1.02]"
                >
                  {loading ? "Creating Account..." : "Register"}
                </button>
              </form>

              <div className="mt-8 flex justify-center text-slate-600 text-sm">
                <span>Already have an account?</span>
                <Link
                  to="/login"
                  className="ml-1 text-indigo-600 hover:underline font-medium"
                >
                  Login here
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>
    </>
  );
};

export default RegisterForm;