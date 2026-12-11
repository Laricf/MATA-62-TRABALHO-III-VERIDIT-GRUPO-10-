// apps/web/src/services/records.ts
import { api } from '@/lib/api';
import type { Record } from '@/types/record';

export interface FetchParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
}

// 👇 Agora usamos a função 'api' central, que aponta para o Gateway
export async function fetchRecords(userId: string, params: FetchParams = {}): Promise<{ data: Record[], total: number }> {
  const { page = 1, pageSize = 10, search = '', status = 'ALL' } = params;

  const queryParams = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
    ...(search ? { search } : {}),
    ...(status !== 'ALL' ? { status } : {}),
  });

  try {
    // O Gateway vai redirecionar /records para o microsserviço correto
    const data = await api<any>(`/records?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        'x-user-id': userId
      }
    });

    if (Array.isArray(data)) return { data, total: data.length };
    if (Array.isArray(data.items)) return { data: data.items, total: data.total || data.items.length };
    if (Array.isArray(data._items)) return { data: data._items, total: data.total || data._items.length };
    if (Array.isArray(data.data)) return { data: data.data, total: data.total || data.data.length };

    return { data: [], total: 0 };
    
  } catch (err) {
    console.warn("Erro ao buscar registros:", err);
    // Para não quebrar a tela na demo, retorna vazio se o backend falhar
    return { data: [], total: 0 };
  }
}

export async function simulateCapture(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, 1500);
  });
}