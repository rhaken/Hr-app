import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AttendanceType, Prisma } from '@prisma/client';
import { randomUUID } from 'crypto';
import { extname } from 'path';
import { MinioService } from '../minio/minio.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  AttendanceTypeDto,
  CreateAttendanceDto,
} from './dto/create-attendance.dto';
import { QueryAttendancesDto } from './dto/query-attendances.dto';

export interface AuthUser {
  userId: string;
  email: string;
  role: string;
  employeeCode?: string;
  fullName?: string;
  department?: string;
}

const publicPhotos = {
  select: {
    id: true,
    attendanceId: true,
    fileUrl: true,
    mimeType: true,
    fileSize: true,
    uploadedAt: true,
  },
};

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

@Injectable()
export class AttendancesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly minio: MinioService,
  ) {}

  private parseDateOnlyUtc(dateStr?: string): {
    dateOnly: Date;
    dateKey: string;
  } {
    let dateKey: string;
    if (dateStr?.trim()) {
      const trimmed = dateStr.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        throw new BadRequestException('Format attendanceDate harus YYYY-MM-DD');
      }
      dateKey = trimmed;
    } else {
      dateKey = new Date().toISOString().slice(0, 10);
    }

    const [year, month, day] = dateKey.split('-').map(Number);
    const dateOnly = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
    return { dateOnly, dateKey };
  }

  private mapAttendanceType(typeDto?: AttendanceTypeDto): AttendanceType {
    switch (typeDto) {
      case AttendanceTypeDto.CHECK_IN:
        return AttendanceType.CHECK_IN;
      case AttendanceTypeDto.CHECK_OUT:
        return AttendanceType.CHECK_OUT;
      case AttendanceTypeDto.WFH_LOG:
      default:
        return AttendanceType.WFH_LOG;
    }
  }

  async checkIn(
    user: AuthUser,
    dto: CreateAttendanceDto,
    file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException(
        'Foto bukti WFH (field "photo") wajib diunggah',
      );
    }

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException('Format foto harus JPEG, PNG, atau WebP');
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestException('Ukuran foto maksimal 5 MB');
    }

    const { dateOnly, dateKey } = this.parseDateOnlyUtc(dto.attendanceDate);
    const attendanceType = this.mapAttendanceType(dto.attendanceType);
    const now = new Date();

    const existingSameType = await this.prisma.wfhAttendance.findFirst({
      where: {
        employeeId: user.userId,
        attendanceDate: dateOnly,
        attendanceType,
      },
    });

    if (existingSameType) {
      throw new ConflictException(
        `Absensi tipe ${attendanceType} untuk tanggal ${dateKey} sudah tercatat`,
      );
    }

    const ext = extname(file.originalname) || '.jpg';
    const objectKey = `wfh/${dateKey}/${user.userId}/${randomUUID()}${ext}`;
    const photoId = randomUUID();
    const baseUrl = process.env.APP_URL || 'http://localhost:3002';
    const fileUrl = `${baseUrl}/attendances/photos/${photoId}`;

    await this.minio.uploadFile(objectKey, file.buffer, file.mimetype);

    return this.prisma.wfhAttendance.create({
      data: {
        employeeId: user.userId,
        employeeNameSnapshot: user.fullName ?? user.email,
        departmentSnapshot: user.department ?? null,
        attendanceDate: dateOnly,
        recordedAt: now,
        attendanceType,
        notes: dto.notes ?? null,
        photos: {
          create: {
            id: photoId,
            filePath: objectKey,
            fileUrl,
            mimeType: file.mimetype,
            fileSize: file.size,
          },
        },
      },
      include: {
        photos: publicPhotos,
      },
    });
  }

  async findMyAttendances(user: AuthUser, query: QueryAttendancesDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.WfhAttendanceWhereInput = {
      employeeId: user.userId,
      ...(query.attendanceDate && {
        attendanceDate: this.parseDateOnlyUtc(query.attendanceDate).dateOnly,
      }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.wfhAttendance.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ attendanceDate: 'desc' }, { recordedAt: 'desc' }],
        include: { photos: publicPhotos },
      }),
      this.prisma.wfhAttendance.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async findAllForHr(query: QueryAttendancesDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.WfhAttendanceWhereInput = {
      ...(query.attendanceDate && {
        attendanceDate: this.parseDateOnlyUtc(query.attendanceDate).dateOnly,
      }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.wfhAttendance.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ attendanceDate: 'desc' }, { recordedAt: 'desc' }],
        include: { photos: publicPhotos },
      }),
      this.prisma.wfhAttendance.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async getPhotoStream(photoId: string, user: AuthUser) {
    const photo = await this.prisma.attendancePhoto.findUnique({
      where: { id: photoId },
      include: { attendance: true },
    });

    if (!photo) {
      throw new NotFoundException('Foto bukti tidak ditemukan');
    }

    if (user.role !== 'HR' && photo.attendance.employeeId !== user.userId) {
      throw new ForbiddenException('Tidak berhak mengakses foto ini');
    }

    const stream = await this.minio.getObjectStream(photo.filePath);
    return {
      stream,
      mimeType: photo.mimeType,
      originalName: `${photo.id}${extname(photo.filePath) || '.jpg'}`,
    };
  }
}
