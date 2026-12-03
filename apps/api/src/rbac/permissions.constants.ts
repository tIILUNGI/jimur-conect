export const PERMISSIONS = {
  USERS_MANAGE: 'users.manage',
  USERS_VIEW: 'users.view',
  AUDIT_VIEW: 'audit.view',
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_CODES = {
  DIRECTOR: 'DIRECTOR',
  SECRETARIO_EXECUTIVO: 'SECRETARIO_EXECUTIVO',
} as const;
