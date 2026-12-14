import { Info } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function DemoModeBanner() {
  const { isDemoMode } = useAuth()

  if (!isDemoMode) return null

  return (
    <div className="border-b border-amber-200 bg-amber-50/90 px-4 py-2 text-xs text-amber-900">
      <div className="container-page flex flex-wrap items-center justify-center gap-2 text-center">
        <Info className="h-3.5 w-3.5 shrink-0 text-amber-700" />
        <span>
          <strong>Demo Mode Active:</strong> Supabase credentials are not configured in{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">.env</code>.
          Assessments and profiles run locally in your browser and are not stored remotely.
        </span>
      </div>
    </div>
  )
}
