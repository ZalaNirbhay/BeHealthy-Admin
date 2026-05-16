import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { formatCompactNumber } from '../../utils/formatters';

const StatCard = ({ title, value, change, changeLabel, icon: Icon, color = 'primary', className = '' }) => {
  const colors = {
    primary: 'from-primary-500/20 to-primary-600/5 text-primary-400',
    accent: 'from-accent-500/20 to-accent-600/5 text-accent-400',
    purple: 'from-purple-500/20 to-purple-600/5 text-purple-400',
    orange: 'from-orange-500/20 to-orange-600/5 text-orange-400',
    pink: 'from-pink-500/20 to-pink-600/5 text-pink-400',
    cyan: 'from-cyan-500/20 to-cyan-600/5 text-cyan-400',
  };

  const isPositive = change > 0;
  const isNeutral = change === 0 || change === undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`glass rounded-2xl p-5 relative overflow-hidden group ${className}`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${colors[color]} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-400 font-medium">{title}</span>
          {Icon && (
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center`}>
              <Icon size={18} />
            </div>
          )}
        </div>
        <div className="text-3xl font-bold text-white mb-1">
          {typeof value === 'number' ? formatCompactNumber(value) : value}
        </div>
        {(change !== undefined || changeLabel) && (
          <div className="flex items-center gap-1.5 text-xs">
            {!isNeutral && (isPositive ? (
              <TrendingUp size={14} className="text-accent-400" />
            ) : (
              <TrendingDown size={14} className="text-red-400" />
            ))}
            {isNeutral && <Minus size={14} className="text-gray-500" />}
            <span className={isPositive ? 'text-accent-400' : isNeutral ? 'text-gray-500' : 'text-red-400'}>
              {change !== undefined ? `${isPositive ? '+' : ''}${change}%` : ''} {changeLabel || ''}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;
