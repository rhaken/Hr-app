import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { UserResponseDto } from './dto/auth-response.dto';
type Profile = Omit<UserResponseDto, 'role'> & {
  isActive: boolean;
  role: { name: string };
};
@Injectable()
export class EmployeeClient {
  async find(
    query: { id: string } | { email: string },
  ): Promise<UserResponseDto> {
    const url = new URL(
      '/internal/employees',
      process.env.EMPLOYEE_SERVICE_URL || 'http://localhost:3001',
    );
    Object.entries(query).forEach(([key, value]) =>
      url.searchParams.set(key, value),
    );
    let response: Response;
    try {
      response = await fetch(url, {
        headers: { 'x-internal-key': process.env.INTERNAL_API_KEY! },
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      throw new ServiceUnavailableException('Employee service tidak tersedia');
    }
    if (response.status === 404)
      throw new UnauthorizedException('Akun tidak ditemukan atau nonaktif');
    if (!response.ok)
      throw new ServiceUnavailableException('Gagal membaca profil karyawan');
    const profile = (await response.json()) as Profile;
    if (!profile.isActive) throw new UnauthorizedException('Akun nonaktif');
    return {
      id: profile.id,
      employeeCode: profile.employeeCode,
      email: profile.email,
      fullName: profile.fullName,
      department: profile.department,
      position: profile.position,
      role: profile.role.name,
    };
  }
}
