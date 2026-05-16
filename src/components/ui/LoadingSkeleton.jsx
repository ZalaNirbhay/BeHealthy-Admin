const LoadingSkeleton = ({ lines = 3, className = '' }) => {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton h-4" style={{ width: `${85 - i * 15}%` }} />
      ))}
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 4 }) => (
  <div className="space-y-2">
    <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {Array.from({ length: cols }).map((_, i) => (<div key={i} className="skeleton h-8" />))}
    </div>
    {Array.from({ length: rows }).map((_, r) => (
      <div key={r} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols }).map((_, c) => (<div key={c} className="skeleton h-6" />))}
      </div>
    ))}
  </div>
);

export const CardSkeleton = () => (
  <div className="glass rounded-2xl p-6 space-y-3">
    <div className="skeleton h-4 w-1/3" />
    <div className="skeleton h-8 w-1/2" />
    <div className="skeleton h-3 w-2/3" />
  </div>
);

export default LoadingSkeleton;
