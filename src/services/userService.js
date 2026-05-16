import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getCountFromServer,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../utils/constants';

const usersRef = collection(db, COLLECTIONS.USERS);

/**
 * Get all users (handles both orderBy scenarios)
 * Supports Google Auth users (displayName, photoURL) and email/password users (name, profileImage)
 */
export const getUsers = async ({ pageSize = 100, lastDoc = null, filters = {} } = {}) => {
  try {
    let q;

    try {
      // Try with ordering by createdAt
      q = query(usersRef, orderBy('createdAt', 'desc'), limit(pageSize));
      if (filters.status) {
        q = query(usersRef, where('status', '==', filters.status), orderBy('createdAt', 'desc'), limit(pageSize));
      }
      if (lastDoc) {
        q = query(q, startAfter(lastDoc));
      }
      const snapshot = await getDocs(q);
      const users = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      const lastVisible = snapshot.docs[snapshot.docs.length - 1] || null;
      return { users, lastVisible, hasMore: snapshot.docs.length === pageSize };
    } catch (orderError) {
      // Fallback: fetch without ordering (if createdAt index doesn't exist)
      console.warn('Falling back to unordered query:', orderError.message);
      q = query(usersRef, limit(pageSize));
      const snapshot = await getDocs(q);
      const users = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      return { users, lastVisible: null, hasMore: false };
    }
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

/**
 * Get total user count
 */
export const getUserCount = async () => {
  try {
    const snapshot = await getCountFromServer(usersRef);
    return snapshot.data().count;
  } catch (error) {
    console.error('Error getting user count:', error);
    // Fallback: do a full getDocs
    try {
      const snap = await getDocs(usersRef);
      return snap.size;
    } catch {
      return 0;
    }
  }
};

/**
 * Get a single user by ID
 */
export const getUserById = async (userId) => {
  try {
    const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, userId));
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() };
    }
    return null;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
};

/**
 * Update user document
 */
export const updateUser = async (userId, data) => {
  try {
    await updateDoc(doc(db, COLLECTIONS.USERS, userId), {
      ...data,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

/**
 * Delete user document (Firestore doc only — doesn't remove from Firebase Auth)
 */
export const deleteUser = async (userId) => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.USERS, userId));
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

/**
 * Update user status (active, suspended, blocked)
 */
export const updateUserStatus = async (userId, status) => {
  return updateUser(userId, { status });
};

/**
 * Real-time listener for users collection
 */
export const subscribeToUsers = (callback, { pageSize = 25 } = {}) => {
  const q = query(usersRef, limit(pageSize));
  return onSnapshot(q, (snapshot) => {
    const users = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(users);
  });
};

/**
 * Search users by name or email
 * Handles both Google Auth users (displayName) and email/password users (name)
 */
export const searchUsers = async (searchTerm, limitCount = 20) => {
  try {
    const q = query(usersRef, limit(200));
    const snapshot = await getDocs(q);
    const all = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const term = searchTerm.toLowerCase();
    return all
      .filter(
        (u) =>
          (u.name && u.name.toLowerCase().includes(term)) ||
          (u.displayName && u.displayName.toLowerCase().includes(term)) ||
          (u.email && u.email.toLowerCase().includes(term)) ||
          (u.userName && u.userName.toLowerCase().includes(term))
      )
      .slice(0, limitCount);
  } catch (error) {
    console.error('Error searching users:', error);
    throw error;
  }
};

/**
 * Get users by status
 */
export const getUsersByStatus = async (status) => {
  try {
    const q = query(usersRef, where('status', '==', status));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error fetching users by status:', error);
    throw error;
  }
};

/**
 * Get recently joined users — with fallback if createdAt doesn't exist
 */
export const getRecentUsers = async (count = 5) => {
  try {
    // Try ordering by createdAt
    const q = query(usersRef, orderBy('createdAt', 'desc'), limit(count));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch {
    // Fallback: just get latest docs without ordering
    try {
      const q = query(usersRef, limit(count));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Error fetching recent users:', error);
      return [];
    }
  }
};
