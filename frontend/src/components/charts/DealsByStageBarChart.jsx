import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ChartCard } from './ChartCard.jsx'
import { DEAL_STAGE_COLORS, CHART_CHROME } from '../../constants/chartColors.js'
import { formatNumber } from '../../utils/formatNumber.js'

// Deals by Stage — Bar Chart. Reads GET /analytics/deals/by-stage, which
// always returns all 5 pipeline stages in order (New -> Qualified ->
// Proposal -> Won -> Lost) even when a stage has zero deals — see
// getDealsByStage's comment on why that matters for a bar chart.
export function DealsByStageBarChart({ data, isLoading }) {
  const chart = data?.chart || []
  const isEmpty = chart.every((stage) => stage.count === 0)

  return (
    <ChartCard title="Deals by Stage" subtitle="Where every deal currently sits in the pipeline" isLoading={isLoading} isEmpty={isEmpty}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chart} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={CHART_CHROME.gridline} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: CHART_CHROME.axisText }}
            axisLine={{ stroke: CHART_CHROME.gridline }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: CHART_CHROME.axisText }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatNumber}
            width={36}
            allowDecimals={false}
          />
          <Tooltip
            formatter={(value) => [formatNumber(value), 'Deals']}
            contentStyle={{ borderRadius: 12, fontSize: 12, borderColor: CHART_CHROME.gridline }}
          />
          {/* One Bar series ("count"), but each bar gets its own Cell fill
              so the stage colors from chartColors.js show per-bar instead
              of every bar sharing one color. */}
          <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={40}>
            {chart.map((stage) => (
              <Cell key={stage.stage} fill={DEAL_STAGE_COLORS[stage.stage]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
