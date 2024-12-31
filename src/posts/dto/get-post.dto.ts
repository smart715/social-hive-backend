import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GetPostDto {
	@ApiProperty({
		description: 'signed user',
		format: 'string',
		example: '',
		required: false,
	})
	@IsOptional()
	@IsString()
	readonly signedUser: string;

	@ApiProperty({
		description: 'userId',
		format: 'string',
		example: '',
		required: false,
	})
	@IsOptional()
	@IsString()
	readonly userId: string;
}