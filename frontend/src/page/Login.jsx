import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../component/Navbar";
import { useAuth } from "../context/AuthContext";

const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { role } = await login(email, password);

      if (role === "Admin") {
        navigate("/admin");
      } else if (role === "Artist") {
        navigate("/artists/");
      } else {
        navigate("/artworks");
      }
    } catch (err) {
      const errorMsg = err.message || "Login failed. Please check your credentials.";
      console.error(" Login error details:", {
        message: errorMsg,
        error: err,
        baseUrl: import.meta.env.VITE_API_URL,
        endpoint: "/Auth/login",
      });
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100vh]">
      <Navbar />

      <section className="bg-slate-50 py-20 w-full">
        <div className="w-full grid lg:grid-cols-2 gap-16 items-center">

          <div className="px-6 lg:px-20">
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6">
              Welcome Back to CanvasBid
            </h2>

            <p className="text-slate-600 text-lg mb-8 leading-relaxed">
              Sign in to place live bids, track your watchlist, or manage your curated artwork auctions.
            </p>

            <div className="space-y-4 text-slate-600">
              <p>Real-time auction updates &amp; outbid alerts</p>
              <p>Verified artists &amp; curated fine art listings</p>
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

              <form className="space-y-6" onSubmit={handleSubmit}>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    required
                    disabled={loading}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700">
                    Password
                  </label>
                  <input
                    type="password"
                    placeholder="********"
                    required
                    disabled={loading}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition disabled:opacity-60"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-lg !bg-[#FF9E0C] hover:bg-orange-600 disabled:bg-gray-400 text-white font-semibold transition transform hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <span className="loading loading-spinner loading-sm" aria-hidden="true" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    "Login"
                  )}
                </button>
              </form>

              <div className="mt-6 text-center text-slate-500 text-sm">
                New here?{" "}
                <Link
                  to="/register"
                  className="text-indigo-600 hover:underline font-medium"
                >
                  Create an account
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};

export default LoginForm;