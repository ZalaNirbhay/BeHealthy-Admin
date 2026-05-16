import { PieChart as RechartsPieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { CHART_COLOR_ARRAY } from '../../utils/constants';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-heavy rounded-xl p-3 shadow-xl">
      <p className="text-sm font-semibold" style={{ color: payload[0].payload.fill }}>{payload[0].name}: {payload[0].value}</p>
    </div>
  );
};

const PieChartComponent = ({ data, height = 300, colors = CHART_COLOR_ARRAY }) => (
  <ResponsiveContainer width="100%" height={height}>
    <RechartsPieChart>
      <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
        {data.map((_, i) => (<Cell key={i} fill={colors[i % colors.length]} />))}
      </Pie>
      <Tooltip content={<CustomTooltip />} />
      <Legend wrapperStyle={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }} />
    </RechartsPieChart>
  </ResponsiveContainer>
);

export default PieChartComponent;
