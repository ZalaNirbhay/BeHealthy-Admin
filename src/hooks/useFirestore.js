import { useState, useEffect, useCallback } from 'react';
import { collection, query, orderBy, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';

export const useFirestore = (collectionName, { realtime = false, initialOrderBy = 'createdAt' } = {}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const q = query(collection(db, collectionName), orderBy(initialOrderBy, 'desc'));
      const snapshot = await getDocs(q);
      setData(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [collectionName, initialOrderBy]);

  useEffect(() => {
    if (realtime) {
      const q = query(collection(db, collectionName), orderBy(initialOrderBy, 'desc'));
      const unsub = onSnapshot(q, (snapshot) => {
        setData(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      }, (err) => { setError(err.message); setLoading(false); });
      return () => unsub();
    } else {
      fetchData();
    }
  }, [collectionName, realtime, initialOrderBy, fetchData]);

  return { data, loading, error, refetch: fetchData };
};

export default useFirestore;
