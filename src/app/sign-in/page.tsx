"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignInPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const email = `${name.toLowerCase().replace(/[^a-z0-9]/g, ".")}@elevatestudent.local`;
    const result = await signIn("credentials", { name, email, redirect: false });
    if (result?.error) {
      setError("Something went wrong. Try again.");
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F3FF] flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-7xl mx-auto w-full">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center text-white text-lg">🎓</div>
          <div className="leading-none">
            <span className="font-extrabold text-gray-900 text-lg">Elevate</span>
            <br />
            <span className="text-purple-600 font-semibold text-sm">Student</span>
          </div>
        </Link>
      </nav>

      {/* Card */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-xl shadow-purple-100 p-10 w-full max-w-sm space-y-6 border border-purple-50">
          <div className="text-center space-y-1">
            <div className="text-4xl mb-3">🎓</div>
            <h1 className="text-2xl font-extrabold text-gray-900">Welcome back</h1>
            <p className="text-gray-400 text-sm">Enter your name to get your personalized schedule</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Your name (e.g. Maya)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-purple-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-[#F5F3FF] placeholder:text-gray-400"
              required
              autoFocus
            />

            {error && <p className="text-red-500 text-sm text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 text-white font-bold py-3 rounded-2xl hover:bg-purple-700 transition-colors disabled:opacity-50 shadow-lg shadow-purple-200 flex items-center justify-center gap-2"
            >
              {loading ? "Starting..." : <>✦ Get Started Free</>}
            </button>
          </form>

          <p className="text-xs text-center text-gray-400">
            Same name = same account. No password needed.
          </p>
        </div>
      </main>
    </div>
  );
}
