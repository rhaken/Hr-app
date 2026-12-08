import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { HrOnlyGuard } from '../auth/roles.guard';
import { AttendancesService, AuthUser } from './attendances.service';
import {
  AttendanceTypeDto,
  CreateAttendanceDto,
} from './dto/create-attendance.dto';
import { QueryAttendancesDto } from './dto/query-attendances.dto';

import {
  AttendanceResponseDto,
  AttendancePageResponseDto,
} from './dto/attendance-response.dto';

@ApiTags('Attendances')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('attendances')
export class AttendancesController {
  constructor(private readonly attendancesService: AttendancesService) {}

  @Post()
  @ApiCreatedResponse({ type: AttendanceResponseDto })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['photo'],
      properties: {
        photo: {
          type: 'string',
          format: 'binary',
          description: 'Foto bukti WFH (JPEG/PNG/WebP, max 5MB)',
        },
        attendanceType: {
          type: 'string',
          enum: Object.values(AttendanceTypeDto),
          example: AttendanceTypeDto.WFH_LOG,
        },
        notes: {
          type: 'string',
          example: 'WFH dari rumah, menyelesaikan modul attendance-service',
        },
        attendanceDate: {
          type: 'string',
          example: '2026-12-07',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    }),
  )
  checkIn(
    @Req() req: { user: AuthUser },
    @Body() dto: CreateAttendanceDto,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<AttendanceResponseDto> {
    return this.attendancesService.checkIn(req.user, dto, file);
  }

  @Get('me')
  @ApiOkResponse({ type: AttendancePageResponseDto })
  findMine(
    @Req() req: { user: AuthUser },
    @Query() query: QueryAttendancesDto,
  ): Promise<AttendancePageResponseDto> {
    return this.attendancesService.findMyAttendances(req.user, query);
  }

  @Get()
  @ApiOkResponse({ type: AttendancePageResponseDto })
  @UseGuards(HrOnlyGuard)
  findAll(
    @Query() query: QueryAttendancesDto,
  ): Promise<AttendancePageResponseDto> {
    return this.attendancesService.findAllForHr(query);
  }

  @Get('photos/:photoId')
  @ApiOkResponse({
    description: 'Binary JPEG/PNG/WebP',
    content: {
      'image/jpeg': { schema: { type: 'string', format: 'binary' } },
      'image/png': { schema: { type: 'string', format: 'binary' } },
      'image/webp': { schema: { type: 'string', format: 'binary' } },
    },
  })
  async getPhoto(
    @Param('photoId') photoId: string,
    @Req() req: { user: AuthUser },
    @Res() res: Response,
  ) {
    const { stream, mimeType, originalName } =
      await this.attendancesService.getPhotoStream(photoId, req.user);

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${originalName}"`);
    stream.pipe(res);
  }
}
