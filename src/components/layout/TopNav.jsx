import { Search, Sun, Moon, Bell, Menu, LogOut, User, Settings as SettingsIcon } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSidebar } from '../../contexts/SidebarContext';
import { logout } from '../../services/authService';
import { useNavigate } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import Dropdown, { DropdownItem } from '../ui/Dropdown';
import toast from 'react-hot-toast';

const TopNav = () => {
  const { isDark, toggleTheme } = useTheme();
  const { user, adminData } = useAuth();
  const { openMobile } = useSidebar();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch {
      toast.error('Failed to logout');
    }
  };

  return (
    <header className="sticky top-0 z-30 glass border-b border-white/5">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        {/* Left: Mobile menu + Search */}
        <div className="flex items-center gap-3 flex-1">
          <button onClick={openMobile} className="lg:hidden p-2 hover:bg-white/5 rounded-xl transition-colors cursor-pointer">
            <Menu size={20} className="text-gray-400" />
          </button>
          <div className="hidden sm:flex items-center flex-1 max-w-md">
            <div className="relative w-full">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search anything..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/5 text-sm text-gray-300 placeholder-gray-500
                  focus:outline-none focus:ring-1 focus:ring-primary-500/30 focus:border-primary-500/30 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2.5 hover:bg-white/5 rounded-xl transition-colors cursor-pointer" data-tooltip={isDark ? 'Light mode' : 'Dark mode'}>
            {isDark ? <Sun size={18} className="text-gray-400" /> : <Moon size={18} className="text-gray-400" />}
          </button>

          <button className="p-2.5 hover:bg-white/5 rounded-xl transition-colors relative cursor-pointer" onClick={() => navigate('/notifications')}>
            <Bell size={18} className="text-gray-400" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-500 rounded-full" />
          </button>

          <div className="w-px h-8 bg-white/10 mx-1 hidden sm:block" />

          <Dropdown
            trigger={
              <div className="flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-xl hover:bg-white/5 transition-colors">
                <Avatar src={adminData?.photoURL} name={adminData?.displayName || user?.email} size="sm" />
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-gray-200 leading-tight">{adminData?.displayName || 'Admin'}</p>
                  <p className="text-[10px] text-gray-500 leading-tight">{user?.email}</p>
                </div>
              </div>
            }
          >
            <DropdownItem icon={User} onClick={() => navigate('/settings')}>Profile</DropdownItem>
            <DropdownItem icon={SettingsIcon} onClick={() => navigate('/settings')}>Settings</DropdownItem>
            <div className="my-1 border-t border-white/5" />
            <DropdownItem icon={LogOut} danger onClick={handleLogout}>Logout</DropdownItem>
          </Dropdown>
        </div>
      </div>
    </header>
  );
};

export default TopNav;
