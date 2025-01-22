import { IsNotEmpty, IsEmail, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class WalletSignDto {
  @ApiProperty({
    example: '',
    description: 'Signature',
    format: 'string',
    uniqueItems: true,
  })
  @IsNotEmpty()
  @IsString()
  readonly signature: string;

  @ApiProperty({
    example: '',
    description: 'Nonce',
    format: 'string',
  })
  @IsNotEmpty()
  @IsString()
  readonly nonce: string;

  @ApiProperty({
    example: '',
    description: 'Wallet Address',
    format: 'string',
  })
  @IsNotEmpty()
  @IsString()
  @Matches(/^0x[a-fA-F0-9]{40}$/, { message: 'Invalid Ethereum wallet address format.' })
  readonly walletAddress: string;
}
