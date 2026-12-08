import { ApiProperty } from '@nestjs/swagger';
export class UserResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() employeeCode: string;
  @ApiProperty() email: string;
  @ApiProperty() fullName: string;
  @ApiProperty({ nullable: true, type: String }) department: string | null;
  @ApiProperty({ nullable: true, type: String }) position: string | null;
  @ApiProperty({ enum: ['HR', 'EMPLOYEE'] }) role: string;
}
export class AuthResponseDto {
  @ApiProperty() access_token: string;
  @ApiProperty({ example: 900 }) expires_in: number;
  @ApiProperty({ type: UserResponseDto }) user: UserResponseDto;
}
export class LogoutResponseDto {
  @ApiProperty() message: string;
}
