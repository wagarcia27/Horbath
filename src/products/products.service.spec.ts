import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { Product } from './domain/product.entity';
import { ProductsService } from './products.service';
import { CategoriesService } from '../categories/categories.service';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { UserRole } from '../users/domain/user-role.enum';
import { UsersService } from '../users/users.service';

describe('ProductsService', () => {
  let productsService: ProductsService;

  const productsRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    create: jest.fn(),
    createQueryBuilder: jest.fn(),
    find: jest.fn(),
  };

  const categoriesService = {
    ensureExists: jest.fn(),
  };

  const usersService = {
    findById: jest.fn(),
  };

  const owner: AuthenticatedUser = {
    id: 1,
    email: 'owner@horbath.com',
    nombre: 'Owner',
    rol: UserRole.USER,
  };

  const otherUser: AuthenticatedUser = {
    id: 2,
    email: 'other@horbath.com',
    nombre: 'Other',
    rol: UserRole.USER,
  };

  const admin: AuthenticatedUser = {
    id: 99,
    email: 'admin@horbath.com',
    nombre: 'Admin',
    rol: UserRole.ADMIN,
  };

  const product: Product = {
    id: 1,
    nombre: 'Laptop',
    descripcion: 'Corp',
    precio: 1000,
    stock: 5,
    categoriaId: 1,
    creadorId: 1,
    category: {} as Product['category'],
    creador: {} as Product['creador'],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getRepositoryToken(Product), useValue: productsRepository },
        { provide: CategoriesService, useValue: categoriesService },
        { provide: UsersService, useValue: usersService },
      ],
    }).compile();

    productsService = module.get(ProductsService);
    productsRepository.findOne.mockResolvedValue(product);
    productsRepository.save.mockImplementation(async (value: Product) => value);
  });

  describe('ownership', () => {
    it('permite actualizar al creador del producto', async () => {
      await expect(
        productsService.update(1, { nombre: 'Actualizado' }, owner),
      ).resolves.toMatchObject({ nombre: 'Actualizado' });
    });

    it('permite actualizar a un ADMIN aunque no sea creador', async () => {
      await expect(
        productsService.update(1, { nombre: 'Admin edit' }, admin),
      ).resolves.toMatchObject({ nombre: 'Admin edit' });
    });

    it('rechaza actualización de usuario no autorizado con 403', async () => {
      await expect(productsService.update(1, { nombre: 'Hack' }, otherUser)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('rechaza actualización de stock de usuario no autorizado con 403', async () => {
      await expect(productsService.updateStock(1, 20, otherUser)).rejects.toThrow(ForbiddenException);
    });

    it('rechaza eliminación de usuario no autorizado con 403', async () => {
      await expect(productsService.remove(1, otherUser)).rejects.toThrow(ForbiddenException);
    });

    it('permite eliminar al creador del producto', async () => {
      productsRepository.remove.mockResolvedValue(product);

      await expect(productsService.remove(1, owner)).resolves.toBeUndefined();
      expect(productsRepository.remove).toHaveBeenCalledWith(product);
    });
  });

  describe('findOne', () => {
    it('lanza NotFoundException si el producto no existe', async () => {
      productsRepository.findOne.mockResolvedValue(null);

      await expect(productsService.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });
});
