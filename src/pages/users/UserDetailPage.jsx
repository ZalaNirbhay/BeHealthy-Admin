import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Mail, Calendar, Activity, Heart, Droplets, Target, Shield, Ban } from 'lucide-react';
import { getUserById, updateUserStatus } from '../../services/userService';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

const UserDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try { const data = await getUserById(id); setUser(data); } catch { toast.error('Failed to load user'); } finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const handleStatus = async (status) => {
    try { await updateUserStatus(id, status); setUser(prev => ({ ...prev, status })); toast.success(`User ${status}`); } catch { toast.error('Failed to update status'); }
  };

  if (loading) return <div className="space-y-4">{[1,2,3].map(i => <CardSkeleton key={i} />)}</div>;
  if (!user) return <div className="text-center py-16 text-gray-400">User not found</div>;

  const getVariant = (s) => ({ active: 'success', suspended: 'warning', blocked: 'danger' }[s] || 'default');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/users')} icon={ArrowLeft}>Back</Button>
        <h1 className="text-2xl font-bold text-white">User Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="text-center">
          <Avatar src={user.photoURL || user.profileImage} name={user.displayName || user.name || user.email} size="xl" className="mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white">{user.displayName || user.name || 'User'}</h2>
          <p className="text-sm text-gray-400 mt-1">{user.email}</p>
          <div className="mt-3"><Badge variant={getVariant(user.status)}>{user.status || 'active'}</Badge></div>
          <div className="mt-6 flex gap-2 justify-center">
            <Button variant="outline" size="sm" icon={Shield} onClick={() => handleStatus(user.status === 'suspended' ? 'active' : 'suspended')}>
              {user.status === 'suspended' ? 'Activate' : 'Suspend'}
            </Button>
            <Button variant="danger" size="sm" icon={Ban} onClick={() => handleStatus('blocked')}>Block</Button>
          </div>
        </Card>

        {/* Info */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>User Information</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: Mail, label: 'Email', value: user.email },
                { icon: Calendar, label: 'Joined', value: formatDate(user.createdAt) },
                { icon: Target, label: 'Goal', value: user.goal || user.fitnessGoal || '—' },
                { icon: Activity, label: 'Activity Level', value: user.activityLevel || '—' },
                { icon: Heart, label: 'BMI', value: user.bmi || '—' },
                { icon: Droplets, label: 'Water Intake', value: user.waterIntake ? `${user.waterIntake}L` : '—' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03]">
                  <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center"><item.icon size={16} className="text-gray-400" /></div>
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider">{item.label}</p>
                    <p className="text-sm text-gray-200 font-medium">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
};

export default UserDetailPage;
