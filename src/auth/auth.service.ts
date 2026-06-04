import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { UserRole } from '../users/domain/user-role.enum';
import { SafeUser, UsersService } from '../users/users.service';

export interface AuthResponse {
  accessToken: string;
  user: SafeUser;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    const password = await bcrypt.hash(registerDto.password, 10);
    const usersCount = await this.usersService.count();
    const user = await this.usersService.create({
      email: registerDto.email,
      nombre: registerDto.nombre,
      password,
      rol: usersCount === 0 ? UserRole.ADMIN : UserRole.USER,
    });

    return {
      accessToken: await this.signToken(user),
      user,
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmail(loginDto.email);

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const safeUser = this.usersService.toSafeUser(user);

    return {
      accessToken: await this.signToken(safeUser),
      user: safeUser,
    };
  }

  getProfile(user: AuthenticatedUser): AuthenticatedUser {
    return user;
  }

  private async signToken(user: Pick<SafeUser, 'id' | 'email' | 'rol'>): Promise<string> {
    return this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      rol: user.rol,
    });
  }
}
