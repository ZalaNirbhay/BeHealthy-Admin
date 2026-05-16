import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../utils/constants';

const notifRef = collection(db, COLLECTIONS.NOTIFICATIONS);

/**
 * Get all notifications
 */
export const getNotifications = async () => {
  try {
    const q = query(notifRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
};

/**
 * Create/send a notification
 */
export const createNotification = async (data) => {
  try {
    const docRef = await addDoc(notifRef, {
      ...data,
      sentAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      readCount: 0,
      status: 'sent',
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Update a notification
 */
export const updateNotification = async (notifId, data) => {
  try {
    await updateDoc(doc(db, COLLECTIONS.NOTIFICATIONS, notifId), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating notification:', error);
    throw error;
  }
};

/**
 * Delete a notification
 */
export const deleteNotification = async (notifId) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.NOTIFICATIONS, notifId));
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};

/**
 * Real-time listener
 */
export const subscribeToNotifications = (callback) => {
  const q = query(notifRef, orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const notifs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(notifs);
  });
};

/**
 * Get notification count
 */
export const getNotificationCount = async () => {
  try {
    const snapshot = await getDocs(notifRef);
    return snapshot.size;
  } catch (error) {
    return 0;
  }
};
