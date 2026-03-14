'use client'

import { useState } from 'react'
import { useSession, signIn } from 'next-auth/react'
import { X, Send, Loader2, Building2, LogIn } from 'lucide-react'
import toast from 'react-hot-toast'

interface Provider {
  id: string
  companyName: string
}

interface QuoteRequestModalProps {
  isOpen: boolean
  onClose: () => void
  selectedProviders: Provider[]
  services: string[]
  serviceDetails?: Record<string, unknown>
  pendingForm?: PendingQuoteData['form'] | null
}

const STORAGE_KEY = 'limpaja_pending_quote'

export interface PendingQuoteData {
  providers: Provider[]
  services: string[]
  form: {
    address: string
    postalCode: string
    city: string
    notes: string
  }
}

export function getPendingQuote(): PendingQuoteData | null {
  try {
    const data = sessionStorage.getItem(STORAGE_KEY)
    if (data) {
      sessionStorage.removeItem(STORAGE_KEY)
      return JSON.parse(data)
    }
  } catch {
    // sessionStorage unavailable
  }
  return null
}

export default function QuoteRequestModal({
  isOpen,
  onClose,
  selectedProviders,
  services,
  pendingForm,
}: QuoteRequestModalProps) {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    address: pendingForm?.address || '',
    postalCode: pendingForm?.postalCode || '',
    city: pendingForm?.city || '',
    notes: pendingForm?.notes || '',
  })

  if (!isOpen) return null

  const submitQuoteRequest = async () => {
    setLoading(true)
    try {
      const items = JSON.stringify(
        services.map((serviceType) => ({ serviceType }))
      )

      const res = await fetch('/api/quote-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerIds: selectedProviders.map((p) => p.id),
          address: form.address,
          postalCode: form.postalCode,
          city: form.city,
          district: '',
          items,
        }),
      })

      if (!res.ok) throw new Error('Erro ao enviar pedido')

      toast.success('Pedido de orcamento enviado com sucesso!')
      onClose()
    } catch {
      toast.error('Ocorreu um erro. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!session?.user) {
      // Save form data to sessionStorage and redirect to login
      const pendingData: PendingQuoteData = {
        providers: selectedProviders,
        services,
        form,
      }
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pendingData))
      } catch {
        // sessionStorage unavailable
      }
      signIn('kinde', { callbackUrl: window.location.href + (window.location.href.includes('?') ? '&' : '?') + 'resumeQuote=true' })
      return
    }

    await submitQuoteRequest()
  }

  const inputClasses =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="animate-slide-up w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Solicitar Orcamento
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-gray-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5">
          {/* Selected Providers */}
          <div className="mb-6">
            <p className="mb-3 text-sm font-medium text-slate-600">
              Profissionais selecionados ({selectedProviders.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedProviders.map((p) => (
                <span
                  key={p.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  {p.companyName}
                </span>
              ))}
            </div>
          </div>

          {/* Address fields */}
          <div className="mb-5 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Morada *
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputClasses}
                placeholder="Rua, numero, andar..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Codigo Postal *
                </label>
                <input
                  type="text"
                  required
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  className={inputClasses}
                  placeholder="1000-001"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Cidade *
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className={inputClasses}
                  placeholder="Lisboa"
                />
              </div>
            </div>
          </div>

          {/* Login notice (shown when not logged in) */}
          {!session?.user && (
            <div className="mb-5 flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 p-4">
              <LogIn className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <p className="text-sm text-amber-800">
                Ao enviar o pedido, sera redirecionado para iniciar sessao. Os seus dados serao guardados automaticamente.
              </p>
            </div>
          )}

          {/* Notes */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Notas adicionais
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
              className={`${inputClasses} resize-none`}
              placeholder="Descreva detalhes adicionais sobre o servico pretendido..."
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-all duration-200 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : session?.user ? (
                <Send className="h-4 w-4" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              {loading ? 'A enviar...' : session?.user ? 'Enviar Pedido' : 'Iniciar Sessao e Enviar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
