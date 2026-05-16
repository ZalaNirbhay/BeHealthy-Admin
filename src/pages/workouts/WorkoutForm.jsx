import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { workoutSchema } from '../../utils/validators';
import { createWorkout, updateWorkout } from '../../services/workoutService';
import { uploadFile } from '../../services/storageService';
import { MUSCLE_GROUPS, DIFFICULTY_LEVELS, WORKOUT_TYPES } from '../../utils/constants';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';

const WorkoutForm = ({ workout, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const isEdit = !!workout;

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(workoutSchema),
    defaultValues: workout ? { title: workout.title, description: workout.description, muscleGroup: workout.muscleGroup, difficulty: workout.difficulty, type: workout.type, duration: workout.duration || 30, calories: workout.calories || 0 } : {},
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      let imageUrl = workout?.imageUrl || '';
      if (imageFile) imageUrl = await uploadFile(imageFile, `workouts/${Date.now()}_${imageFile.name}`);
      const payload = { ...data, imageUrl };
      if (isEdit) { await updateWorkout(workout.id, payload); toast.success('Updated'); } else { await createWorkout(payload); toast.success('Created'); }
      onSuccess?.();
    } catch { toast.error('Failed to save'); } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Title" placeholder="e.g. Full Body HIIT" error={errors.title?.message} {...register('title')} />
      <Textarea label="Description" placeholder="Describe the workout..." error={errors.description?.message} {...register('description')} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Select label="Muscle Group" options={MUSCLE_GROUPS} error={errors.muscleGroup?.message} {...register('muscleGroup')} />
        <Select label="Difficulty" options={DIFFICULTY_LEVELS} error={errors.difficulty?.message} {...register('difficulty')} />
        <Select label="Type" options={WORKOUT_TYPES} error={errors.type?.message} {...register('type')} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Duration (minutes)" type="number" placeholder="30" error={errors.duration?.message} {...register('duration')} />
        <Input label="Calories Burned" type="number" placeholder="250" error={errors.calories?.message} {...register('calories')} />
      </div>
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-gray-300">Image</label>
        <label className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
          <Upload size={16} className="text-gray-400" />
          <span className="text-sm text-gray-400">{imageFile ? imageFile.name : 'Choose image...'}</span>
          <input type="file" accept="image/*" className="hidden" onChange={e => setImageFile(e.target.files[0])} />
        </label>
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <Button type="submit" loading={loading}>{isEdit ? 'Update' : 'Create'}</Button>
      </div>
    </form>
  );
};

export default WorkoutForm;
