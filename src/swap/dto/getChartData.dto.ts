import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional, IsNumber  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GetChartDataDto {
    @ApiProperty({
        description: 'chain id',
        format: 'string',
    })
    @IsNotEmpty()
    @IsNumber()
    readonly chainId: Number;

    @ApiProperty({
        description: 'token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly token0: string;

    @ApiProperty({
        description: 'token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly token1: string;

    @ApiProperty({
        description: 'period',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly period: string;

    @ApiProperty({
        description: 'chart type',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly type: string;
}