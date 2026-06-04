import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from './domain/user.entity';
import { UserRole } from './domain/user-role.enum';

export type SafeUser = Omit<User, 'password'>;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(data: Pick<User, 'email' | 'password' | 'nombre'> & { rol?: UserRole }): Promise<SafeUser> {
    const existingUser = await this.usersRepository.findOne({ where: { email: data.email } });

    if (existingUser) {
      throw new ConflictException('El email ya se encuentra registrado.');
    }

    const user = this.usersRepository.create(data);
    const savedUser = await this.usersRepository.save(user);
    return this.toSafeUser(savedUser);
  }

  async findAll(): Promise<SafeUser[]> {
    const users = await this.usersRepository.find({ order: { id: 'ASC' } });
    return users.map((user) => this.toSafeUser(user));
  }

  async count(): Promise<number> {
    return this.usersRepository.count();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }

  async findById(id: number): Promise<User> {
    const user = await this.findByIdOrNull(id);

    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    return user;
  }

  async findByIdOrNull(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async updateRole(id: number, rol: UserRole): Promise<SafeUser> {
    const user = await this.findById(id);
    user.rol = rol;
    const updatedUser = await this.usersRepository.save(user);
    return this.toSafeUser(updatedUser);
  }

  toSafeUser(user: User): SafeUser {
    const { password: _password, ...safeUser } = user;
    return safeUser;
  }
}
