import { IsNotEmpty, MinLength, MaxLength, IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  // First Name
  @ApiProperty({
    example: 'agora',
    description: 'The first name of the User',
    format: 'string',
  })
  @IsNotEmpty()
  @IsString()
  readonly fName: string;

  // First Name
  @ApiProperty({
    example: 'agora',
    description: 'The last name of the User',
    format: 'string',
  })
  @IsNotEmpty()
  @IsString()
  readonly lName: string;

  // Email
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

  // Password
  @ApiProperty({
    example: '123456789',
    description: 'The password of the User',
    format: 'string',
    minLength: 5,
    maxLength: 1024,
  })
  @IsNotEmpty()
  @IsString()
  readonly password: string;
}
