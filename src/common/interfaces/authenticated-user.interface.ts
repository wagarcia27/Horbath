import { UserRole } from '../../users/domain/user-role.enum';

export interface AuthenticatedUser {
  id: number;
  email: string;
  nombre: string;
  rol: UserRole;
}
