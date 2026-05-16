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
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../utils/constants';

const workoutsRef = collection(db, COLLECTIONS.WORKOUTS);

/**
 * Get all workouts with optional filters
 */
export const getWorkouts = async (filters = {}) => {
  try {
    let q = query(workoutsRef, orderBy('createdAt', 'desc'));

    if (filters.muscleGroup) {
      q = query(workoutsRef, where('muscleGroup', '==', filters.muscleGroup), orderBy('createdAt', 'desc'));
    }
    if (filters.difficulty) {
      q = query(workoutsRef, where('difficulty', '==', filters.difficulty), orderBy('createdAt', 'desc'));
    }
    if (filters.type) {
      q = query(workoutsRef, where('type', '==', filters.type), orderBy('createdAt', 'desc'));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error fetching workouts:', error);
    throw error;
  }
};

/**
 * Create a new workout
 */
export const createWorkout = async (data) => {
  try {
    const docRef = await addDoc(workoutsRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating workout:', error);
    throw error;
  }
};

/**
 * Update a workout
 */
export const updateWorkout = async (workoutId, data) => {
  try {
    await updateDoc(doc(db, COLLECTIONS.WORKOUTS, workoutId), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating workout:', error);
    throw error;
  }
};

/**
 * Delete a workout
 */
export const deleteWorkout = async (workoutId) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.WORKOUTS, workoutId));
  } catch (error) {
    console.error('Error deleting workout:', error);
    throw error;
  }
};

/**
 * Real-time listener
 */
export const subscribeToWorkouts = (callback) => {
  const q = query(workoutsRef, orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const workouts = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(workouts);
  });
};

/**
 * Get workout count
 */
export const getWorkoutCount = async () => {
  try {
    const snapshot = await getDocs(workoutsRef);
    return snapshot.size;
  } catch (error) {
    console.error('Error getting workout count:', error);
    return 0;
  }
};
