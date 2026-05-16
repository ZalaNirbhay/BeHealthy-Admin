import { forwardRef } from 'react';

const Textarea = forwardRef(({ label, error, className = '', ...props }, ref) => {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-medium text-gray-300">{label}</label>}
      <textarea
        ref={ref}
        className={`w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-200 placeholder-gray-500
          focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-all duration-200 resize-none
          ${error ? 'border-red-500/50 focus:ring-red-500/50' : ''} ${className}`}
        rows={4}
        {...props}
      />
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
});

Textarea.displayName = 'Textarea';
export default Textarea;
