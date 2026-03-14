'use client'

import { useEffect, useState, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  MapPin,
  SlidersHorizontal,
  X,
  Loader2,
  SearchX,
} from 'lucide-react'
import StarRating from '@/components/StarRating'
import ServiceBadge from '@/components/ServiceBadge'
import QuoteRequestModal, { getPendingQuote, type PendingQuoteData } from '@/components/QuoteRequestModal'

interface ProviderService {
  serviceType: string
  details?: string
}

interface Provider {
  id: string
  companyName: string
  profilePhotoUrl?: string
  averageRating: number
  totalReviews: number
  address: string
  services: ProviderService[]
  bio?: string
  distance_km?: number
}

function SearchResultsContent() {
  const searchParams = useSearchParams()
  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [filterOpen, setFilterOpen] = useState(false)
  const [selectedProviders, setSelectedProviders] = useState<Provider[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [sortBy, setSortBy] = useState('rating')
  const [minRating, setMinRating] = useState(0)
  const [pendingForm, setPendingForm] = useState<PendingQuoteData['form'] | null>(null)

  const servicesParam = searchParams.get('services') || ''
  const locationParam = searchParams.get('location') || ''

  const fetchProviders = useCallback(async () => {
    setLoading(true)
    try {
      // Geocode location to lat/lng using Nominatim (OpenStreetMap)
      let lat = 0
      let lng = 0

      if (locationParam) {
        const geoRes = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationParam + ', Portugal')}&format=json&limit=1`,
          { headers: { 'User-Agent': 'LimpaJa/1.0' } }
        )
        if (geoRes.ok) {
          const geoData = await geoRes.json()
          if (geoData.length > 0) {
            lat = parseFloat(geoData[0].lat)
            lng = parseFloat(geoData[0].lon)
          }
        }
      }

      // Fallback: center of Portugal if geocoding failed
      if (!lat || !lng) {
        lat = 39.5
        lng = -8.0
      }

      const params = new URLSearchParams()
      params.set('lat', String(lat))
      params.set('lng', String(lng))
      params.set('radius', '50') // 50km radius
      if (servicesParam) params.set('services', servicesParam)

      const res = await fetch(`/api/providers?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        let results: Provider[] = Array.isArray(data) ? data : (data.providers || [])

        // Apply sorting
        if (sortBy === 'rating') {
          results.sort((a, b) => b.averageRating - a.averageRating)
        } else if (sortBy === 'reviews') {
          results.sort((a, b) => b.totalReviews - a.totalReviews)
        } else if (sortBy === 'name') {
          results.sort((a, b) => a.companyName.localeCompare(b.companyName))
        }

        // Apply min rating filter
        if (minRating > 0) {
          results = results.filter((p) => p.averageRating >= minRating)
        }

        setProviders(results)
      }
    } catch {
      // silently handle
    } finally {
      setLoading(false)
    }
  }, [servicesParam, locationParam, sortBy, minRating])

  useEffect(() => {
    fetchProviders()
  }, [fetchProviders])

  // Resume pending quote request after login redirect
  useEffect(() => {
    if (searchParams.get('resumeQuote') !== 'true') return
    const pending = getPendingQuote()
    if (pending) {
      // pending.providers only has id + companyName; cast to satisfy state type
      setSelectedProviders(pending.providers as Provider[])
      setPendingForm(pending.form)
      setModalOpen(true)
    }
  }, [])

  const toggleProviderSelection = (provider: Provider) => {
    setSelectedProviders((prev) =>
      prev.find((p) => p.id === provider.id)
        ? prev.filter((p) => p.id !== provider.id)
        : [...prev, provider]
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-10">
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl lg:text-3xl">
            Profissionais de Limpeza de Estofados
          </h1>
          {locationParam && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin className="h-4 w-4" />
              Resultados para: <span className="font-medium text-slate-700">{locationParam}</span>
            </p>
          )}
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters - Desktop */}
          <aside className="hidden w-72 shrink-0 lg:block">
            <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="mb-5 text-lg font-semibold text-slate-900">Filtros</h3>

              <div className="mb-6">
                <label className="mb-2 block text-sm font-medium text-slate-500">
                  Ordenar por
                </label>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-slate-900 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="rating">Melhor avaliacao</option>
                    <option value="reviews">Mais avaliacoes</option>
                    <option value="name">Nome (A-Z)</option>
                  </select>
                  <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                    <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
              </div>

              <div className="mb-2">
                <label className="mb-3 block text-sm font-medium text-slate-500">
                  Avaliacao minima
                </label>
                <div className="space-y-1">
                  {[4, 3, 2, 1, 0].map((r) => (
                    <label
                      key={r}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 transition-colors ${
                        minRating === r
                          ? 'bg-emerald-50 border border-emerald-200'
                          : 'hover:bg-slate-50 border border-transparent'
                      }`}
                    >
                      <input
                        type="radio"
                        name="minRating"
                        checked={minRating === r}
                        onChange={() => setMinRating(r)}
                        className="h-4 w-4 border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <div className="flex items-center gap-1.5">
                        {r > 0 ? (
                          <>
                            <StarRating rating={r} size={14} />
                            <span className="text-xs text-slate-400">e acima</span>
                          </>
                        ) : (
                          <span className="text-sm text-slate-700">Todas</span>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Mobile Filter Button */}
          <button
            onClick={() => setFilterOpen(true)}
            className="fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-medium text-white shadow-lg lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filtros
          </button>

          {/* Mobile Filter Overlay */}
          {filterOpen && (
            <div className="fixed inset-0 z-40 lg:hidden">
              <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setFilterOpen(false)} />
              <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-y-auto rounded-t-2xl border-t border-gray-200 bg-white p-6">
                <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-gray-200" />
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-slate-900">Filtros</h3>
                  <button
                    onClick={() => setFilterOpen(false)}
                    className="rounded-xl p-2 transition-colors hover:bg-slate-50"
                  >
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>

                <div className="mb-6">
                  <label className="mb-2 block text-sm font-medium text-slate-500">
                    Ordenar por
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="rating">Melhor avaliacao</option>
                    <option value="reviews">Mais avaliacoes</option>
                    <option value="name">Nome (A-Z)</option>
                  </select>
                </div>

                <div className="mb-6">
                  <label className="mb-3 block text-sm font-medium text-slate-500">
                    Avaliacao minima
                  </label>
                  {[4, 3, 2, 1, 0].map((r) => (
                    <label
                      key={r}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 transition-colors ${
                        minRating === r ? 'bg-emerald-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="minRatingMobile"
                        checked={minRating === r}
                        onChange={() => setMinRating(r)}
                        className="h-4 w-4 border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      {r > 0 ? (
                        <div className="flex items-center gap-1.5">
                          <StarRating rating={r} size={14} />
                          <span className="text-xs text-slate-400">e acima</span>
                        </div>
                      ) : (
                        <span className="text-sm text-slate-700">Todas</span>
                      )}
                    </label>
                  ))}
                </div>

                <button
                  onClick={() => setFilterOpen(false)}
                  className="w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                >
                  Aplicar Filtros
                </button>
              </div>
            </div>
          )}

          {/* Results */}
          <div className="flex-1">
            {/* Selected providers bar */}
            {selectedProviders.length > 0 && (
              <div className="mb-6 flex flex-col gap-3 rounded-xl bg-emerald-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    {selectedProviders.length}
                  </div>
                  <span className="text-sm font-medium text-slate-700">
                    profissional(is) selecionado(s)
                  </span>
                </div>
                <button
                  onClick={() => setModalOpen(true)}
                  className="w-full rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 sm:w-auto"
                >
                  Solicitar Orcamento
                </button>
              </div>
            )}

            {loading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
                <span className="mt-3 text-sm text-slate-400">A carregar...</span>
              </div>
            ) : providers.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-24 shadow-sm">
                <SearchX className="h-12 w-12 text-slate-300" />
                <h3 className="mt-5 text-lg font-semibold text-slate-900">
                  Nenhum profissional encontrado
                </h3>
                <p className="mt-2 max-w-sm text-center text-sm text-slate-500">
                  Tente alterar os seus criterios de pesquisa ou explorar outras localizacoes.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {providers.map((provider) => {
                  const isSelected = selectedProviders.some((p) => p.id === provider.id)
                  return (
                    <div
                      key={provider.id}
                      className={`rounded-2xl border bg-white p-4 transition-all sm:p-6 ${
                        isSelected
                          ? 'border-emerald-500 ring-2 ring-emerald-500/10 shadow-sm'
                          : 'border-gray-200 hover:shadow-md'
                      }`}
                    >
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                        {/* Avatar */}
                        <div className="relative shrink-0">
                          <div className="h-14 w-14 overflow-hidden rounded-xl">
                            {provider.profilePhotoUrl ? (
                              <img
                                src={provider.profilePhotoUrl}
                                alt={provider.companyName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center rounded-xl bg-emerald-100 text-lg font-bold text-emerald-600">
                                {provider.companyName.charAt(0)}
                              </div>
                            )}
                          </div>
                          {isSelected && (
                            <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600">
                              <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1">
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                            <h3 className="text-lg font-semibold text-slate-900">
                              {provider.companyName}
                            </h3>
                            <div className="flex items-center gap-2">
                              <StarRating rating={provider.averageRating} size={16} />
                              <span className="text-sm text-slate-400">
                                ({provider.totalReviews} avaliacoes)
                              </span>
                            </div>
                          </div>

                          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                            <MapPin className="h-3.5 w-3.5" />
                            {provider.address}
                          </p>

                          {provider.bio && (
                            <p className="mt-3 line-clamp-2 text-sm text-slate-500">
                              {provider.bio}
                            </p>
                          )}

                          {/* Services */}
                          <div className="mt-4 flex flex-wrap gap-2">
                            {provider.services.map((svc) => (
                              <ServiceBadge key={svc.serviceType} service={svc.serviceType} />
                            ))}
                          </div>

                          {/* Actions */}
                          <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row sm:gap-3">
                            <Link
                              href={`/profissional/${provider.id}`}
                              className="rounded-xl border border-gray-200 px-5 py-2.5 text-center text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                            >
                              Ver Perfil
                            </Link>
                            <button
                              onClick={() => toggleProviderSelection(provider)}
                              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                                isSelected
                                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
                              }`}
                            >
                              {isSelected ? 'Selecionado' : 'Solicitar Orcamento'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Quote Request Modal */}
        <QuoteRequestModal
          isOpen={modalOpen}
          onClose={() => { setModalOpen(false); setPendingForm(null) }}
          selectedProviders={selectedProviders}
          services={servicesParam.split(',').filter(Boolean)}
          pendingForm={pendingForm}
        />
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-white">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
            <span className="text-sm text-slate-400">A carregar...</span>
          </div>
        </div>
      }
    >
      <SearchResultsContent />
    </Suspense>
  )
}
