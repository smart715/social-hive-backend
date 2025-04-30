import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsArray, IsHexadecimal, IsObject } from 'class-validator';

class OrderDto {
	@ApiProperty({
		example: "",
		format: 'string',
	})
  @IsString()
  salt: string;

	@ApiProperty({
		example: "",
		format: 'string',
	})
  @IsString()
  @IsHexadecimal()
  makerAsset: string;

	@ApiProperty({
		example: "",
		format: 'string',
	})
  @IsString()
  @IsHexadecimal()
  takerAsset: string;

	@ApiProperty({
		example: "",
		format: 'string',
	})
  @IsString()
  @IsHexadecimal()
  maker: string;

	@ApiProperty({
		example: "",
		format: 'string',
	})
  @IsString()
  @IsHexadecimal()
  receiver: string;

	@ApiProperty({
		example: "",
		format: 'string',
	})
  @IsString()
  makingAmount: string;

	@ApiProperty({
		example: "",
		format: 'string',
	})
  @IsString()
  takingAmount: string;
	
	@ApiProperty({
		example: "",
		format: 'string',
	})
  @IsString()
  makerTraits: string;
}

export class SubmitOrderDto {
	@ApiProperty({
		format: 'OrderDto',
	})
  @IsObject()
  order: OrderDto;

	@ApiProperty({
		format: 'number',
	})
  @IsNumber()
  srcChainId: number;

	@ApiProperty({
		format: 'number',
	})
  @IsNumber()
  dstChainId: number;

	@ApiProperty({
		format: 'string',
	})
  @IsString()
  signature: string;

	@ApiProperty({
		format: 'string',
	})
  @IsString()
  @IsHexadecimal()
  extension: string;

	@ApiProperty({
		format: 'string',
	})
  @IsString()
  quoteId: string;

	@ApiProperty({
		format: 'string',
	})
  @IsArray()
  @IsString({ each: true })
  secretHashes: string[];

	@ApiProperty({
		format: 'string',
	})
  @IsString()
  orderHash: string;

	@ApiProperty({
		format: 'string',
	})
  @IsString()
  takerAsset: string;

	@ApiProperty({
		format: 'string',
	})
  @IsString()
  makerAsset: string;
}
