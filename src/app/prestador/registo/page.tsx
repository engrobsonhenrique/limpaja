'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Building2,
  MapPin,
  Wrench,
  UserCircle,
  CreditCard,
  ChevronRight,
  ChevronLeft,
  Check,
  Upload,
  Loader2,
  CheckCircle,
  Sofa,
  Layers,
  Shield,
  Armchair,
  BedDouble,
} from 'lucide-react'
import toast from 'react-hot-toast'

const steps = [
  { id: 1, title: 'Empresa', icon: Building2 },
  { id: 2, title: 'Cobertura', icon: MapPin },
  { id: 3, title: 'Servicos', icon: Wrench },
  { id: 4, title: 'Perfil', icon: UserCircle },
  { id: 5, title: 'Pagamento', icon: CreditCard },
]

const serviceOptions = [
  {
    id: 'SOFA_CLEANING',
    label: 'Limpeza de Sofa',
    description: 'Limpeza profissional de sofas',
    icon: Sofa,
    subOptions: ['Tecido', 'Veludo', 'Couro', 'Microfibra'],
  },
  {
    id: 'CARPET_CLEANING',
    label: 'Limpeza de Tapete',
    description: 'Limpeza profunda de tapetes',
    icon: Layers,
    subOptions: ['Fibra natural', 'Sintetico', 'Shaggy', 'Seda'],
  },
  {
    id: 'SOFA_WATERPROOFING',
    label: 'Impermeabilizacao de Sofa',
    description: 'Protecao contra liquidos e manchas',
    icon: Shield,
    subOptions: [],
  },
  {
    id: 'CARPET_WATERPROOFING',
    label: 'Impermeabilizacao de Tapete',
    description: 'Protecao para tapetes',
    icon: Shield,
    subOptions: [],
  },
  {
    id: 'CHAIR_CLEANING',
    label: 'Limpeza de Cadeiras/Poltronas',
    description: 'Limpeza de cadeiras e poltronas estofadas',
    icon: Armchair,
    subOptions: [],
  },
  {
    id: 'MATTRESS_CLEANING',
    label: 'Limpeza de Colchao',
    description: 'Higienizacao e limpeza de colchoes',
    icon: BedDouble,
    subOptions: ['Individual', 'Casal', 'King'],
  },
]

