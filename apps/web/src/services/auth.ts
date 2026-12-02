// apps/web/src/services/auth.ts
import { api } from '@/lib/api';

// ... seus tipos existentes (User, LoginResponse, etc)

export const authService = {
  // ... (mantenha o login e register que já existem)

  // 👇 Novas funções para Recuperação de Senha (Usando Mock enquanto o back não fica pronto)
  forgotPassword: async (email: string) => {
    // Quando o backend estiver pronto, troque pelo código comentado abaixo:
    /*
    return api('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    */
    
    // Mock para a apresentação funcionar perfeitamente
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ message: 'Se o e-mail existir, um link de recuperação foi enviado.' });
      }, 1000);
    });
  },

  resetPassword: async (token: string, newPassword: string) => {
    // Quando o backend estiver pronto, troque pelo código comentado abaixo:
    /*
    return api('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
    */

    // Mock para a apresentação
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!token) {
          reject(new Error('Token inválido ou expirado.'));
        } else {
          resolve({ message: 'Senha redefinida com sucesso!' });
        }
      }, 1000);
    });
  }
};