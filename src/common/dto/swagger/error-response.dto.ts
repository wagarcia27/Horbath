import { ApiProperty } from '@nestjs/swagger';

export class ConflictErrorResponseDto {
  @ApiProperty({ example: 409 })
  statusCode: number;

  @ApiProperty({ example: 'El email ya se encuentra registrado.' })
  message: string | string[];

  @ApiProperty({ example: 'Conflict' })
  error: string;
}

export class UnauthorizedErrorResponseDto {
  @ApiProperty({ example: 401 })
  statusCode: number;

  @ApiProperty({ example: 'Credenciales inválidas.' })
  message: string | string[];

  @ApiProperty({ example: 'Unauthorized' })
  error: string;
}

export class ForbiddenErrorResponseDto {
  @ApiProperty({ example: 403 })
  statusCode: number;

  @ApiProperty({ example: 'No tienes permisos para modificar este producto.' })
  message: string | string[];

  @ApiProperty({ example: 'Forbidden' })
  error: string;
}

export class NotFoundErrorResponseDto {
  @ApiProperty({ example: 404 })
  statusCode: number;

  @ApiProperty({ example: 'Producto no encontrado.' })
  message: string | string[];

  @ApiProperty({ example: 'Not Found' })
  error: string;
}
