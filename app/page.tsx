'use client'

import { SignInButton, SignUpButton, useUser } from '@clerk/nextjs'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, Clock, Monitor, CreditCard } from 'lucide-react'

export default function Home() {
  const { user, isLoaded } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (isLoaded && user) {
      router.push('/dashboard')
    }
  }, [isLoaded, user])

  return (
    <main className="min-h-screen bg-[#fcfcfd]"
      style={{
        backgroundImage: 'radial-gradient(circle, #d4d9e1 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }}
    >

      {/* Sticky Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b border-[#e8ecf1] px-6 md:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#1c2333] rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-black">FP</span>
          </div>
          <span className="font-black text-[#1e293b] text-lg tracking-tight">FieldPay</span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm text-[#64748b] font-medium">
          <a href="#features" className="hover:text-[#1e293b] transition">Features</a>
          <a href="#pricing" className="hover:text-[#1e293b] transition">Pricing</a>
          <a href="#about" className="hover:text-[#1e293b] transition">About</a>
        </div>

        <div className="flex items-center gap-3">
          <SignInButton mode="modal">
            <button className="border border-[#e8ecf1] text-[#1e293b] px-5 py-2 rounded-full text-sm font-semibold hover:bg-gray-50 transition">
              Sign In
            </button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="bg-[#1c2333] hover:bg-[#2a3347] text-white px-5 py-2 rounded-full text-sm font-semibold transition">
              Start Free
            </button>
          </SignUpButton>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-white/80 backdrop-blur-sm px-6 md:px-12 py-20 md:py-28 text-center">
        <div className="max-w-3xl mx-auto">

          <h1 className="text-4xl md:text-6xl font-black text-[#1c2333] tracking-tight leading-[1.05] mb-6">
            Get paid faster.<br />
            <span className="text-[#3b6cb4]">No paperwork.</span>
          </h1>

          <p className="text-[#64748b] text-lg md:text-xl max-w-xl mx-auto mb-10 leading-relaxed">
            Create professional invoices in 30 seconds. Share via WhatsApp or email. Collect payment on the spot with a scannable QR code.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-14">
            <SignUpButton mode="modal">
              <button className="bg-[#1c2333] hover:bg-[#2a3347] text-white px-8 py-3.5 rounded-full font-bold text-base transition">
                Try FieldPay Free
              </button>
            </SignUpButton>
            <a href="#features">
              <button className="border border-[#e8ecf1] text-[#1e293b] px-8 py-3.5 rounded-full font-bold text-base hover:bg-gray-50 transition w-full sm:w-auto">
                See How It Works
              </button>
            </a>
          </div>

          {/* Stats Card */}
          <div className="max-w-lg mx-auto bg-white rounded-2xl border border-[#e8ecf1] p-6"
            style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.05)' }}
          >
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-[#e8f5ef] border-l-4 border-[#1a7f5c] rounded-lg p-4 text-left">
                <p className="text-[#64748b] text-xs font-semibold uppercase tracking-wider mb-2">
                  Amount Collected
                </p>
                <p className="text-[#1a7f5c] text-2xl font-black">$1960</p>
              </div>
              <div className="bg-[#fef7ed] border-l-4 border-[#c2781a] rounded-lg p-4 text-left">
                <p className="text-[#64748b] text-xs font-semibold uppercase tracking-wider mb-2">
                  Amount Pending
                </p>
                <p className="text-[#c2781a] text-2xl font-black">$455.60</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-[#e8ecf1] rounded-full overflow-hidden mb-2">
              <div className="h-full rounded-full bg-gradient-to-r from-[#1a7f5c] to-[#22c55e]" style={{ width: '75%' }} />
            </div>
            <p className="text-[#64748b] text-xs text-center">
              75% collected · 25% pending
            </p>
          </div>

        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 md:px-12 py-20">
        <div className="max-w-5xl mx-auto">

          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-[#1c2333] tracking-tight mb-4">
              Everything you need to get paid
            </h2>
            <p className="text-[#64748b] text-lg max-w-xl mx-auto">
              Built specifically for field service professionals who need to invoice fast and get paid faster.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: CheckCircle,
                color: '#1a7f5c',
                bg: '#e8f5ef',
                title: '30 Second Invoices',
                desc: 'Create a professional invoice on the job site in under 30 seconds.'
              },
              {
                icon: Clock,
                color: '#c2781a',
                bg: '#fef7ed',
                title: 'Track Payments',
                desc: 'See exactly what is pending and what has been collected at a glance.'
              },
              {
                icon: Monitor,
                color: '#3b6cb4',
                bg: '#eff4ff',
                title: 'Share Anywhere',
                desc: 'Send invoices via WhatsApp or email directly from your phone.'
              },
              {
                icon: CreditCard,
                color: '#7c3aed',
                bg: '#f5f3ff',
                title: 'Scan to Pay',
                desc: 'Generate a QR code so customers can pay instantly on the spot.'
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-xl border border-[#e8ecf1] p-5 hover:shadow-md transition-shadow"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: feature.bg }}
                >
                  <feature.icon size={20} color={feature.color} />
                </div>
                <h3 className="font-bold text-[#1e293b] mb-2">{feature.title}</h3>
                <p className="text-[#64748b] text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* CTA Banner */}
      <section className="px-6 md:px-12 py-16">
        <div className="max-w-4xl mx-auto bg-[#1c2333] rounded-2xl px-8 py-12 text-center">
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">
            Ready to get paid faster?
          </h2>
          <p className="text-gray-400 text-lg mb-8 max-w-md mx-auto">
            Join field service professionals who invoice smarter with FieldPay.
          </p>
          <SignUpButton mode="modal">
            <button className="bg-white hover:bg-gray-100 text-[#1c2333] px-8 py-3.5 rounded-full font-bold text-base transition">
              Start for Free
            </button>
          </SignUpButton>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-[#e8ecf1] px-6 md:px-12 py-8">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[#64748b] text-sm">
            2026 FieldPay. Built for field service professionals.
          </p>
          <div className="flex items-center gap-6 text-sm text-[#64748b]">
            <a href="#" className="hover:text-[#1e293b] transition">Privacy</a>
            <a href="#" className="hover:text-[#1e293b] transition">Terms</a>
            <a href="#" className="hover:text-[#1e293b] transition">Support</a>
          </div>
        </div>
      </footer>

    </main>
  )
}