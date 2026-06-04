import { ApiProperty } from '@nestjs/swagger';

import { CategoryResponseDto } from './category-response.dto';
import { UserResponseDto } from './user-response.dto';

export class ProductResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Laptop empresarial' })
  nombre: string;

  @ApiProperty({ example: 'Equipo portátil corporativo' })
  descripcion: string;

  @ApiProperty({ example: 2499.99 })
  precio: number;

  @ApiProperty({ example: 5 })
  stock: number;

  @ApiProperty({ example: 1 })
  categoriaId: number;

  @ApiProperty({ example: 1 })
  creadorId: number;

  @ApiProperty({ example: '2026-06-04T14:41:07.401Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-06-04T14:41:07.401Z' })
  updatedAt: Date;

  @ApiProperty({ type: CategoryResponseDto })
  category: CategoryResponseDto;

  @ApiProperty({ type: UserResponseDto })
  creador: UserResponseDto;
}
