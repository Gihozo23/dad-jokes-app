import { useState } from 'react';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setLoading(true);
    // Mock login for now - will be replaced with Supabase
    setTimeout(() => {
      setUser({ id: '1', email, firstName: 'John', lastName: 'Doe' });
      setLoading(false);
    }, 1000);
  };

  const signup = async (email: string, password: string, firstName: string, lastName: string) => {
    setLoading(true);
    // Mock signup for now - will be replaced with Supabase
    setTimeout(() => {
      setUser({ id: '1', email, firstName, lastName });
      setLoading(false);
    }, 1000);
  };

  const logout = () => {
    setUser(null);
  };

  return {
    user,
    loading,
    login,
    signup,
    logout,
    isAuthenticated: !!user
  };
};