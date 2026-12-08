import { AuthClient } from './auth.client';
import { InternalEmployeesController } from '../internal/employees.controller';
import { Module } from '@nestjs/common';
import { EmployeesController } from './employees.controller';
import { EmployeesService } from './employees.service';

@Module({
  controllers: [EmployeesController, InternalEmployeesController],
  providers: [EmployeesService, AuthClient],
  exports: [EmployeesService],
})
export class EmployeesModule {}
