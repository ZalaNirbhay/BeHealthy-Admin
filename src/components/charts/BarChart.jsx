import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CHART_COLORS } from '../../utils/constants';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-heavy rounded-xl p-3 shadow-xl">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: entry.color }}>{entry.name}: {entry.value}</p>
      ))}
    </div>
  );
};

const BarChartComponent = ({ data, dataKey = 'value', xKey = 'name', color = CHART_COLORS.accent, height = 300, name = 'Value' }) => (
  <ResponsiveContainer width="100%" height={height}>
    <RechartsBarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
      <XAxis dataKey={xKey} stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
      <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
      <Tooltip content={<CustomTooltip />} />
      <Bar dataKey={dataKey} fill={color} radius={[6, 6, 0, 0]} name={name} />
    </RechartsBarChart>
  </ResponsiveContainer>
);

export default BarChartComponent;
