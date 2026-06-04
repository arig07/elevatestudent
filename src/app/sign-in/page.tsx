"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" fill="none">
      <path d="M47.532 24.552c0-1.636-.132-3.2-.378-4.694H24.48v8.88h12.984c-.558 3.006-2.25 5.556-4.794 7.266v6.048h7.764c4.536-4.176 7.098-10.326 7.098-17.5z" fill="#4285F4"/>
      <path d="M24.48 48c6.516 0 11.982-2.16 15.978-5.85l-7.764-6.048c-2.16 1.44-4.914 2.298-8.214 2.298-6.318 0-11.664-4.266-13.578-10.002H2.868v6.246C6.846 42.846 15.084 48 24.48 48z" fill="#34A853"/>
      <path d="M10.902 28.398A14.46 14.46 0 0 1 10.14 24c0-1.53.264-3.012.762-4.398V13.356H2.868A23.997 23.997 0 0 0 .48 24c0 3.876.93 7.542 2.388 10.644l8.034-6.246z" fill="#FBBC05"/>
      <path d="M24.48 9.6c3.558 0 6.744 1.224 9.258 3.624l6.942-6.942C36.456 2.388 30.996 0 24.48 0 15.084 0 6.846 5.154 2.868 13.356l8.034 6.246C12.816 13.866 18.162 9.6 24.48 9.6z" fill="#EA4335"/>
    </svg>
  );
}

export default function SignInPage() {
  const [loading, setLoading] = useState(false);

  function handleGoogleSignIn() {
    setLoading(true);
    signIn("google", { callbackUrl: "/dashboard" });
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
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="text-5xl mb-4">🎓</div>
            <h1 className="text-2xl font-extrabold text-gray-900">Welcome to ElevateStudent</h1>
            <p className="text-gray-400 text-sm">Your AI-powered academic planner</p>
          </div>

          {/* Divider */}
          <div className="border-t border-purple-50" />

          {/* Google button */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-200 text-gray-700 font-bold py-3.5 rounded-2xl hover:border-purple-400 hover:bg-purple-50 hover:shadow-md transition-all disabled:opacity-60 shadow-sm text-sm"
          >
            <GoogleIcon />
            {loading ? "Redirecting to Google…" : "Continue with Google"}
          </button>

          {/* Trust note */}
          <div className="bg-purple-50 rounded-2xl p-4 space-y-2">
            <p className="text-xs font-bold text-purple-700 text-center">🔒 Your privacy is protected</p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li className="flex items-start gap-1.5"><span className="text-green-500 flex-shrink-0">✓</span> We only see your name and email from Google</li>
              <li className="flex items-start gap-1.5"><span className="text-green-500 flex-shrink-0">✓</span> Your email is never sold or shared</li>
              <li className="flex items-start gap-1.5"><span className="text-green-500 flex-shrink-0">✓</span> We never send you marketing emails</li>
              <li className="flex items-start gap-1.5"><span className="text-green-500 flex-shrink-0">✓</span> Delete your account anytime</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
