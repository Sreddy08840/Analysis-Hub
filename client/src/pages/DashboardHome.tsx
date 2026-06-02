import { useAuth } from '../app/providers/AuthProvider'
import '../features/dashboard/chartConfig'
import {
  ActivityTimelineCard,
  AnalysisDistributionChartCard,
  MonthlyUsageChartCard,
  RecentAnalysesCard,
  StatCards,
  WelcomeCard,
} from '../features/dashboard/DashboardWidgets'

export function DashboardHomePage() {
  const { user } = useAuth()

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6">
      <WelcomeCard name={user?.name} />

      <StatCards />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="grid gap-4 lg:col-span-2">
          <MonthlyUsageChartCard />
        </div>
        <AnalysisDistributionChartCard />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentAnalysesCard />
        </div>
        <ActivityTimelineCard />
      </div>
    </div>
  )
}

