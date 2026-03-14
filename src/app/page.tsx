'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search,
  CheckCircle,
  BarChart3,
  Handshake,
  Shield,
  Clock,
  Star,
  ArrowRight,
  Sofa,
  Armchair,
  BedDouble,
  Droplets,
  MapPin,
  Sparkles,
} from 'lucide-react'
import Link from 'next/link'
import ServiceDetailForm from '@/components/ServiceDetailForm'

const services = [
  { id: 'SOFA_CLEANING', label: 'Limpeza de sofá', icon: Sofa },
  { id: 'CARPET_CLEANING', label: 'Limpeza de tapete', icon: Armchair },
  { id: 'SOFA_WATERPROOFING', label: 'Impermeabilização de sofá', icon: Droplets },
  { id: 'CARPET_WATERPROOFING', label: 'Impermeabilização de tapete', icon: Droplets },
  { id: 'CHAIR_CLEANING', label: 'Cadeiras e poltronas', icon: Armchair },
  { id: 'MATTRESS_CLEANING', label: 'Limpeza de colchão', icon: BedDouble },
]

export default function HomePage() {
  const router = useRouter()
  const [postalCode, setPostalCode] = useState('')
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [step, setStep] = useState<'services' | 'details'>('services')

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  const [postalCodeError, setPostalCodeError] = useState('')

  const handleSearch = () => {
    if (!postalCode.trim()) {
      setPostalCodeError('Introduza o código postal ou localidade')
      return
    }
    setPostalCodeError('')
    if (selectedServices.length === 0) return
    setStep('details')
  }

  const handleDetailsSubmit = (details: Record<string, Record<string, string>>) => {
    const params = new URLSearchParams()
    if (postalCode) params.set('location', postalCode)
    params.set('services', selectedServices.join(','))
    if (Object.keys(details).length > 0) {
      params.set('details', JSON.stringify(details))
    }
    router.push(`/pesquisa?${params.toString()}`)
  }

  return (
    <>
      {/* ═══════════════ HERO ═══════════════ */}
      <section className="hero-section relative overflow-hidden">
        {/* Radial glow - hidden on mobile for performance */}
        <div className="absolute -top-[20%] -right-[10%] hidden h-[800px] w-[800px] pointer-events-none md:block" style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)' }} />
        <div className="absolute -bottom-[30%] -left-[15%] hidden h-[600px] w-[600px] pointer-events-none md:block" style={{ background: 'radial-gradient(circle, rgba(52,211,153,0.1) 0%, transparent 70%)' }} />

        <div className="relative mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 px-5 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-20">
          {/* Left content */}
          <div className="py-2 lg:py-5">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                borderRadius: '100px',
                background: 'rgba(16,185,129,0.15)',
                border: '1px solid rgba(16,185,129,0.25)',
                marginBottom: '24px',
              }}
            >
              <Sparkles style={{ width: '14px', height: '14px', color: '#6ee7b7' }} />
              <span style={{ fontSize: '13px', fontWeight: 500, color: '#6ee7b7' }}>
                Plataforma #1 em Portugal
              </span>
            </div>

            <h1 className="text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[3.75rem]">
              Encontre o melhor profissional de limpeza de estofados{' '}
              <span style={{ color: '#6ee7b7' }}>perto de si</span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-emerald-100/80 sm:text-lg lg:max-w-[540px]">
              Compare orçamentos de profissionais verificados. Serviço rápido,
              seguro e com garantia de qualidade em todo o Portugal.
            </p>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 sm:gap-x-6">
              {['Orçamentos gratuitos', 'Profissionais verificados', 'Sem compromisso'].map((t) => (
                <span
                  key={t}
                  className="flex items-center gap-2 text-[13px] text-emerald-100 sm:text-sm"
                >
                  <CheckCircle style={{ width: '16px', height: '16px', color: '#34d399', flexShrink: 0 }} />
                  {t}
                </span>
              ))}
            </div>

            {/* Social proof */}
            <div className="mt-8 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:gap-4 sm:px-5 sm:py-4 lg:mt-12">
              <div className="flex">
                {['#059669', '#10b981', '#34d399'].map((c, i) => (
                  <div
                    key={i}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: c,
                      border: '2px solid #022c22',
                      marginLeft: i > 0 ? '-8px' : '0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: 'white',
                    }}
                  >
                    {['J', 'A', 'M'][i]}
                  </div>
                ))}
              </div>
              <div>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      style={{ width: '13px', height: '13px', fill: '#facc15', color: '#facc15' }}
                    />
                  ))}
                </div>
                <p className="mt-0.5 text-xs text-emerald-200">
                  <strong className="text-emerald-100">500+</strong> profissionais registados
                </p>
              </div>
            </div>
          </div>

          {/* Right: Search form */}
          <div>
            <div className="rounded-2xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-8" style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.3)' }}>
              {step === 'services' ? (
                <>
                  <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                    O que precisa de limpar?
                  </h2>
                  <p className="mt-1 mb-5 text-sm text-slate-500 sm:mb-6">
                    Selecione os serviços pretendidos
                  </p>

                  {/* Location */}
                  <div className="mb-4 sm:mb-5">
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => { setPostalCode(e.target.value); setPostalCodeError('') }}
                        placeholder="Código postal ou localidade *"
                        className={`w-full rounded-xl border-2 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-500 ${
                          postalCodeError ? 'border-red-400 bg-red-50/50' : 'border-slate-200'
                        }`}
                      />
                    </div>
                    {postalCodeError && (
                      <p className="mt-1.5 text-xs font-medium text-red-500">{postalCodeError}</p>
                    )}
                  </div>

                  {/* Services grid — 1 col on very small, 2 cols on sm+ */}
                  <div className="mb-5 grid grid-cols-1 gap-2.5 min-[400px]:grid-cols-2 sm:mb-6 sm:gap-3">
                    {services.map((svc) => {
                      const Icon = svc.icon
                      const checked = selectedServices.includes(svc.id)
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => toggleService(svc.id)}
                          className={`flex items-center gap-2.5 rounded-xl border-2 p-3 text-left transition-all sm:gap-3 sm:p-3.5 ${
                            checked
                              ? 'border-emerald-500 bg-emerald-50'
                              : 'border-slate-200 bg-white'
                          }`}
                        >
                          <Icon
                            className={`h-5 w-5 shrink-0 ${checked ? 'text-emerald-600' : 'text-slate-400'}`}
                          />
                          <span
                            className={`text-[13px] font-semibold leading-tight ${
                              checked ? 'text-emerald-800' : 'text-slate-600'
                            }`}
                          >
                            {svc.label}
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  {/* CTA */}
                  <button
                    onClick={handleSearch}
                    disabled={selectedServices.length === 0}
                    style={{
                      width: '100%',
                      padding: '14px',
                      borderRadius: '14px',
                      border: 'none',
                      background: selectedServices.length > 0
                        ? 'linear-gradient(135deg, #059669, #047857)'
                        : '#d1d5db',
                      color: '#ffffff',
                      fontSize: '15px',
                      fontWeight: 700,
                      cursor: selectedServices.length > 0 ? 'pointer' : 'not-allowed',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      transition: 'all 0.2s',
                      boxShadow: selectedServices.length > 0
                        ? '0 4px 14px rgba(5,150,105,0.4)'
                        : 'none',
                    }}
                  >
                    Encontrar Profissionais
                    <ArrowRight style={{ width: '18px', height: '18px' }} />
                  </button>
                </>
              ) : (
                <ServiceDetailForm
                  selectedServices={selectedServices}
                  onSubmit={handleDetailsSubmit}
                  onBack={() => setStep('services')}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ COMO FUNCIONA ═══════════════ */}
      <section className="bg-white px-5 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-10 text-center sm:mb-16">
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl lg:text-4xl">
              Como funciona?
            </h2>
            <p className="mx-auto mt-3 max-w-[600px] text-base text-slate-500 sm:mt-4 sm:text-lg">
              Em três passos simples, encontre o profissional ideal para a higienização dos seus estofados.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
            {[
              {
                step: '01',
                icon: Search,
                title: 'Pesquise',
                desc: 'Indique os serviços que precisa e a sua localização. Receba orçamentos de profissionais qualificados na sua zona.',
                color: '#059669',
                bg: '#ecfdf5',
              },
              {
                step: '02',
                icon: BarChart3,
                title: 'Compare',
                desc: 'Compare preços, avaliações e perfis de diferentes profissionais. Tome uma decisão informada.',
                color: '#2563eb',
                bg: '#eff6ff',
              },
              {
                step: '03',
                icon: Handshake,
                title: 'Contrate',
                desc: 'Escolha o profissional que melhor se adequa. Após aprovação do orçamento, recebe os dados de contacto.',
                color: '#7c3aed',
                bg: '#f5f3ff',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition-all sm:p-8 lg:hover:-translate-y-1 lg:hover:shadow-lg"
              >
                <div className="mb-5 flex items-center gap-4">
                  <span className="text-3xl font-extrabold leading-none text-slate-200">
                    {item.step}
                  </span>
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl sm:h-12 sm:w-12"
                    style={{ background: item.bg }}
                  >
                    <item.icon style={{ width: '22px', height: '22px', color: item.color }} />
                  </div>
                </div>
                <h3 className="mb-2 text-lg font-bold text-slate-900 sm:text-xl">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-500 sm:text-[15px]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ BENEFÍCIOS ═══════════════ */}
      <section className="bg-slate-50 px-5 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-10 text-center sm:mb-16">
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl lg:text-4xl">
              Porquê LimpaJá?
            </h2>
            <p className="mt-3 text-base text-slate-500 sm:mt-4 sm:text-lg">
              A plataforma de confiança para encontrar profissionais de limpeza.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {[
              { icon: Shield, title: 'Profissionais verificados', desc: 'Todos os profissionais são verificados e avaliados pela nossa equipa.', color: '#059669', bg: '#ecfdf5' },
              { icon: Star, title: 'Avaliações reais', desc: 'Leia avaliações de clientes reais antes de tomar a sua decisão.', color: '#eab308', bg: '#fefce8' },
              { icon: Clock, title: 'Resposta rápida', desc: 'Receba orçamentos em poucas horas após o seu pedido.', color: '#2563eb', bg: '#eff6ff' },
              { icon: CheckCircle, title: 'Sem compromisso', desc: 'Pedir orçamentos é totalmente gratuito e sem qualquer compromisso.', color: '#7c3aed', bg: '#f5f3ff' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-100 bg-white p-6 transition-shadow sm:p-7 lg:hover:shadow-md"
              >
                <div
                  className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl sm:mb-5"
                  style={{ background: item.bg }}
                >
                  <item.icon style={{ width: '22px', height: '22px', color: item.color }} />
                </div>
                <h3 className="mb-1.5 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-500">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA PROFISSIONAIS ═══════════════ */}
      <section
        className="px-5 py-16 text-center sm:px-6 sm:py-20 lg:py-24"
        style={{ background: 'linear-gradient(135deg, #059669, #047857)' }}
      >
        <div className="mx-auto max-w-[700px]">
          <h2 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
            É profissional de limpeza de estofados?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-emerald-100/90 sm:mt-5 sm:text-lg">
            Junte-se ao LimpaJá e receba pedidos de orçamento de clientes na sua zona.
            Aumente a visibilidade do seu negócio e conquiste novos clientes.
          </p>
          <Link
            href="/prestador/registo"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-bold text-emerald-800 shadow-lg transition-transform hover:-translate-y-0.5 hover:shadow-xl sm:mt-9 sm:px-9 sm:py-4"
          >
            Registar como Profissional
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </>
  )
}
