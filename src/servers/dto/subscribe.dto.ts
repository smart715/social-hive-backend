import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class SubscribeDto {
  @ApiProperty({
    example: '',
    description: 'Type',
    format: 'string',
  })
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(1024)
  type: string;
}
