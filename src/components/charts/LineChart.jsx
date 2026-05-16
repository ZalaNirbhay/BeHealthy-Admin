import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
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

const LineChartComponent = ({ data, lines = [{ dataKey: 'value', color: CHART_COLORS.primary, name: 'Value' }], xKey = 'name', height = 300 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <RechartsLineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
      <XAxis dataKey={xKey} stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
      <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
      <Tooltip content={<CustomTooltip />} />
      {lines.map((line, i) => (
        <Line key={i} type="monotone" dataKey={line.dataKey} stroke={line.color} strokeWidth={2} dot={false} name={line.name} />
      ))}
    </RechartsLineChart>
  </ResponsiveContainer>
);

export default LineChartComponent;
