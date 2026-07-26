import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts'
import { ChartCard } from './ChartCard.jsx'
import { TASK_STATUS_COLORS } from '../../constants/chartColors.js'
import { formatNumber } from '../../utils/formatNumber.js'

// Task Status — Donut Chart. Reads GET /analytics/tasks/status, which
// always returns all 3 statuses (Pending/In Progress/Completed) even at
// zero. Each status is mapped to a color that carries meaning (amber =
// pending, blue = active, green = done) rather than an arbitrary hue.
export function TaskStatusDonutChart({ data, isLoading }) {
  const chart = data?.chart || []
  const totalCount = chart.reduce((sum, slice) => sum + slice.count, 0)
  const isEmpty = totalCount === 0

  return (
    <ChartCard title="Task Status" subtitle="Every task, by current status" isLoading={isLoading} isEmpty={isEmpty}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={chart} dataKey="count" nameKey="label" innerRadius="55%" outerRadius="80%" paddingAngle={2}>
            {chart.map((slice) => (
              <Cell key={slice.status} fill={TASK_STATUS_COLORS[slice.status]} stroke="#fff" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => formatNumber(value)} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
