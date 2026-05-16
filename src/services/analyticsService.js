import { collection, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../utils/constants';

const usersRef = collection(db, COLLECTIONS.USERS);

export const getAnalyticsOverview = async () => {
  try {
    const usersSnap = await getDocs(usersRef);
    const users = usersSnap.docs.map((d) => d.data());
    const now = new Date();
    const dayAgo = new Date(now - 24 * 60 * 60 * 1000);
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const toDate = (ts) => (ts?.toDate ? ts.toDate() : ts instanceof Date ? ts : new Date(ts));

    return {
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.status === 'active').length,
      dailyActive: users.filter((u) => u.lastActive && toDate(u.lastActive) > dayAgo).length,
      weeklyActive: users.filter((u) => u.lastActive && toDate(u.lastActive) > weekAgo).length,
      newUsersThisMonth: users.filter((u) => u.createdAt && toDate(u.createdAt) > monthAgo).length,
      userGrowth: generateGrowthData(users),
    };
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return { totalUsers: 0, activeUsers: 0, dailyActive: 0, weeklyActive: 0, newUsersThisMonth: 0, userGrowth: [] };
  }
};

const generateGrowthData = (users) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const data = [];
  for (let i = 5; i >= 0; i--) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const toDate = (ts) => (ts?.toDate ? ts.toDate() : ts instanceof Date ? ts : new Date(ts));
    const count = users.filter((u) => {
      if (!u.createdAt) return false;
      const d = toDate(u.createdAt);
      return d >= month && d < nextMonth;
    }).length;
    data.push({ month: months[month.getMonth()], users: count });
  }
  return data;
};

export const getEngagementMetrics = async () => {
  try {
    const healthSnap = await getDocs(query(collection(db, COLLECTIONS.HEALTH_DATA), orderBy('date', 'desc'), limit(500)));
    const records = healthSnap.docs.map((d) => d.data());
    const uniqueUsers = new Set(records.map((r) => r.userId)).size;
    return {
      totalHealthRecords: records.length,
      uniqueActiveUsers: uniqueUsers,
      avgRecordsPerUser: uniqueUsers ? Math.round(records.length / uniqueUsers) : 0,
    };
  } catch (error) {
    return { totalHealthRecords: 0, uniqueActiveUsers: 0, avgRecordsPerUser: 0 };
  }
};
