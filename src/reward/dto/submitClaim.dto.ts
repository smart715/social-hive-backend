import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional, IsNumber  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SubmitClaimDto {
    @ApiProperty({
        description: 'wallet address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly walletAddress: number;

    @ApiProperty({
        description: 'amount',
        format: 'number',
    })
    @IsNotEmpty()
    @IsNumber()
    readonly claimedAmount: number;

    @ApiProperty({
        description: 'nonce',
        format: 'number',
    })
    @IsNotEmpty()
    @IsNumber()
    readonly rewardRound: number;

    @ApiProperty({
        description: 'transaction hash',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly transactionHash: number;
}