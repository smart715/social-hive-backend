import { IsMongoId, IsNotEmpty, IsOptional, IsString  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCommentDto {
    @ApiProperty({
        description: 'Post ID',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    @IsMongoId()
    readonly postId: string;

    @ApiPropertyOptional({
        description: 'Comment ID',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    @IsOptional()
    readonly parentCommentId: string;

    @ApiProperty({
        example: 'Content exmaple ...',
        description: 'Main part of comment',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly content: string;
}
