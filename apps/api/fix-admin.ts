import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixAdmin() {
  const passwordHash = await bcrypt.hash('Admin123!', 12);
  await prisma.user.update({
    where: { email: 'admin@store.com' },
    data: { passwordHash }
  });
  console.log('Successfully fixed admin@store.com password to Admin123!');
}

fixAdmin()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
