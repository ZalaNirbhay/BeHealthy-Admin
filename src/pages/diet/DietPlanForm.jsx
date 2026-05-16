import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { dietPlanSchema } from '../../utils/validators';
import { createDietPlan, updateDietPlan } from '../../services/dietService';
import { uploadFile } from '../../services/storageService';
import { DIET_CATEGORIES, DIFFICULTY_LEVELS } from '../../utils/constants';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';

const DietPlanForm = ({ plan, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const isEdit = !!plan;

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(dietPlanSchema),
    defaultValues: plan ? { title: plan.title, description: plan.description, category: plan.category, difficulty: plan.difficulty, goalType: plan.goalType || '', calories: plan.calories || 2000, duration: plan.duration || '', status: plan.status || 'draft' } : {},
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      let imageUrl = plan?.imageUrl || '';
      if (imageFile) {
        imageUrl = await uploadFile(imageFile, `dietPlans/${Date.now()}_${imageFile.name}`, setUploadProgress);
      }
      const payload = { ...data, imageUrl };
      if (isEdit) { await updateDietPlan(plan.id, payload); toast.success('Plan updated'); }
      else { await createDietPlan(payload); toast.success('Plan created'); }
      onSuccess?.();
    } catch { toast.error('Failed to save plan'); } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Title" placeholder="e.g. 7-Day Keto Plan" error={errors.title?.message} {...register('title')} />
      <Textarea label="Description" placeholder="Describe this diet plan..." error={errors.description?.message} {...register('description')} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select label="Category" options={DIET_CATEGORIES} error={errors.category?.message} {...register('category')} />
        <Select label="Difficulty" options={DIFFICULTY_LEVELS} error={errors.difficulty?.message} {...register('difficulty')} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select label="Goal Type" options={['Weight Loss', 'Muscle Gain', 'Maintenance', 'General Health']} error={errors.goalType?.message} {...register('goalType')} />
        <Input label="Calories (kcal)" type="number" placeholder="2000" error={errors.calories?.message} {...register('calories')} />
      </div>
      <Input label="Duration" placeholder="e.g. 7 days, 4 weeks" error={errors.duration?.message} {...register('duration')} />
      
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-gray-300">Image</label>
        <label className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
          <Upload size={16} className="text-gray-400" />
          <span className="text-sm text-gray-400">{imageFile ? imageFile.name : 'Choose image...'}</span>
          <input type="file" accept="image/*" className="hidden" onChange={e => setImageFile(e.target.files[0])} />
        </label>
        {uploadProgress > 0 && uploadProgress < 100 && (
          <div className="w-full bg-white/5 rounded-full h-1.5"><div className="bg-primary-500 h-1.5 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} /></div>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="submit" loading={loading}>{isEdit ? 'Update Plan' : 'Create Plan'}</Button>
      </div>
    </form>
  );
};

export default DietPlanForm;
