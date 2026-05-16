import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../utils/constants';

const healthRef = collection(db, COLLECTIONS.HEALTH_DATA);

/**
 * Get health data for a specific user
 */
export const getUserHealthData = async (userId) => {
  try {
    const q = query(healthRef, where('userId', '==', userId), orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error fetching user health data:', error);
    throw error;
  }
};

/**
 * Get all health data with optional date range
 */
export const getAllHealthData = async (filters = {}) => {
  try {
    let q = query(healthRef, orderBy('date', 'desc'), limit(100));
    
    if (filters.userId) {
      q = query(healthRef, where('userId', '==', filters.userId), orderBy('date', 'desc'));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error fetching health data:', error);
    throw error;
  }
};

/**
 * Get health analytics (aggregated)
 */
export const getHealthAnalytics = async () => {
  try {
    const snapshot = await getDocs(query(healthRef, orderBy('date', 'desc'), limit(500)));
    const data = snapshot.docs.map((doc) => doc.data());

    // Calculate averages
    const bmiValues = data.filter((d) => d.bmi).map((d) => Number(d.bmi));
    const waterValues = data.filter((d) => d.waterIntake).map((d) => Number(d.waterIntake));
    const calorieValues = data.filter((d) => d.caloriesConsumed).map((d) => Number(d.caloriesConsumed));

    const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

    return {
      totalRecords: data.length,
      avgBMI: avg(bmiValues),
      avgWaterIntake: avg(waterValues),
      avgCalories: avg(calorieValues),
      bmiDistribution: {
        underweight: bmiValues.filter((v) => v < 18.5).length,
        normal: bmiValues.filter((v) => v >= 18.5 && v < 25).length,
        overweight: bmiValues.filter((v) => v >= 25 && v < 30).length,
        obese: bmiValues.filter((v) => v >= 30).length,
      },
    };
  } catch (error) {
    console.error('Error fetching health analytics:', error);
    return null;
  }
};

/**
 * Subscribe to health data changes
 */
export const subscribeToHealthData = (callback) => {
  const q = query(healthRef, orderBy('date', 'desc'), limit(50));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(data);
  });
};
