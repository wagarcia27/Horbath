import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Horbath Technical Assessment API')
    .setDescription(
      [
        'API RESTful para gestión de categorías y productos con autenticación JWT.',
        '',
        '**Parte 1:** CRUD, validaciones DTO, paginación, filtros y búsqueda.',
        '**Parte 2:** Roles (ADMIN/USER), ownership de productos, stock bajo y endpoints administrativos.',
        '',
        'Autenticación: usar **Authorize** con el `accessToken` devuelto por register/login.',
      ].join('\n'),
    )
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Ingrese el accessToken sin el prefijo Bearer',
    })
    .addTag('auth', 'Registro, login, perfil y administración de usuarios')
    .addTag('categories', 'Gestión de categorías')
    .addTag('products', 'Gestión de productos, inventario y ownership')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
}

void bootstrap();
