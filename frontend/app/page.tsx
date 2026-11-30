export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white text-slate-900 font-sans">

      {/* ── Navbar ───────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur border-b border-slate-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">AX</span>
            </div>
            <span className="text-xl font-bold text-indigo-600">AttendX</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-600 font-medium">
            <a href="#features" className="hover:text-indigo-600 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-indigo-600 transition-colors">How It Works</a>
            <a href="#about" className="hover:text-indigo-600 transition-colors">About</a>
          </div>
          <div className="flex items-center gap-3">
            <button className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
              Sign In
            </button>
            <button className="bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="pt-32 pb-24 px-6 bg-gradient-to-br from-indigo-50 via-white to-slate-50">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full mb-6 tracking-wide uppercase">
            Smart Attendance System
          </span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
            Attendance Made{" "}
            <span className="text-indigo-600">Effortless</span>
            <br />for Modern Institutions
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            AttendX automates student attendance tracking and project management
            in one unified platform — built for faculty, students, and
            administrators.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-indigo-600 text-white font-semibold px-8 py-3 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 text-base">
              Start for Free
            </button>
            <button className="border border-slate-300 text-slate-700 font-semibold px-8 py-3 rounded-xl hover:border-indigo-400 hover:text-indigo-600 transition-colors text-base">
              View Demo
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="max-w-3xl mx-auto mt-20 grid grid-cols-3 gap-6 text-center">
          {[
            { value: "10x", label: "Faster Marking" },
            { value: "99%", label: "Accuracy Rate" },
            { value: "24/7", label: "Dashboard Access" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="text-3xl font-extrabold text-indigo-600 mb-1">{stat.value}</div>
              <div className="text-sm text-slate-500 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────── */}
      <section id="features" className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Everything you need in one place
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Purpose-built tools that eliminate manual work and give real-time
              visibility into student engagement.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "📋",
                title: "Smart Attendance",
                desc: "Mark attendance digitally in seconds. Auto-calculate percentages, detect patterns, and flag low-attendance students instantly.",
              },
              {
                icon: "📁",
                title: "Project Management",
                desc: "Assign, track, and review student projects with deadlines, milestones, and submission portals — all in one dashboard.",
              },
              {
                icon: "📊",
                title: "Live Analytics",
                desc: "Visual reports for class-wise, subject-wise, and student-wise attendance trends. Export to PDF or Excel anytime.",
              },
              {
                icon: "🔔",
                title: "Automated Alerts",
                desc: "Notify students and parents automatically when attendance drops below thresholds via email or SMS.",
              },
              {
                icon: "🏫",
                title: "Multi-Role Access",
                desc: "Separate dashboards for Admins, Faculty, and Students — each with the right level of access and control.",
              },
              {
                icon: "🔒",
                title: "Secure & Reliable",
                desc: "Role-based authentication, encrypted data storage, and audit logs keep your institutional data safe.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all"
              >
                <div className="text-3xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 px-6 bg-indigo-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Up and running in minutes
            </h2>
            <p className="text-slate-500 text-lg">
              No complex setup. No training needed.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Create Your Institution",
                desc: "Register and set up departments, courses, and academic years in minutes.",
              },
              {
                step: "02",
                title: "Add Students & Faculty",
                desc: "Import via CSV or add manually. Each user gets a secure login automatically.",
              },
              {
                step: "03",
                title: "Start Tracking",
                desc: "Faculty mark attendance digitally. Reports and alerts go live immediately.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-lg font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">
                  {item.title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Roles ────────────────────────────────────────────────── */}
      <section id="about" className="py-24 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Built for every role
            </h2>
            <p className="text-slate-500 text-lg">
              One system, three powerful dashboards.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                role: "Admin",
                color: "bg-violet-50 border-violet-200",
                accent: "text-violet-700 bg-violet-100",
                icon: "🛡️",
                perks: [
                  "Institution-wide overview",
                  "Manage users & roles",
                  "Generate official reports",
                  "Configure system settings",
                ],
              },
              {
                role: "Faculty",
                color: "bg-indigo-50 border-indigo-200",
                accent: "text-indigo-700 bg-indigo-100",
                icon: "🎓",
                perks: [
                  "Mark & edit attendance",
                  "Manage assigned subjects",
                  "View class analytics",
                  "Review project submissions",
                ],
              },
              {
                role: "Student",
                color: "bg-sky-50 border-sky-200",
                accent: "text-sky-700 bg-sky-100",
                icon: "📚",
                perks: [
                  "View personal attendance",
                  "Receive low-attendance alerts",
                  "Submit project work",
                  "Track project deadlines",
                ],
              },
            ].map((r) => (
              <div
                key={r.role}
                className={`rounded-2xl border p-6 ${r.color}`}
              >
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold mb-4 ${r.accent}`}>
                  <span>{r.icon}</span>
                  <span>{r.role}</span>
                </div>
                <ul className="space-y-2">
                  {r.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-2 text-sm text-slate-600">
                      <span className="text-green-500 font-bold">✓</span>
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-indigo-600">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to transform attendance at your institution?
          </h2>
          <p className="text-indigo-200 text-lg mb-8">
            Join institutions already saving hours every week with AttendX.
          </p>
          <button className="bg-white text-indigo-600 font-bold px-10 py-4 rounded-xl hover:bg-indigo-50 transition-colors text-base shadow-lg">
            Get Started Free
          </button>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="py-10 px-6 bg-slate-900 text-slate-400 text-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">AX</span>
            </div>
            <span className="text-white font-semibold">AttendX</span>
          </div>
          <p className="text-slate-500">
            © 2025 AttendX. Smart Student Attendance &amp; Project Management.
          </p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>

    </main>
  );
}
