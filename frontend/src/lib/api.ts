import { AuthResponse, User, HostedZone, DnsRecord } from './types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

function getHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = 'API Error';
    try {
      const errorData = await response.json();
      message = errorData.detail || errorData.message || message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  if (options.headers && (options.headers as Record<string, string>)['Accept'] === 'application/octet-stream') {
    return (await response.blob()) as unknown as T;
  }

  if (response.status === 204) {
    return undefined as unknown as T;
  }

  return response.json();
}

export const api = {
  login: (username: string, password: string) => 
    fetchApi<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  
  async logout(): Promise<void> {
    try {
      await fetchApi<void>('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error('Logout error', e);
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
  },

  getMe: () => fetchApi<User>('/api/auth/me'),

  getHostedZones: (search?: string) => {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return fetchApi<HostedZone[]>(`/api/hosted-zones${query}`);
  },

  getHostedZone: (zoneId: string) => fetchApi<HostedZone>(`/api/hosted-zones/${zoneId}`),

  createHostedZone: (data: Partial<HostedZone>) => 
    fetchApi<HostedZone>('/api/hosted-zones', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateHostedZone: (zoneId: string, data: Partial<HostedZone>) => 
    fetchApi<HostedZone>(`/api/hosted-zones/${zoneId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteHostedZone: (zoneId: string) => 
    fetchApi<void>(`/api/hosted-zones/${zoneId}`, {
      method: 'DELETE',
    }),

  exportHostedZone: (zoneId: string) => 
    fetchApi<Blob>(`/api/hosted-zones/${zoneId}/export`, {
      headers: { Accept: 'application/octet-stream' },
    }),

  getDnsRecords: (zoneId: string, search?: string, type?: string) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (type) params.append('type', type);
    const query = params.toString() ? `?${params.toString()}` : '';
    return fetchApi<DnsRecord[]>(`/api/hosted-zones/${zoneId}/records${query}`);
  },

  getDnsRecord: (zoneId: string, recordId: string) => 
    fetchApi<DnsRecord>(`/api/hosted-zones/${zoneId}/records/${recordId}`),

  createDnsRecord: (zoneId: string, data: Partial<DnsRecord>) => 
    fetchApi<DnsRecord>(`/api/hosted-zones/${zoneId}/records`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateDnsRecord: (zoneId: string, recordId: string, data: Partial<DnsRecord>) => 
    fetchApi<DnsRecord>(`/api/hosted-zones/${zoneId}/records/${recordId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteDnsRecord: (zoneId: string, recordId: string) => 
    fetchApi<void>(`/api/hosted-zones/${zoneId}/records/${recordId}`, {
      method: 'DELETE',
    }),

  bulkDeleteDnsRecords: (zoneId: string, ids: string[]) => 
    fetchApi<void>(`/api/hosted-zones/${zoneId}/records/bulk-delete`, {
      method: 'POST',
      body: JSON.stringify({ ids }),
    }),
};
