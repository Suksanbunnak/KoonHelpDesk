/**
 * AuthContext.tsx — React Context สำหรับจัดการ Authentication
 * แก้ให้รองรับ async login จาก API จริง
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import type { User } from '../models/user';

import * as authService from '../services/authService';

// ============================================================
// TYPE ของ Context
// ============================================================
interface AuthContextType {

  // user ปัจจุบัน
  user: User | null;

  // สถานะ login
  isAuthenticated: boolean;

  /**
   * ========================================================
   * FIX:
   * login ต้องเป็น async
   * เพราะเรียก API จริง
   * ========================================================
   */
  login: (
    username: string,
    password: string
  ) => Promise<boolean>;

  // logout
  logout: () => void;
}

// ============================================================
// CREATE CONTEXT
// ============================================================
const AuthContext =
  createContext<AuthContextType>({
    user: null,
    isAuthenticated: false,

    /**
     * FIX:
     * default login ต้องเป็น async
     */
    login: async () => false,

    logout: () => { },
  });

// ============================================================
// PROVIDER PROPS
// ============================================================
interface AuthProviderProps {
  children: React.ReactNode;
}

// ============================================================
// AUTH PROVIDER
// ============================================================
export const AuthProvider: React.FC<
  AuthProviderProps
> = ({ children }) => {

  // user state
  const [user, setUser] =
    useState<User | null>(null);

  // loading state
  const [isLoading, setIsLoading] =
    useState(true);

  // ==========================================================
  // โหลด user จาก localStorage
  // ==========================================================
  useEffect(() => {

    const storedUser =
      authService.getCurrentUser();

    if (storedUser) {
      setUser(storedUser);
    }

    setIsLoading(false);

  }, []);

  // ==========================================================
  // LOGIN
  // ==========================================================
  const login = async (
    username: string,
    password: string
  ): Promise<boolean> => {

    try {

      /**
       * ======================================================
       * FIX สำคัญ:
       * await authService.login()
       * ======================================================
       */
      const loggedInUser =
        await authService.login(
          username,
          password
        );

      // login สำเร็จ
      if (loggedInUser) {

        // set user เข้า state
        setUser(loggedInUser);

        return true;
      }

      // login ไม่สำเร็จ
      return false;

    } catch (error) {

      console.error(
        'Login Error:',
        error
      );

      return false;
    }
  };

  // ==========================================================
  // LOGOUT
  // ==========================================================
  const logout = () => {

    authService.logout();

    setUser(null);
  };

  // ==========================================================
  // LOADING SCREEN
  // ==========================================================
  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  // ==========================================================
  // PROVIDER
  // ==========================================================
  return (
    <AuthContext.Provider
      value={{
        user,

        isAuthenticated: !!user,

        login,

        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ============================================================
// CUSTOM HOOK
// ============================================================
export const useAuth =
  (): AuthContextType => {

    return useContext(AuthContext);
  };