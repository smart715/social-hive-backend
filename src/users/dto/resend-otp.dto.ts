import { IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResendOTPDto {
	@ApiProperty({
		description: 'email',
		uniqueItems: true,
	})
	@IsNotEmpty()
	readonly email: string;
}
