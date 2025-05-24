import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional, IsNumber  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class GetServerDto {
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

	@ApiProperty({
		description: 'Page number',
		format: 'number',
		example: 1,
		required: false,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	readonly pageNum: number;

	@ApiProperty({
		description: 'Page length',
		format: 'number',
		example: 10,
		required: false,
	})
	@IsOptional()
	@Type(() => Number)
	@IsNumber()
	readonly pageLength: number;
}