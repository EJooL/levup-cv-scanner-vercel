import React, { useState, useEffect } from 'react'

const NAV_LINKS = ['Features', 'How it works', 'Customers', 'Pricing']

const STATS = [
  { value: '1M+', label: 'Resumes Scanned' },
  { value: '99.9%', label: 'Uptime' },
  { value: '40hrs', label: 'Saved per hire' },
]

const KEYWORDS_PRESENT = ['Product Strategy', 'Figma', 'User Research', 'Agile', 'Jira']
const KEYWORDS_MISSING = ['SQL', 'Data Analytics', 'A/B Testing']

const STEPS = [
  {
    number: '01',
    title: 'Upload Document',
    desc: 'Simply drag and drop any resume format (PDF, DOCX). We extract the raw text without losing structural context.',
  },
  {
    number: '02',
    title: 'AI Analysis',
    desc: 'Our fine-tuned LLM parses experience, skills, and education, mapping them against your specific job requirements.',
  },
  {
    number: '03',
    title: 'Review Insights',
    desc: 'Get an instant, calibrated score and a plain-language summary highlighting strengths and missing qualifications.',
  },
]

const FEATURES = [
  {
    icon: '⚡️',
    title: 'Instant Scoring',
    desc: 'Get a calibrated fit score out of 100 the second a candidate applies.',
  },
  {
    icon: '🎯',
    title: 'Contextual Matching',
    desc: 'Goes beyond keyword matching to understand semantic meaning and actual experience level.',
  },
  {
    icon: '⚖️',
    title: 'Bias Reduction',
    desc: 'Evaluate candidates purely on their qualifications, stripping out demographic identifiers.',
  },
  {
    icon: '📊',
    title: 'Gap Analysis',
    desc: 'Instantly see what critical skills or experiences a candidate might be missing.',
  },
  {
    icon: '💬',
    title: 'Plain-Language Summaries',
    desc: 'Generate executive summaries for hiring managers who don\'t have time to read the whole resume.',
  },
  {
    icon: '🔌',
    title: 'ATS Integration',
    desc: 'Pushes scores and summaries directly into Greenhouse, Lever, and Workday.',
  },
]

const TESTIMONIALS = [
  {
    quote: "LevUp has completely transformed our top-of-funnel. We process 10x the applicants with half the recruiter hours, and our quality of hire has actually gone up.",
    name: "Sarah Jenkins",
    title: "VP of Talent at ScaleAI",
    avatar: "SJ",
  },
  {
    quote: "The contextual matching is incredible. It doesn't just look for 'Python', it understands if they used Python for scripting or building distributed systems.",
    name: "David Chen",
    title: "Engineering Manager at Stripe",
    avatar: "DC",
  },
  {
    quote: "It gives our hiring managers exactly what they need: a 30-second summary of why they should or shouldn't interview someone. Game changer.",
    name: "Elena Rodriguez",
    title: "Head of People at Vercel",
    avatar: "ER",
  },
]

const PLANS = [
  {
    name: 'Starter',
    price: '$99',
    period: '/mo',
    scans: 'Up to 500 scans/mo',
    features: ['Instant AI Scoring', 'Basic Gap Analysis', 'Email Support'],
    cta: 'Start Free Trial',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$299',
    period: '/mo',
    scans: 'Up to 2,000 scans/mo',
    features: ['Everything in Starter', 'Detailed AI Summaries', 'Greenhouse/Lever Integrations', 'Priority Support'],
    cta: 'Get Started',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    scans: 'Unlimited scans',
    features: ['Everything in Pro', 'Custom AI Calibration', 'Dedicated Success Manager', 'SLA & SSO'],
    cta: 'Contact Sales',
    highlight: false,
  },
]

// ─── COMPONENTS ─────────────────────────────────────────────────────────────

