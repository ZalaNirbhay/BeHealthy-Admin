import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Send, Plus, Trash2, Users, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getNotifications, createNotification, deleteNotification } from '../../services/notificationService';
import { notificationSchema } from '../../utils/validators';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Select from '../../components/ui/Select';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatRelativeTime } from '../../utils/formatters';
import { NOTIFICATION_TYPES } from '../../utils/constants';
import toast from 'react-hot-toast';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [sending, setSending] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(notificationSchema) });

  useEffect(() => {
    const fetch = async () => {
      try { setNotifications(await getNotifications()); } catch { toast.error('Failed to load'); } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const onSubmit = async (data) => {
    setSending(true);
    try {
      await createNotification(data);
      toast.success('Notification sent!');
      reset();
      setShowForm(false);
      setNotifications(await getNotifications());
    } catch { toast.error('Failed to send'); } finally { setSending(false); }
  };

  const handleDelete = async () => {
    try { await deleteNotification(deleteId); setNotifications(prev => prev.filter(n => n.id !== deleteId)); toast.success('Deleted'); } catch { toast.error('Failed'); }
    finally { setDeleteId(null); }
  };

  const typeVariant = { global: 'info', targeted: 'purple', announcement: 'success', reminder: 'warning' };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-white">Notifications</h1><p className="text-sm text-gray-400 mt-1">{notifications.length} total</p></div>
        <Button icon={Plus} onClick={() => setShowForm(true)}>Send Notification</Button>
      </div>

      {loading ? <div className="space-y-3">{[1,2,3].map(i => <CardSkeleton key={i} />)}</div> : notifications.length === 0 ? (
        <EmptyState title="No notifications" description="Send your first notification." icon={Bell} action={<Button icon={Send} onClick={() => setShowForm(true)}>Send</Button>} />
      ) : (
        <div className="space-y-3">
          {notifications.map((n, i) => (
            <motion.div key={n.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
              <Card hover={false} className="!p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {n.type === 'targeted' ? <User size={16} className="text-primary-400" /> : <Users size={16} className="text-primary-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-white">{n.title}</h3>
                        <Badge variant={typeVariant[n.type] || 'default'}>{n.type || 'general'}</Badge>
                      </div>
                      <p className="text-xs text-gray-400 line-clamp-2">{n.body}</p>
                      <p className="text-[10px] text-gray-600 mt-1">{formatRelativeTime(n.createdAt || n.sentAt)}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" icon={Trash2} className="!text-red-400 flex-shrink-0" onClick={() => setDeleteId(n.id)} />
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Send Notification" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Title" placeholder="Notification title" error={errors.title?.message} {...register('title')} />
          <Textarea label="Body" placeholder="Notification message..." error={errors.body?.message} {...register('body')} />
          <Select label="Type" options={Object.values(NOTIFICATION_TYPES).map(t => ({ value: t, label: t.charAt(0).toUpperCase() + t.slice(1) }))} error={errors.type?.message} {...register('type')} />
          <Select label="Target Audience" options={[{ value: 'all', label: 'All Users' }, { value: 'active', label: 'Active Users' }]} {...register('targetAudience')} />
          <div className="flex justify-end pt-2"><Button type="submit" icon={Send} loading={sending}>Send</Button></div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Notification" message="Remove this notification?" confirmText="Delete" />
    </div>
  );
};

export default NotificationsPage;
