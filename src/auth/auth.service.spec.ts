import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';

import { AuthService } from './auth.service';
import { UserRole } from '../users/domain/user-role.enum';
import { UsersService } from '../users/users.service';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: jest.Mocked<Pick<UsersService, 'count' | 'create' | 'findByEmail' | 'toSafeUser'>>;
  let jwtService: jest.Mocked<Pick<JwtService, 'signAsync'>>;

  beforeEach(async () => {
    usersService = {
      count: jest.fn(),
      create: jest.fn(),
      findByEmail: jest.fn(),
      toSafeUser: jest.fn(),
    };

    jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    authService = module.get(AuthService);
  });

  describe('register', () => {
    it('asigna rol ADMIN al primer usuario', async () => {
      usersService.count.mockResolvedValue(0);
      usersService.create.mockResolvedValue({
        id: 1,
        email: 'admin@horbath.com',
        nombre: 'Admin',
        rol: UserRole.ADMIN,
        products: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await authService.register({
        email: 'admin@horbath.com',
        password: 'Admin123!',
        nombre: 'Admin',
      });

      expect(usersService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'admin@horbath.com',
          rol: UserRole.ADMIN,
        }),
      );
      expect(result.accessToken).toBe('signed-jwt-token');
      expect(result.user.rol).toBe(UserRole.ADMIN);
    });

    it('asigna rol USER a usuarios posteriores', async () => {
      usersService.count.mockResolvedValue(1);
      usersService.create.mockResolvedValue({
        id: 2,
        email: 'user@horbath.com',
        nombre: 'User',
        rol: UserRole.USER,
        products: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await authService.register({
        email: 'user@horbath.com',
        password: 'User123!',
        nombre: 'User',
      });

      expect(usersService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          rol: UserRole.USER,
        }),
      );
    });
  });

  describe('login', () => {
    it('rechaza credenciales inválidas si el usuario no existe', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login({ email: 'missing@horbath.com', password: 'Admin123!' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('rechaza credenciales inválidas si la contraseña no coincide', async () => {
      const hashedPassword = await bcrypt.hash('Admin123!', 10);

      usersService.findByEmail.mockResolvedValue({
        id: 1,
        email: 'admin@horbath.com',
        password: hashedPassword,
        nombre: 'Admin',
        rol: UserRole.ADMIN,
        createdAt: new Date(),
        updatedAt: new Date(),
        products: [],
      });

      await expect(
        authService.login({ email: 'admin@horbath.com', password: 'WrongPass!' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('retorna token y usuario sin password cuando las credenciales son válidas', async () => {
      const plainPassword = 'Admin123!';
      const hashedPassword = await bcrypt.hash(plainPassword, 10);
      const safeUser = {
        id: 1,
        email: 'admin@horbath.com',
        nombre: 'Admin',
        rol: UserRole.ADMIN,
        products: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      usersService.findByEmail.mockResolvedValue({
        ...safeUser,
        password: hashedPassword,
        products: [],
      });
      usersService.toSafeUser.mockReturnValue(safeUser);

      const result = await authService.login({
        email: 'admin@horbath.com',
        password: plainPassword,
      });

      expect(result.accessToken).toBe('signed-jwt-token');
      expect(result.user).toEqual(safeUser);
      expect(result.user).not.toHaveProperty('password');
    });
  });
});
