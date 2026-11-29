// apps/web/src/contexts/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import type { Account, LoginResponse, LoginRequest } from '@/types/auth';

interface AuthContextType {
  user: Account | null;
  credits: number;
  loading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  addCredits: (amount: number) => void;
  deductCredit: () => boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

const TOKEN_KEY = 'token';
const USER_KEY = 'user';
const CREDITS_KEY = 'user_credits';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Account | null>(null);
  const [credits, setCredits] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    const storedCredits = localStorage.getItem(CREDITS_KEY);
    
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
        // Se não tiver créditos salvos, começa com 5 (Mock inicial)
        setCredits(storedCredits ? Number(storedCredits) : 5);
      } catch {
        localStorage.removeItem(USER_KEY);
        localStorage.removeItem(TOKEN_KEY);
      }
    }
    setLoading(false);
  }, []);

  async function login(data: LoginRequest) {
    const res = await api<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    localStorage.setItem(TOKEN_KEY, res.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.accountResponseDto));
    
    // Simula a chegada de 5 créditos ao logar (Mock para testes)
    localStorage.setItem(CREDITS_KEY, '5');
    setCredits(5);
    
    setUser(res.accountResponseDto);
    router.push('/dashboard'); // Redirecionando para o Dashboard
  }

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // ignora erro
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(CREDITS_KEY);
      setUser(null);
      setCredits(0);
      router.push('/login');
    }
  }

  // Adiciona créditos (usado na tela de Checkout)
  function addCredits(amount: number) {
    const newTotal = credits + amount;
    setCredits(newTotal);
    localStorage.setItem(CREDITS_KEY, String(newTotal));
  }

  // Desconta 1 crédito (usado na hora da captura)
  function deductCredit(): boolean {
    if (credits <= 0) return false;
    const newTotal = credits - 1;
    setCredits(newTotal);
    localStorage.setItem(CREDITS_KEY, String(newTotal));
    return true;
  }

  return (
    <AuthContext.Provider value={{ user, credits, loading, login, logout, addCredits, deductCredit }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);