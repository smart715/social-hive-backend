import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GetLimitOrderDto {
    @ApiProperty({
        description: 'chain id',
        format: 'number',
    })
    @IsNotEmpty()
    readonly chainId: number;

    @ApiProperty({
        description: 'src token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly srcTokenAddress: string;

    @ApiProperty({
        description: 'dst token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly dstTokenAddress: string;

    @ApiProperty({
        description: 'src amount',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly srcAmount: string;

    @ApiProperty({
        description: 'dst amount',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly dstAmount: string;

    @ApiProperty({
        description: 'Expires In',
        format: 'number',
    })
    @IsNotEmpty()
    @IsString()
    readonly expiresIn: number;
}