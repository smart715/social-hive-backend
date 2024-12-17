import { IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResendOTPDto {
	@ApiProperty({
		description: 'user_id',
		uniqueItems: true,
	})
	@IsNotEmpty()
	readonly userId: string;
}
