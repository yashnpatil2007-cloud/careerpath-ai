import {
  Cpu,
  Stethoscope,
  Briefcase,
  Palette,
  Microscope,
  Landmark,
  TrendingUp,
  Megaphone,
  GraduationCap,
} from 'lucide-react'

const ICON_MAP = {
  Cpu,
  Stethoscope,
  Briefcase,
  Palette,
  Microscope,
  Landmark,
  TrendingUp,
  Megaphone,
  GraduationCap,
}

export default function CategoryIcon({ name, className = 'h-5 w-5' }) {
  const Icon = ICON_MAP[name] || Briefcase
  return <Icon className={className} aria-hidden="true" />
}
