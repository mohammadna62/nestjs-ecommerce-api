import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

import type { Relation } from 'typeorm';
import { Product } from './product.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity('bookmark_product')
@Unique(['user', 'product'])

export class BookmarkProduct {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Product, (product) => product.bookmarks)
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;

  @ManyToOne(() => User, (user) => user.bookmarks)
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;
}
