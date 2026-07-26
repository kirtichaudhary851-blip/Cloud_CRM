import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ChartCard } from './ChartCard.jsx'
import { CHART_COLORS, CHART_CHROME } from '../../constants/chartColors.js'
import { formatNumber } from '../../utils/formatNumber.js'

// Contacts Growth — Area Chart. Reads GET /analytics/contacts/growth
// (defaults to the last 12 months, respects the date filter otherwise).
// Single series, so the fill is a light gradient wash of the line color
// (never a saturated block) and there's no legend box — the card title
// already says what's plotted.
export function ContactsGrowthAreaChart({ data, isLoading }) {
  const chart = data?.chart || []
  const isEmpty = chart.every((point) => point.count === 0)

  return (
    <ChartCard title="Contacts Growth" subtitle="New contacts added per month" isLoading={isLoading} isEmpty={isEmpty}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chart} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="contactsGrowthFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.aqua} stopOpacity={0.35} />
              <stop offset="100%" stopColor={CHART_COLORS.aqua} stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={CHART_CHROME.gridline} />
          <XAxis
            dataKey="month"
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
          <Tooltip formatter={(value) => formatNumber(value)} contentStyle={{ borderRadius: 12, fontSize: 12, borderColor: CHART_CHROME.gridline }} />
          <Area
            type="monotone"
            dataKey="count"
            stroke={CHART_COLORS.aqua}
            strokeWidth={2}
            fill="url(#contactsGrowthFill)"
            dot={{ r: 3, fill: CHART_COLORS.aqua }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
