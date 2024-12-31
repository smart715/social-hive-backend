import { IsString, IsOptional  } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SignedUserDto {
	@ApiProperty({
		description: 'signed user',
		format: 'string',
		example: '',
		required: false,
	})
	@IsOptional()
	@IsString()
	readonly signedUser: string;
}