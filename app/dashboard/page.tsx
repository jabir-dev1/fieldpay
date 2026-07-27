'use client'

import { useUser, UserButton } from '@clerk/nextjs'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../lib/supabase'
import Link from 'next/link'
import { useAuth } from '@clerk/nextjs'
import { createAuthClient } from '../lib/supabase'
import {
  LayoutDashboard,
  Menu,
  X,
  Plus
} from 'lucide-react'

export default function Dashboard() {
  const { user, isLoaded } = useUser()
  const {getToken} = useAuth()
  const router = useRouter()
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    if (isLoaded && !user) router.push('/')
    if (isLoaded && user) fetchInvoices()
  }, [isLoaded, user])

 const fetchInvoices = async () => {
  const token = await getToken({ template: 'supabase' })
  const authClient = createAuthClient(token)
  
  const { data } = await authClient
    .from('invoices')
    .select('*')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  setInvoices(data || [])
  setLoading(false)
}

 const markAsPaid = async (id: number, e: React.MouseEvent) => {
  e.preventDefault()
  e.stopPropagation()
  
  const token = await getToken({ template: 'supabase' })
  const authClient = createAuthClient(token)
  
  await authClient
    .from('invoices')
    .update({ status: 'paid' })
    .eq('id', id)
    .eq('user_id', user?.id) // Security: ensure user owns this invoice
  
  setInvoices(invoices.map(inv =>
    inv.id === id ? { ...inv, status: 'paid' } : inv
  ))
}

  if (!isLoaded || !user) return (
    <main className="min-h-screen bg-[#f2f4f7] flex items-center justify-center">
      <p className="text-[#64748b]">Loading...</p>
    </main>
  )

  const getTotal = (status: string) =>
    invoices
      .filter(i => i.status === status)
      .reduce((sum, i) => sum + Number(i.amount) + Number(i.tax_rate || 0), 0)

  const totalPaid = getTotal('paid')
  const totalPending = invoices
    .filter(i => i.status === 'pending')
    .reduce((sum, i) => sum + Number(i.amount) + Number(i.tax_rate || 0), 0)
  const grandTotal = totalPaid + totalPending
  const collectedPct = grandTotal > 0 ? Math.round((totalPaid / grandTotal) * 100) : 0
  const pendingPct = 100 - collectedPct

  const filteredInvoices = filter === 'All'
    ? invoices
    : invoices.filter(i =>
        filter === 'Paid' ? i.status === 'paid' : i.status === 'pending'
      )

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', active: true },
  ]

  return (
    <div className="flex min-h-screen bg-[#f2f4f7]" style={{ fontFamily: 'Arial, Helvetica Neue, Helvetica, sans-serif' }}>

      {/* Sidebar Overlay Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-[240px] bg-[#1c2333] z-30 transform transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } md:translate-x-0`}>

        {/* Logo */}
        <div className="px-6 py-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-black">FP</span>
            </div>
            <span className="text-white font-black text-lg">FieldPay</span>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition ${
                item.active
                  ? 'bg-white/15 text-white'
                  : 'text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <item.icon size={18} />
              <span className="text-sm font-medium">{item.label}</span>
            </div>
          ))}
        </nav>

       {/* User at bottom */}
