import { IsNotEmpty, MinLength, MaxLength, Matches, IsEmail, IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  // Full Name
  @ApiProperty({
    example: 'agora',
    description: 'The full name of the User',
    format: 'string',
    minLength: 2,
    maxLength: 255,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  @Matches(/^[A-Za-z\s]+$/, { message: 'Name must contain only alphabets' })
  readonly fullName: string;

  // Email
  @ApiProperty({
    example: 'agora@gmail.com',
    description: 'The email of the User',
    format: 'email',
    uniqueItems: true,
    minLength: 5,
    maxLength: 255,
  })
  @IsString()
  @MinLength(5)
  @MaxLength(255)
  @IsEmail()
  readonly email: string;

  @ApiProperty({
    example: '',
    description: 'Wallet Address',
    format: 'string',
  })
  @IsOptional()
  @IsString()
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
