import { IsNotEmpty, IsOptional , IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TelegramSignDto {
  @ApiProperty({
    example: '',
    description: 'privyUserId',
    format: 'string',
    uniqueItems: true,
  })
  @IsNotEmpty()
  @IsString()
  readonly privyUserId: string;

  @ApiProperty({
    example: '',
    description: 'telegramId',
    format: 'string',
  })
  @IsNotEmpty()
  @IsString()
  readonly telegramId: string;

  @ApiProperty({
    example: '',
    description: 'telegramUsername',
    format: 'string',
    nullable: true,
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly telegramUsername: string | null;

  @ApiProperty({
    example: '',
    description: 'telegramFirstName',
    format: 'string',
    nullable: true,
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly telegramFirstName: string | null;

  @ApiProperty({
    example: '',
    description: 'telegramLastName',
    format: 'string',
    nullable: true,
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly telegramLastName: string | null;

  @ApiProperty({
    example: '',
    description: 'photoUrl',
    format: 'string',
    nullable: true,
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly photoUrl?: string | null;

}
