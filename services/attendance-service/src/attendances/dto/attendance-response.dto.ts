import { ApiProperty } from '@nestjs/swagger';
import { PaginationMetaDto } from '../../common/pagination.dto';
export class PhotoResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() attendanceId: string;
  @ApiProperty() fileUrl: string;
  @ApiProperty() mimeType: string;
  @ApiProperty() fileSize: number;
  @ApiProperty() uploadedAt: Date;
}
export class AttendanceResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() employeeId: string;
  @ApiProperty() employeeNameSnapshot: string;
  @ApiProperty({ type: String, nullable: true }) departmentSnapshot:
    string | null;
  @ApiProperty() attendanceDate: Date;
  @ApiProperty() recordedAt: Date;
  @ApiProperty({ enum: ['CHECK_IN', 'CHECK_OUT', 'WFH_LOG'] })
  attendanceType: string;
  @ApiProperty({ type: String, nullable: true }) notes: string | null;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: [PhotoResponseDto] }) photos: PhotoResponseDto[];
}
export class AttendancePageResponseDto {
  @ApiProperty({ type: [AttendanceResponseDto] }) data: AttendanceResponseDto[];
  @ApiProperty({ type: PaginationMetaDto }) meta: PaginationMetaDto;
}
