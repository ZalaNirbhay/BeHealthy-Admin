import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

/**
 * Format a Firestore timestamp or Date to readable string
 */
export const formatDate = (date, pattern = 'MMM dd, yyyy') => {
  if (!date) return '—';
  const d = date?.toDate ? date.toDate() : date instanceof Date ? date : parseISO(date);
  return isValid(d) ? format(d, pattern) : '—';
};

/**
 * Format date to relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (date) => {
  if (!date) return '—';
  const d = date?.toDate ? date.toDate() : date instanceof Date ? date : parseISO(date);
  return isValid(d) ? formatDistanceToNow(d, { addSuffix: true }) : '—';
};

/**
 * Format date and time
 */
export const formatDateTime = (date) => formatDate(date, 'MMM dd, yyyy HH:mm');

/**
 * Format number with commas
 */
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0';
  return new Intl.NumberFormat('en-US').format(num);
};

/**
 * Format number as compact (e.g., 1.2K, 3.4M)
 */
export const formatCompactNumber = (num) => {
  if (num === null || num === undefined) return '0';
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 1,
  }).format(num);
};

/**
 * Format percentage
 */
export const formatPercentage = (value, decimals = 1) => {
  if (value === null || value === undefined) return '0%';
  return `${Number(value).toFixed(decimals)}%`;
};

/**
 * Format BMI value
 */
export const formatBMI = (bmi) => {
  if (!bmi) return '—';
  const val = Number(bmi);
  return val.toFixed(1);
};

/**
 * Get BMI category
 */
export const getBMICategory = (bmi) => {
  if (!bmi) return { label: 'Unknown', color: 'gray' };
  const val = Number(bmi);
  if (val < 18.5) return { label: 'Underweight', color: 'blue' };
  if (val < 25) return { label: 'Normal', color: 'green' };
  if (val < 30) return { label: 'Overweight', color: 'yellow' };
  return { label: 'Obese', color: 'red' };
};

/**
 * Format file size
 */
export const formatFileSize = (bytes) => {
  if (!bytes) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
};

/**
 * Format calories
 */
export const formatCalories = (cal) => {
  if (!cal) return '0 kcal';
  return `${formatNumber(cal)} kcal`;
};

/**
 * Truncate text
 */
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

/**
 * Get initials from name
 */
export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Get status badge color
 */
export const getStatusColor = (status) => {
  const map = {
    active: 'bg-accent-500/20 text-accent-400 border-accent-500/30',
    inactive: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    suspended: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    blocked: 'bg-red-500/20 text-red-400 border-red-500/30',
    pending: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    resolved: 'bg-green-500/20 text-green-400 border-green-500/30',
    in_progress: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    dismissed: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    published: 'bg-accent-500/20 text-accent-400 border-accent-500/30',
    draft: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  };
  return map[status] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
};
