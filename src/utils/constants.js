// App-wide constants
export const APP_NAME = 'BeHealthy';
export const APP_DESCRIPTION = 'Health & Fitness Admin Dashboard';

// Firestore collection names
export const COLLECTIONS = {
  USERS: 'users',
  DIET_PLANS: 'dietPlans',
  WORKOUTS: 'workouts',
  HEALTH_DATA: 'healthData',
  NOTIFICATIONS: 'notifications',
  FEEDBACK: 'feedback',
  APP_CONFIG: 'appConfig',
  ACTIVITY_LOG: 'activityLog',
};

// User roles
export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

// Status values
export const STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  BLOCKED: 'blocked',
};

// Diet plan categories
export const DIET_CATEGORIES = [
  'Weight Loss',
  'Muscle Gain',
  'Maintenance',
  'Keto',
  'Vegan',
  'Vegetarian',
  'High Protein',
  'Low Carb',
  'Mediterranean',
  'Diabetic Friendly',
];

// Difficulty levels
export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

// Workout muscle groups
export const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Core',
  'Legs',
  'Glutes',
  'Full Body',
  'Cardio',
  'Flexibility',
];

// Workout types
export const WORKOUT_TYPES = [
  'Strength',
  'Cardio',
  'HIIT',
  'Yoga',
  'Pilates',
  'Stretching',
  'CrossFit',
  'Calisthenics',
];

// Notification types
export const NOTIFICATION_TYPES = {
  GLOBAL: 'global',
  TARGETED: 'targeted',
  ANNOUNCEMENT: 'announcement',
  REMINDER: 'reminder',
};

// Feedback statuses
export const FEEDBACK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  DISMISSED: 'dismissed',
};

// Sidebar navigation items
export const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', path: '/', icon: 'LayoutDashboard' },
  { key: 'users', label: 'Users', path: '/users', icon: 'Users' },
  { key: 'health', label: 'Health Data', path: '/health', icon: 'Heart' },
  { key: 'diet', label: 'Diet Plans', path: '/diet', icon: 'Apple' },
  { key: 'workouts', label: 'Workouts', path: '/workouts', icon: 'Dumbbell' },
  { key: 'notifications', label: 'Notifications', path: '/notifications', icon: 'Bell' },
  { key: 'analytics', label: 'Analytics', path: '/analytics', icon: 'BarChart3' },
  { key: 'feedback', label: 'Feedback', path: '/feedback', icon: 'MessageSquare' },
  { key: 'storage', label: 'Storage', path: '/storage', icon: 'HardDrive' },
  { key: 'settings', label: 'Settings', path: '/settings', icon: 'Settings' },
];

// Pagination defaults
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

// Chart colors
export const CHART_COLORS = {
  primary: '#3b8eff',
  accent: '#19b35e',
  warning: '#f59e0b',
  danger: '#ef4444',
  purple: '#8b5cf6',
  pink: '#ec4899',
  cyan: '#06b6d4',
  orange: '#f97316',
};

export const CHART_COLOR_ARRAY = [
  '#3b8eff', '#19b35e', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#f97316', '#ef4444',
];
