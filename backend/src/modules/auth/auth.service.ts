import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import bcrypt from 'bcrypt';
import { SignJWT } from 'jose';
import { environment } from '../../config/env.js';
import { prisma } from '../../config/prisma.js';
import { HttpError } from '../../lib/errors.js';
import type { UserRole } from '../../lib/user-role.js';
import type { LoginInput, RegisterInput } from './auth.schemas.js';

const refreshTokenLifetimeMs = environment.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000;

const userWithVendorProfile = {
  vendorProfile: true,
} satisfies Prisma.UserInclude;

const userWithRefreshProfile = {
  user: {
    include: userWithVendorProfile,
  },
} satisfies Prisma.RefreshTokenInclude;

type UserRecord = Prisma.UserGetPayload<{ include: typeof userWithVendorProfile }>;

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  shop_name?: string;
}

export interface AuthSession {
  user: PublicUser;
  accessToken: string;
  refreshToken: string;
}

function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    ...(user.vendorProfile?.storeName
      ? { shop_name: user.vendorProfile.storeName }
      : {}),
  };
}

function createRefreshToken(): string {
  return randomBytes(32).toString('base64url');
}

async function createAccessToken(user: Pick<UserRecord, 'id' | 'role'>) {
  return new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuer(environment.jwtIssuer)
    .setAudience(environment.jwtAudience)
    .setIssuedAt()
    .setExpirationTime(`${environment.ACCESS_TOKEN_TTL_SECONDS}s`)
    .sign(environment.jwtAccessSecret);
}

async function persistRefreshToken(
  transaction: Prisma.TransactionClient,
  userId: string,
  familyId: string,
  refreshToken: string,
) {
  await transaction.refreshToken.create({
    data: {
      userId,
      familyId,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt: new Date(Date.now() + refreshTokenLifetimeMs),
    },
  });
}

export async function registerUser(input: RegisterInput): Promise<AuthSession> {
  const passwordHash = await bcrypt.hash(input.password, 12);
  const refreshToken = createRefreshToken();
  const familyId = randomUUID();

  return prisma.$transaction(async (transaction) => {
    const user = await transaction.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: input.role,
        ...(input.role === 'CUSTOMER' ? { customerProfile: { create: {} } } : {}),
        ...(input.role === 'VENDOR' ? { vendorProfile: { create: {} } } : {}),
        ...(input.role === 'RIDER' ? { riderProfile: { create: {} } } : {}),
      },
      include: userWithVendorProfile,
    });

    await persistRefreshToken(transaction, user.id, familyId, refreshToken);
    return {
      user: toPublicUser(user),
      accessToken: await createAccessToken(user),
      refreshToken,
    };
  });
}

export async function loginUser(input: LoginInput): Promise<AuthSession> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: userWithVendorProfile,
  });

  if (
    !user ||
    !(await bcrypt.compare(input.password, user.passwordHash)) ||
    (input.role !== undefined && input.role !== user.role)
  ) {
    throw new HttpError(401, 'Email, password, or account type is incorrect');
  }

  const refreshToken = createRefreshToken();
  const familyId = randomUUID();
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      familyId,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt: new Date(Date.now() + refreshTokenLifetimeMs),
    },
  });

  return {
    user: toPublicUser(user),
    accessToken: await createAccessToken(user),
    refreshToken,
  };
}

export async function rotateRefreshToken(
  presentedToken: string | undefined,
): Promise<AuthSession | null> {
  if (!presentedToken) {
    return null;
  }

  const tokenHash = hashRefreshToken(presentedToken);
  const nextRefreshToken = createRefreshToken();
  const nextTokenHash = hashRefreshToken(nextRefreshToken);

  return prisma.$transaction(async (transaction) => {
    const currentToken = await transaction.refreshToken.findUnique({
      where: { tokenHash },
      include: userWithRefreshProfile,
    });

    if (!currentToken) {
      return null;
    }

    const now = new Date();
    if (currentToken.revokedAt || currentToken.expiresAt <= now) {
      await transaction.refreshToken.updateMany({
        where: { familyId: currentToken.familyId, revokedAt: null },
        data: { revokedAt: now },
      });
      return null;
    }

    const claimed = await transaction.refreshToken.updateMany({
      where: {
        id: currentToken.id,
        revokedAt: null,
        expiresAt: { gt: now },
      },
      data: {
        revokedAt: now,
        replacedByTokenHash: nextTokenHash,
      },
    });

    if (claimed.count !== 1) {
      await transaction.refreshToken.updateMany({
        where: { familyId: currentToken.familyId, revokedAt: null },
        data: { revokedAt: now },
      });
      return null;
    }

    await transaction.refreshToken.create({
      data: {
        userId: currentToken.userId,
        familyId: currentToken.familyId,
        tokenHash: nextTokenHash,
        expiresAt: new Date(Date.now() + refreshTokenLifetimeMs),
      },
    });

    return {
      user: toPublicUser(currentToken.user),
      accessToken: await createAccessToken(currentToken.user),
      refreshToken: nextRefreshToken,
    };
  });
}

export async function revokeRefreshToken(presentedToken: string | undefined) {
  if (!presentedToken) {
    return;
  }

  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashRefreshToken(presentedToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function getUserById(userId: string): Promise<PublicUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: userWithVendorProfile,
  });

  if (!user) {
    throw new HttpError(401, 'Authenticated account no longer exists');
  }

  return toPublicUser(user);
}
