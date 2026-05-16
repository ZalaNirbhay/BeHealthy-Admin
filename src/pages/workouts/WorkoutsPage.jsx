import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit, Trash2, Dumbbell } from 'lucide-react';
import { getWorkouts, deleteWorkout } from '../../services/workoutService';
import { useDebounce } from '../../hooks/useDebounce';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Modal from '../../components/ui/Modal';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import WorkoutForm from './WorkoutForm';
import { MUSCLE_GROUPS } from '../../utils/constants';
import toast from 'react-hot-toast';

const WorkoutsPage = () => {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [mgFilter, setMgFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const fetchData = async () => {
    try { setLoading(true); setWorkouts(await getWorkouts()); } catch { toast.error('Failed to load'); } finally { setLoading(false); }
  };
  useEffect(() => { fetchData(); }, []);

  const filtered = useMemo(() => {
    let r = workouts;
    if (debouncedSearch) { const t = debouncedSearch.toLowerCase(); r = r.filter(w => w.title?.toLowerCase().includes(t)); }
    if (mgFilter) r = r.filter(w => w.muscleGroup === mgFilter);
    return r;
  }, [workouts, debouncedSearch, mgFilter]);

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteWorkout(deleteId); setWorkouts(prev => prev.filter(w => w.id !== deleteId)); toast.success('Deleted'); } catch { toast.error('Failed'); }
    finally { setDeleting(false); setDeleteId(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-white">Workouts</h1><p className="text-sm text-gray-400 mt-1">{filtered.length} workouts</p></div>
        <Button icon={Plus} onClick={() => { setEditItem(null); setShowForm(true); }}>Add Workout</Button>
      </div>

      <Card hover={false} className="!p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1"><Input icon={Search} placeholder="Search workouts..." value={search} onChange={e => setSearch(e.target.value)} /></div>
          <select value={mgFilter} onChange={e => setMgFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-gray-300 cursor-pointer focus:outline-none">
            <option value="">All Muscle Groups</option>
            {MUSCLE_GROUPS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </Card>

      {loading ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{[1,2,3].map(i => <CardSkeleton key={i} />)}</div> : filtered.length === 0 ? (
        <EmptyState title="No workouts" description="Add your first workout." icon={Dumbbell} action={<Button icon={Plus} onClick={() => setShowForm(true)}>Add Workout</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((w, i) => (
            <motion.div key={w.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="h-full flex flex-col">
                {w.imageUrl && <img src={w.imageUrl} alt={w.title} className="w-full h-40 object-cover rounded-xl mb-3" />}
                <h3 className="text-base font-semibold text-white mb-1">{w.title || 'Untitled'}</h3>
                <p className="text-xs text-gray-400 mb-3 line-clamp-2">{w.description || 'No description'}</p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {w.muscleGroup && <Badge variant="info">{w.muscleGroup}</Badge>}
                  {w.difficulty && <Badge variant="purple">{w.difficulty}</Badge>}
                  {w.type && <Badge>{w.type}</Badge>}
                  {w.duration && <Badge variant="warning">{w.duration} min</Badge>}
                </div>
                <div className="mt-auto flex gap-2 pt-3 border-t border-white/5">
                  <Button variant="ghost" size="sm" icon={Edit} onClick={() => { setEditItem(w); setShowForm(true); }}>Edit</Button>
                  <Button variant="ghost" size="sm" icon={Trash2} className="!text-red-400" onClick={() => setDeleteId(w.id)}>Delete</Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editItem ? 'Edit Workout' : 'Add Workout'} size="lg">
        <WorkoutForm workout={editItem} onSuccess={() => { setShowForm(false); fetchData(); }} />
      </Modal>
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} title="Delete Workout" message="Permanently delete this workout?" confirmText="Delete" />
    </div>
  );
};

export default WorkoutsPage;
