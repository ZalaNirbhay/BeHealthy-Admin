import { AreaChart as RechartsAreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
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

const AreaChartComponent = ({ data, dataKey = 'value', xKey = 'name', color = CHART_COLORS.primary, height = 300, name = 'Value' }) => (
  <ResponsiveContainer width="100%" height={height}>
    <RechartsAreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
      <defs>
        <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor={color} stopOpacity={0.3} />
          <stop offset="95%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
      <XAxis dataKey={xKey} stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
      <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
      <Tooltip content={<CustomTooltip />} />
      <Area type="monotone" dataKey={dataKey} stroke={color} fillOpacity={1} fill={`url(#gradient-${dataKey})`} strokeWidth={2} name={name} />
    </RechartsAreaChart>
  </ResponsiveContainer>
);

export default AreaChartComponent;
