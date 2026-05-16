import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Apple, Dumbbell, Activity, Clock, MessageSquare, Bell } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getUserCount, getRecentUsers } from '../../services/userService';
import { getDietPlanCount } from '../../services/dietService';
import { getWorkoutCount } from '../../services/workoutService';
import { getNotificationCount } from '../../services/notificationService';
import { getFeedbackStats } from '../../services/feedbackService';
import { getAnalyticsOverview } from '../../services/analyticsService';
import StatCard from '../../components/charts/StatCard';
import AreaChartComponent from '../../components/charts/AreaChart';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatRelativeTime } from '../../utils/formatters';

const DashboardPage = () => {
  const { adminData } = useAuth();
  const [stats, setStats] = useState({ users: 0, diets: 0, workouts: 0, notifications: 0 });
  const [recentUsers, setRecentUsers] = useState([]);
  const [feedbackStats, setFeedbackStats] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [userCount, dietCount, workoutCount, notifCount, recent, fbStats, analytics] = await Promise.all([
          getUserCount(),
          getDietPlanCount(),
          getWorkoutCount(),
          getNotificationCount(),
          getRecentUsers(5),
          getFeedbackStats(),
          getAnalyticsOverview(),
        ]);
        setStats({ users: userCount, diets: dietCount, workouts: workoutCount, notifications: notifCount });
        setRecentUsers(recent);
        setFeedbackStats(fbStats);
        setAnalyticsData(analytics);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      {/* Welcome */}
      <motion.div variants={item}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-white">
              Welcome back, <span className="text-gradient">{adminData?.displayName || 'Admin'}</span>
            </h1>
            <p className="text-gray-400 mt-1 text-sm">Here's what's happening with your health platform today.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock size={14} />
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>
      </motion.div>

      {/* Stat Cards — all from Firebase */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={stats.users} icon={Users} color="primary" changeLabel="from Firestore" />
        <StatCard title="Diet Plans" value={stats.diets} icon={Apple} color="purple" changeLabel="published" />
        <StatCard title="Workouts" value={stats.workouts} icon={Dumbbell} color="orange" changeLabel="available" />
        <StatCard title="Notifications" value={stats.notifications} icon={Bell} color="cyan" changeLabel="sent" />
      </motion.div>

      {/* Charts — dynamic from Firebase */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>User Growth (last 6 months)</CardTitle></CardHeader>
          <CardContent>
            {analyticsData?.userGrowth?.length > 0 ? (
              <AreaChartComponent data={analyticsData.userGrowth} dataKey="users" xKey="month" name="New Users" height={260} />
            ) : (
              <div className="flex items-center justify-center h-[260px] text-sm text-gray-500">
                No growth data yet. Users will appear as they sign up.
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Platform Summary</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3 pt-2">
              {[
                { label: 'Total Users', value: analyticsData?.totalUsers || 0, color: 'text-primary-400' },
                { label: 'Active Users', value: analyticsData?.activeUsers || 0, color: 'text-accent-400' },
                { label: 'New This Month', value: analyticsData?.newUsersThisMonth || 0, color: 'text-cyan-400' },
                { label: 'Diet Plans', value: stats.diets, color: 'text-purple-400' },
                { label: 'Workouts', value: stats.workouts, color: 'text-orange-400' },
                { label: 'Pending Feedback', value: feedbackStats?.pending || 0, color: 'text-yellow-400' },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03]">
                  <span className="text-sm text-gray-400">{stat.label}</span>
                  <span className={`text-sm font-semibold ${stat.color}`}>{stat.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Users — dynamic from Firebase */}
      <motion.div variants={item}>
        <Card>
          <CardHeader>
            <CardTitle>Recent Users</CardTitle>
            <span className="text-xs text-gray-500">Latest signups from Firebase</span>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentUsers.length > 0 ? (
                recentUsers.map((u) => (
                  <div key={u.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3">
                      <Avatar src={u.photoURL || u.profileImage} name={u.displayName || u.name || u.email} size="sm" />
                      <div>
                        <p className="text-sm font-medium text-gray-200">{u.displayName || u.name || 'User'}</p>
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">{formatRelativeTime(u.createdAt)}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-8">
                  No users yet. Once users sign up in your Flutter app, they'll appear here.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default DashboardPage;
