import { ChartCard } from './ChartCard.jsx'
import { SimpleLineChart } from './SimpleLineChart.jsx'
import { CHART_COLORS } from '../../constants/chartColors.js'
import { formatCurrency } from '../../utils/formatNumber.js'

// Monthly Revenue — Line Chart. Reads GET /analytics/revenue/monthly,
// which always returns the last 12 calendar months regardless of the page's
// active date filter (see analytics.service.js's getMonthlyRevenue for why).
export function RevenueLineChart({ data, isLoading }) {
  const chart = data?.chart || []
  const isEmpty = chart.every((point) => point.revenue === 0)

  return (
    <ChartCard title="Monthly Revenue" subtitle="Closed-won revenue, last 12 months" isLoading={isLoading} isEmpty={isEmpty}>
      <SimpleLineChart data={chart} xKey="month" yKey="revenue" color={CHART_COLORS.blue} valueFormatter={formatCurrency} />
    </ChartCard>
  )
}
