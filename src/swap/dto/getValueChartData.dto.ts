import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GetValueChartDataDto {
    @ApiProperty({
        description: 'token address',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly addresses: string;

    @ApiProperty({
        description: 'timerange',
        format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly timerange: string;
}