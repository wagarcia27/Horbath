# Horbath API

API RESTful desarrollada con **NestJS**, **TypeORM**, **PostgreSQL** y **JWT** para la prueba técnica de Horbath (Parte 1 y Parte 2).

## Stack

- NestJS
- TypeORM + PostgreSQL
- JWT + Passport
- Bcrypt
- Swagger (`/docs`)
- Class Validator / Class Transformer
- Jest (unit + e2e)
- Docker Compose (PostgreSQL opcional)

## Funcionalidades

### Parte 1

- Autenticación: `POST /auth/register`, `POST /auth/login`, `GET /auth/profile`
- CRUD de categorías y productos
- Validaciones con DTOs
- Paginación (`page`, `limit`), filtro `categoryId` y búsqueda `search`
- Reglas de negocio: nombre único en categorías, precio > 0, stock >= 0, bcrypt, sin exponer password

### Parte 2

- Roles `USER` / `ADMIN` (el primer registro queda como `ADMIN`)
- Ownership de productos (creador o `ADMIN`)
- `GET /auth/users`, `PATCH /auth/users/:id/role` (solo ADMIN)
- `GET /products/low-stock`, `GET /products/my-products`, `PUT /products/:id/stock`

## Arquitectura y diagramas

### Módulos de la aplicación

El módulo **`common`** centraliza piezas transversales: guards (`JwtAuthGuard`, `RolesGuard`), decoradores (`@CurrentUser()`, `@Roles()`), la interfaz `AuthenticatedUser` y los DTOs de respuesta/error usados en Swagger. Así `auth`, `categories` y `products` reutilizan la misma capa de seguridad y documentación sin duplicar código.

```mermaid
flowchart TB
    Client[Cliente HTTP / Swagger] --> API[NestJS API]

    API --> Config[ConfigModule]
    API --> ORM[TypeORM]
    ORM --> DB[(PostgreSQL)]

    subgraph Modules[Módulos]
        Auth[auth]
        Users[users]
        Categories[categories]
        Products[products]
        Common[common]
    end

    API --> Auth
    API --> Categories
    API --> Products
    Auth --> Users
    Products --> Categories
    Products --> Users
    Auth --> Common
    Products --> Common
    Categories --> Common

    Users --> ORM
    Categories --> ORM
    Products --> ORM
```

### Modelo de datos (ER)

```mermaid
erDiagram
    USERS ||--o{ PRODUCTS : crea
    CATEGORIES ||--o{ PRODUCTS : contiene

    USERS {
        int id PK
        string email UK
        string password
        string nombre
        enum rol "USER | ADMIN"
        timestamp createdAt
        timestamp updatedAt
    }

    CATEGORIES {
        int id PK
        string nombre UK
        string descripcion
        boolean activa
        timestamp createdAt
        timestamp updatedAt
    }

    PRODUCTS {
        int id PK
        string nombre
        string descripcion
        decimal precio
        int stock
        int categoria_id FK
        int creador_id FK
        timestamp createdAt
        timestamp updatedAt
    }
```

### Flujo de autenticación y ownership

```mermaid
sequenceDiagram
    participant C as Cliente
    participant A as Auth
    participant G as JwtAuthGuard
    participant P as Products
    participant DB as PostgreSQL

    C->>A: POST /auth/register
    A->>DB: Crear usuario (1ro ADMIN)
    A-->>C: accessToken + user

    C->>P: POST /products (Bearer JWT)
    P->>G: Validar token JWT
    G-->>P: Usuario autenticado
    P->>DB: Asignar creador = usuario autenticado
    P-->>C: Producto creado

    C->>P: PUT /products/:id (otro usuario)
    P->>G: Validar token JWT
    G-->>P: Usuario autenticado
    Note over P: ensureOwnership — no es creador ni ADMIN
    P-->>C: 403 Forbidden

    C->>P: PUT /products/:id (creador o ADMIN)
    P->>G: Validar token JWT
    G-->>P: Usuario autenticado
    Note over P: ensureOwnership — creador o ADMIN
    P->>DB: Actualizar producto
    P-->>C: 200 OK
```

### Documentación Swagger

Con la API en ejecución, la documentación interactiva queda en `http://localhost:3000/docs`:

**Vista general** (módulos `auth`, `categories` y `products`):

![Vista general de Swagger](./docs/images/swagger-docs.png)

**Endpoints** (Parte 1 y Parte 2):

![Endpoints documentados en Swagger](./docs/images/swagger-endpoints.png)

