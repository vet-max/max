export interface AuthUser {
  id: number;
  username: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface ScoreEntry {
  id: number;
  score: number;
  outcome: 'win' | 'loss' | 'tie';
  played_at: number;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(path, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Request failed');
  return data as T;
}

export async function signup(username: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function signin(username: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>('/auth/signin', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function saveScore(score: number, outcome: 'win' | 'loss' | 'tie'): Promise<ScoreEntry> {
  return request<ScoreEntry>('/api/scores', {
    method: 'POST',
    body: JSON.stringify({ score, outcome }),
  });
}

export async function getScores(): Promise<ScoreEntry[]> {
  const data = await request<{ scores: ScoreEntry[] }>('/api/scores');
  return data.scores;
}
