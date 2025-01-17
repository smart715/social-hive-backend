import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({
    example: 'agora@gmail.com',
    description: 'The email of the User',
    format: 'email',
  })
	@IsNotEmpty()
	@IsString()
  @IsEmail()
	readonly email: string;
}

export class VerifyResetPasswordDto {
  @ApiProperty({
    example: '123456',
    description: 'OTP for reset password',
    format: 'string',
  })
	@IsString()
  @IsNotEmpty()
  readonly token: string;
}

export class ResetPasswordDto {
  @ApiProperty({
    example: '',
    description: 'user id',
    format: 'string',
  })
  @IsNotEmpty()
  userId: string;

	@ApiProperty({
    example: '',
    description: 'New Password',
    format: 'string',
  })
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(1024)
  newPassword: string;
}

export class ChangePasswordDto {
  @ApiProperty({
    example: '',
    description: 'Old Password',
    format: 'string',
  })
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(1024)
  oldPassword: string;

  @ApiProperty({
    example: '',
    description: 'New Password',
    format: 'string',
  })
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(1024)
  newPassword: string;
}
