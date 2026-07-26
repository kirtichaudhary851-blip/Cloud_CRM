import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts'
import { ChartCard } from './ChartCard.jsx'
import { DEAL_STAGE_COLORS } from '../../constants/chartColors.js'
import { formatNumber } from '../../utils/formatNumber.js'

// Won vs Lost Deals — Pie Chart. Reads GET /analytics/deals/won-lost.
// Two slices only, colored with the shared status green/red (state, not
// arbitrary identity) — a legend is required for 2+ series so the reader
// never has to rely on color-matching alone.
export function WonLostPieChart({ data, isLoading }) {
  const chart = data?.chart || []
  const totalCount = chart.reduce((sum, slice) => sum + slice.count, 0)
  const isEmpty = totalCount === 0

  return (
    <ChartCard
      title="Won vs Lost Deals"
      subtitle={isEmpty ? 'No closed deals in this period yet' : `${data.winRate}% win rate`}
      isLoading={isLoading}
      isEmpty={isEmpty}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={chart} dataKey="count" nameKey="label" outerRadius="75%" paddingAngle={2}>
            {chart.map((slice) => (
              <Cell key={slice.status} fill={DEAL_STAGE_COLORS[slice.status]} stroke="#fff" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => formatNumber(value)} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
