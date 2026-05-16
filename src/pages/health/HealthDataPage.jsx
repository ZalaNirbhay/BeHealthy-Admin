import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Droplets, Flame, TrendingUp } from 'lucide-react';
import { getHealthAnalytics, getAllHealthData } from '../../services/healthService';
import StatCard from '../../components/charts/StatCard';
import Card, { CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import PieChartComponent from '../../components/charts/PieChart';
import BarChartComponent from '../../components/charts/BarChart';
import EmptyState from '../../components/ui/EmptyState';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatBMI } from '../../utils/formatters';

const HealthDataPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [healthRecords, setHealthRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [data, records] = await Promise.all([getHealthAnalytics(), getAllHealthData()]);
        setAnalytics(data);
        setHealthRecords(records);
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

  // Build BMI distribution from real data
  const bmiData = analytics
    ? [
        { name: 'Underweight', value: analytics.bmiDistribution.underweight },
        { name: 'Normal', value: analytics.bmiDistribution.normal },
        { name: 'Overweight', value: analytics.bmiDistribution.overweight },
        { name: 'Obese', value: analytics.bmiDistribution.obese },
      ].filter((d) => d.value > 0)
    : [];

  // Build calorie data from actual health records
  const calorieData = (() => {
    if (!healthRecords.length) return [];
    // Group by user and average their calories
    const userCalories = {};
    healthRecords.forEach((r) => {
      if (r.caloriesConsumed) {
        const key = r.userId || 'unknown';
        if (!userCalories[key]) userCalories[key] = { total: 0, count: 0 };
        userCalories[key].total += Number(r.caloriesConsumed);
        userCalories[key].count += 1;
      }
    });
    return Object.entries(userCalories)
      .slice(0, 7)
      .map(([id, data], i) => ({
        name: `User ${i + 1}`,
        calories: Math.round(data.total / data.count),
      }));
  })();

  const hasData = analytics && analytics.totalRecords > 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Health Data</h1>
        <p className="text-sm text-gray-400 mt-1">All data from your Firebase healthData collection</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Records" value={analytics?.totalRecords || 0} icon={TrendingUp} color="primary" changeLabel="in Firestore" />
        <StatCard title="Avg BMI" value={analytics?.avgBMI ? formatBMI(analytics.avgBMI) : '—'} icon={Heart} color="accent" changeLabel="across users" />
        <StatCard title="Avg Water" value={analytics?.avgWaterIntake ? `${analytics.avgWaterIntake.toFixed(1)}L` : '—'} icon={Droplets} color="cyan" changeLabel="daily avg" />
        <StatCard title="Avg Calories" value={analytics?.avgCalories ? Math.round(analytics.avgCalories) : '—'} icon={Flame} color="orange" changeLabel="daily avg" />
      </div>

      {hasData ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle>BMI Distribution (from Firestore)</CardTitle></CardHeader>
            <CardContent>
              {bmiData.length > 0 ? (
                <PieChartComponent data={bmiData} height={280} />
              ) : (
                <EmptyState title="No BMI data" description="BMI records will appear when users log their health data." />
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Avg Calorie Intake by User</CardTitle></CardHeader>
            <CardContent>
              {calorieData.length > 0 ? (
                <BarChartComponent data={calorieData} dataKey="calories" xKey="name" name="Avg Calories" height={280} />
              ) : (
                <EmptyState title="No calorie data" description="Calorie records will appear as users track their intake." />
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <EmptyState
            title="No health data yet"
            description="Health records will appear here once your Flutter app users start logging their BMI, water intake, calories, and other metrics. All data comes directly from your Firebase 'healthData' collection."
            icon={Heart}
          />
        </Card>
      )}
    </motion.div>
  );
};

export default HealthDataPage;
