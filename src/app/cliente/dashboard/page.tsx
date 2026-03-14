'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Loader2,
  FileText,
  ArrowRight,
  Calendar,
  ClipboardList,
  CheckCircle,
  MessageSquare,
} from 'lucide-react'
import StatusBadge from '@/components/StatusBadge'
import ServiceBadge from '@/components/ServiceBadge'

interface QuoteRequest {
  id: string
  createdAt: string
  items: string
  status: string
  quotes: { id: string }[]
}

export default function ClientDashboard() {
  const { data: session, status: authStatus } = useSession()
  const router = useRouter()
  const [requests, setRequests] = useState<QuoteRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.push('/login')
      return
    }

    if (authStatus === 'authenticated') {
      fetchRequests()
    }
  }, [authStatus, router])

  const fetchRequests = async () => {
    try {
      const res = await fetch('/api/quote-requests')
      if (res.ok) {
        const data = await res.json()
        setRequests(data.requests || data || [])
      }
    } catch {
      // handle error
    } finally {
      setLoading(false)
    }
  }

  if (authStatus === 'loading' || (authStatus === 'authenticated' && loading)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  const totalQuotes = requests.reduce((sum, r) => sum + (r.quotes?.length || 0), 0)
  const approvedCount = requests.filter((r) => r.status === 'APPROVED' || r.status === 'COMPLETED').length

  // Helper to extract service types from items JSON
  const getServices = (items: string): string[] => {
    try {
      const parsed = JSON.parse(items)
      return Array.isArray(parsed) ? parsed.map((i: { serviceType?: string }) => i.serviceType).filter((s: string | undefined): s is string => !!s) : []
    } catch {
      return []
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Ola, {session?.user?.name || 'Cliente'}
          </h1>
          <p className="mt-1 text-slate-500">
            Gerencie os seus pedidos de orcamento e acompanhe o estado de cada um.
          </p>
        </div>

        {/* Stats Row */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <ClipboardList className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{requests.length}</p>
                <p className="text-sm text-slate-500">Pedidos</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <MessageSquare className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{totalQuotes}</p>
                <p className="text-sm text-slate-500">Orcamentos recebidos</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <CheckCircle className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{approvedCount}</p>
                <p className="text-sm text-slate-500">Aprovados</p>
              </div>
            </div>
          </div>
        </div>

        {/* Requests List */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Os meus pedidos
          </h2>

          {requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-16 shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100">
                <FileText className="h-7 w-7 text-slate-400" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Sem pedidos ainda
              </h3>
              <p className="mt-1 max-w-sm text-center text-sm text-slate-500">
                Comece por procurar profissionais qualificados para cuidar do seu espaco.
              </p>
              <Link
                href="/"
                className="mt-5 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
              >
                Encontrar Profissionais
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((req) => (
                <Link
                  key={req.id}
                  href={`/cliente/pedido/${req.id}`}
                  className="group flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-200"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusBadge status={req.status} />
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(req.createdAt).toLocaleDateString('pt-PT')}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {getServices(req.items).map((svc) => (
                        <ServiceBadge key={svc} service={svc} />
                      ))}
                    </div>
                    <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-500">
                      <FileText className="h-3.5 w-3.5" />
                      {req.quotes?.length || 0} orcamento(s) recebido(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="hidden text-sm font-medium text-emerald-600 opacity-0 transition-opacity group-hover:opacity-100 sm:inline">
                      Ver detalhes
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
