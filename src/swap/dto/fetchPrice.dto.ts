import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApproveTrxnDto {
    @ApiProperty({
        description: 'chain id',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly chainId: string;

    @ApiProperty({
        description: 'src token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly baseTokenAddress: string;

    @ApiProperty({
        description: 'src token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly quoteTokenAddress: string;

    @ApiProperty({
        description: 'amount',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly amount: string;
}