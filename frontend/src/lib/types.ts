export interface User {
  id: number;
  username: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface HostedZone {
  id: string;         // e.g., "/hostedzone/ZXXXXXXXXXXXX"
  name: string;       // e.g., "example.com."
  type: string;       // "Public" | "Private"
  record_count: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

export interface DnsRecord {
  id: string;
  zone_id: string;
  name: string;
  type: string;
  value: string;
  ttl: number;
  routing_policy: string;
  created_at: string;
  updated_at: string;
}