function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-[#09090b]/70 backdrop-blur-lg border-b border-white/5 py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-8 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#b5462f] to-[#8f3522] flex items-center justify-center shadow-[0_0_15px_rgba(181,70,47,0.3)] group-hover:shadow-[0_0_25px_rgba(181,70,47,0.5)] transition-all duration-300">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z" fill="white" fillOpacity="0.9"/>
              <rect x="5" y="5" width="6" height="6" fill="white" fillOpacity="0.4"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[20px] font-700 tracking-wide text-white">
            LevUp
          </span>
        </div>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link}
              href="#"
              className="text-sm font-medium text-white/60 hover:text-white transition-colors duration-200"
            >
              {link}
            </a>
          ))}
        </nav>

        {/* CTA */}
        <div className="flex items-center gap-4">
          <button className="text-sm font-medium text-white/60 hover:text-white transition-colors duration-200 cursor-pointer">
            Sign in
          </button>
          <button className="bg-white/10 hover:bg-white/20 border border-white/10 text-white text-[14px] font-500 px-5 py-2 rounded-full transition-all duration-200 cursor-pointer">
            Start Scanning
          </button>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  const [file, setFile] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const [_done, setDone] = useState(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setFile('resume_john_doe.pdf')
    setScanning(true)
    setTimeout(() => { setScanning(false); setDone(true) }, 2200)
  }

  const handleClick = () => {
    if (file) return
    setFile('sample_resume.pdf')
    setScanning(true)
    setTimeout(() => { setScanning(false); setDone(true) }, 2200)
  }

  return (
    <section className="relative min-h-screen pt-[68px] flex items-center overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#b5462f]/20 rounded-full blur-[120px] pointer-events-none opacity-50" />
      
      <div className="max-w-[1280px] mx-auto px-8 py-24 w-full relative z-10">
        <div className="grid grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div>
            <div className="inline-flex items-center gap-2 mb-8 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-[#b5462f] shadow-[0_0_8px_#b5462f]" />
              <span className="text-xs font-medium text-white/80 tracking-wide">
                Intelligent Resume Intelligence
              </span>
            </div>

            <h1
              style={{ fontFamily: 'Outfit, sans-serif' }}
              className="text-[64px] lg:text-[72px] font-800 leading-[1.05] tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50 mb-8"
            >
              Scan every resume <br/>
              <span className="text-[#b5462f] bg-none drop-shadow-[0_0_15px_rgba(181,70,47,0.4)]">in seconds.</span>
            </h1>

            <p className="text-[18px] text-white/60 leading-relaxed max-w-[460px] mb-10">
              LevUp uses fine-tuned language models to score, rank, and explain every candidate's fit — before a recruiter opens a single file.
            </p>

            <div className="flex items-center gap-5">
              <button className="bg-[#b5462f] text-white text-[16px] font-600 px-8 py-4 rounded-full shadow-[0_0_20px_rgba(181,70,47,0.3)] hover:shadow-[0_0_30px_rgba(181,70,47,0.5)] hover:bg-[#c6553d] transition-all duration-300 cursor-pointer">
                Scan a Resume Free
              </button>
              <button className="text-[15px] font-500 text-white/70 hover:text-white flex items-center gap-3 transition-colors duration-200 cursor-pointer group">
                <span className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                  <svg className="w-4 h-4 ml-1" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                Watch Demo
              </button>
            </div>

            <div className="flex items-center gap-10 mt-16 pt-10 border-t border-white/10">
              {STATS.map((s) => (
                <div key={s.label}>
                  <div style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[32px] font-700 text-white leading-none mb-2">
                    {s.value}
                  </div>
                  <div className="text-[13px] text-white/50 font-medium">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Upload + Scan mockup */}
          <div className="relative group">
            {/* Drop zone */}
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={handleClick}
              className={`relative z-10 rounded-3xl border ${
                file ? 'border-[#b5462f]/40 bg-[#18181b]/80 shadow-[0_0_40px_rgba(181,70,47,0.1)]' : 'border-white/10 bg-[#18181b]/40 hover:bg-[#18181b]/60 hover:border-white/20'
              } p-8 transition-all duration-500 cursor-pointer backdrop-blur-xl min-h-[380px] flex flex-col`}
            >
              {!file ? (
                <div className="flex-1 flex flex-col items-center justify-center py-10 gap-5">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 group-hover:text-white group-hover:scale-110 transition-all duration-300">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="text-[15px] text-white/80 font-medium mb-1">
                      Drop a PDF or DOCX here
                    </p>
                    <p className="text-[13px] text-white/40">
                      or click to try a sample resume
                    </p>
                  </div>
                </div>
              ) : scanning ? (
                <ScanningAnimation />
              ) : (
                <ScanResult />
              )}
            </div>

            {/* Decorative background accent */}
            <div className="absolute -inset-1 bg-gradient-to-tr from-[#b5462f]/20 to-transparent rounded-3xl blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500 z-0" />
          </div>
        </div>
      </div>
    </section>
  )
}

function ScanningAnimation() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setProgress((p) => Math.min(p + 2, 97)), 40)
    return () => clearInterval(id)
  }, [])

  const steps = [
    { label: 'Parsing document structure', done: progress > 20 },
    { label: 'Extracting skills & entities', done: progress > 45 },
    { label: 'Computing ATS compatibility', done: progress > 68 },
    { label: 'Running role-fit analysis', done: progress > 85 },
  ]

  return (
    <div className="py-6 flex-1 flex flex-col justify-center">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-xl bg-[#b5462f]/10 border border-[#b5462f]/20 flex items-center justify-center">
          <svg className="w-6 h-6 text-[#b5462f]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div>
          <p className="text-[15px] font-medium text-white mb-1">
            resume_john_doe.pdf
          </p>
          <p style={{ fontFamily: 'JetBrains Mono, monospace' }} className="text-xs text-[#b5462f]">
            Analyzing...
          </p>
        </div>
        <div className="ml-auto">
          <span style={{ fontFamily: 'Outfit, sans-serif' }} className="text-2xl font-600 text-white">
            {progress}%
          </span>
        </div>
      </div>

      <div className="h-1.5 w-full bg-white/10 rounded-full mb-8 overflow-hidden">
        <div
          className="h-full bg-[#b5462f] rounded-full transition-all duration-100 ease-out shadow-[0_0_10px_#b5462f]"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="space-y-4">
        {steps.map((step) => (
          <div key={step.label} className="flex items-center gap-3">
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-300 ${
                step.done ? 'border-[#b5462f] bg-[#b5462f]' : 'border-white/20 bg-transparent'
              }`}
            >
              {step.done && (
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span className={`text-[14px] transition-colors duration-300 ${step.done ? 'text-white' : 'text-white/40'}`}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ScanResult() {
  return (
    <div className="py-2 flex-1 flex flex-col">
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-[16px] font-600 text-white mb-1">
            John Doe
          </p>
          <p className="text-[14px] text-white/50 mb-2">
            Senior Product Manager
          </p>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]" />
            <span style={{ fontFamily: 'JetBrains Mono, monospace' }} className="text-[10px] text-white/60">
              Scan complete · 2.1s
            </span>
          </div>
        </div>
        <div className="text-right">
          <div
            style={{ fontFamily: 'Outfit, sans-serif' }}
            className="text-[48px] font-800 text-[#b5462f] leading-none mb-1 drop-shadow-[0_0_15px_rgba(181,70,47,0.3)]"
          >
            87
          </div>
          <div className="text-xs text-white/50 uppercase tracking-wider font-medium">
            Overall Score
          </div>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {[
          { label: 'ATS Compatibility', value: 92 },
          { label: 'Role Fit — Senior PM', value: 81 },
          { label: 'Keyword Coverage', value: 74 },
        ].map((item) => (
          <div key={item.label}>
            <div className="flex justify-between mb-2">
              <span className="text-[13px] text-white/70">
                {item.label}
              </span>
              <span style={{ fontFamily: 'JetBrains Mono, monospace' }} className="text-[13px] text-white">
                {item.value}%
              </span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-1000 ease-out rounded-full"
                style={{
                  width: `${item.value}%`,
                  backgroundColor: item.value >= 85 ? '#b5462f' : 'rgba(255,255,255,0.2)',
                  boxShadow: item.value >= 85 ? '0 0 10px rgba(181,70,47,0.5)' : 'none'
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-6 border-t border-white/10">
        <p className="text-[12px] text-white/50 uppercase tracking-wider font-medium mb-3">
          Top gaps identified
        </p>
        <div className="flex flex-wrap gap-2">
          {['product strategy', 'OKR frameworks', 'stakeholder mgmt'].map((k) => (
            <span
              key={k}
              className="text-[12px] px-3 py-1 rounded-full bg-[#b5462f]/10 text-[#b5462f] border border-[#b5462f]/20 font-medium"
            >
              + {k}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function HowItWorks() {
  return (
    <section className="py-32 relative">
      <div className="max-w-[1280px] mx-auto px-8">
        <div className="text-center mb-20">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6">
            <span className="text-[12px] font-medium tracking-wide text-[#b5462f] uppercase">Process</span>
          </div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[48px] font-800 text-white mb-6">
            From upload to insight in <br/> under 10 seconds.
          </h2>
          <p className="text-[16px] text-white/60 max-w-[600px] mx-auto">
            No configuration, no training data required — our models are pre-calibrated on millions of real hiring decisions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-[#18181b]/50 border border-white/10 rounded-[32px] p-10 hover:bg-[#18181b] hover:border-white/20 transition-all duration-300 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#b5462f]/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2 group-hover:bg-[#b5462f]/20 transition-colors duration-500" />
              
              <div style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[64px] font-900 text-white/5 leading-none mb-8 group-hover:text-white/10 transition-colors duration-300">
                {step.number}
              </div>
              <h3 className="text-[22px] font-600 text-white mb-4">
                {step.title}
              </h3>
              <p className="text-[15px] text-white/60 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Features() {
  return (
    <section className="py-32 bg-[#18181b]/30">
      <div className="max-w-[1280px] mx-auto px-8">
        <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
          <div>
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6">
              <span className="text-[12px] font-medium tracking-wide text-[#b5462f] uppercase">Capabilities</span>
            </div>
            <h2 style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[48px] font-800 text-white">
              Built for serious hiring.
            </h2>
          </div>
          <p className="text-[16px] text-white/60 max-w-[400px] leading-relaxed">
            Six AI-powered signals that give recruiters the context they need to make better decisions faster.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, idx) => (
            <div
              key={f.title}
              className="bg-white/[0.02] border border-white/10 rounded-[24px] p-8 hover:bg-white/[0.04] hover:border-white/20 transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl mb-8 group-hover:scale-110 transition-transform duration-300">
                {f.icon}
              </div>
              <h3 className="text-[18px] font-600 text-white mb-3">
                {f.title}
              </h3>
              <p className="text-[14px] text-white/50 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ScanDemo() {
  return (
    <section className="py-32 relative">
      <div className="max-w-[1280px] mx-auto px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          {/* Left: text */}
          <div>
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6">
              <span className="text-[12px] font-medium tracking-wide text-[#b5462f] uppercase">Sample Output</span>
            </div>
            <h2 style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[48px] font-800 text-white mb-6 leading-tight">
              A full picture,<br/>every time.
            </h2>
            <p className="text-[18px] text-white/60 leading-relaxed mb-10 max-w-[480px]">
              Every scan generates a structured report: a scored breakdown, gap analysis, present and missing keywords, and a plain-language summary for non-technical hiring managers.
            </p>
            <ul className="space-y-4">
              {[
                'Scored across 12 dimensions',
                'Keyword gap vs. job description',
                'Plain-language recommendation',
                'Exportable as PDF or JSON',
              ].map((item) => (
                <li key={item} className="flex items-center gap-4">
                  <div className="w-6 h-6 rounded-full bg-[#b5462f]/20 flex items-center justify-center text-[#b5462f] flex-shrink-0">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-[15px] text-white/80 font-medium">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: mock report card */}
          <div className="bg-[#18181b] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl shadow-black/50">
            {/* Header */}
            <div className="bg-white/5 px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 gap-4">
              <div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace' }} className="text-[10px] text-white/40 uppercase tracking-widest mb-2">
                  LevUp Report · 2024-03-14
                </div>
                <div style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[20px] font-600 text-white">
                  Sarah Chen — UX Designer
                </div>
              </div>
              <div className="sm:text-right flex sm:block items-baseline gap-2">
                <div style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[42px] font-800 text-[#b5462f] leading-none drop-shadow-[0_0_10px_rgba(181,70,47,0.4)]">
                  91
                </div>
                <div className="text-[12px] text-white/40 uppercase tracking-wider font-medium">
                  / 100
                </div>
              </div>
            </div>

            {/* Scores */}
            <div className="px-8 pt-8 pb-6 border-b border-white/5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
                {[
                  { label: 'ATS Compatibility', val: 96 },
                  { label: 'Role Fit — Senior UX', val: 88 },
                  { label: 'Keyword Coverage', val: 83 },
                  { label: 'Seniority Calibration', val: 91 },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between mb-2">
                      <span className="text-[13px] text-white/70">
                        {item.label}
                      </span>
                      <span style={{ fontFamily: 'JetBrains Mono, monospace' }} className="text-[13px] text-white">
                        {item.val}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#8f3522] to-[#b5462f] rounded-full"
                        style={{ width: `${item.val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Keywords */}
            <div className="px-8 py-6 border-b border-white/5">
              <div className="text-[11px] font-600 text-white/40 uppercase tracking-wider mb-4">
                Present Keywords
              </div>
              <div className="flex flex-wrap gap-2 mb-6">
                {KEYWORDS_PRESENT.map((k) => (
                  <span
                    key={k}
                    className="text-[12px] px-3 py-1 rounded-full bg-white/5 text-white/70 border border-white/10"
                  >
                    {k}
                  </span>
                ))}
              </div>
              <div className="text-[11px] font-600 text-white/40 uppercase tracking-wider mb-4">
                Missing Keywords
              </div>
              <div className="flex flex-wrap gap-2">
                {KEYWORDS_MISSING.map((k) => (
                  <span
                    key={k}
                    className="text-[12px] px-3 py-1 rounded-full bg-[#b5462f]/10 text-[#b5462f] border border-[#b5462f]/20"
                  >
                    + {k}
                  </span>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="px-8 py-6 bg-white/[0.02]">
              <div className="text-[11px] font-600 text-white/40 uppercase tracking-wider mb-3">
                AI Summary
              </div>
              <p className="text-[14px] text-white/60 leading-relaxed">
                Strong candidate with 6 years of product design experience across B2B SaaS. High ATS signal and well-structured narrative. Recommend for Senior UX role with note to probe strategic influence in stakeholder alignment during interview.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  return (
    <section className="py-32 bg-[#18181b]/30 border-y border-white/5">
      <div className="max-w-[1280px] mx-auto px-8">
        <div className="text-center mb-20">
          <h2 style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[48px] font-800 text-white mb-6">
            What teams are saying
          </h2>
          <p className="text-[16px] text-white/50">Trusted by talent teams at top tech companies.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="bg-white/[0.02] border border-white/10 rounded-[32px] p-10 hover:bg-white/[0.04] hover:border-white/20 transition-all duration-300">
              <div className="text-[#b5462f] text-4xl mb-6 font-serif leading-none">"</div>
              <p className="text-[15px] text-white/70 leading-relaxed mb-10">
                {t.quote}
              </p>
              <div className="flex items-center gap-4">
                <div style={{ fontFamily: 'Outfit, sans-serif' }} className="w-12 h-12 rounded-full bg-gradient-to-br from-[#18181b] to-white/10 border border-white/10 flex items-center justify-center text-white text-sm font-600 shadow-inner">
                  {t.avatar}
                </div>
                <div>
                  <div className="text-[14px] font-600 text-white">
                    {t.name}
                  </div>
                  <div className="text-[12px] text-white/40 mt-0.5">
                    {t.title}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Pricing() {
  return (
    <section className="py-32 relative">
      <div className="max-w-[1280px] mx-auto px-8">
        <div className="text-center mb-20">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6">
            <span className="text-[12px] font-medium tracking-wide text-[#b5462f] uppercase">Pricing</span>
          </div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[48px] font-800 text-white mb-4">
            Simple, transparent pricing.
          </h2>
          <p className="text-[16px] text-white/50">Scale your recruiting without scaling your costs.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-[32px] p-8 flex flex-col ${
                plan.highlight 
                  ? 'bg-gradient-to-b from-white/10 to-white/5 border border-white/20 shadow-[0_0_40px_rgba(181,70,47,0.15)]' 
                  : 'bg-white/[0.02] border border-white/10 hover:border-white/20 transition-colors'
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-gradient-to-r from-[#b5462f] to-[#8f3522] text-white text-[11px] font-600 tracking-widest uppercase rounded-full shadow-lg">
                  Most Popular
                </div>
              )}
              
              <div className="text-[16px] font-600 text-white/80 mb-6">
                {plan.name}
              </div>

              <div className="flex items-baseline gap-2 mb-2">
                <span style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[48px] font-800 text-white leading-none">
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="text-[14px] text-white/40 font-medium">
                    {plan.period}
                  </span>
                )}
              </div>

              <div style={{ fontFamily: 'JetBrains Mono, monospace' }} className="text-[12px] text-[#b5462f] mb-8">
                {plan.scans}
              </div>

              <ul className="space-y-4 mb-10 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className={`w-3 h-3 ${plan.highlight ? 'text-[#b5462f]' : 'text-white/40'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-[14px] text-white/70">
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                className={`w-full py-4 text-[14px] font-600 rounded-full transition-all duration-300 ${
                  plan.highlight
                    ? 'bg-white text-[#09090b] hover:bg-gray-200 shadow-[0_0_20px_rgba(255,255,255,0.2)]'
                    : 'bg-white/5 text-white border border-white/10 hover:bg-white/10'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CTABanner() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#18181b]/0 via-[#b5462f]/10 to-[#18181b]/0 pointer-events-none" />
      <div className="max-w-[1280px] mx-auto px-8 relative z-10 text-center">
        <h2 style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[48px] md:text-[64px] font-800 text-white mb-6">
          Ready to level up?
        </h2>
        <p className="text-[18px] text-white/60 mb-10 max-w-[500px] mx-auto">
          No credit card required. Scan your first 10 resumes free, no expiry. See the difference instantly.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button className="bg-gradient-to-r from-[#b5462f] to-[#8f3522] text-white text-[16px] font-600 px-10 py-4 rounded-full shadow-[0_0_30px_rgba(181,70,47,0.3)] hover:shadow-[0_0_40px_rgba(181,70,47,0.5)] transition-all duration-300 w-full sm:w-auto">
            Create Free Account
          </button>
          <button className="text-[15px] font-500 text-white/60 hover:text-white px-8 py-4 rounded-full transition-colors w-full sm:w-auto">
            Talk to sales →
          </button>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-[#09090b] pt-24 pb-12 border-t border-white/5">
      <div className="max-w-[1280px] mx-auto px-8">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-12 mb-16">
          <div className="col-span-2 md:col-span-2">
            <div className="flex items-center gap-3 mb-6 opacity-80">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z" fill="white" fillOpacity="0.9"/>
                </svg>
              </div>
              <span style={{ fontFamily: 'Outfit, sans-serif' }} className="text-[18px] font-700 tracking-wide text-white">
                LevUp
              </span>
            </div>
            <p className="text-[14px] text-white/40 leading-relaxed max-w-[280px]">
              AI-powered resume intelligence for talent teams who care about signal over noise.
            </p>
          </div>

          {[
            { heading: 'Product', links: ['Features', 'Pricing', 'API Docs', 'Changelog'] },
            { heading: 'Company', links: ['About', 'Blog', 'Careers', 'Press'] },
            { heading: 'Legal', links: ['Privacy', 'Terms', 'Security', 'GDPR'] },
          ].map((col) => (
            <div key={col.heading} className="col-span-1 md:col-span-1 lg:col-start-auto">
              <div className="text-[12px] font-600 text-white/80 uppercase tracking-widest mb-6">
                {col.heading}
              </div>
              <ul className="space-y-4">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-[14px] text-white/40 hover:text-white transition-colors duration-200">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-white/5 gap-4">
          <span className="text-[13px] text-white/30">
            © 2024 LevUp Inc. All rights reserved.
          </span>
          <span className="text-[13px] text-white/30 flex items-center gap-1.5">
            Crafted in San Francisco <span className="text-[#b5462f]">♥</span>
          </span>
        </div>
      </div>
    </footer>
  )
}

// ─── ROOT ────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <div className="min-h-screen text-white selection:bg-[#b5462f]/30">
      <Nav />
      <Hero />
      <HowItWorks />
      <Features />
      <ScanDemo />
      <Testimonials />
      <Pricing />
      <CTABanner />
      <Footer />
    </div>
  )
}
