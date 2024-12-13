import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePostDto {
    @ApiProperty({
        example: 'Example Title',
        description: 'Title of post',
        format: 'string',
        minLength: 6,
        maxLength: 255,
    })
    @IsNotEmpty()
    @IsString()
    @MinLength(5)
    @MaxLength(255)
    readonly title: string;


    @ApiProperty({
        example: 'Content exmaple ...',
        description: 'Main part of post',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly content: string;
}