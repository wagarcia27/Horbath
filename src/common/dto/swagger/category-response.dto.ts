import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CategoryResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Tecnología' })
  nombre: string;

  @ApiProperty({ example: 'Equipos tecnológicos' })
  descripcion: string;

  @ApiProperty({ example: true })
  activa: boolean;

  @ApiProperty({ example: '2026-06-04T14:33:25.697Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-06-04T14:33:25.697Z' })
  updatedAt: Date;
}

export class CategoryListItemResponseDto extends CategoryResponseDto {
  @ApiProperty({ example: 3, description: 'Cantidad de productos asociados a la categoría' })
  productsCount: number;
}

export class CategoryDetailResponseDto extends CategoryResponseDto {
  @ApiPropertyOptional({ example: 3, description: 'Cantidad de productos asociados a la categoría' })
  productsCount?: number;
}
