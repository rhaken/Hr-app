import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum AttendanceTypeDto {
  CHECK_IN = 'CHECK_IN',
  CHECK_OUT = 'CHECK_OUT',
  WFH_LOG = 'WFH_LOG',
}

export class CreateAttendanceDto {
  @ApiPropertyOptional({
    enum: AttendanceTypeDto,
    example: AttendanceTypeDto.WFH_LOG,
    default: AttendanceTypeDto.WFH_LOG,
  })
  @IsEnum(AttendanceTypeDto)
  @IsOptional()
  attendanceType?: AttendanceTypeDto;

  @ApiPropertyOptional({
    example: 'WFH dari rumah, menyelesaikan modul attendance-service',
  })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({
    example: '2026-12-07',
    description:
      'Opsional (YYYY-MM-DD). Jika kosong, otomatis memakai tanggal hari ini.',
  })
  @IsString()
  @IsOptional()
  attendanceDate?: string;
}
