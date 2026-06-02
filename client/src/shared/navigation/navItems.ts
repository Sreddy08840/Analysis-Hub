import {
  BarChart3,
  LineChart,
  PieChart,
  ShieldCheck,
  Target,
  TrendingUp,
  User,
  Wallet,
} from 'lucide-react'
import type { ComponentType } from 'react'

export type NavItem = {
  key: string
  label: string
  to: string
  Icon: ComponentType<{ className?: string }>
  disabled?: boolean
}

export const navItems: NavItem[] = [
  { key: 'home', label: 'Dashboard', to: '/', Icon: BarChart3 },
  { key: 'profile', label: 'Profile', to: '/profile', Icon: User },
  { key: 'data', label: 'Data Analysis', to: '/analysis/data', Icon: LineChart },
  { key: 'stats', label: 'Statistical', to: '/analysis/statistical', Icon: PieChart },
  { key: 'swot', label: 'SWOT', to: '/analysis/swot', Icon: Target },
  { key: 'rca', label: 'Root Cause', to: '/analysis/root-cause', Icon: ShieldCheck },
  { key: 'market', label: 'Market', to: '/analysis/market', Icon: TrendingUp, disabled: true },
  { key: 'financial', label: 'Financial', to: '/analysis/financial', Icon: Wallet },
]

