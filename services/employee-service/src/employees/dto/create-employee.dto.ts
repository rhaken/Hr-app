import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';

export class CreateEmployeeDto {
  @ApiProperty({ example: 'Rhaken Shaquille Akbar Yanuanda' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: 'rhakenss@gmail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'rhakenanak12', minLength: 6 })
  @IsString()
  @MinLength(6)
  @MaxLength(72)
  password: string;

  @ApiPropertyOptional({ example: 'Engineering' })
  @IsString()
  @IsOptional()
  department?: string;

  @ApiPropertyOptional({ example: 'Backend Engineer' })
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
