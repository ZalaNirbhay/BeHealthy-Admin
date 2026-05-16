import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthChange, verifyAdminRole, getAdminData } from '../services/authService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        const admin = await verifyAdminRole(firebaseUser.uid);
        if (admin) {
          setUser(firebaseUser);
          setIsAdmin(true);
          const data = await getAdminData(firebaseUser.uid);
          setAdminData(data);
        } else {
          setUser(null);
          setIsAdmin(false);
          setAdminData(null);
        }
      } else {
        setUser(null);
        setIsAdmin(false);
        setAdminData(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const value = { user, adminData, loading, isAdmin };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
