import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Lock, Palette, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { updateUserProfile, changePassword } from '../../services/authService';
import { profileSchema, passwordSchema } from '../../utils/validators';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import toast from 'react-hot-toast';

const SettingsPage = () => {
  const { user, adminData } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const { register: regProfile, handleSubmit: submitProfile, formState: { errors: profileErrors } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: adminData?.displayName || user?.displayName || '', email: user?.email || '' },
  });

  const { register: regPass, handleSubmit: submitPassword, reset: resetPass, formState: { errors: passErrors } } = useForm({
    resolver: zodResolver(passwordSchema),
  });

  const onProfile = async (data) => {
    setSavingProfile(true);
    try { await updateUserProfile(data.displayName); toast.success('Profile updated'); } catch { toast.error('Failed'); } finally { setSavingProfile(false); }
  };

  const onPassword = async (data) => {
    setSavingPassword(true);
    try { await changePassword(data.currentPassword, data.newPassword); toast.success('Password changed'); resetPass(); } catch (e) { toast.error(e.message || 'Failed'); } finally { setSavingPassword(false); }
  };

  const tabs = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'security', label: 'Security', icon: Lock },
    { key: 'appearance', label: 'Appearance', icon: Palette },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">Settings</h1><p className="text-sm text-gray-400 mt-1">Manage your account</p></div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer
              ${activeTab === t.key ? 'bg-primary-600/20 text-primary-400 border border-primary-500/30' : 'text-gray-400 hover:bg-white/5'}`}>
            <t.icon size={16} />{t.label}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <Card>
          <CardHeader><CardTitle>Profile Settings</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-white/[0.03]">
              <Avatar src={adminData?.photoURL} name={adminData?.displayName || user?.email} size="xl" />
              <div>
                <p className="text-lg font-semibold text-white">{adminData?.displayName || 'Admin'}</p>
                <p className="text-sm text-gray-400">{user?.email}</p>
                <p className="text-xs text-primary-400 mt-1">Administrator</p>
              </div>
            </div>
            <form onSubmit={submitProfile(onProfile)} className="space-y-4 max-w-md">
              <Input label="Display Name" error={profileErrors.displayName?.message} {...regProfile('displayName')} />
              <Input label="Email" disabled error={profileErrors.email?.message} {...regProfile('email')} />
              <Button type="submit" loading={savingProfile}>Save Changes</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'security' && (
        <Card>
          <CardHeader><CardTitle>Change Password</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={submitPassword(onPassword)} className="space-y-4 max-w-md">
              <Input label="Current Password" type="password" error={passErrors.currentPassword?.message} {...regPass('currentPassword')} />
              <Input label="New Password" type="password" error={passErrors.newPassword?.message} {...regPass('newPassword')} />
              <Input label="Confirm Password" type="password" error={passErrors.confirmPassword?.message} {...regPass('confirmPassword')} />
              <Button type="submit" loading={savingPassword}>Update Password</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'appearance' && (
        <Card>
          <CardHeader><CardTitle>Appearance</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] max-w-md">
              <div>
                <p className="text-sm font-medium text-gray-200">Dark Mode</p>
                <p className="text-xs text-gray-500">Toggle dark/light theme</p>
              </div>
              <button onClick={toggleTheme}
                className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer ${isDark ? 'bg-primary-600' : 'bg-gray-600'}`}>
                <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${isDark ? 'left-6.5' : 'left-0.5'}`} />
              </button>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
};

export default SettingsPage;
