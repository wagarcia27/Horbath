import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { CategoriesService } from './categories.service';
import { Category } from './domain/category.entity';

describe('CategoriesService', () => {
  let categoriesService: CategoriesService;

  const categoriesRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const category: Category = {
    id: 1,
    nombre: 'Tecnología',
    descripcion: 'Tech',
    activa: true,
    products: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    productsCount: 0,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [CategoriesService, { provide: getRepositoryToken(Category), useValue: categoriesRepository }],
    }).compile();

    categoriesService = module.get(CategoriesService);
    categoriesRepository.create.mockImplementation((payload) => ({ ...category, ...payload }));
    categoriesRepository.save.mockImplementation(async (value) => value);
  });

  describe('create', () => {
    it('rechaza nombres duplicados', async () => {
      categoriesRepository.findOne.mockResolvedValue(category);

      await expect(
        categoriesService.create({
          nombre: 'Tecnología',
          descripcion: 'Duplicado',
          activa: true,
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('rechaza eliminar categoría con productos asociados', async () => {
      const queryBuilder = {
        leftJoin: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawAndEntities: jest.fn().mockResolvedValue({
          entities: [{ ...category, productsCount: 2 }],
          raw: [{ productsCount: '2' }],
        }),
      };

      categoriesRepository.createQueryBuilder.mockReturnValue(queryBuilder);

      await expect(categoriesService.remove(1)).rejects.toThrow(ConflictException);
    });

    it('elimina categoría sin productos asociados', async () => {
      const queryBuilder = {
        leftJoin: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawAndEntities: jest.fn().mockResolvedValue({
          entities: [{ ...category, productsCount: 0 }],
          raw: [{ productsCount: '0' }],
        }),
      };

      categoriesRepository.createQueryBuilder.mockReturnValue(queryBuilder);
      categoriesRepository.remove.mockResolvedValue(category);

      await expect(categoriesService.remove(1)).resolves.toBeUndefined();
      expect(categoriesRepository.remove).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('lanza NotFoundException si la categoría no existe', async () => {
      const queryBuilder = {
        leftJoin: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawAndEntities: jest.fn().mockResolvedValue({
          entities: [],
          raw: [],
        }),
      };

      categoriesRepository.createQueryBuilder.mockReturnValue(queryBuilder);

      await expect(categoriesService.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });
});
