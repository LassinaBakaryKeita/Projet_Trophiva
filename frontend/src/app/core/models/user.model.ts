export type UserRole = 'PARTICULIER' | 'PROFESSIONNEL' | 'ACHETEUR' | 'ASSOCIATION';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
  // Spécifique Professionnel (Restaurant)
  restaurantName?: string;
  managerName?: string;
  restaurantAddress?: string;
  phone?: string;
  // Spécifique Association
  associationName?: string;
  associationAddress?: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  expiresIn?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
  restaurantName?: string;
  associationName?: string;
  managerName?: string;
  address?: string;
  phone?: string;
}
