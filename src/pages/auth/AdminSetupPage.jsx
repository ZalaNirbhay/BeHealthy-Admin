import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../services/firebase';
import { COLLECTIONS, ROLES } from '../../utils/constants';
import { motion } from 'framer-motion';
import { Activity, UserPlus, ShieldCheck } from 'lucide-react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';

const AdminSetupPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  const handleSetup = async (e) => {
    e.preventDefault();
    if (!email || !password || !displayName) {
      toast.error('All fields are required');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      // 1. Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Update display name
      await updateProfile(user, { displayName });

      // 3. Create admin document in Firestore
      await setDoc(doc(db, COLLECTIONS.USERS, user.uid), {
        uid: user.uid,
        email: email,
        displayName: displayName,
        role: ROLES.ADMIN,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isAdmin: true,
      });

      toast.success('Admin account created successfully!');
      setDone(true);

      // Redirect to login after 2 seconds
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      console.error('Setup error:', error);
      if (error.code === 'auth/email-already-in-use') {
        toast.error('This email is already registered. Try logging in or use a different email.');
      } else if (error.code === 'auth/weak-password') {
        toast.error('Password is too weak. Use at least 6 characters.');
      } else if (error.code === 'auth/invalid-email') {
        toast.error('Invalid email address.');
      } else {
        toast.error(error.message || 'Failed to create admin account');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 15, delay: 0.2 }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-accent-500/25"
          >
            <ShieldCheck size={32} className="text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold text-white mb-1">Admin Setup</h1>
          <p className="text-gray-400 text-sm">Create your first admin account</p>
        </div>

        {/* Setup card */}
        <div className="glass-heavy rounded-2xl p-8">
          {done ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-4"
            >
              <div className="w-16 h-16 rounded-full bg-accent-500/20 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck size={32} className="text-accent-400" />
              </div>
              <h2 className="text-xl font-semibold text-white mb-2">Admin Created!</h2>
              <p className="text-sm text-gray-400 mb-4">
                Your admin account has been set up. Redirecting to login...
              </p>
              <div className="p-3 rounded-xl bg-white/[0.03] text-left">
                <p className="text-xs text-gray-500 mb-1">Your credentials:</p>
                <p className="text-sm text-gray-200"><strong>Email:</strong> {email}</p>
                <p className="text-sm text-gray-200"><strong>Password:</strong> (as you entered)</p>
              </div>
            </motion.div>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-white">Create Admin Account</h2>
                <p className="text-sm text-gray-400 mt-1">This will create a new Firebase user with admin privileges</p>
              </div>

              <form onSubmit={handleSetup} className="space-y-4">
                <Input
                  label="Full Name"
                  type="text"
                  placeholder="e.g. Nirbhay Zala"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />

                <Input
                  label="Email"
                  type="email"
                  placeholder="admin@behealthy.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                <Input
                  label="Password"
                  type="password"
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                  <p className="text-xs text-yellow-400">
                    ⚠️ Remember these credentials! You'll use them to log into the admin dashboard.
                  </p>
                </div>

                <Button type="submit" className="w-full" size="lg" loading={loading} icon={UserPlus}>
                  Create Admin Account
                </Button>
              </form>
            </>
          )}
        </div>

        <p className="text-center text-xs text-gray-600 mt-6">
          One-time setup • Remove /setup route after creating your admin
        </p>
      </motion.div>
    </div>
  );
};

export default AdminSetupPage;
