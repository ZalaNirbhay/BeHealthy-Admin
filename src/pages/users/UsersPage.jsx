import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, UserPlus, MoreVertical, Eye, Ban, Trash2, Shield } from 'lucide-react';
import { getUsers, searchUsers, updateUserStatus, deleteUser } from '../../services/userService';
import { useDebounce } from '../../hooks/useDebounce';
import { usePagination } from '../../hooks/usePagination';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';
import Dropdown, { DropdownItem } from '../../components/ui/Dropdown';
import { formatDate, getStatusColor } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const result = await getUsers({ pageSize: 100 });
        setUsers(result.users);
      } catch (err) { toast.error('Failed to load users'); } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const filteredUsers = useMemo(() => {
    let result = users;
    if (debouncedSearch) {
      const term = debouncedSearch.toLowerCase();
      result = result.filter(u =>
        (u.displayName || '').toLowerCase().includes(term) ||
        (u.name || '').toLowerCase().includes(term) ||
        (u.userName || '').toLowerCase().includes(term) ||
        (u.email || '').toLowerCase().includes(term)
      );
    }
    if (statusFilter) result = result.filter(u => u.status === statusFilter);
    return result;
  }, [users, debouncedSearch, statusFilter]);

  const { paginatedData, currentPage, totalPages, goToPage, hasNext, hasPrev, nextPage, prevPage } = usePagination(filteredUsers, 10);

  const handleStatusChange = async (userId, status) => {
    try {
      await updateUserStatus(userId, status);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, status } : u));
      toast.success(`User ${status}`);
    } catch { toast.error('Failed to update status'); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteUser(deleteId);
      setUsers(prev => prev.filter(u => u.id !== deleteId));
      toast.success('User deleted');
    } catch { toast.error('Failed to delete user'); }
    finally { setDeleting(false); setDeleteId(null); }
  };

  const getVariant = (status) => {
    const map = { active: 'success', inactive: 'default', suspended: 'warning', blocked: 'danger' };
    return map[status] || 'default';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">User Management</h1>
          <p className="text-sm text-gray-400 mt-1">{filteredUsers.length} total users</p>
        </div>
      </div>

      {/* Filters */}
      <Card hover={false} className="!p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input icon={Search} placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-2">
            {['', 'active', 'suspended', 'blocked'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-2 text-xs rounded-xl transition-colors cursor-pointer ${statusFilter === s ? 'bg-primary-600/30 text-primary-400 border border-primary-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
                {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Table */}
      {loading ? <TableSkeleton rows={8} cols={5} /> : filteredUsers.length === 0 ? (
        <EmptyState title="No users found" description="Try adjusting your search or filters." />
      ) : (
        <Card hover={false} className="!p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  {['User', 'Email', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((user, i) => (
                  <motion.tr key={user.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar src={user.photoURL || user.profileImage} name={user.displayName || user.name || user.email} size="sm" />
                        <span className="text-sm font-medium text-gray-200">{user.displayName || user.name || 'User'}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-400">{user.email || '—'}</td>
                    <td className="px-5 py-3"><Badge variant={getVariant(user.status)}>{user.status || 'active'}</Badge></td>
                    <td className="px-5 py-3 text-sm text-gray-500">{formatDate(user.createdAt)}</td>
                    <td className="px-5 py-3">
                      <Dropdown trigger={<button className="p-1.5 hover:bg-white/5 rounded-lg cursor-pointer"><MoreVertical size={16} className="text-gray-500" /></button>}>
                        <DropdownItem icon={Eye} onClick={() => navigate(`/users/${user.id}`)}>View Details</DropdownItem>
                        <DropdownItem icon={Shield} onClick={() => handleStatusChange(user.id, user.status === 'suspended' ? 'active' : 'suspended')}>
                          {user.status === 'suspended' ? 'Activate' : 'Suspend'}
                        </DropdownItem>
                        <DropdownItem icon={Ban} onClick={() => handleStatusChange(user.id, 'blocked')}>Block</DropdownItem>
                        <DropdownItem icon={Trash2} danger onClick={() => setDeleteId(user.id)}>Delete</DropdownItem>
                      </Dropdown>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-white/5">
              <span className="text-xs text-gray-500">Page {currentPage} of {totalPages}</span>
              <div className="flex gap-1">
                <button onClick={prevPage} disabled={!hasPrev} className="px-3 py-1 text-xs rounded-lg bg-white/5 text-gray-400 disabled:opacity-30 hover:bg-white/10 cursor-pointer">Prev</button>
                <button onClick={nextPage} disabled={!hasNext} className="px-3 py-1 text-xs rounded-lg bg-white/5 text-gray-400 disabled:opacity-30 hover:bg-white/10 cursor-pointer">Next</button>
              </div>
            </div>
          )}
        </Card>
      )}

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting}
        title="Delete User" message="This action cannot be undone. The user and their data will be permanently removed." confirmText="Delete" />
    </div>
  );
};

export default UsersPage;
