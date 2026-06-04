import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsString, Min, MinLength } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Laptop empresarial' })
  @IsString()
  @MinLength(2)
  nombre: string;

  @ApiProperty({ example: 'Equipo portátil para uso corporativo.' })
  @IsString()
  @MinLength(3)
  descripcion: string;

  @ApiProperty({ example: 2499.99, minimum: 0.01 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  precio: number;

  @ApiProperty({ example: 25, minimum: 0 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  stock: number;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoriaId: number;
}
