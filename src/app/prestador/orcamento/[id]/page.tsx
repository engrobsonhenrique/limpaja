'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import {
  Loader2,
  ArrowLeft,
  Plus,
  Trash2,
  Send,
  Calendar,
  Truck,
} from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import ServiceBadge from '@/components/ServiceBadge'

interface RequestItem {
  service: string
  details?: Record<string, string>
}

interface QuoteRequest {
  id: string
  created_at: string
  services: string[]
  items: RequestItem[]
  client_city?: string
  notes?: string
}

interface LineItem {
  description: string
  amount: string
}

export default function QuoteCalculatorPage() {
  const params = useParams()
  const router = useRouter()
  const { status: authStatus } = useSession()
  const [request, setRequest] = useState<QuoteRequest | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [lineItems, setLineItems] = useState<LineItem[]>([])
  const [travelCost, setTravelCost] = useState('')
  const [extraItems, setExtraItems] = useState<LineItem[]>([])
  const [notes, setNotes] = useState('')
  const [estimatedDays, setEstimatedDays] = useState('')
  const [validityDays, setValidityDays] = useState('15')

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
        const items = (data.services || []).map((svc: string) => ({
          description: getServiceLabel(svc),
          amount: '',
        }))
        setLineItems(items)
      }
    } catch {
      // handle error
    } finally {
      setLoading(false)
    }
  }

  const getServiceLabel = (svc: string): string => {
    const labels: Record<string, string> = {
      SOFA_CLEANING: 'Limpeza de Sofa',
      CARPET_CLEANING: 'Limpeza de Tapete',
      SOFA_WATERPROOFING: 'Impermeabilizacao de Sofa',
      CARPET_WATERPROOFING: 'Impermeabilizacao de Tapete',
      CHAIR_CLEANING: 'Limpeza de Cadeiras/Poltronas',
      MATTRESS_CLEANING: 'Limpeza de Colchao',
    }
    return labels[svc] || svc
  }

  const updateLineItem = (index: number, field: keyof LineItem, value: string) => {
    setLineItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    )
  }

  const addExtraItem = () => {
    setExtraItems((prev) => [...prev, { description: '', amount: '' }])
  }

  const updateExtraItem = (index: number, field: keyof LineItem, value: string) => {
    setExtraItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    )
  }

  const removeExtraItem = (index: number) => {
    setExtraItems((prev) => prev.filter((_, i) => i !== index))
  }

  const total = () => {
    let sum = 0
    lineItems.forEach((item) => {
      sum += parseFloat(item.amount) || 0
    })
    extraItems.forEach((item) => {
      sum += parseFloat(item.amount) || 0
    })
    sum += parseFloat(travelCost) || 0
    return sum
  }

  const handleSubmit = async () => {
    const hasEmptyPrices = lineItems.some((item) => !item.amount || parseFloat(item.amount) <= 0)
    if (hasEmptyPrices) {
      toast.error('Preencha todos os valores dos servicos.')
      return
    }
    if (!estimatedDays) {
      toast.error('Indique o prazo estimado.')
      return
    }

    setSubmitting(true)
    try {
      const allItems = [
        ...lineItems.map((item) => ({
          description: item.description,
          amount: parseFloat(item.amount),
        })),
        ...extraItems
          .filter((item) => item.description && item.amount)
          .map((item) => ({
            description: item.description,
            amount: parseFloat(item.amount),
          })),
      ]

      if (parseFloat(travelCost) > 0) {
        allItems.push({
          description: 'Deslocacao',
          amount: parseFloat(travelCost),
        })
      }

      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteRequestId: params.id,
          lineItems: allItems,
          totalAmount: total(),
          estimatedDays: parseInt(estimatedDays),
          validityDays: parseInt(validityDays),
          notes,
        }),
      })

      if (res.ok) {
        toast.success('Orcamento enviado com sucesso!')
        router.push('/prestador/dashboard')
      } else {
        const data = await res.json()
        toast.error(data.error || 'Erro ao enviar orcamento.')
      }
    } catch {
      toast.error('Ocorreu um erro. Tente novamente.')
    } finally {
      setSubmitting(false)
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
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/prestador/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao painel
        </Link>

        {/* Header */}
        <h1 className="mb-8 text-2xl font-bold text-slate-900">Criar Orcamento</h1>

        {/* Client Request Card */}
        <div className="mb-8 rounded-2xl bg-slate-50 p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-slate-700">Pedido de:</span>
            <span className="flex items-center gap-1.5 text-sm text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(request.created_at).toLocaleDateString('pt-PT')}
            </span>
            {request.client_city && (
              <span className="text-sm text-slate-400">- {request.client_city}</span>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {request.services.map((svc) => (
              <ServiceBadge key={svc} service={svc} />
            ))}
          </div>
          {request.notes && (
            <p className="mt-4 text-sm italic text-slate-500">
              &ldquo;{request.notes}&rdquo;
            </p>
          )}
        </div>

        {/* Quote Form */}
        <div className="space-y-6">
          {/* Service Line Items */}
          <div>
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              Itens do Servico
            </h2>
            <div className="space-y-3">
              {lineItems.map((item, idx) => (
                <div key={idx} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateLineItem(idx, 'description', e.target.value)}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                    <div className="relative w-full sm:w-32">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                        &euro;
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.amount}
                        onChange={(e) => updateLineItem(idx, 'amount', e.target.value)}
                        placeholder="0.00"
                        className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-8 pr-4 text-right text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Travel Cost */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Truck className="h-4 w-4 text-emerald-600" />
              Custo de deslocacao
            </label>
            <div className="relative w-full sm:w-48">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                &euro;
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={travelCost}
                onChange={(e) => setTravelCost(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-8 pr-4 text-right text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {/* Extra Items */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Itens adicionais
              </h3>
              <button
                type="button"
                onClick={addExtraItem}
                className="flex items-center gap-1.5 rounded-xl border border-gray-200 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar item
              </button>
            </div>
            {extraItems.length > 0 && (
              <div className="space-y-3">
                {extraItems.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        updateExtraItem(idx, 'description', e.target.value)
                      }
                      placeholder="Descricao"
                      className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                    <div className="relative w-28">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                        &euro;
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.amount}
                        onChange={(e) =>
                          updateExtraItem(idx, 'amount', e.target.value)
                        }
                        placeholder="0.00"
                        className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-7 pr-3 text-right text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                    <button
                      onClick={() => removeExtraItem(idx)}
                      className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Total */}
          <div className="rounded-2xl bg-emerald-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold text-slate-900">Total</span>
              <span className="text-2xl font-bold text-slate-900">
                &euro;{total().toFixed(2)}
              </span>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Notas para o cliente
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Informacoes adicionais sobre o servico, condicoes, etc."
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {/* Estimated Days & Validity */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Prazo estimado (dias) *
              </label>
              <input
                type="number"
                min="1"
                value={estimatedDays}
                onChange={(e) => setEstimatedDays(e.target.value)}
                placeholder="Ex: 3"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Validade do orcamento
              </label>
              <select
                value={validityDays}
                onChange={(e) => setValidityDays(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="7">7 dias</option>
                <option value="15">15 dias</option>
                <option value="30">30 dias</option>
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-base font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
            {submitting ? 'A enviar...' : 'Enviar Orcamento'}
          </button>
        </div>
      </div>
    </div>
  )
}
