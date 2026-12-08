import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { AuthClient } from '../src/employees/auth.client';

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 6 || password.length > 72) throw new Error('SEED_ADMIN_PASSWORD harus 6–72 karakter');
  const hrRole = await prisma.role.upsert({
    where: { name: 'HR' },
    update: {},
    create: {
      name: 'HR',
      description: 'Human Resources Administrator',
    },
  });

  await prisma.role.upsert({
    where: { name: 'EMPLOYEE' },
    update: {},
    create: {
      name: 'EMPLOYEE',
      description: 'Regular WFH Employee',
    },
  });



  const employee = await prisma.employee.upsert({
    where: { email: 'hr@dexagroup.com' },
    update: {},
    create: {
      employeeCode: 'EMP-001',
      fullName: 'HR Admin',
      email: 'hr@dexagroup.com',

      department: 'Human Resources',
      position: 'HR Manager',
      roleId: hrRole.id,
      isActive: true,
    },
  });

  await new AuthClient().setPassword(employee.id, password, true);
  console.log('Seed employee dan auth berhasil.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
