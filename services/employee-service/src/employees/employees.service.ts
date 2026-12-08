import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuthClient } from './auth.client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { QueryEmployeesDto } from './dto/query-employees.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';

export const safeEmployeeSelect = {
  id: true,
  employeeCode: true,
  fullName: true,
  email: true,
  department: true,
  position: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  role: {
    select: {
      id: true,
      name: true,
      description: true,
    },
  },
};

@Injectable()
export class EmployeesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: AuthClient,
  ) {}

  private async generateNextEmployeeCode(prefix = 'EMP'): Promise<string> {
    const records = await this.prisma.employee.findMany({
      where: {
        employeeCode: {
          startsWith: `${prefix}-`,
        },
      },
      select: { employeeCode: true },
    });

    let maxNumber = 0;
    const regex = new RegExp(`^${prefix}-(\\d+)$`);

    for (const row of records) {
      const match = row.employeeCode.match(regex);
      if (match) {
        const num = Number(match[1]);
        if (num > maxNumber) {
          maxNumber = num;
        }
      }
    }

    const nextNumber = maxNumber + 1;
    return `${prefix}-${String(nextNumber).padStart(3, '0')}`;
  }

  async create(dto: CreateEmployeeDto) {
    const targetRoleName = dto.roleName ?? 'EMPLOYEE';
    const role = await this.prisma.role.findUnique({
      where: { name: targetRoleName },
    });

    if (!role) {
      throw new BadRequestException(`Role '${targetRoleName}' tidak ditemukan`);
    }

    const existingEmail = await this.prisma.employee.findUnique({
      where: { email: dto.email },
    });
    if (existingEmail) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const employeeCode = await this.generateNextEmployeeCode('EMP');

    const existingCode = await this.prisma.employee.findUnique({
      where: { employeeCode },
    });
    if (existingCode) {
      throw new ConflictException(
        `employeeCode '${employeeCode}' sudah digunakan`,
      );
    }

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const employee = await tx.employee.create({
            data: {
              employeeCode,
              fullName: dto.fullName,
              email: dto.email,

              department: dto.department ?? null,
              position: dto.position ?? null,
              roleId: role.id,
              isActive: dto.isActive ?? true,
            },
            select: safeEmployeeSelect,
          });
          await this.auth.setPassword(employee.id, dto.password, true);
          return employee;
        },
        { timeout: 10000 },
      );
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException(
          'Email atau employeeCode mengalami konflik unik',
        );
      }
      throw err;
    }
  }

  async findAll(query: QueryEmployeesDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.EmployeeWhereInput = {
      ...(query.isActive !== undefined && { isActive: query.isActive }),
      ...(query.search?.trim() && {
        OR: [
          { fullName: { contains: query.search.trim() } },
          { email: { contains: query.search.trim() } },
          { employeeCode: { contains: query.search.trim() } },
          { department: { contains: query.search.trim() } },
        ],
      }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.employee.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: safeEmployeeSelect,
      }),
      this.prisma.employee.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async findOne(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      select: safeEmployeeSelect,
    });

    if (!employee) {
      throw new NotFoundException('Karyawan tidak ditemukan');
    }

    return employee;
  }

  async update(id: string, dto: UpdateEmployeeDto) {
    const current = await this.prisma.employee.findUnique({
      where: { id },
    });

    if (!current) {
      throw new NotFoundException('Karyawan tidak ditemukan');
    }

    if (dto.email || dto.employeeCode) {
      const duplicate = await this.prisma.employee.findFirst({
        where: {
          NOT: { id },
          OR: [
            ...(dto.email ? [{ email: dto.email }] : []),
            ...(dto.employeeCode ? [{ employeeCode: dto.employeeCode }] : []),
          ],
        },
      });

      if (duplicate) {
        throw new ConflictException(
          'Email atau employeeCode sudah dipakai karyawan lain',
        );
      }
    }

    let roleId: number | undefined;
    if (dto.roleName) {
      const role = await this.prisma.role.findUnique({
        where: { name: dto.roleName },
      });
      if (!role) {
        throw new BadRequestException(`Role '${dto.roleName}' tidak ditemukan`);
      }
      roleId = role.id;
    }

    return this.prisma.$transaction(
      async (tx) => {
        const employee = await tx.employee.update({
          where: { id },
          data: {
            ...(dto.employeeCode !== undefined && {
              employeeCode: dto.employeeCode,
            }),
            ...(dto.fullName !== undefined && { fullName: dto.fullName }),
            ...(dto.email !== undefined && { email: dto.email }),

            ...(dto.department !== undefined && { department: dto.department }),
            ...(dto.position !== undefined && { position: dto.position }),
            ...(roleId !== undefined && { roleId }),
            ...(dto.isActive !== undefined && { isActive: dto.isActive }),
          },
          select: safeEmployeeSelect,
        });
        if (dto.password) await this.auth.setPassword(id, dto.password);
        return employee;
      },
      { timeout: 10000 },
    );
  }

  async remove(id: string) {
    const current = await this.prisma.employee.findUnique({
      where: { id },
    });

    if (!current) {
      throw new NotFoundException('Karyawan tidak ditemukan');
    }

    return this.prisma.employee.update({
      where: { id },
      data: { isActive: false },
      select: safeEmployeeSelect,
    });
  }
}
