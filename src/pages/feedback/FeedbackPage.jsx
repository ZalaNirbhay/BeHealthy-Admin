import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, CheckCircle, Clock, XCircle, Send } from 'lucide-react';
import { getFeedback, respondToFeedback, getFeedbackStats } from '../../services/feedbackService';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import StatCard from '../../components/charts/StatCard';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Textarea from '../../components/ui/Textarea';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatRelativeTime } from '../../utils/formatters';
import { FEEDBACK_STATUS } from '../../utils/constants';
import toast from 'react-hot-toast';

const FeedbackPage = () => {
  const [feedback, setFeedback] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [response, setResponse] = useState('');
  const [responding, setResponding] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [items, s] = await Promise.all([getFeedback(), getFeedbackStats()]);
        setFeedback(items); setStats(s);
      } catch { toast.error('Failed to load'); } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const filtered = filter ? feedback.filter(f => f.status === filter) : feedback;

  const handleRespond = async () => {
    if (!response.trim()) return;
    setResponding(true);
    try {
      await respondToFeedback(selected.id, response);
      setFeedback(prev => prev.map(f => f.id === selected.id ? { ...f, adminResponse: response, status: 'resolved' } : f));
      toast.success('Response sent');
      setSelected(null); setResponse('');
    } catch { toast.error('Failed'); } finally { setResponding(false); }
  };

  const statusVariant = { pending: 'warning', in_progress: 'info', resolved: 'success', dismissed: 'default' };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">Feedback & Reports</h1><p className="text-sm text-gray-400 mt-1">Manage user feedback</p></div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total" value={stats.total} icon={MessageSquare} color="primary" />
          <StatCard title="Pending" value={stats.pending} icon={Clock} color="orange" />
          <StatCard title="In Progress" value={stats.inProgress} icon={Send} color="purple" />
          <StatCard title="Resolved" value={stats.resolved} icon={CheckCircle} color="accent" />
        </div>
      )}

      <Card hover={false} className="!p-4">
        <div className="flex gap-2 flex-wrap">
          {['', 'pending', 'in_progress', 'resolved', 'dismissed'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 text-xs rounded-xl cursor-pointer transition-colors ${filter === s ? 'bg-primary-600/30 text-primary-400 border border-primary-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
              {s ? s.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'All'}
            </button>
          ))}
        </div>
      </Card>

      {loading ? <div className="space-y-3">{[1,2,3].map(i => <CardSkeleton key={i} />)}</div> : filtered.length === 0 ? (
        <EmptyState title="No feedback" description="No feedback items match your filter." icon={MessageSquare} />
      ) : (
        <div className="space-y-3">
          {filtered.map((f, i) => (
            <motion.div key={f.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
              <Card hover={false} className="!p-4 cursor-pointer" onClick={() => { setSelected(f); setResponse(f.adminResponse || ''); }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-200">{f.userName || f.userEmail || 'Anonymous'}</span>
                      <Badge variant={statusVariant[f.status] || 'default'}>{(f.status || 'pending').replace('_', ' ')}</Badge>
                    </div>
                    <p className="text-sm text-gray-400 mb-1">{f.subject || f.title || 'No subject'}</p>
                    <p className="text-xs text-gray-500 line-clamp-2">{f.message || f.body || 'No message'}</p>
                    {f.adminResponse && <p className="text-xs text-accent-400 mt-2 italic">Reply: {f.adminResponse}</p>}
                  </div>
                  <span className="text-[10px] text-gray-600 flex-shrink-0">{formatRelativeTime(f.createdAt)}</span>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Respond to Feedback" size="md">
        {selected && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/[0.03]">
              <p className="text-sm font-medium text-gray-200 mb-1">{selected.userName || 'User'}</p>
              <p className="text-sm text-gray-400">{selected.message || selected.body || 'No message'}</p>
            </div>
            <Textarea label="Admin Response" placeholder="Type your response..." value={response} onChange={e => setResponse(e.target.value)} />
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setSelected(null)}>Cancel</Button>
              <Button icon={Send} loading={responding} onClick={handleRespond}>Send Response</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default FeedbackPage;
