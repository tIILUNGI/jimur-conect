import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

const PERMISSIONS = {
  USERS_MANAGE: 'users.manage',
  USERS_VIEW: 'users.view',
  AUDIT_VIEW: 'audit.view',
} as const;

const ROLE_CODES = {
  DIRECTOR: 'DIRECTOR',
  SECRETARIO_EXECUTIVO: 'SECRETARIO_EXECUTIVO',
} as const;

async function main() {
  const usersPerm = await prisma.permission.upsert({
    where: { code: PERMISSIONS.USERS_MANAGE },
    create: { code: PERMISSIONS.USERS_MANAGE, module: 'users', description: 'Gerir utilizadores e contas' },
    update: {},
  });
  const usersViewPerm = await prisma.permission.upsert({
    where: { code: PERMISSIONS.USERS_VIEW },
    create: { code: PERMISSIONS.USERS_VIEW, module: 'users', description: 'Visualizar utilizadores' },
    update: {},
  });
  const auditPerm = await prisma.permission.upsert({
    where: { code: PERMISSIONS.AUDIT_VIEW },
    create: { code: PERMISSIONS.AUDIT_VIEW, module: 'audit', description: 'Visualizar auditoria' },
    update: {},
  });

  const allPerms = [usersPerm, usersViewPerm, auditPerm];

  for (const role of [
    { code: ROLE_CODES.DIRECTOR, name: 'Director', description: 'Administrador Geral (conforme Adenda v1.2)' },
    { code: ROLE_CODES.SECRETARIO_EXECUTIVO, name: 'Secretário Executivo', description: 'Administrador Geral (conforme Adenda v1.2)' },
  ]) {
    await prisma.role.upsert({
      where: { code: role.code },
      create: {
        code: role.code,
        name: role.name,
        description: role.description,
        isSystem: true,
        permissions: { create: allPerms.map((p) => ({ permissionId: p.id })) },
      },
      update: {
        name: role.name,
        description: role.description,
        isSystem: true,
      },
    });
    // Ensure permissions are present
    const dbRole = await prisma.role.findUniqueOrThrow({ where: { code: role.code } });
    await prisma.rolePermission.deleteMany({ where: { roleId: dbRole.id } });
    await prisma.rolePermission.createMany({ data: allPerms.map((p) => ({ roleId: dbRole.id, permissionId: p.id })) });
  }

  async function bootstrapUser(envPrefix: string, roleCode: string, defaultName: string) {
    const email = process.env[`${envPrefix}_EMAIL`];
    const pass = process.env[`${envPrefix}_PASSWORD`];
    const name = process.env[`${envPrefix}_NAME`] || defaultName;
    if (!email || !pass) return;
    const normalized = email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email: normalized } });
    if (existing) {
      console.log(`[SEED] Utilizador já existe: ${normalized}`);
      return;
    }
    const role = await prisma.role.findUniqueOrThrow({ where: { code: roleCode } });
    const hash = await argon2.hash(pass, { type: argon2.argon2id });
    await prisma.user.create({
      data: {
        fullName: name,
        email: normalized,
        passwordHash: hash,
        status: 'PENDING_PASSWORD_CHANGE',
        mustChangePassword: true,
        roles: { create: [{ roleId: role.id }] },
      },
    });
    console.log(`[SEED] Criado utilizador ${roleCode}: ${normalized} (deve alterar palavra-passe no primeiro acesso)`);
  }

  await bootstrapUser('ADMIN_BOOTSTRAP_DIRECTOR', ROLE_CODES.DIRECTOR, 'Director JIMUR');
  await bootstrapUser('ADMIN_BOOTSTRAP_SECRETARIO', ROLE_CODES.SECRETARIO_EXECUTIVO, 'Secretário Executivo JIMUR');

  console.log('[SEED] Concluído.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
