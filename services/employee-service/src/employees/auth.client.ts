import { Injectable, ServiceUnavailableException } from '@nestjs/common';
@Injectable()
export class AuthClient {
  async setPassword(
    id: string,
    password: string,
    createOnly = false,
  ): Promise<void> {
    let response: Response;
    try {
      response = await fetch(
        `${process.env.AUTH_SERVICE_URL || 'http://localhost:3003'}/internal/accounts/${encodeURIComponent(id)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-internal-key': process.env.INTERNAL_API_KEY!,
          },
          body: JSON.stringify({ password, createOnly }),
          signal: AbortSignal.timeout(5000),
        },
      );
    } catch {
      throw new ServiceUnavailableException('Auth service tidak tersedia');
    }
    if (!response.ok)
      throw new ServiceUnavailableException('Gagal menyimpan kredensial');
  }
}
