import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit, Trash2, Eye, EyeOff, Apple } from 'lucide-react';
import { getDietPlans, deleteDietPlan, toggleDietPlanStatus } from '../../services/dietService';
import { useDebounce } from '../../hooks/useDebounce';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Modal from '../../components/ui/Modal';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import DietPlanForm from './DietPlanForm';
import { DIET_CATEGORIES, DIFFICULTY_LEVELS } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

const DietPlansPage = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editPlan, setEditPlan] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const fetchPlans = async () => {
    try { setLoading(true); const data = await getDietPlans(); setPlans(data); } catch { toast.error('Failed to load plans'); } finally { setLoading(false); }
  };
  useEffect(() => { fetchPlans(); }, []);

  const filtered = useMemo(() => {
    let result = plans;
    if (debouncedSearch) { const t = debouncedSearch.toLowerCase(); result = result.filter(p => p.title?.toLowerCase().includes(t)); }
    if (catFilter) result = result.filter(p => p.category === catFilter);
    return result;
  }, [plans, debouncedSearch, catFilter]);

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteDietPlan(deleteId); setPlans(prev => prev.filter(p => p.id !== deleteId)); toast.success('Plan deleted'); } catch { toast.error('Failed to delete'); }
    finally { setDeleting(false); setDeleteId(null); }
  };

  const handleToggle = async (plan) => {
    try { await toggleDietPlanStatus(plan.id, plan.status); setPlans(prev => prev.map(p => p.id === plan.id ? { ...p, status: p.status === 'published' ? 'draft' : 'published' } : p)); toast.success('Status updated'); } catch { toast.error('Failed to update'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Diet Plans</h1>
          <p className="text-sm text-gray-400 mt-1">{filtered.length} plans</p>
        </div>
        <Button icon={Plus} onClick={() => { setEditPlan(null); setShowForm(true); }}>Add Plan</Button>
      </div>

      <Card hover={false} className="!p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1"><Input icon={Search} placeholder="Search plans..." value={search} onChange={e => setSearch(e.target.value)} /></div>
          <select value={catFilter} onChange={e => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-gray-300 cursor-pointer focus:outline-none">
            <option value="">All Categories</option>
            {DIET_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </Card>

      {loading ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{[1,2,3].map(i => <CardSkeleton key={i} />)}</div> : filtered.length === 0 ? (
        <EmptyState title="No diet plans" description="Create your first diet plan to get started." icon={Apple} action={<Button icon={Plus} onClick={() => setShowForm(true)}>Create Plan</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((plan, i) => (
            <motion.div key={plan.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="h-full flex flex-col">
                {plan.imageUrl && <img src={plan.imageUrl} alt={plan.title} className="w-full h-40 object-cover rounded-xl mb-3" />}
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-base font-semibold text-white">{plan.title || 'Untitled'}</h3>
                  <Badge variant={plan.status === 'published' ? 'success' : 'warning'}>{plan.status || 'draft'}</Badge>
                </div>
                <p className="text-xs text-gray-400 mb-3 line-clamp-2">{plan.description || 'No description'}</p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {plan.category && <Badge variant="info">{plan.category}</Badge>}
                  {plan.difficulty && <Badge variant="purple">{plan.difficulty}</Badge>}
                </div>
                <div className="mt-auto flex items-center gap-2 pt-3 border-t border-white/5">
                  <Button variant="ghost" size="sm" icon={Edit} onClick={() => { setEditPlan(plan); setShowForm(true); }}>Edit</Button>
                  <Button variant="ghost" size="sm" icon={plan.status === 'published' ? EyeOff : Eye} onClick={() => handleToggle(plan)}>
                    {plan.status === 'published' ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Button variant="ghost" size="sm" icon={Trash2} className="!text-red-400" onClick={() => setDeleteId(plan.id)}>Delete</Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editPlan ? 'Edit Diet Plan' : 'Create Diet Plan'} size="lg">
        <DietPlanForm plan={editPlan} onSuccess={() => { setShowForm(false); fetchPlans(); }} />
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} title="Delete Diet Plan" message="This will permanently delete this diet plan." confirmText="Delete" />
    </div>
  );
};

export default DietPlansPage;
