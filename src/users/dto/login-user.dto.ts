import { IsNotEmpty, IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginUserDto {
    @ApiProperty({
      example: 'agora@gmail.com',
      description: 'The email of the User',
      format: 'email',
      uniqueItems: true,
    })
    @IsNotEmpty()
    @IsString()
    @IsEmail()
    readonly email: string;

    @ApiProperty({
      example: 'secret password change me!',
      description: 'The password of the User',
      format: 'string',
    })
    @IsNotEmpty()
    @IsString()
    readonly password: string;
  }
