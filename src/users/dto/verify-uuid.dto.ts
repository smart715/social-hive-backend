import { IsNotEmpty,  IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyUuidDto {
	@ApiProperty({
		example: '123456',
		description: 'OTP',
		uniqueItems: true,
	})
	@IsNotEmpty()
	readonly verification: string;

	@ApiProperty({
		description: 'user_id',
		uniqueItems: true,
	})
	@IsNotEmpty()
	readonly userId: string;
}
