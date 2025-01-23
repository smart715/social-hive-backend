import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SingleGetSwapTrxnDto {
    @ApiProperty({
        description: 'chain id',
        format: 'number',
    })
    @IsNotEmpty()
    readonly chain: number;

    @ApiProperty({
        description: 'src token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly src: string;

    @ApiProperty({
        description: 'dst token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly dst: string;

    @ApiProperty({
        description: 'amount',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly amount: string;

    @ApiProperty({
        description: 'slippage',
        format: 'number',
    })
    @IsNotEmpty()
    readonly slippage: number;
}