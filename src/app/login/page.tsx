"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Image from "next/image";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        toast.success("Welcome back!");
        router.push("/");
      } else {
        const data = await res.json();
        const msg = data?.message || "Invalid email or password";
        setError(msg);
        toast.error(msg);
      }
    } catch (err) {
      setError("Network error. Please try again.");
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* LEFT PANEL – Perfectly centered brand */}
      <div
        className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #6397EE 0%, #5EADF2 50%, #50C4F2 100%)",
        }}
      >
        <div className="absolute inset-0 bg-black opacity-10" />

        {/* Centered Content */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full h-full px-12 text-white">
          <div className="text-center max-w-lg">
            {/* Logo */}
            <div className="mb-10">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-white bg-opacity-20 backdrop-blur-md shadow-2xl">
                <Image
                  src="/0.svg"
                  alt="MotiVaid Logo"
                  width={64}
                  height={64}
                  className="drop-shadow-lg"
                />
              </div>
            </div>

            {/* Title – Perfectly centered */}
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">
              MotiVaid
            </h1>
            <p className="text-sm md:text-base font-medium text-blue-100 opacity-90">
              Admin Portal
            </p>

            {/* Optional tagline (reduced size) */}
          </div>

          {/* Footer */}
          <div className="absolute bottom-8 left-0 right-0 text-center">
            <p className="text-blue-200 text-sm opacity-70">
              © {new Date().getFullYear()} MotiVaid. All rights reserved.
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL – Login Form (unchanged) */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-xl border border-gray-100">
            <div className="text-center mb-8">
              <div className="flex justify-center mb-5">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-lg">
                  <Image src="/0.svg" alt="Logo" width={40} height={40} />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
              <p className="mt-2 text-gray-600">
                Sign in to your MotiVaid admin account
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none placeholder-gray-400"
                  placeholder="admin@motivaid.com"
                />
              </div>

              <div>
                <div className="mb-2">
                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-gray-700"
                  >
                    Password
                  </label>
                </div>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none placeholder-gray-400"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-3 disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>

            {/* Mobile brand */}
            <div className="mt-10 text-center lg:hidden">
              <div className="flex items-center justify-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                  <Image src="/0.svg" alt="Logo" width={24} height={24} />
                </div>
                <span className="text-base font-bold text-gray-800">
                  MotiVaid
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">Admin Portal</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
