import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePostDto {
    @ApiProperty({
        example: 'Content exmaple ...',
        description: 'Main part of post',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly content: string;
}