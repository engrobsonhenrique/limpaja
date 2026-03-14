const serviceConfig: Record<string, { classes: string; label: string }> = {
  SOFA_CLEANING: {
    classes: 'bg-blue-50 text-blue-700',
    label: 'Limpeza de Sofá',
  },
  CARPET_CLEANING: {
    classes: 'bg-purple-50 text-purple-700',
    label: 'Limpeza de Tapete',
  },
  SOFA_WATERPROOFING: {
    classes: 'bg-emerald-50 text-emerald-700',
    label: 'Impermeabilização de Sofá',
  },
  CARPET_WATERPROOFING: {
    classes: 'bg-amber-50 text-amber-700',
    label: 'Impermeabilização de Tapete',
  },
  CHAIR_CLEANING: {
    classes: 'bg-orange-50 text-orange-700',
    label: 'Limpeza de Cadeiras',
  },
  MATTRESS_CLEANING: {
    classes: 'bg-rose-50 text-rose-700',
    label: 'Limpeza de Colchão',
  },
  CAR_INTERIOR_CLEANING: {
    classes: 'bg-slate-100 text-slate-700',
    label: 'Limpeza Interior Automovel',
  },
  CAR_UPHOLSTERY: {
    classes: 'bg-cyan-50 text-cyan-700',
    label: 'Estofados Automovel',
  },
  CURTAIN_CLEANING: {
    classes: 'bg-indigo-50 text-indigo-700',
    label: 'Limpeza de Cortinas',
  },
}

interface ServiceBadgeProps {
  service: string
  size?: 'sm' | 'md'
}

export default function ServiceBadge({ service, size = 'sm' }: ServiceBadgeProps) {
  const config = serviceConfig[service] || {
    classes: 'bg-gray-50 text-gray-700',
    label: service,
  }

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${config.classes} ${
        size === 'sm' ? 'px-3 py-1 text-xs' : 'px-4 py-1.5 text-sm'
      }`}
    >
      {config.label}
    </span>
  )
}
