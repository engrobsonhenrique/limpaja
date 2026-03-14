'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  Loader2,
  ArrowLeft,
  Check,
  X,
  Phone,
  Mail,
  MapPin,
  Globe,
  Calendar,
  Clock,
  FileText,
} from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import StatusBadge from '@/components/StatusBadge'
import ServiceBadge from '@/components/ServiceBadge'
import StarRating from '@/components/StarRating'

interface QuoteLineItem {
  description: string
  amount: number
}

interface Quote {
  id: string
  provider_name: string
  provider_id: string
  provider_rating: number
  provider_photo?: string
  total_amount: number
  estimated_days: number
  validity_days: number
  notes?: string
  status: string
  line_items: QuoteLineItem[]
  created_at: string
  provider_phone?: string
  provider_email?: string
  provider_address?: string
  provider_website?: string
}

interface QuoteRequestDetail {
  id: string
  created_at: string
  services: string[]
  status: string
  service_details?: Record<string, Record<string, string>>
  notes?: string
  quotes: Quote[]
}

export default function QuoteRequestDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { status: authStatus } = useSession()
  const [request, setRequest] = useState<QuoteRequestDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.push('/login')
      return
    }
    if (authStatus === 'authenticated') {
      fetchRequest()
    }
  }, [authStatus, router])

  const fetchRequest = async () => {
    try {
      const res = await fetch(`/api/quote-requests/${params.id}`)
      if (res.ok) {
        const data = await res.json()
        setRequest(data)
      }
    } catch {
      // handle error
    } finally {
      setLoading(false)
    }
  }

  const handleQuoteAction = async (quoteId: string, action: 'approve' | 'reject') => {
    setActionLoading(quoteId)
    try {
      const res = await fetch(`/api/quotes/${quoteId}/${action}`, {
        method: 'POST',
      })
      if (res.ok) {
        toast.success(
          action === 'approve'
            ? 'Orcamento aprovado! Os dados de contacto do profissional estao agora disponiveis.'
            : 'Orcamento recusado.'
        )
        fetchRequest()
      } else {
        toast.error('Ocorreu um erro. Tente novamente.')
      }
    } catch {
      toast.error('Ocorreu um erro. Tente novamente.')
    } finally {
      setActionLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (!request) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <h2 className="text-lg font-semibold text-slate-900">
          Pedido nao encontrado
        </h2>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/cliente/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar aos pedidos
        </Link>

        {/* Request Header */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <h1 className="text-2xl font-bold text-slate-900">Pedido de Orcamento</h1>
          <StatusBadge status={request.status} size="md" />
        </div>

        <p className="mb-6 flex items-center gap-2 text-sm text-slate-400">
          <Calendar className="h-4 w-4" />
          Criado em {new Date(request.created_at).toLocaleDateString('pt-PT')}
        </p>

        {/* Services Card */}
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="mb-3 text-sm font-medium text-slate-700">Servicos solicitados</p>
          <div className="flex flex-wrap gap-2">
            {request.services.map((svc) => (
              <ServiceBadge key={svc} service={svc} size="md" />
            ))}
          </div>
          {request.notes && (
            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <p className="text-sm italic text-slate-500">{request.notes}</p>
            </div>
          )}
        </div>

        {/* Quotes Section */}
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Orcamentos recebidos ({request.quotes.length})
        </h2>

        {request.quotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-16 shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100">
              <FileText className="h-7 w-7 text-slate-400" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              Sem orcamentos ainda
            </h3>
            <p className="mt-1 max-w-sm text-center text-sm text-slate-500">
              Os profissionais estao a preparar os orcamentos. Sera notificado quando os receberem.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {request.quotes.map((quote) => (
              <div
                key={quote.id}
                className={`rounded-2xl border bg-white p-6 shadow-sm transition-all ${
                  quote.status === 'APPROVED'
                    ? 'border-emerald-300 ring-1 ring-emerald-100'
                    : 'border-gray-200'
                }`}
              >
                {/* Provider Info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                      {quote.provider_photo ? (
                        <img
                          src={quote.provider_photo}
                          alt={quote.provider_name}
                          className="h-full w-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-base font-semibold text-emerald-600">
                          {quote.provider_name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div>
                      <Link
                        href={`/profissional/${quote.provider_id}`}
                        className="font-semibold text-slate-900 transition-colors hover:text-emerald-600"
                      >
                        {quote.provider_name}
                      </Link>
                      <StarRating rating={quote.provider_rating} size={14} showValue />
                    </div>
                  </div>
                  <StatusBadge status={quote.status} />
                </div>

                {/* Line Items */}
                <div className="mt-5 space-y-0">
                  {quote.line_items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between border-b border-gray-100 py-3"
                    >
                      <span className="text-sm text-slate-700">{item.description}</span>
                      <span className="text-sm font-medium text-slate-900">
                        {item.amount.toFixed(2)} &euro;
                      </span>
                    </div>
                  ))}

                  {/* Total */}
                  <div className="flex items-center justify-between border-t-2 border-gray-200 pt-3 mt-1">
                    <span className="font-semibold text-slate-900">Total</span>
                    <span className="text-xl font-bold text-slate-900">
                      {quote.total_amount.toFixed(2)} &euro;
                    </span>
                  </div>
                </div>

                {/* Notes */}
                {quote.notes && (
                  <p className="mt-4 text-sm italic text-slate-500">
                    &ldquo;{quote.notes}&rdquo;
                  </p>
                )}

                {/* Meta */}
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Validade: {quote.validity_days} dias
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Prazo estimado: {quote.estimated_days} dia(s)
                  </span>
                </div>

                {/* Action Buttons */}
                {(quote.status === 'SENT' || quote.status === 'PENDING') && (
                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => handleQuoteAction(quote.id, 'approve')}
                      disabled={actionLoading === quote.id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {actionLoading === quote.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="h-4 w-4" />
                      )}
                      Aprovar Orcamento
                    </button>
                    <button
                      onClick={() => handleQuoteAction(quote.id, 'reject')}
                      disabled={actionLoading === quote.id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                    >
                      <X className="h-4 w-4" />
                      Recusar
                    </button>
                  </div>
                )}

                {/* Approved - Contact Details */}
                {quote.status === 'APPROVED' && (
                  <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                    <h4 className="mb-4 text-sm font-semibold text-slate-900">
                      Dados de contacto do profissional
                    </h4>
                    <div className="space-y-3">
                      {quote.provider_phone && (
                        <div className="flex items-center gap-3 text-sm text-slate-700">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                            <Phone className="h-4 w-4 text-emerald-600" />
                          </div>
                          <a href={`tel:${quote.provider_phone}`} className="hover:text-emerald-600 hover:underline">
                            {quote.provider_phone}
                          </a>
                        </div>
                      )}
                      {quote.provider_email && (
                        <div className="flex items-center gap-3 text-sm text-slate-700">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                            <Mail className="h-4 w-4 text-emerald-600" />
                          </div>
                          <a href={`mailto:${quote.provider_email}`} className="hover:text-emerald-600 hover:underline">
                            {quote.provider_email}
                          </a>
                        </div>
                      )}
                      {quote.provider_address && (
                        <div className="flex items-center gap-3 text-sm text-slate-700">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                            <MapPin className="h-4 w-4 text-emerald-600" />
                          </div>
                          {quote.provider_address}
                        </div>
                      )}
                      {quote.provider_website && (
                        <div className="flex items-center gap-3 text-sm text-slate-700">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                            <Globe className="h-4 w-4 text-emerald-600" />
                          </div>
                          <a
                            href={quote.provider_website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-emerald-600 hover:underline"
                          >
                            {quote.provider_website}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
