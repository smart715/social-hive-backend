import { IsNotEmpty, IsEmail, IsString, Matches } from 'class-validator';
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
  })
  @IsString()
  readonly telegramUsername: string;

  @ApiProperty({
    example: '',
    description: 'telegramFirstName',
    format: 'string',
  })
  @IsString()
  readonly telegramFirstName: string;

  @ApiProperty({
    example: '',
    description: 'telegramLastName',
    format: 'string',
  })
  @IsString()
  readonly telegramLastName: string;

  @ApiProperty({
    example: '',
    description: 'photoUrl',
    format: 'string',
  })
  @IsString()
  readonly photoUrl: string;

}
