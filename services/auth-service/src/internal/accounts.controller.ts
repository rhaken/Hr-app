import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { AuthService } from '../auth/auth.service';
import { InternalGuard } from './internal.guard';
class PasswordDto {
  @IsString() @MinLength(6) @MaxLength(72) password: string;
  @IsOptional() @IsBoolean() createOnly?: boolean;
}
@ApiExcludeController()
@UseGuards(InternalGuard)
@Controller('internal/accounts')
export class AccountsController {
  constructor(private readonly auth: AuthService) {}
  @Put(':id') set(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PasswordDto,
  ) {
    return this.auth.setPassword(id, dto.password, dto.createOnly);
  }
}
