import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../utils/constants';

const plansRef = collection(db, COLLECTIONS.DIET_PLANS);

/**
 * Get all diet plans with optional filters
 */
export const getDietPlans = async (filters = {}) => {
  try {
    let q = query(plansRef, orderBy('createdAt', 'desc'));

    if (filters.category) {
      q = query(plansRef, where('category', '==', filters.category), orderBy('createdAt', 'desc'));
    }
    if (filters.difficulty) {
      q = query(plansRef, where('difficulty', '==', filters.difficulty), orderBy('createdAt', 'desc'));
    }
    if (filters.status) {
      q = query(plansRef, where('status', '==', filters.status), orderBy('createdAt', 'desc'));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error fetching diet plans:', error);
    throw error;
  }
};

/**
 * Create a new diet plan
 */
export const createDietPlan = async (data) => {
  try {
    const docRef = await addDoc(plansRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating diet plan:', error);
    throw error;
  }
};

/**
 * Update a diet plan
 */
export const updateDietPlan = async (planId, data) => {
  try {
    await updateDoc(doc(db, COLLECTIONS.DIET_PLANS, planId), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating diet plan:', error);
    throw error;
  }
};

/**
 * Delete a diet plan
 */
export const deleteDietPlan = async (planId) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.DIET_PLANS, planId));
  } catch (error) {
    console.error('Error deleting diet plan:', error);
    throw error;
  }
};

/**
 * Toggle publish status
 */
export const toggleDietPlanStatus = async (planId, currentStatus) => {
  const newStatus = currentStatus === 'published' ? 'draft' : 'published';
  return updateDietPlan(planId, { status: newStatus });
};

/**
 * Real-time listener
 */
export const subscribeToDietPlans = (callback) => {
  const q = query(plansRef, orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const plans = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(plans);
  });
};

/**
 * Get diet plan count
 */
export const getDietPlanCount = async () => {
  try {
    const snapshot = await getDocs(plansRef);
    return snapshot.size;
  } catch (error) {
    console.error('Error getting diet plan count:', error);
    return 0;
  }
};
