'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Loader2,
  FileText,
  Star,
  CreditCard,
  ChevronRight,
  Calendar,
  Settings,
  MessageSquare,
  TrendingUp,
  CheckCircle,
  Send,
} from 'lucide-react'
import StatusBadge from '@/components/StatusBadge'
import ServiceBadge from '@/components/ServiceBadge'

interface DashboardData {
  totalRequests: number
  quotesSent: number
  quotesApproved: number
  averageRating: number
  reviewCount: number
  subscriptionStatus: string
  subscriptionEnd?: string
  recentRequests: {
    id: string
    createdAt: string
    services: string[]
    status: string
    client_city?: string
    has_quoted: boolean
  }[]
}

export default function ProviderDashboard() {
  const { data: session, status: authStatus } = useSession()
  const router = useRouter()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.push('/login')
      return
    }
    if (authStatus === 'authenticated') {
      if (session?.user?.role !== 'PROVIDER') {
        router.push('/cliente/dashboard')
        return
      }
      fetchDashboard()
    }
  }, [authStatus, session, router])

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/providers/dashboard')
      if (res.ok) {
        const d = await res.json()
        setData(d)
      }
    } catch {
      // handle error
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  const dashboard = data || {
    totalRequests: 0,
    quotesSent: 0,
    quotesApproved: 0,
    averageRating: 0,
    reviewCount: 0,
    subscriptionStatus: 'ACTIVE',
    recentRequests: [],
  }

  const subscriptionLabel = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'Ativa'
      case 'TRIAL': return 'Periodo de teste'
      case 'EXPIRED': return 'Expirada'
      case 'CANCELLED': return 'Cancelada'
      default: return status
    }
  }

  const subscriptionColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'TRIAL': return 'bg-amber-50 text-amber-700 border-amber-200'
      case 'EXPIRED':
      case 'CANCELLED': return 'bg-red-50 text-red-600 border-red-200'
      default: return 'bg-slate-50 text-slate-600 border-slate-200'
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Ola, {session?.user?.name || 'Profissional'}
          </h1>
          <p className="mt-1 text-slate-500">
            Painel do profissional
          </p>
        </div>

        {/* Stats Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <FileText className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{dashboard.totalRequests}</p>
                <p className="text-sm text-slate-500">Pedidos recebidos</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <Send className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{dashboard.quotesSent}</p>
                <p className="text-sm text-slate-500">Orcamentos enviados</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <CheckCircle className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{dashboard.quotesApproved}</p>
                <p className="text-sm text-slate-500">Aprovados</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <Star className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{dashboard.averageRating.toFixed(1)}</p>
                <p className="text-sm text-slate-500">Avaliacao media ({dashboard.reviewCount})</p>
              </div>
            </div>
          </div>
        </div>

        {/* Subscription Status */}
        <div className="mb-8 flex items-center gap-3">
          <span className="text-sm font-medium text-slate-500">Subscricao:</span>
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium ${subscriptionColor(dashboard.subscriptionStatus)}`}>
            <CreditCard className="h-3.5 w-3.5" />
            {subscriptionLabel(dashboard.subscriptionStatus)}
          </span>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Link
            href="/prestador/perfil"
            className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-200"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600">
              <Settings className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-medium text-slate-900">Gerir Perfil</span>
          </Link>
          <Link
            href="/prestador/avaliacoes"
            className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-200"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600">
              <MessageSquare className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-medium text-slate-900">Ver Avaliacoes</span>
          </Link>
          <Link
            href="/prestador/subscricao"
            className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-200"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600">
              <CreditCard className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-medium text-slate-900">Gerir Subscricao</span>
          </Link>
        </div>

        {/* Recent Requests */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Pedidos Recentes
          </h2>

          {dashboard.recentRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-16 shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100">
                <FileText className="h-7 w-7 text-slate-400" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Sem pedidos recentes
              </h3>
              <p className="mt-1 max-w-sm text-center text-sm text-slate-500">
                Os novos pedidos de orcamento aparecerao aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {dashboard.recentRequests.map((req) => (
                <Link
                  key={req.id}
                  href={`/prestador/orcamento/${req.id}`}
                  className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-200"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusBadge status={req.status} />
                      {req.has_quoted && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          <TrendingUp className="h-3 w-3" />
                          Orcamento enviado
                        </span>
                      )}
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(req.createdAt).toLocaleDateString('pt-PT')}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {req.services.map((svc) => (
                        <ServiceBadge key={svc} service={svc} />
                      ))}
                    </div>
                    {req.client_city && (
                      <p className="mt-2 text-sm text-slate-500">{req.client_city}</p>
                    )}
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
