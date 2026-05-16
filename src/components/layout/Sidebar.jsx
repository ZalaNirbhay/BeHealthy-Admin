import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSidebar } from '../../contexts/SidebarContext';
import { NAV_ITEMS } from '../../utils/constants';
import { LayoutDashboard, Users, Heart, Apple, Dumbbell, Bell, BarChart3, MessageSquare, HardDrive, Settings, ChevronLeft, X, Activity } from 'lucide-react';

const iconMap = { LayoutDashboard, Users, Heart, Apple, Dumbbell, Bell, BarChart3, MessageSquare, HardDrive, Settings };

const Sidebar = () => {
  const { collapsed, toggle, mobileOpen, closeMobile } = useSidebar();
  const location = useLocation();

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
          <Activity size={20} className="text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }} className="overflow-hidden">
              <h1 className="text-lg font-bold text-white whitespace-nowrap">BeHealthy</h1>
              <p className="text-[10px] text-gray-500 whitespace-nowrap">Admin Dashboard</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <NavLink key={item.key} to={item.path} onClick={closeMobile}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative
                ${isActive ? 'bg-primary-600/20 text-primary-400' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}
            >
              {isActive && (
                <motion.div layoutId="activeNav" className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary-500 rounded-r-full" />
              )}
              {Icon && <Icon size={18} className={`flex-shrink-0 ${isActive ? 'text-primary-400' : ''}`} />}
              <AnimatePresence>
                {!collapsed && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm font-medium whitespace-nowrap">
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse toggle (desktop) */}
      <div className="px-3 py-4 border-t border-white/5 hidden lg:block">
        <button onClick={toggle} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl hover:bg-white/5 text-gray-500 transition-colors cursor-pointer">
          <ChevronLeft size={16} className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
          {!collapsed && <span className="text-xs">Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="hidden lg:flex flex-col fixed left-0 top-0 h-screen glass border-r border-white/5 z-40"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={closeMobile} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 h-screen w-64 glass-heavy border-r border-white/5 z-50 lg:hidden"
            >
              <button onClick={closeMobile} className="absolute top-4 right-4 p-1 hover:bg-white/10 rounded-lg cursor-pointer">
                <X size={18} className="text-gray-400" />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
