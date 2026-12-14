import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react'

const VARIANTS = {
  error: {
    wrapper: 'border-red-200 bg-red-50 text-red-900',
    icon: AlertCircle,
    iconColor: 'text-red-600',
  },
  success: {
    wrapper: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  warning: {
    wrapper: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  info: {
    wrapper: 'border-indigo-200 bg-indigo-50 text-indigo-950',
    icon: Info,
    iconColor: 'text-indigo-600',
  },
}

export default function StatusAlert({ variant = 'info', title, children, className = '' }) {
  const config = VARIANTS[variant] || VARIANTS.info
  const Icon = config.icon

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${config.wrapper} ${className}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconColor}`} />
      <div className="space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className="leading-relaxed opacity-95">{children}</div>
      </div>
    </div>
  )
}
