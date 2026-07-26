import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { CHART_CHROME } from '../../constants/chartColors.js'

// Shared single-series line renderer used by both Monthly Revenue and
// Revenue Trend (RevenueLineChart.jsx / RevenueTrendChart.jsx) — same
// "DashboardCard.jsx" idea: one configurable component instead of two
// near-identical copies. Mark spec: 2px line, filled end-dots with a white
// ring so they stay legible where the line crosses them, hairline
// gridlines, no legend (single series — the card title already names it).
export function SimpleLineChart({ data, xKey, yKey, color, valueFormatter = (value) => value }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={CHART_CHROME.gridline} />
        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 11, fill: CHART_CHROME.axisText }}
          axisLine={{ stroke: CHART_CHROME.gridline }}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: CHART_CHROME.axisText }}
          axisLine={false}
          tickLine={false}
          tickFormatter={valueFormatter}
          width={70}
        />
        <Tooltip formatter={(value) => valueFormatter(value)} contentStyle={{ borderRadius: 12, fontSize: 12, borderColor: CHART_CHROME.gridline }} />
        <Line
          type="monotone"
          dataKey={yKey}
          stroke={color}
          strokeWidth={2}
          dot={{ r: 4, fill: color, strokeWidth: 2, stroke: '#fff' }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