<div className="absolute bottom-6 left-0 right-0 px-4">
  <div className="bg-white/10 rounded-xl p-3 flex items-center gap-3">
    <UserButton
      appearance={{
        elements: {
          avatarBox: 'w-9 h-9'
        }
      }}
    />
        <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-semibold truncate">
              {user.firstName || 'Account'}
            </p>
            <p className="text-gray-400 text-xs truncate">
              {user.emailAddresses[0]?.emailAddress}
            </p>
          </div>
        </div>
      </div>

      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-[240px] pb-24">

        {/* Top Bar */}
        <div className="sticky top-0 z-10 bg-[#f2f4f7] border-b border-[#e8ecf1] px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
           <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden flex items-center justify-center w-10 h-10 bg-[#1c2333] rounded-lg transition"
          >
            {sidebarOpen
              ? <X size={20} color="white" />
              : <Menu size={20} color="white" />
            }
           </button>
            <h1 className="text-[#1e293b] font-black text-xl">Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden md:block text-xs text-[#64748b]">
              {invoices.length} invoices
            </span>
          </div>
        </div>

        <div className="px-5 py-6 max-w-5xl mx-auto">

          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">

            {/* Collected */}
            <div className="bg-white rounded-xl border-l-4 border-[#1a7f5c] p-5"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <p className="text-[#64748b] text-xs font-semibold uppercase tracking-wider mb-3">
                Amount Collected
              </p>
              <p className="text-[#1a7f5c] text-3xl font-black">
                ${totalPaid.toFixed(2)}
              </p>
              <p className="text-[#64748b] text-xs mt-2">
                {invoices.filter(i => i.status === 'paid').length} invoices paid
              </p>
            </div>

            {/* Pending */}
            <div className="bg-white rounded-xl border-l-4 border-[#b91c1c] p-5"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <p className="text-[#64748b] text-xs font-semibold uppercase tracking-wider mb-3">
                Amount Pending
              </p>
              <p className="text-[#b91c1c] text-3xl font-black">
                ${totalPending.toFixed(2)}
              </p>
              <p className="text-[#64748b] text-xs mt-2">
                {invoices.filter(i => i.status === 'pending').length} invoices awaiting payment
              </p>
            </div>

          </div>

          {/* Progress Bar */}
          <div className="bg-white rounded-xl p-5 mb-6"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[#1e293b] font-bold text-sm">Collection Progress</p>
              <div className="flex items-center gap-4 text-xs text-[#64748b]">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#1a7f5c] inline-block" />
                  Collected {collectedPct}%
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#b91c1c] inline-block" />
                  Pending {pendingPct}%
                </span>
              </div>
            </div>
           <div className="w-full h-3 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-[#1a7f5c] transition-all duration-500"
              style={{ width: `${collectedPct}%` }}
            />
            <div
              className="h-full bg-[#b91c1c] transition-all duration-500"
              style={{ width: `${pendingPct}%` }}
            />
          </div>
          </div>

          {/* Invoice List */}
          <div className="bg-white rounded-xl border border-[#e8ecf1]"
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>

            {/* Table Header */}
            <div className="px-5 py-4 border-b border-[#e8ecf1] flex items-center justify-between">
              <h2 className="text-[#1e293b] font-bold">Recent Invoices</h2>

              {/* Filter Pills */}
              <div className="flex items-center gap-2">
                {['All', 'Paid', 'Pending'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`text-xs px-3 py-1.5 rounded-full font-semibold transition ${
                      filter === f
                        ? 'bg-[#1c2333] text-white'
                        : 'bg-[#f2f4f7] text-[#64748b] hover:bg-[#e8ecf1]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Table */}
            {loading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-14 bg-[#f2f4f7] rounded-lg animate-pulse" />
                ))}
              </div>
            ) : filteredInvoices.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-[#64748b] font-medium mb-1">No invoices found</p>
                <p className="text-[#64748b] text-sm">Create your first invoice below</p>
              </div>
            ) : (
              <>
                {/* Column Headers */}
                <div className="hidden md:grid grid-cols-5 px-5 py-3 border-b border-[#e8ecf1] text-xs font-semibold text-[#64748b] uppercase tracking-wider">
                  <span>Invoice</span>
                  <span>Client</span>
                  <span>Amount</span>
                  <span>Date</span>
                  <span>Status</span>
                </div>

                {/* Rows */}
               <div>
                {filteredInvoices.map((invoice, index) => (
                  <Link href={`/invoice/${invoice.id}`} key={invoice.id}>
                    <div
                      className="grid grid-cols-2 md:grid-cols-5 px-5 py-4 hover:bg-[#f8fafc] transition cursor-pointer items-center gap-2"
                      style={{
                        borderBottom: index < filteredInvoices.length - 1
                          ? '2px solid #d1d5db'
                          : 'none'
                      }}
      >

                        {/* Invoice # */}
                        <span className="text-[#3b6cb4] text-sm font-bold">
                          #{invoice.invoice_number || invoice.id}
                        </span>

                        {/* Client */}
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-[#eff4ff] flex items-center justify-center shrink-0">
                            <span className="text-[#3b6cb4] text-xs font-black">
                              {invoice.customer_name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <span className="text-[#1e293b] text-sm font-medium truncate">
                            {invoice.customer_name}
                          </span>
                        </div>

                        {/* Amount */}
                        <span className="text-[#1e293b] text-sm font-bold hidden md:block">
                          ${(Number(invoice.amount) + Number(invoice.tax_rate || 0)).toFixed(2)}
                        </span>

                        {/* Date */}
                        <span className="text-[#64748b] text-xs hidden md:block">
                          {new Date(invoice.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>

                        {/* Status */}
                        <div className="flex items-center gap-2 justify-end md:justify-start">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                            invoice.status === 'paid'
                              ? 'bg-[#e8f5ef] text-[#1a7f5c]'
                              : 'bg-red-50 text-[#b91c1c]'
                          }`}>
                            {invoice.status === 'paid' ? 'Paid' : 'Pending'}
                          </span>
                          {invoice.status === 'pending' && (
                            <button
                              onClick={(e) => markAsPaid(invoice.id, e)}
                              className="hidden md:block text-xs text-[#1a7f5c] font-semibold hover:underline"
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>

                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Sticky New Invoice Button */}
      <div className="fixed bottom-6 right-6 z-10">
        <Link href="/new-invoice">
          <button className="flex items-center gap-2 bg-[#1c2333] hover:bg-[#2a3347] text-white px-6 py-3.5 rounded-full font-bold text-sm shadow-lg transition">
            <Plus size={18} />
            New Invoice
          </button>
        </Link>
      </div>

    </div>
  )
}