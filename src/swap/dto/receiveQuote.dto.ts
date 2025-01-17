import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReceiveQuoteDto {
    @ApiProperty({
        description: 'source chain id',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly srcChain: string;

    @ApiProperty({
        description: 'source token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly srcTokenAddress: string;

    @ApiProperty({
        description: 'destination chain id',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly dstChain: string;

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