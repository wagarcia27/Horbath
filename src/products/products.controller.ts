import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { LowStockQueryDto } from './dto/low-stock-query.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { UpdateStockDto } from './dto/update-stock.dto';
import {
  ForbiddenErrorResponseDto,
  NotFoundErrorResponseDto,
  UnauthorizedErrorResponseDto,
} from '../common/dto/swagger/error-response.dto';
import { PaginatedProductsResponseDto } from '../common/dto/swagger/paginated-products-response.dto';
import { ProductResponseDto } from '../common/dto/swagger/product-response.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { UserRole } from '../users/domain/user-role.enum';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @ApiOperation({
    summary: 'Listar productos',
    description: 'Paginación, filtro por categoría y búsqueda por nombre/descripción.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'categoryId', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'search', required: false, type: String, example: 'laptop' })
  @ApiOkResponse({ type: PaginatedProductsResponseDto })
  @Get()
  findAll(@Query() query: ProductQueryDto) {
    return this.productsService.findAll(query);
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Productos con stock bajo',
    description: 'Solo ADMIN. Lista productos con stock menor al threshold (default: 10).',
  })
  @ApiQuery({ name: 'threshold', required: false, type: Number, example: 10 })
  @ApiOkResponse({ type: ProductResponseDto, isArray: true })
  @ApiForbiddenResponse({ type: ForbiddenErrorResponseDto })
  @ApiUnauthorizedResponse({ type: UnauthorizedErrorResponseDto })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('low-stock')
  findLowStock(@Query() query: LowStockQueryDto) {
    return this.productsService.findLowStock(query.threshold);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mis productos', description: 'Lista productos creados por el usuario autenticado.' })
  @ApiOkResponse({ type: ProductResponseDto, isArray: true })
  @ApiUnauthorizedResponse({ type: UnauthorizedErrorResponseDto })
  @UseGuards(JwtAuthGuard)
  @Get('my-products')
  findMyProducts(@CurrentUser() user: AuthenticatedUser) {
    return this.productsService.findMyProducts(user);
  }

  @ApiOperation({ summary: 'Obtener producto por ID' })
  @ApiOkResponse({ type: ProductResponseDto })
  @ApiNotFoundResponse({ type: NotFoundErrorResponseDto })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Crear producto',
    description: 'Asigna automáticamente al usuario autenticado como creador.',
  })
  @ApiCreatedResponse({ type: ProductResponseDto })
  @ApiNotFoundResponse({ type: NotFoundErrorResponseDto, description: 'Categoría no encontrada' })
  @ApiUnauthorizedResponse({ type: UnauthorizedErrorResponseDto })
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() createProductDto: CreateProductDto, @CurrentUser() user: AuthenticatedUser) {
    return this.productsService.create(createProductDto, user);
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Actualizar producto',
    description: 'Solo el creador o un ADMIN pueden modificar el producto.',
  })
  @ApiOkResponse({ type: ProductResponseDto })
  @ApiForbiddenResponse({ type: ForbiddenErrorResponseDto })
  @ApiNotFoundResponse({ type: NotFoundErrorResponseDto })
  @ApiUnauthorizedResponse({ type: UnauthorizedErrorResponseDto })
  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.productsService.update(id, updateProductDto, user);
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Actualizar stock',
    description: 'Solo el creador o un ADMIN pueden modificar el stock.',
  })
  @ApiOkResponse({ type: ProductResponseDto })
  @ApiForbiddenResponse({ type: ForbiddenErrorResponseDto })
  @ApiNotFoundResponse({ type: NotFoundErrorResponseDto })
  @ApiUnauthorizedResponse({ type: UnauthorizedErrorResponseDto })
  @UseGuards(JwtAuthGuard)
  @Put(':id/stock')
  updateStock(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStockDto: UpdateStockDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.productsService.updateStock(id, updateStockDto.stock, user);
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Eliminar producto',
    description: 'Solo el creador o un ADMIN pueden eliminar el producto.',
  })
  @ApiNoContentResponse({ description: 'Producto eliminado' })
  @ApiForbiddenResponse({ type: ForbiddenErrorResponseDto })
  @ApiNotFoundResponse({ type: NotFoundErrorResponseDto })
  @ApiUnauthorizedResponse({ type: UnauthorizedErrorResponseDto })
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthenticatedUser) {
    return this.productsService.remove(id, user);
  }
}
