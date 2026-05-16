import {
  collection,
  doc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../utils/constants';

const feedbackRef = collection(db, COLLECTIONS.FEEDBACK);

export const getFeedback = async (filters = {}) => {
  try {
    let q = query(feedbackRef, orderBy('createdAt', 'desc'));
    if (filters.status) {
      q = query(feedbackRef, where('status', '==', filters.status), orderBy('createdAt', 'desc'));
    }
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error fetching feedback:', error);
    throw error;
  }
};

export const updateFeedback = async (feedbackId, data) => {
  try {
    await updateDoc(doc(db, COLLECTIONS.FEEDBACK, feedbackId), { ...data, updatedAt: serverTimestamp() });
  } catch (error) {
    console.error('Error updating feedback:', error);
    throw error;
  }
};

export const respondToFeedback = async (feedbackId, response, status = 'resolved') => {
  return updateFeedback(feedbackId, { adminResponse: response, status, respondedAt: serverTimestamp() });
};

export const subscribeToFeedback = (callback) => {
  const q = query(feedbackRef, orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  });
};

export const getFeedbackStats = async () => {
  try {
    const snapshot = await getDocs(feedbackRef);
    const items = snapshot.docs.map((d) => d.data());
    return {
      total: items.length,
      pending: items.filter((f) => f.status === 'pending').length,
      inProgress: items.filter((f) => f.status === 'in_progress').length,
      resolved: items.filter((f) => f.status === 'resolved').length,
      dismissed: items.filter((f) => f.status === 'dismissed').length,
    };
  } catch (error) {
    return { total: 0, pending: 0, inProgress: 0, resolved: 0, dismissed: 0 };
  }
};
