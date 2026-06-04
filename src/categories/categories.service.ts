import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Not, Repository } from 'typeorm';

import { Category } from './domain/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    await this.ensureUniqueName(createCategoryDto.nombre);
    const category = this.categoriesRepository.create(createCategoryDto);
    return this.categoriesRepository.save(category);
  }

  async findAll() {
    const { entities, raw } = await this.categoriesRepository
      .createQueryBuilder('category')
      .leftJoin('category.products', 'product')
      .addSelect('COUNT(product.id)', 'productsCount')
      .groupBy('category.id')
      .orderBy('category.id', 'ASC')
      .getRawAndEntities();

    return entities.map((category, index) => ({
      ...category,
      productsCount: Number(raw[index].productsCount),
    }));
  }

  async findOne(id: number): Promise<Category> {
    const { entities, raw } = await this.categoriesRepository
      .createQueryBuilder('category')
      .leftJoin('category.products', 'product')
      .addSelect('COUNT(product.id)', 'productsCount')
      .where('category.id = :id', { id })
      .groupBy('category.id')
      .getRawAndEntities();

    const category = entities[0];

    if (!category) {
      throw new NotFoundException('Categoría no encontrada.');
    }

    category.productsCount = Number(raw[0].productsCount);
    return category;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);

    if (updateCategoryDto.nombre) {
      await this.ensureUniqueName(updateCategoryDto.nombre, id);
    }

    Object.assign(category, updateCategoryDto);
    return this.categoriesRepository.save(category);
  }

  async remove(id: number): Promise<void> {
    const category = await this.findOne(id);

    if (category.productsCount) {
      throw new ConflictException('No se puede eliminar una categoría con productos asociados.');
    }

    await this.categoriesRepository.remove(category);
  }

  async ensureExists(id: number): Promise<Category> {
    return this.findOne(id);
  }

  private async ensureUniqueName(nombre: string, currentCategoryId?: number): Promise<void> {
    const where: FindOptionsWhere<Category> = currentCategoryId ? { nombre, id: Not(currentCategoryId) } : { nombre };
    const category = await this.categoriesRepository.findOne({ where });

    if (category) {
      throw new ConflictException('Ya existe una categoría con ese nombre.');
    }
  }
}
