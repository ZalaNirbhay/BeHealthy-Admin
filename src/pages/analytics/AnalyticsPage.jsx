import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, TrendingUp, Activity, Target } from 'lucide-react';
import { getAnalyticsOverview, getEngagementMetrics } from '../../services/analyticsService';
import { getDietPlanCount } from '../../services/dietService';
import { getWorkoutCount } from '../../services/workoutService';
import { getFeedbackStats } from '../../services/feedbackService';
import StatCard from '../../components/charts/StatCard';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import AreaChartComponent from '../../components/charts/AreaChart';
import PieChartComponent from '../../components/charts/PieChart';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import EmptyState from '../../components/ui/EmptyState';

const AnalyticsPage = () => {
  const [overview, setOverview] = useState(null);
  const [engagement, setEngagement] = useState(null);
  const [contentStats, setContentStats] = useState({ diets: 0, workouts: 0, feedbackPending: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [ov, eng, diets, workouts, fb] = await Promise.all([
          getAnalyticsOverview(),
          getEngagementMetrics(),
          getDietPlanCount(),
          getWorkoutCount(),
          getFeedbackStats(),
        ]);
        setOverview(ov);
        setEngagement(eng);
        setContentStats({ diets, workouts, feedbackPending: fb?.pending || 0 });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading)
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );

  // Build content distribution from real data
  const contentData = [
    { name: 'Diet Plans', value: contentStats.diets },
    { name: 'Workouts', value: contentStats.workouts },
    { name: 'Health Records', value: engagement?.totalHealthRecords || 0 },
    { name: 'Pending Feedback', value: contentStats.feedbackPending },
  ].filter((item) => item.value > 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-gray-400 mt-1">All data pulled dynamically from your Firebase project</p>
      </div>

      {/* Stats from Firestore */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={overview?.totalUsers || 0} icon={Users} color="primary" changeLabel="in Firestore" />
        <StatCard title="Active Users" value={overview?.activeUsers || 0} icon={Activity} color="accent" changeLabel="status: active" />
        <StatCard title="Weekly Active" value={overview?.weeklyActive || 0} icon={TrendingUp} color="purple" changeLabel="last 7 days" />
        <StatCard title="New This Month" value={overview?.newUsersThisMonth || 0} icon={Target} color="orange" changeLabel="last 30 days" />
      </div>

      {/* User Growth chart — from Firestore */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>User Growth (from Firestore)</CardTitle></CardHeader>
          <CardContent>
            {overview?.userGrowth?.length > 0 ? (
              <AreaChartComponent data={overview.userGrowth} dataKey="users" xKey="month" name="New Users" height={280} />
            ) : (
              <EmptyState title="No growth data" description="Users will appear as they sign up in your app." />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Content Distribution</CardTitle></CardHeader>
          <CardContent>
            {contentData.length > 0 ? (
              <PieChartComponent data={contentData} height={280} />
            ) : (
              <EmptyState title="No content yet" description="Add diet plans, workouts, or receive feedback to see data." />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Engagement — from Firestore */}
      <Card>
        <CardHeader><CardTitle>Engagement Summary (from Firestore)</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Health Records', value: engagement?.totalHealthRecords || 0, color: 'text-primary-400' },
              { label: 'Unique Active Users', value: engagement?.uniqueActiveUsers || 0, color: 'text-accent-400' },
              { label: 'Avg Records/User', value: engagement?.avgRecordsPerUser || 0, color: 'text-purple-400' },
              {
                label: 'Active Rate',
                value: overview?.totalUsers ? `${Math.round((overview.activeUsers / overview.totalUsers) * 100)}%` : '0%',
                color: 'text-orange-400',
              },
            ].map((s) => (
              <div key={s.label} className="p-4 rounded-xl bg-white/[0.03] text-center">
                <p className="text-xs text-gray-500 mb-1">{s.label}</p>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AnalyticsPage;
