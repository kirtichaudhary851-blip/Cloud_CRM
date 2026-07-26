import { ChartCard } from './ChartCard.jsx'
import { SimpleLineChart } from './SimpleLineChart.jsx'
import { CHART_COLORS } from '../../constants/chartColors.js'
import { formatCurrency } from '../../utils/formatNumber.js'

// Revenue Trend — Line Chart. Reads GET /analytics/revenue/trend, which DOES
// respect the page's active date filter — this is the chart the Date Range
// Filter / Quick Filters visibly drive. `granularity` ('day' or 'month') is
// decided server-side (resolveGranularity in resolveDateRange.js) based on
// how wide the selected window is, so the subtitle reflects whichever the
// backend chose rather than guessing on the frontend.
export function RevenueTrendChart({ data, isLoading }) {
  const chart = data?.chart || []
  const isEmpty = chart.every((point) => point.revenue === 0)
  const subtitle = data?.granularity === 'day' ? 'Daily revenue for the selected period' : 'Monthly revenue for the selected period'

  return (
    <ChartCard title="Revenue Trend" subtitle={subtitle} isLoading={isLoading} isEmpty={isEmpty}>
      <SimpleLineChart data={chart} xKey="label" yKey="revenue" color={CHART_COLORS.blue} valueFormatter={formatCurrency} />
    </ChartCard>
  )
}
