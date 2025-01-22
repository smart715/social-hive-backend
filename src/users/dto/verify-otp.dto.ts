import { IsNotEmpty, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyOTPDto {
	@ApiProperty({
		example: '123456',
		description: 'OTP',
		uniqueItems: true,
		minLength: 6,
    maxLength: 6,
	})
	@IsNotEmpty()
	@Length(6, 6, { message: 'Verification code must be exactly 6 characters long.' })
	readonly verification: string;

	@ApiProperty({
		description: 'email',
		uniqueItems: true,
	})
	@IsNotEmpty()
	readonly email: string;
}
