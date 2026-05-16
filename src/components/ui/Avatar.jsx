import { getInitials } from '../../utils/formatters';

const Avatar = ({ src, name, size = 'md', className = '' }) => {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-lg' };

  if (src) {
    return (
      <img src={src} alt={name || 'Avatar'} className={`${sizes[size]} rounded-full object-cover ring-2 ring-white/10 ${className}`} />
    );
  }

  return (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center font-semibold text-white ring-2 ring-white/10 ${className}`}>
      {getInitials(name)}
    </div>
  );
};

export default Avatar;
