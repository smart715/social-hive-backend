import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional, IsNumber  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReceiveQuoteDto {
    @ApiProperty({
        description: 'source chain id',
        format: 'number',
    })
    @IsNotEmpty()
    @IsNumber()
    readonly srcChain: number;

    @ApiProperty({
        description: 'source token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly srcTokenAddress: string;

    @ApiProperty({
        description: 'destination chain id',
        format: 'number',
    })
    @IsNotEmpty()
    @IsNumber()
    readonly dstChain: number;

    @ApiProperty({
        description: 'destination token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly dstTokenAddress: string;

    @ApiProperty({
        description: 'amount',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly amount: string;
}