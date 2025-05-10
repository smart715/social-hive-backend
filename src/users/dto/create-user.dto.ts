import { IsNotEmpty, MinLength, MaxLength, Matches, IsEmail, IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  // FullName Name
  @ApiProperty({
    example: 'agora',
    description: 'The fullname of the User',
    format: 'string',
    minLength: 2,
    maxLength: 255,
  })
  @IsNotEmpty()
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
  @IsNotEmpty()
  @IsString()
  @MinLength(5)
  @MaxLength(255)
  @IsEmail()
  readonly email: string;

  // Password
  @ApiProperty({
    example: '123456789',
    description: 'The password of the User',
    format: 'string',
    minLength: 5,
    maxLength: 1024,
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(5)
  @MaxLength(1024)
  readonly password: string;

  // Referral Code
  @ApiProperty({
    example: '123456789',
    description: 'The referral code',
    format: 'string',
  })
  @IsOptional()
  @IsString()
  readonly referralCode: string;
}
