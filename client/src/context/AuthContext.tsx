import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

interface UserProfile {
  name: string;
  avatarUrl?: string;
  college?: string;
  degree?: string;
  gradYear?: number;
  skills: string[];
  xp: number;
  points: number;
  streak: number;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  resumeUrl?: string;
  resumeName?: string;
}

interface User {
  id: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
  profile: UserProfile;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<any>;
  signup: (email: string, password: string, name: string) => Promise<any>;
  googleAuth: (tokenId: string, email: string, name: string, avatarUrl: string) => Promise<any>;
  logout: () => Promise<void>;
  updateUserProfileState: (profile: UserProfile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Synchronously load user payload cache if available
  useEffect(() => {
    const cachedUser = localStorage.getItem('user');
    if (cachedUser) {
      try {
        setUser(JSON.parse(cachedUser));
      } catch {
        localStorage.removeItem('user');
      }
    }
  }, []);

  // Check backend session validation on startup
  useEffect(() => {
    const verifySession = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/session');
          if (res.data && res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('user', JSON.stringify(res.data.user));
          }
        } catch {
          // Token expired or invalid, handled in axios interceptors
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    verifySession();
  }, [token]);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data && res.data.success) {
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
    }
    return res.data;
  };

  const signup = async (email: string, password: string, name: string) => {
    const res = await api.post('/auth/signup', { email, password, name });
    return res.data;
  };

  const googleAuth = async (tokenId: string, email: string, name: string, avatarUrl: string) => {
    const res = await api.post('/auth/google-login', { tokenId, email, name, avatarUrl });
    if (res.data && res.data.success) {
      setToken(res.data.token);
      setUser(res.data.user);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
    }
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Proceed with local logout even if server fails
    }
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const updateUserUserProfileState = (profile: UserProfile) => {
    if (user) {
      const updatedUser = { ...user, profile };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        googleAuth,
        logout,
        updateUserProfileState: updateUserUserProfileState
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
export { AuthContext };
export type { User, UserProfile };