export default function ProviderRegistrationPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    companyName: '',
    nif: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    coverageAddress: '',
    coverageRadius: '25',
    selectedServices: [] as string[],
    serviceSubOptions: {} as Record<string, string[]>,
    bio: '',
    yearsExperience: '',
  })

  const updateForm = (field: string, value: string | string[]) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const toggleService = (serviceId: string) => {
    setForm((prev) => ({
      ...prev,
      selectedServices: prev.selectedServices.includes(serviceId)
        ? prev.selectedServices.filter((s) => s !== serviceId)
        : [...prev.selectedServices, serviceId],
    }))
  }

  const toggleSubOption = (serviceId: string, option: string) => {
    setForm((prev) => {
      const current = prev.serviceSubOptions[serviceId] || []
      const updated = current.includes(option)
        ? current.filter((o) => o !== option)
        : [...current, option]
      return {
        ...prev,
        serviceSubOptions: { ...prev.serviceSubOptions, [serviceId]: updated },
      }
    })
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return form.companyName && form.nif && form.address && form.phone && form.email
      case 2:
        return form.coverageAddress && form.coverageRadius
      case 3:
        return form.selectedServices.length > 0
      case 4:
        return form.bio && form.yearsExperience
      case 5:
        return true
      default:
        return false
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/providers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (res.ok) {
        toast.success('Registo efetuado com sucesso! Redirecionando...')
        router.push('/prestador/dashboard')
      } else {
        const data = await res.json()
        toast.error(data.error || 'Erro no registo. Tente novamente.')
      }
    } catch {
      toast.error('Ocorreu um erro. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Registo de Profissional
          </h1>
          <p className="mt-2 text-slate-500">
            Junte-se ao LimpaJa e comece a receber pedidos de orcamento.
          </p>
        </div>

        {/* Progress Stepper */}
        <div className="mb-10">
          <div className="flex items-center justify-between">
            {steps.map((step, idx) => {
              const isActive = currentStep === step.id
              const isCompleted = currentStep > step.id
              return (
                <div key={step.id} className="flex flex-1 items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all ${
                        isCompleted
                          ? 'bg-emerald-600 text-white'
                          : isActive
                            ? 'bg-emerald-600 text-white'
                            : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        step.id
                      )}
                    </div>
                    <span
                      className={`mt-1.5 hidden text-xs font-medium sm:block ${
                        isActive || isCompleted
                          ? 'text-emerald-600'
                          : 'text-gray-400'
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                  {idx < steps.length - 1 && (
                    <div
                      className={`mx-2 h-0.5 flex-1 rounded-full ${
                        currentStep > step.id
                          ? 'bg-emerald-600'
                          : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          {/* Step 1: Company Details */}
          {currentStep === 1 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-slate-900">
                Dados da Empresa
              </h2>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nome da empresa *
                </label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => updateForm('companyName', e.target.value)}
                  placeholder="Ex: CleanPro - Limpeza de Estofados"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  NIF *
                </label>
                <input
                  type="text"
                  value={form.nif}
                  onChange={(e) => updateForm('nif', e.target.value)}
                  placeholder="Ex: 123456789"
                  maxLength={9}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Morada *
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => updateForm('address', e.target.value)}
                  placeholder="Rua, numero, codigo postal, cidade"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateForm('phone', e.target.value)}
                    placeholder="912 345 678"
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateForm('email', e.target.value)}
                    placeholder="email@empresa.pt"
                    className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Website (opcional)
                </label>
                <input
                  type="url"
                  value={form.website}
                  onChange={(e) => updateForm('website', e.target.value)}
                  placeholder="https://www.exemplo.pt"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>
          )}

          {/* Step 2: Coverage Area */}
          {currentStep === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-slate-900">
                Area de Cobertura
              </h2>
              <p className="text-sm text-slate-500">
                Defina a area geografica onde presta servicos.
              </p>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Morada base / Centro de operacoes *
                </label>
                <input
                  type="text"
                  value={form.coverageAddress}
                  onChange={(e) => updateForm('coverageAddress', e.target.value)}
                  placeholder="Ex: Av. da Liberdade, 1250-096 Lisboa"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Raio de cobertura *
                </label>
                <select
                  value={form.coverageRadius}
                  onChange={(e) => updateForm('coverageRadius', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:max-w-xs"
                >
                  <option value="5">5 km</option>
                  <option value="10">10 km</option>
                  <option value="15">15 km</option>
                  <option value="25">25 km</option>
                  <option value="50">50 km</option>
                  <option value="75">75 km</option>
                  <option value="100">100 km</option>
                </select>
              </div>

              {/* Map Placeholder */}
              <div className="flex h-48 items-center justify-center rounded-2xl border border-gray-200 bg-slate-50">
                <div className="text-center">
                  <MapPin className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm text-slate-400">
                    Mapa de cobertura (em breve)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Services */}
          {currentStep === 3 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-slate-900">
                Servicos Oferecidos
              </h2>
              <p className="text-sm text-slate-500">
                Selecione os servicos que a sua empresa oferece.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                {serviceOptions.map((svc) => {
                  const isSelected = form.selectedServices.includes(svc.id)
                  const SvcIcon = svc.icon
                  return (
                    <div
                      key={svc.id}
                      onClick={() => toggleService(svc.id)}
                      className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            isSelected
                              ? 'bg-emerald-100'
                              : 'bg-slate-100'
                          }`}
                        >
                          <SvcIcon
                            className={`h-5 w-5 ${
                              isSelected ? 'text-emerald-600' : 'text-slate-400'
                            }`}
                          />
                        </div>
                        <div className="flex-1">
                          <span
                            className={`text-sm font-medium ${
                              isSelected ? 'text-slate-900' : 'text-slate-700'
                            }`}
                          >
                            {svc.label}
                          </span>
                          <p className="mt-0.5 text-xs text-slate-400">{svc.description}</p>
                        </div>
                        {isSelected && (
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600">
                            <Check className="h-3 w-3 text-white" />
                          </div>
                        )}
                      </div>

                      {isSelected && svc.subOptions.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2 pl-[52px]">
                          {svc.subOptions.map((opt) => {
                            const subSelected =
                              form.serviceSubOptions[svc.id]?.includes(opt) || false
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  toggleSubOption(svc.id, opt)
                                }}
                                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                                  subSelected
                                    ? 'border-emerald-300 bg-emerald-100 text-emerald-700'
                                    : 'border-gray-200 text-slate-500 hover:border-gray-300'
                                }`}
                              >
                                {opt}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Step 4: Profile */}
          {currentStep === 4 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-slate-900">
                O Seu Perfil
              </h2>

              {/* Photo Upload */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Fotografia de perfil
                </label>
                <div className="flex items-center gap-5">
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-slate-50 transition-colors hover:border-emerald-400">
                    <Upload className="h-7 w-7 text-slate-300" />
                  </div>
                  <div>
                    <button
                      type="button"
                      className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      Carregar fotografia
                    </button>
                    <p className="mt-1.5 text-xs text-slate-400">
                      JPG ou PNG, max. 5MB
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Sobre a empresa *
                </label>
                <textarea
                  value={form.bio}
                  onChange={(e) => updateForm('bio', e.target.value)}
                  rows={5}
                  placeholder="Descreva a sua empresa, experiencia, diferenciais..."
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <p className="mt-1 text-xs text-slate-400">
                  {form.bio.length}/500 caracteres
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Anos de experiencia *
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.yearsExperience}
                  onChange={(e) => updateForm('yearsExperience', e.target.value)}
                  placeholder="Ex: 5"
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:max-w-xs"
                />
              </div>
            </div>
          )}

          {/* Step 5: Payment */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-lg font-bold text-slate-900">
                  Quase la! Escolha o seu plano
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Esta a um passo de comecar a receber pedidos de orcamento.
                </p>
              </div>

              {/* Pricing Card */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Plano Profissional
                    </h3>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Acesso completo a plataforma LimpaJa
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-slate-900">30&euro;</p>
                    <p className="text-sm text-slate-400">/mes</p>
                  </div>
                </div>

                <div className="my-5 h-px bg-gray-200" />

                <ul className="space-y-3">
                  {[
                    'Receba pedidos de orcamento ilimitados',
                    'Perfil publico com galeria de trabalhos',
                    'Avaliacoes e classificacoes de clientes',
                    'Visibilidade nos resultados de pesquisa',
                    'Suporte prioritario',
                  ].map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-center gap-3 text-sm text-slate-700"
                    >
                      <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Payment Placeholder */}
              <div className="rounded-2xl border border-gray-200 bg-slate-50 p-8 text-center">
                <CreditCard className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">
                  Formulario de pagamento Stripe (em breve)
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Pagamento seguro processado pelo Stripe
                </p>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 flex items-center justify-between">
            {currentStep > 1 ? (
              <button
                onClick={() => setCurrentStep((s) => s - 1)}
                className="flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </button>
            ) : (
              <div />
            )}

            {currentStep < 5 ? (
              <button
                onClick={() => setCurrentStep((s) => s + 1)}
                disabled={!canProceed()}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Seguinte
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                {loading ? 'A processar...' : 'Confirmar e Pagar'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
