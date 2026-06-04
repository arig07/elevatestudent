import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F5F3FF] font-sans">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center text-white text-lg">
            🎓
          </div>
          <div className="leading-none">
            <span className="font-extrabold text-gray-900 text-lg">Elevate</span>
            <br />
            <span className="text-purple-600 font-semibold text-sm">Student</span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-500">
          <a href="#features" className="hover:text-gray-900 transition-colors">Features</a>
          <a href="#features" className="hover:text-gray-900 transition-colors">How It Works</a>
          <a href="#features" className="hover:text-gray-900 transition-colors">About</a>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/sign-in"
            className="px-5 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-full hover:border-purple-300 transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/sign-in"
            className="px-5 py-2 text-sm font-semibold text-white bg-purple-600 rounded-full hover:bg-purple-700 transition-colors flex items-center gap-2"
          >
            Get Started <span>→</span>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-8 pt-12 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2 bg-white border border-purple-200 text-purple-700 text-sm font-medium px-4 py-2 rounded-full shadow-sm">
              <span>✦</span> Your AI study partner
            </div>

            <h1 className="text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight">
              Study <span className="text-purple-600">smarter.</span>
              <br />Not harder.
            </h1>

            <p className="text-lg text-gray-500 leading-relaxed max-w-md">
              Elevate helps you plan, focus, and understand — with personalized AI guidance
              that builds your thinking, not your dependency.
            </p>

            <div className="flex items-center gap-4">
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-2 bg-purple-600 text-white font-bold px-7 py-3.5 rounded-full hover:bg-purple-700 transition-colors shadow-lg shadow-purple-200"
              >
                ✦ Get Started Free
              </Link>
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-2 bg-white text-gray-700 font-semibold px-7 py-3.5 rounded-full border border-gray-200 hover:border-purple-300 transition-colors"
              >
                ▶ See How It Works
              </Link>
            </div>

          </div>

          {/* Right — dashboard preview card */}
          <div className="relative">
            <div className="bg-white rounded-3xl shadow-2xl shadow-purple-100 p-6 space-y-4 border border-purple-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-xl">🧑</div>
                <div>
                  <p className="text-xs text-gray-400">Your Day Overview</p>
                  <p className="font-bold text-gray-900">Good afternoon, Alex 👋</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: "✓", label: "Tasks today", value: "3" },
                  { icon: "⏱", label: "Study time", value: "4h 32m" },
                  { icon: "📈", label: "Focus score", value: "87%" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-[#F5F3FF] rounded-2xl p-3 text-center">
                    <div className="text-lg">{stat.icon}</div>
                    <div className="font-extrabold text-gray-900 text-lg">{stat.value}</div>
                    <div className="text-xs text-gray-400">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="bg-[#F5F3FF] rounded-2xl p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-gray-500">Next Up</span>
                  <span className="text-xs text-gray-400">7:30 PM</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">📄</div>
                  <div className="flex-1">
                    <p className="font-bold text-sm text-gray-900">AP World History Essay</p>
                    <p className="text-xs text-red-500 font-medium">Due tomorrow · High priority</p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: "60%" }} />
                </div>
                <div className="text-right text-xs font-semibold text-gray-500">60%</div>
              </div>
            </div>

            {/* Floating badge */}
            <div className="absolute -top-4 -right-4 bg-purple-600 text-white rounded-2xl px-4 py-2 text-sm font-bold shadow-lg shadow-purple-200">
              AI-powered ✦
            </div>
          </div>
        </div>

        {/* Feature cards */}
        <div id="features" className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: "✅", color: "bg-purple-100 text-purple-600", title: "Smart Scheduler", desc: "Prioritizes by grade risk, not just due dates." },
            { icon: "💬", color: "bg-green-100 text-green-600", title: "Socratic Tutor", desc: "Asks questions that help you fill learning gaps." },
            { icon: "📁", color: "bg-red-100 text-red-600", title: "Grade Vitals", desc: "See exactly which classes need your attention." },
            { icon: "⚡", color: "bg-yellow-100 text-yellow-600", title: "AI Reasoning", desc: "Every schedule decision explained in plain English." },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-5 border border-purple-50 shadow-sm hover:shadow-md transition-shadow">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-3 ${f.color}`}>
                {f.icon}
              </div>
              <h3 className="font-bold text-gray-900 text-sm">{f.title}</h3>
              <p className="text-gray-400 text-xs mt-1 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
