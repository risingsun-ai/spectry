// import { PrismaClient, Role, SubscriptionTier } from '@prisma/client';
import { Role, SubscriptionTier, SubscriptionStatus, PostAccessLevel, CommentStatus, AdPlacement, PaymentStatus } from "../generated/prisma/client";
import { prisma } from "./prisma.ts";
import { hash } from 'bcryptjs';

const connectionString = `${process.env.DATABASE_URL}`;

async function main() {
  console.log('Seeding database...');

  const adminPassword = await hash('admin123', 12);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      name: 'Admin User',
      passwordHash: adminPassword,
      role: Role.admin,
      subscriptionTier: SubscriptionTier.premium,
      emailVerified: new Date(),
    },
  });

  console.log('Admin user created:', admin.email);

  const userPassword = await hash('user123', 12);
  const user = await prisma.user.create({
    data: {
      email: 'user@example.com',
      name: 'Test User',
      passwordHash: userPassword,
      role: Role.user,
      subscriptionTier: SubscriptionTier.none,
      emailVerified: new Date(),
    },
  });

  console.log('Test user created:', user.email);

  const categories = await Promise.all([
    prisma.category.create({
      data: { name: 'Technology', slug: 'technology', description: 'Tech articles and tutorials' },
    }),
    prisma.category.create({
      data: { name: 'Lifestyle', slug: 'lifestyle', description: 'Lifestyle and wellness content' },
    }),
    prisma.category.create({
      data: { name: 'Business', slug: 'business', description: 'Business and entrepreneurship' },
    }),
  ]);

  console.log('Categories created:', categories.length);

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });