import { useEffect, useState } from 'react'
import { USER_STORAGE_KEY } from '../../api/client'
import { fetchDashboardSummary } from '../../api/dashboardApi'
import DepartmentDonutCard from '../../components/dashboard/DepartmentDonutCard'
import LoginActivityCard from '../../components/dashboard/LoginActivityCard'
import RecentActivitiesCard from '../../components/dashboard/RecentActivitiesCard'
import StatCard from '../../components/dashboard/StatCard'
import WeeklyOverviewCard from '../../components/dashboard/WeeklyOverviewCard'
import WelcomeBanner from '../../components/dashboard/WelcomeBanner'

const DEFAULT_KPIS = [
  { id: 'patients', title: 'Total Patients', value: '—', growth: 'Loading...', icon: 'users' },
  { id: 'doctors', title: 'Active Doctors', value: '—', growth: 'Loading...', icon: 'stethoscope' },
  { id: 'appointments', title: 'Appointments', value: '—', growth: 'Loading...', icon: 'calendar' },
  { id: 'reports', title: 'Lab Reports', value: '—', growth: 'Loading...', icon: 'file-text' },
]

function getLoggedInName(currentUser) {
  if (currentUser?.fullName || currentUser?.name) {
    return currentUser.fullName || currentUser.name
  }
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY)
    const user = raw ? JSON.parse(raw) : null
    return user?.fullName || user?.name || 'Admin'
  } catch {
    return 'Admin'
  }
}

function DashboardPage({ onNavigate, currentUser }) {
  const [range, setRange] = useState('7d')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState({
    kpiStats: DEFAULT_KPIS,
    overview: [],
    departmentDistribution: { total: 0, items: [] },
    recentActivities: [],
    loginActivity: [],
  })
  const userName = getLoggedInName(currentUser)

  useEffect(() => {
    let active = true
    fetchDashboardSummary(range)
      .then((res) => {
        if (!active) return
        setSummary({
          kpiStats: res.kpiStats || DEFAULT_KPIS,
          overview: res.overview || [],
          departmentDistribution: res.departmentDistribution || {
            total: 0,
            items: [],
          },
          recentActivities: res.recentActivities || [],
          loginActivity: res.loginActivity || [],
        })
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load dashboard summary.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [range])

  return (
    <div className="space-y-4">
      {/* Welcome Banner with Hospital Image */}
      <WelcomeBanner userName={userName} />

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#b91c1c]">
          {error}
        </div>
      )}

      {/* 4 KPI Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {summary.kpiStats.map((stat) => (
          <StatCard
            key={stat.id}
            title={stat.title}
            value={stat.value}
            growth={stat.growth}
            icon={stat.icon}
          />
        ))}
      </section>

      {/* Weekly Overview + Department Distribution */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 xl:col-span-8">
          <WeeklyOverviewCard
            data={summary.overview}
            range={range}
            onRangeChange={(nextRange) => {
              setLoading(true)
              setRange(nextRange)
            }}
            loading={loading}
          />
        </div>
        <div className="lg:col-span-5 xl:col-span-4">
          <DepartmentDonutCard distribution={summary.departmentDistribution} />
        </div>
      </section>

      {/* Recent Activities + Login Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 xl:col-span-7">
          <RecentActivitiesCard
            activities={summary.recentActivities}
            onViewAll={() => onNavigate?.('audit-logs')}
          />
        </div>
        <div className="lg:col-span-6 xl:col-span-5">
          <LoginActivityCard
            data={summary.loginActivity}
            onViewAll={() => onNavigate?.('audit-logs')}
          />
        </div>
      </section>
    </div>
  )
}

export default DashboardPage
