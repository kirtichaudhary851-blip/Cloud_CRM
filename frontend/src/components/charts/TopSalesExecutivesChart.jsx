import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LabelList, ResponsiveContainer } from 'recharts'
import { ChartCard } from './ChartCard.jsx'
import { CHART_COLORS, CHART_CHROME } from '../../constants/chartColors.js'
import { formatCurrency } from '../../utils/formatNumber.js'

// Top Sales Executives — horizontal Bar Chart. Reads
// GET /analytics/sales-executives/top (top 5 by closed-won revenue).
// Recharts calls a horizontal bar layout="vertical" (the VALUE axis runs
// horizontally; the CATEGORY axis — names — runs vertically), which is
// the reverse of what the names suggest the first time you see it.
export function TopSalesExecutivesChart({ data, isLoading }) {
  const leaderboard = data?.leaderboard || []
  const isEmpty = leaderboard.length === 0

  return (
    <ChartCard
      title="Top Sales Executives"
      subtitle="Ranked by closed-won revenue"
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyMessage="No won deals in this period yet."
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={leaderboard} layout="vertical" margin={{ top: 8, right: 32, left: 8, bottom: 0 }}>
          <CartesianGrid horizontal={false} stroke={CHART_CHROME.gridline} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: CHART_CHROME.axisText }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatCurrency}
          />
          <YAxis
            type="category"
            dataKey="fullName"
            tick={{ fontSize: 12, fill: CHART_CHROME.axisText }}
            axisLine={false}
            tickLine={false}
            width={110}
          />
          <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ borderRadius: 12, fontSize: 12, borderColor: CHART_CHROME.gridline }} />
          <Bar dataKey="totalRevenue" fill={CHART_COLORS.blue} radius={[0, 4, 4, 0]} maxBarSize={22}>
            <LabelList dataKey="totalRevenue" position="right" formatter={formatCurrency} style={{ fontSize: 11, fill: '#52514e' }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
