import { ApiProperty } from '@nestjs/swagger';

import { UserRole } from '../../../users/domain/user-role.enum';

export class UserResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'admin@horbath.com' })
  email: string;

  @ApiProperty({ example: 'Administrador' })
  nombre: string;

  @ApiProperty({ enum: UserRole, example: UserRole.ADMIN })
  rol: UserRole;

  @ApiProperty({ example: '2026-06-04T14:28:52.956Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-06-04T14:28:52.956Z' })
  updatedAt: Date;
}
