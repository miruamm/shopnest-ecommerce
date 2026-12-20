import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { api } from '../api';

/**
 * Keeps track of who is logged in.
 *  firebaseUser -> the Firebase account (e-mail, verified or not)
 *  profile      -> our own user row from Spring Boot (/api/me), which has the role USER/ADMIN
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(Boolean(auth));
  const [profileError, setProfileError] = useState(null);

  const loadProfile = useCallback(async () => {
    try {
      setProfile(await api.get('/api/me'));
      setProfileError(null);
    } catch (e) {
      setProfile(null);
      setProfileError(e.message);
    }
  }, []);

  useEffect(() => {
    if (!auth) return undefined;
    // Firebase calls this on page load and every time the user logs in or out.
    return onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) await loadProfile();
      else setProfile(null);
      setLoading(false);
    });
  }, [loadProfile]);

  /** After the user clicks the link in the verification e-mail: get a fresh token. */
  const refresh = useCallback(async () => {
    if (!auth?.currentUser) return;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setFirebaseUser({ ...auth.currentUser });
    await loadProfile();
  }, [loadProfile]);

  const logout = useCallback(() => (auth ? signOut(auth) : Promise.resolve()), []);

  const value = {
    firebaseUser,
    profile,
    loading,
    profileError,
    isLoggedIn: Boolean(firebaseUser),
    isAdmin: profile?.role === 'ADMIN',
    refresh,
    logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
