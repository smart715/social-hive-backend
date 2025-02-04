import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional, Matches  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApproveTrxnDto {
    @ApiProperty({
        description: 'chain id',
        format: 'number',
    })
    @IsNotEmpty()
    @IsString()
    readonly chainId: number;

    @ApiProperty({
        description: 'src token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly srcTokenAddress: string;

    @ApiProperty({
        description: 'amount',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly amount: string;
}