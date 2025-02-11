import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString, IsOptional, IsNumber  } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class GetSwapHistoryDto {
    @ApiProperty({
        description: 'Page number',
        format: 'number',
        example: 1,
        required: false,
    })
    @Type(() => Number)
    @IsNumber()
    readonly pageNum: number;

    @ApiProperty({
        description: 'Page length',
        format: 'number',
        example: 10,
        required: false,
    })
    @Type(() => Number)
    @IsNumber()
    readonly pageSize: number;

    @ApiProperty({
		description: 'filter keyword',
		format: 'string',
		example: '',
		required: false,
	})
	@IsOptional()
	@IsString()
	readonly filterSearch: string;

    @ApiProperty({
		description: 'start date',
		format: 'date',
		example: '',
		required: false,
	})
	@IsOptional()
	@IsString()
	readonly startDate: Date;

    @ApiProperty({
		description: 'end date',
		format: 'date',
		example: '',
		required: false,
	})
	@IsOptional()
	@IsString()
	readonly endDate: Date;
}