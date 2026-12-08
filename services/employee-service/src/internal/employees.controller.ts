import {
  Controller,
  Get,
  NotFoundException,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsUUID } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { safeEmployeeSelect } from '../employees/employees.service';
import { InternalGuard } from './internal.guard';
class ProfileQuery {
  @IsOptional() @IsUUID() id?: string;
  @IsOptional() @IsEmail() email?: string;
}
@ApiExcludeController()
@UseGuards(InternalGuard)
@Controller('internal/employees')
export class InternalEmployeesController {
  constructor(private readonly prisma: PrismaService) {}
  @Get() async find(@Query() query: ProfileQuery) {
    if (!query.id && !query.email) throw new NotFoundException();
    const employee = await this.prisma.employee.findUnique({
      where: query.id ? { id: query.id } : { email: query.email! },
      select: safeEmployeeSelect,
    });
    if (!employee) throw new NotFoundException();
    return employee;
  }
}
