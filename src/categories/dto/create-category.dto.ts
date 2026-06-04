import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Tecnología' })
  @IsString()
  @MinLength(2)
  nombre: string;

  @ApiProperty({ example: 'Productos tecnológicos y accesorios.' })
  @IsString()
  @MinLength(3)
  descripcion: string;

  @ApiProperty({ default: true })
  @IsOptional()
  @IsBoolean()
  activa?: boolean;
}
