import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

import { Category } from '../../categories/domain/category.entity';
import { User } from '../../users/domain/user.entity';

const decimalTransformer = {
  to: (value: number): number => value,
  from: (value: string): number => Number(value),
};

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column()
  descripcion: string;

  @Column('decimal', { precision: 10, scale: 2, transformer: decimalTransformer })
  precio: number;

  @Column('int')
  stock: number;

  @ManyToOne(() => Category, (category) => category.products, { eager: true, nullable: false })
  @JoinColumn({ name: 'categoria_id' })
  category: Category;

  @Column({ name: 'categoria_id' })
  categoriaId: number;

  @ManyToOne(() => User, (user) => user.products, { eager: true, nullable: false })
  @JoinColumn({ name: 'creador_id' })
  creador: User;

  @Column({ name: 'creador_id' })
  creadorId: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
