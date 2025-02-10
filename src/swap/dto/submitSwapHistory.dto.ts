import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional, Matches  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SubmitSwapHistory {
    @ApiProperty({
        description: 'walletAddress',
        format: 'string',
    })
    @IsNotEmpty()
    @Matches(/^0x[a-fA-F0-9]{40}$/, { message: 'Invalid Ethereum wallet address format.' })
    readonly walletAddress: string;

    @ApiProperty({
        description: 'src chain id',
        format: 'number',
    })
    @IsNotEmpty()
    readonly srcChainId: number;

    @ApiProperty({
        description: 'src token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly srcTokenAddress: string;

    @ApiProperty({
        description: 'src amount',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly srcAmount: string;

    @ApiProperty({
        description: 'dst chain id',
        format: 'number',
    })
    @IsNotEmpty()
    readonly dstChainId: number;

    @ApiProperty({
        description: 'dst token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly dstTokenAddress: string;

    @ApiProperty({
        description: 'dst amount',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly dstAmount: string;

    @ApiProperty({
        description: 'transaction hash',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly transactionHash: string;

    @ApiProperty({
        description: 'type for swap or limit',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly type: string;
}