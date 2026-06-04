import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'usuario@horbath.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ minLength: 6, example: 'StrongPass123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Usuario Horbath' })
  @IsString()
  @MinLength(2)
  nombre: string;
}
