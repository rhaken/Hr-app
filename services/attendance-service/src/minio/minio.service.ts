import {
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
} from '@nestjs/common';
import * as Minio from 'minio';

@Injectable()
export class MinioService implements OnModuleInit {
  private readonly client: Minio.Client;
  private readonly bucket: string;

  constructor() {
    this.bucket = process.env.MINIO_BUCKET || 'wfh-attendance-photos';
    this.client = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT || '127.0.0.1',
      port: process.env.MINIO_PORT ? Number(process.env.MINIO_PORT) : 9000,
      useSSL: process.env.MINIO_USE_SSL === 'true',
      accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
      secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin123',
    });
  }

  async onModuleInit() {
    try {
      const exists = await this.client.bucketExists(this.bucket);
      if (!exists) {
        await this.client.makeBucket(this.bucket);
      }
    } catch (err) {
      throw new InternalServerErrorException(
        `Gagal inisialisasi bucket MinIO '${this.bucket}': ${(err as Error).message}`,
      );
    }
  }

  getBucketName(): string {
    return this.bucket;
  }

  async uploadFile(
    objectKey: string,
    buffer: Buffer,
    mimeType: string,
  ): Promise<{ bucketName: string; objectKey: string }> {
    await this.client.putObject(this.bucket, objectKey, buffer, buffer.length, {
      'Content-Type': mimeType,
    });
    return { bucketName: this.bucket, objectKey };
  }

  async getObjectStream(objectKey: string) {
    return this.client.getObject(this.bucket, objectKey);
  }
}