> Capturas en `docs/images/` (ver `docs/images/README.md`).

## Requisitos

- **Node.js** 18+
- **PostgreSQL** 14+ (local o vía Docker)
- **npm** 9+

---

## Inicio rápido con Docker

### 1. Levantar PostgreSQL

```bash
docker compose up -d
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Valores sugeridos con Docker:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=horbath
DB_SYNCHRONIZE=true
```

### 3. Instalar dependencias y ejecutar

```bash
npm install
npm run start:dev
```

### 4. Documentación interactiva

- Swagger: [http://localhost:3000/docs](http://localhost:3000/docs)
- API: [http://localhost:3000](http://localhost:3000)

TypeORM crea las tablas automáticamente con `DB_SYNCHRONIZE=true`. **No hace falta ejecutar scripts SQL manualmente.**

---

## Instalación sin Docker

Si ya tienes PostgreSQL instalado (Navicat, servicio local, etc.):

```bash
npm install
cp .env.example .env
```

Ajusta `DB_*` en `.env` según tu instancia y ejecuta:

```bash
npm run start:dev
```

---

## Variables de entorno

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `PORT` | Puerto HTTP | `3000` |
| `DB_HOST` | Host PostgreSQL | `localhost` |
| `DB_PORT` | Puerto PostgreSQL | `5432` |
| `DB_USERNAME` | Usuario BD | `postgres` |
| `DB_PASSWORD` | Contraseña BD | `postgres` |
| `DB_DATABASE` | Nombre de la BD | `horbath` |
| `DB_SYNCHRONIZE` | Sincronizar esquema (solo dev) | `true` |
| `JWT_SECRET` | Secreto para firmar JWT | string largo aleatorio |
| `JWT_EXPIRES_IN` | Expiración del token | `1d` |

---

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run start:dev` | API en modo desarrollo (watch) |
| `npm run build` | Compilar a `dist/` |
| `npm run start:prod` | Ejecutar build de producción |
| `npm run lint` | ESLint |
| `npm test` | Tests unitarios |
| `npm run test:cov` | Tests unitarios con cobertura |
| `npm run test:e2e` | Tests e2e (requiere PostgreSQL activo) |

---

## Pruebas automatizadas

### Tests unitarios

Cubren reglas críticas de negocio:

- Primer usuario `ADMIN`, siguientes `USER`
- Login y credenciales inválidas
- Ownership de productos (`403` para no autorizados)
- Categorías: nombre único y bloqueo de eliminación con productos

```bash
npm test
```

### Tests e2e

Validan rutas HTTP reales (Swagger, categorías públicas, login, protección de `low-stock`):

```bash
docker compose up -d
npm run test:e2e
```

---

## Flujo manual recomendado (Swagger)

1. `POST /auth/register` → primer usuario queda `ADMIN`
2. `POST /auth/register` → segundo usuario queda `USER`
3. **Authorize** con token admin → `POST /categories`, `POST /products`
4. Login usuario normal → `PUT /products/:id` ajeno → debe responder **403**
5. Token admin → `GET /auth/users`, `GET /products/low-stock?threshold=10`

---

## Estructura del proyecto

```text
src/
├── auth/
│   ├── dto/                 # RegisterDto, LoginDto
│   ├── auth.controller.ts   # /auth/*
│   ├── auth.service.ts
│   ├── auth.module.ts
│   └── jwt.strategy.ts
├── users/
│   ├── domain/              # User, UserRole
│   ├── dto/
│   ├── users.service.ts
│   └── users.module.ts
├── categories/
│   ├── domain/
│   ├── dto/
│   ├── categories.controller.ts
│   ├── categories.service.ts
│   └── categories.module.ts
├── products/
│   ├── domain/
│   ├── dto/
│   ├── products.controller.ts
│   ├── products.service.ts
│   └── products.module.ts
└── common/
    ├── decorators/          # @CurrentUser, @Roles
    ├── guards/                # JwtAuthGuard, RolesGuard
    ├── dto/                   # Paginación, DTOs Swagger
    └── interfaces/

test/                          # Tests e2e
docs/images/                   # Capturas para README (Swagger)
```

---

## Notas para evaluadores

- La API funciona con PostgreSQL local; Docker Compose facilita el setup en un solo comando.
- Si `npm install` falla por certificados TLS en Windows: `npm install --strict-ssl=false` (entorno local).
- Los datos de prueba se crean vía Swagger; no se incluyen credenciales reales en el repositorio.
