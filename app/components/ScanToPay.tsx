'use client'

import { useState } from 'react'
import { QRCodeSVG as QRCode } from 'qrcode.react'
import { buildPaymentUrl } from '@/app/lib/paymentUrl'

interface ScanToPayProps {
  basePaymentLink: string
  total: number
  customerName: string
}

export default function ScanToPay({ basePaymentLink, total, customerName }: ScanToPayProps) {
  const [copied, setCopied] = useState(false)

  const paymentUrl = buildPaymentUrl(basePaymentLink, total)

  const copyLink = () => {
    navigator.clipboard.writeText(paymentUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!basePaymentLink) return null

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

      {/* Card Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-4">
        <p className="text-blue-100 text-xs font-medium uppercase tracking-wider">
          Payment Request
        </p>
        <p className="text-white font-bold text-lg mt-0.5">
          {customerName}
        </p>
      </div>

      {/* QR Code Area */}
      <div className="p-6 flex flex-col items-center">

        {/* Premium iOS Wallet Style Card */}
        <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100 mb-6">
          <QRCode
            value={paymentUrl}
            size={220}
            level="H"
            includeMargin={false}
          />
        </div>

        {/* Scan instruction */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-xs">📷</span>
          </div>
          <p className="text-gray-500 text-sm">
            Point phone camera at QR code to pay
          </p>
        </div>

        {/* Total Amount */}
        <div className="text-center mb-6">
          <p className="text-gray-400 text-xs uppercase tracking-widest mb-1">
            Total Due
          </p>
          <p className="text-5xl font-extrabold text-gray-900 tracking-tight">
            ${total.toFixed(2)}
          </p>
        </div>

        {/* Divider */}
        <div className="w-full border-t border-gray-100 mb-6" />

        {/* Payment URL Preview */}
        <div className="w-full bg-gray-50 rounded-xl px-4 py-3 mb-4">
          <p className="text-xs text-gray-400 mb-1">Payment Link</p>
          <p className="text-xs text-blue-600 font-mono break-all">{paymentUrl}</p>
        </div>

        {/* Copy Link Button */}
        <button
          onClick={copyLink}
          className={`w-full py-3 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 ${
            copied
              ? 'bg-green-500 text-white'
              : 'bg-gray-900 hover:bg-gray-800 text-white'
          }`}
        >
          {copied ? '✓ Copied!' : '📋 Copy Link to Send via Text'}
        </button>

        <p className="text-xs text-gray-400 mt-3 text-center">
          Send this link if customer isn't nearby
        </p>

      </div>
    </div>
  )
}