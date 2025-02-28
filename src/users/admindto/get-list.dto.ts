import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional, IsNumber  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class GetListDto {
    @ApiProperty({
        description: 'Page number',
        format: 'number',
        example: 1,
        required: false,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    readonly pageNum: number;

    @ApiProperty({
        description: 'Page length',
        format: 'number',
        example: 10,
        required: false,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    readonly pageLength: number;

    @ApiProperty({
        description: 'Search',
        format: 'string',
        example: "",
        required: false,
    })
    @IsOptional()
    @Type(() => String)
    @IsString()
    readonly search: string;

    @ApiProperty({
        description: 'Filter',
        format: 'string',
        example: "",
        required: false,
    })
    @IsOptional()
    @Type(() => String)
    @IsString()
    readonly filter: string;

    @ApiProperty({
        description: 'Sort',
        format: 'string',
        example: "",
        required: false,
    })
    @IsOptional()
    @Type(() => String)
    @IsString()
    readonly sort: string;
}