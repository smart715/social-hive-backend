import { Matches, IsString, IsOptional, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  // Full Name
  @ApiProperty({
    example: 'agora',
    description: 'The full name of the User',
    format: 'string',
  })
  @IsString()
  @IsOptional()
  readonly fullName: string;

  @ApiProperty({
    example: 'agora',
    description: 'The email of the User',
    format: 'string',
  })
  @IsString()
  @IsOptional()
  readonly email: string;

  @ApiProperty({
    example: '',
    description: 'Wallet Address',
    format: 'string',
  })
  @IsOptional()
  @IsString()
  @ValidateIf((o) => o.walletAddress !== '' && o.walletAddress !== null && o.walletAddress !== undefined)
  @Matches(/^0x[a-fA-F0-9]{40}$/, { message: 'Invalid Ethereum wallet address format.' })
  readonly walletAddress: string;

  @ApiProperty({
    example: '',
    description: 'Profile Image',
    format: 'string',
  })
  @IsOptional()
  @IsString()
  readonly profileImageUrl: string;

  @ApiProperty({
    example: '',
    description: 'Banner Image',
    format: 'string',
  })
  @IsOptional()
  @IsString()
  readonly bannerImageUrl: string;
}
