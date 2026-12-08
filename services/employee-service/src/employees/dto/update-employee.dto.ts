import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';

export class UpdateEmployeeDto {
  @ApiPropertyOptional({ example: 'EMP-002' })
  @IsString()
  @IsOptional()
  employeeCode?: string;

  @ApiPropertyOptional({ example: 'Budi Santoso Updated' })
  @IsString()
  @IsOptional()
  fullName?: string;

  @ApiPropertyOptional({ example: 'budi.santoso@dexagroup.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ example: 'NewPassword123!', minLength: 6 })
  @IsString()
  @MinLength(6)
  @MaxLength(72)
  @IsOptional()
  password?: string;

  @ApiPropertyOptional({ example: 'Product & Engineering' })
  @IsString()
  @IsOptional()
  department?: string;

  @ApiPropertyOptional({ example: 'Senior Backend Engineer' })
  @IsString()
  @IsOptional()
  position?: string;

  @ApiPropertyOptional({ enum: ['HR', 'EMPLOYEE'], example: 'EMPLOYEE' })
  @IsString()
  @IsOptional()
  @IsIn(['HR', 'EMPLOYEE'])
  roleName?: 'HR' | 'EMPLOYEE';

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
