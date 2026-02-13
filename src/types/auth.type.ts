export interface User {
  id: string;
  email: string;
  role: string;
  name: string;
  _count: {
    events: number;
    tickets: number;
  };
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name?: string;
  email: string;
  password: string;
}