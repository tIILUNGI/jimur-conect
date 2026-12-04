export interface AuthRole {
  code: string;
  name: string;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  username?: string | null;
  phone?: string | null;
  status: string;
  mustChangePassword: boolean;
  roles: AuthRole[];
  permissions: string[];
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}
