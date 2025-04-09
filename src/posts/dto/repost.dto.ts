import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional, IsMongoId  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RepostDto {
	@ApiProperty({
		description: 'repostId',
		format: 'string',
	})
	@IsString()
	@IsOptional()
	@IsMongoId()
	readonly repostId: string;

	@ApiProperty({
		description: 'postId',
		format: 'string',
	})
	@IsNotEmpty()
	@IsString()
	@IsMongoId()
	readonly postId: string;

	@ApiProperty({
		example: 'repost type',
		description: 'Repost type',
		format: 'string',
	})
	@IsNotEmpty()
	@IsString()
	readonly repostType: string;

	@ApiProperty({
		example: 'repost thought',
		description: 'Repost thought',
		format: 'string',
	})
	@IsOptional()
	@IsString()
	readonly repostedThought: string;
}