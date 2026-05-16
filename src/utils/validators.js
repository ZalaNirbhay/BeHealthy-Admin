import { z } from 'zod';

/**
 * Login form schema
 */
export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

/**
 * Diet plan form schema
 */
export const dietPlanSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),
  description: z.string().min(1, 'Description is required').max(500, 'Description too long'),
  category: z.string().min(1, 'Category is required'),
  difficulty: z.string().min(1, 'Difficulty is required'),
  goalType: z.string().min(1, 'Goal type is required'),
  calories: z.coerce.number().min(100, 'Min 100 kcal').max(10000, 'Max 10000 kcal'),
  duration: z.string().min(1, 'Duration is required'),
  status: z.string().default('draft'),
});

/**
 * Workout form schema
 */
export const workoutSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),
  description: z.string().min(1, 'Description is required').max(500, 'Description too long'),
  muscleGroup: z.string().min(1, 'Muscle group is required'),
  difficulty: z.string().min(1, 'Difficulty is required'),
  type: z.string().min(1, 'Type is required'),
  duration: z.coerce.number().min(1, 'Duration is required').max(300, 'Max 300 minutes'),
  calories: z.coerce.number().min(0).max(5000).optional(),
  status: z.string().default('draft'),
});

/**
 * Notification form schema
 */
export const notificationSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),
  body: z.string().min(1, 'Body is required').max(500, 'Body too long'),
  type: z.string().min(1, 'Type is required'),
  targetAudience: z.string().default('all'),
});

/**
 * Feedback response schema
 */
export const feedbackResponseSchema = z.object({
  response: z.string().min(1, 'Response is required').max(1000, 'Response too long'),
  status: z.string().min(1, 'Status is required'),
});

/**
 * Settings/profile schema
 */
export const profileSchema = z.object({
  displayName: z.string().min(1, 'Name is required').max(50, 'Name too long'),
  email: z.string().email('Invalid email'),
});

/**
 * Password change schema
 */
export const passwordSchema = z.object({
  currentPassword: z.string().min(6, 'Current password required'),
  newPassword: z.string().min(6, 'Min 6 characters'),
  confirmPassword: z.string().min(6, 'Confirm password required'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});
