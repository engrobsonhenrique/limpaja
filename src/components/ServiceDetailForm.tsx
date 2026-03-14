'use client'

import { useState } from 'react'
import {
  Sofa,
  Ruler,
  Palette,
  Droplets,
  BedDouble,
  Armchair,
  Check,
} from 'lucide-react'

interface ServiceDetailFormProps {
  selectedServices: string[]
  onSubmit: (details: Record<string, Record<string, string>>) => void
  onBack: () => void
}

const carpetMaterials = [
  'Fibra natural',
  'Sintético',
  'Shaggy',
  'Seda',
  'Não sei',
]

const sofaMaterials = [
  'Tecido',
  'Veludo',
  'Microfibra',
  'Couro sintético',
  'Couro natural',
  'Não sei',
]

const sofaSizes = ['1-2 lugares', '3 lugares', '4+ lugares', 'Em L', 'Sofá-cama']

const mattressSizes = ['Individual', 'Casal', 'King']

export default function ServiceDetailForm({
  selectedServices,
  onSubmit,
  onBack,
}: ServiceDetailFormProps) {
  const [details, setDetails] = useState<Record<string, Record<string, string>>>({})

  const updateDetail = (service: string, field: string, value: string) => {
    setDetails((prev) => ({
      ...prev,
      [service]: {
        ...prev[service],
        [field]: value,
      },
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(details)
  }

  const renderOptionCard = (
    service: string,
    field: string,
    option: string,
    icon?: React.ReactNode
  ) => {
    const isSelected = details[service]?.[field] === option
    return (
      <button
        key={option}
        type="button"
        onClick={() => updateDetail(service, field, option)}
        className={`group relative flex items-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-medium transition-all duration-200 ${
          isSelected
            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
            : 'border-gray-200 text-slate-600 hover:border-gray-300'
        }`}
      >
        {isSelected && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        )}
        {icon}
        {option}
      </button>
    )
  }

  const inputClasses =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20'

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Carpet / Tapete */}
      {(selectedServices.includes('CARPET_CLEANING') ||
        selectedServices.includes('CARPET_WATERPROOFING')) && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100">
              <Ruler className="h-5 w-5 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              Detalhes do Tapete
            </h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Comprimento (m)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                placeholder="Ex: 2.5"
                value={details['carpet']?.length || ''}
                onChange={(e) => updateDetail('carpet', 'length', e.target.value)}
                className={inputClasses}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Largura (m)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                placeholder="Ex: 1.8"
                value={details['carpet']?.width || ''}
                onChange={(e) => updateDetail('carpet', 'width', e.target.value)}
                className={inputClasses}
              />
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2.5 block text-sm font-medium text-slate-700">
              Material
            </label>
            <div className="flex flex-wrap gap-2.5">
              {carpetMaterials.map((m) => renderOptionCard('carpet', 'material', m))}
            </div>
          </div>

          <div className="mt-5">
            <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={details['carpet']?.pickup === 'true'}
                onChange={(e) =>
                  updateDetail('carpet', 'pickup', String(e.target.checked))
                }
                className="h-4 w-4 rounded border-gray-200 text-emerald-600 focus:ring-emerald-500"
              />
              Necessito de recolha e entrega ao domicílio
            </label>
          </div>
        </div>
      )}

      {/* Sofa */}
      {(selectedServices.includes('SOFA_CLEANING') ||
        selectedServices.includes('SOFA_WATERPROOFING')) && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100">
              <Sofa className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              Detalhes do Sofá
            </h3>
          </div>

          <div className="mb-5">
            <label className="mb-2.5 block text-sm font-medium text-slate-700">
              Tamanho
            </label>
            <div className="flex flex-wrap gap-2.5">
              {sofaSizes.map((s) =>
                renderOptionCard('sofa', 'size', s, <Armchair className="h-4 w-4" />)
              )}
            </div>
          </div>

          <div className="mb-5">
            <label className="mb-2.5 block text-sm font-medium text-slate-700">
              Material
            </label>
            <div className="flex flex-wrap gap-2.5">
              {sofaMaterials.map((m) => renderOptionCard('sofa', 'material', m))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              <Palette className="mr-1 inline h-4 w-4" />
              Cor aproximada
            </label>
            <input
              type="text"
              placeholder="Ex: Cinzento claro"
              value={details['sofa']?.color || ''}
              onChange={(e) => updateDetail('sofa', 'color', e.target.value)}
              className={inputClasses}
            />
          </div>
        </div>
      )}

      {/* Impermeabilizacao */}
      {(selectedServices.includes('SOFA_WATERPROOFING') ||
        selectedServices.includes('CARPET_WATERPROOFING')) && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100">
              <Droplets className="h-5 w-5 text-emerald-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              Impermeabilização
            </h3>
          </div>

          <div>
            <label className="mb-2.5 block text-sm font-medium text-slate-700">
              O que pretende impermeabilizar?
            </label>
            <div className="flex flex-wrap gap-2.5">
              {['Sofá', 'Tapete', 'Ambos'].map((item) =>
                renderOptionCard('waterproofing', 'item', item)
              )}
            </div>
          </div>
        </div>
      )}

      {/* Colchao */}
      {selectedServices.includes('MATTRESS_CLEANING') && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100">
              <BedDouble className="h-5 w-5 text-rose-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              Detalhes do Colchão
            </h3>
          </div>

          <div>
            <label className="mb-2.5 block text-sm font-medium text-slate-700">
              Tamanho do colchão
            </label>
            <div className="flex flex-wrap gap-2.5">
              {mattressSizes.map((s) => renderOptionCard('mattress', 'size', s))}
            </div>
          </div>
        </div>
      )}

      {/* Chair */}
      {selectedServices.includes('CHAIR_CLEANING') && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100">
              <Armchair className="h-5 w-5 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">
              Cadeiras / Poltronas
            </h3>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Quantidade
            </label>
            <input
              type="number"
              min="1"
              placeholder="Ex: 4"
              value={details['chair']?.quantity || ''}
              onChange={(e) => updateDetail('chair', 'quantity', e.target.value)}
              className={`${inputClasses} sm:max-w-xs`}
            />
          </div>
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border border-gray-300 bg-white px-6 py-3.5 text-sm font-medium text-slate-700 transition-all duration-200 hover:bg-gray-50"
        >
          Voltar
        </button>
        <button
          type="submit"
          className="flex-1 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-emerald-700 active:scale-[0.98]"
        >
          Encontrar Profissionais
        </button>
      </div>
    </form>
  )
}
