'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import {
  MapPin,
  Loader2,
  Send,
  Star,
  MessageCircle,
} from 'lucide-react'
import StarRating from '@/components/StarRating'
import ServiceBadge from '@/components/ServiceBadge'
import QuoteRequestModal, { getPendingQuote, type PendingQuoteData } from '@/components/QuoteRequestModal'

interface Review {
  id: string
  rating: number
  comment: string
  createdAt: string
  customer?: {
    user?: {
      name?: string
    }
  }
}

interface ProviderService {
  id: string
  serviceType: string
  details?: string
}

interface ProviderProfile {
  id: string
  companyName: string
  profilePhotoUrl?: string
  bio?: string
  averageRating: number
  totalReviews: number
  address: string
  services: ProviderService[]
  reviews: Review[]
}

export default function ProviderProfilePage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const [provider, setProvider] = useState<ProviderProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [pendingForm, setPendingForm] = useState<PendingQuoteData['form'] | null>(null)

  useEffect(() => {
    const fetchProvider = async () => {
      try {
        const res = await fetch(`/api/providers/${params.id}`)
        if (res.ok) {
          const data = await res.json()
          setProvider(data)
        }
      } catch {
        // handle error
      } finally {
        setLoading(false)
      }
    }
    fetchProvider()
  }, [params.id])

  // Resume pending quote request after login redirect
  useEffect(() => {
    if (searchParams.get('resumeQuote') !== 'true') return
    const pending = getPendingQuote()
    if (pending) {
      setPendingForm(pending.form)
      setModalOpen(true)
    }
  }, [searchParams])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          <span className="text-sm text-slate-400">A carregar perfil...</span>
        </div>
      </div>
    )
  }

  if (!provider) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-dashed border-gray-200">
          <span className="text-2xl text-slate-300">?</span>
        </div>
        <h2 className="mt-5 text-xl font-bold text-slate-900">
          Profissional nao encontrado
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          O perfil que procura nao existe ou foi removido.
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Header */}
            <div className="mb-10 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
                {provider.profilePhotoUrl ? (
                  <img
                    src={provider.profilePhotoUrl}
                    alt={provider.companyName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-emerald-100 text-3xl font-bold text-emerald-600">
                    {provider.companyName.charAt(0)}
                  </div>
                )}
              </div>

              <div className="text-center sm:text-left">
                <h1 className="text-2xl font-bold text-slate-900">
                  {provider.companyName}
                </h1>
                <div className="mt-2 flex items-center justify-center gap-2 sm:justify-start">
                  <StarRating rating={provider.averageRating} size={16} />
                  <span className="text-sm font-medium text-slate-900">
                    {provider.averageRating.toFixed(1)}
                  </span>
                  <span className="text-sm text-slate-400">
                    ({provider.totalReviews} avaliacoes)
                  </span>
                </div>
                <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-slate-500 sm:justify-start">
                  <MapPin className="h-4 w-4" />
                  {provider.address}
                </p>
              </div>
            </div>

            {/* Bio */}
            {provider.bio && (
              <div className="mb-10">
                <h2 className="mb-3 text-lg font-bold text-slate-900">Sobre</h2>
                <p className="text-slate-600 leading-relaxed">{provider.bio}</p>
              </div>
            )}

            {/* Services */}
            <div className="mb-10">
              <h2 className="mb-3 text-lg font-bold text-slate-900">Servicos</h2>
              <div className="flex flex-wrap gap-2">
                {provider.services.map((svc) => (
                  <ServiceBadge key={svc.serviceType} service={svc.serviceType} size="md" />
                ))}
              </div>
            </div>

            {/* Reviews */}
            <div>
              <div className="mb-5 flex items-center gap-3">
                <h2 className="text-lg font-bold text-slate-900">Avaliacoes</h2>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm text-slate-500">
                  {provider.totalReviews}
                </span>
              </div>
              {provider.reviews && provider.reviews.length > 0 ? (
                <div className="space-y-4">
                  {provider.reviews.map((review) => {
                    const authorName = review.customer?.user?.name || 'Cliente'
                    return (
                      <div
                        key={review.id}
                        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-sm font-bold text-emerald-600">
                              {authorName.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {authorName}
                              </p>
                              <p className="text-xs text-slate-400">
                                {new Date(review.createdAt).toLocaleDateString('pt-PT')}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3.5 w-3.5 ${
                                  i < review.rating
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'fill-slate-200 text-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        {review.comment && (
                          <p className="mt-3 text-sm leading-relaxed text-slate-500">
                            {review.comment}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center">
                  <MessageCircle className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-3 text-sm text-slate-400">
                    Este profissional ainda nao tem avaliacoes.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Sticky CTA */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900">
                Interessado?
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Solicite um orcamento gratuito e sem compromisso.
              </p>
              <button
                onClick={() => setModalOpen(true)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <Send className="h-4 w-4" />
                Solicitar Orcamento
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      <QuoteRequestModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setPendingForm(null) }}
        selectedProviders={[
          { id: provider.id, companyName: provider.companyName },
        ]}
        services={provider.services.map((s) => s.serviceType)}
        pendingForm={pendingForm}
      />
    </div>
  )
}
