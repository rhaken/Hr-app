import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const dbUrl = new URL(
      process.env.DATABASE_URL ||
        'mysql://root:rootpassword@127.0.0.1:3306/attendance_db',
    );

    const adapter = new PrismaMariaDb({
      host: dbUrl.hostname || '127.0.0.1',
      port: dbUrl.port ? Number(dbUrl.port) : 3306,
      user: decodeURIComponent(dbUrl.username || 'root'),
      password: decodeURIComponent(dbUrl.password || 'rootpassword'),
      database: dbUrl.pathname.replace(/^\//, '') || 'attendance_db',
      connectionLimit: 5,
      allowPublicKeyRetrieval: true,
    });

    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
