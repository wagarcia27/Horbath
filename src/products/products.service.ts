import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';

import { Product } from './domain/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CategoriesService } from '../categories/categories.service';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { UserRole } from '../users/domain/user-role.enum';
import { UsersService } from '../users/users.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
    private readonly categoriesService: CategoriesService,
    private readonly usersService: UsersService,
  ) {}

  async create(createProductDto: CreateProductDto, currentUser: AuthenticatedUser): Promise<Product> {
    const category = await this.categoriesService.ensureExists(createProductDto.categoriaId);
    const creador = await this.usersService.findById(currentUser.id);

    const product = this.productsRepository.create({
      ...createProductDto,
      category,
      creador,
    });

    return this.productsRepository.save(product);
  }

  async findAll(query: ProductQueryDto) {
    const page = query.page;
    const limit = query.limit;

    const queryBuilder = this.productsRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.creador', 'creador')
      .orderBy('product.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    if (query.categoryId) {
      queryBuilder.andWhere('product.categoriaId = :categoryId', { categoryId: query.categoryId });
    }

    if (query.search) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('LOWER(product.nombre) LIKE LOWER(:search)', { search: `%${query.search}%` }).orWhere(
            'LOWER(product.descripcion) LIKE LOWER(:search)',
            { search: `%${query.search}%` },
          );
        }),
      );
    }

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productsRepository.findOne({ where: { id } });

    if (!product) {
      throw new NotFoundException('Producto no encontrado.');
    }

    return product;
  }

  async findLowStock(threshold: number): Promise<Product[]> {
    return this.productsRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.creador', 'creador')
      .where('product.stock < :threshold', { threshold })
      .orderBy('product.stock', 'ASC')
      .getMany();
  }

  async findMyProducts(currentUser: AuthenticatedUser): Promise<Product[]> {
    return this.productsRepository.find({
      where: { creador: { id: currentUser.id } },
      order: { id: 'ASC' },
    });
  }

  async update(id: number, updateProductDto: UpdateProductDto, currentUser: AuthenticatedUser): Promise<Product> {
    const product = await this.findOne(id);
    this.ensureOwnership(product, currentUser);

    if (updateProductDto.categoriaId) {
      product.category = await this.categoriesService.ensureExists(updateProductDto.categoriaId);
    }

    Object.assign(product, updateProductDto);
    return this.productsRepository.save(product);
  }

  async updateStock(id: number, stock: number, currentUser: AuthenticatedUser): Promise<Product> {
    const product = await this.findOne(id);
    this.ensureOwnership(product, currentUser);
    product.stock = stock;
    return this.productsRepository.save(product);
  }

  async remove(id: number, currentUser: AuthenticatedUser): Promise<void> {
    const product = await this.findOne(id);
    this.ensureOwnership(product, currentUser);
    await this.productsRepository.remove(product);
  }

  private ensureOwnership(product: Product, currentUser: AuthenticatedUser): void {
    if (currentUser.rol === UserRole.ADMIN || product.creadorId === currentUser.id) {
      return;
    }

    throw new ForbiddenException('No tienes permisos para modificar este producto.');
  }
}
