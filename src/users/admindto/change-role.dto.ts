import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional, IsNumber, IsMongoId  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class ChangeRoleDto {
    @ApiProperty({
        description: 'user id',
        format: 'string',
        example: 1,
        required: false,
    })
    @IsNotEmpty()
    @IsString()
    @IsMongoId()
    readonly userId: String;

    @ApiProperty({
        description: 'role',
        format: 'string',
        example: 1,
    })
    @IsNotEmpty()
    readonly role: string;
}