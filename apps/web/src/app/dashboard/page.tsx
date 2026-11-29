// apps/web/src/app/dashboard/page.tsx
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Header } from '@/components/Header';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, credits } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Olá, {user.name.split(' ')[0]}!</h1>
          <p className="text-slate-500 mt-1">Bem-vindo ao seu painel de controle do Veridit.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card de Saldo */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Saldo Atual</p>
              <div className="flex items-center gap-2">
                <span className="text-4xl">🪙</span>
                <span className="text-4xl font-bold text-slate-800">{credits}</span>
              </div>
            </div>
            <Link href="/credits" className="mt-6 text-center w-full bg-blue-50 text-blue-600 font-semibold py-2 rounded-md hover:bg-blue-100 transition-colors">
              Adicionar Créditos
            </Link>
          </div>

          {/* Card de Ação Rápida */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Capturas Realizadas</p>
              <p className="text-4xl font-bold text-slate-800">--</p> {/* Placeholder para contagem real */}
              <p className="text-sm text-slate-400 mt-2">Acesse a área de registros para visualizar.</p>
            </div>
            <Link href="/records" className="mt-6 text-center w-full bg-slate-800 text-white font-semibold py-2 rounded-md hover:bg-slate-900 transition-colors">
              Ir para Registros
            </Link>
          </div>

          {/* Card de Perfil */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Sua Conta</p>
              <p className="text-lg font-semibold text-slate-800 truncate">{user.email}</p>
              <p className="text-sm text-slate-500 mt-1">Tipo: {user.type === 0 || user.type === 'COMMON' ? 'Comum' : 'Advogado'}</p>
            </div>
            <Link href="/profile" className="mt-6 text-center w-full border border-slate-300 text-slate-700 font-semibold py-2 rounded-md hover:bg-slate-50 transition-colors">
              Gerenciar Perfil
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}