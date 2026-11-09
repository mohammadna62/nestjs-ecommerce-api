import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import type {Relation} from "typeorm"
import { Product } from './product.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity('bookmark_product')
export class BookmarkProduct {
  @PrimaryGeneratedColumn()
  id: number;


  @Column({ type: 'bigint' })
  user_id: number;

  @ManyToOne(() => Product, (product) => product.bookmarks)
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;

  @ManyToOne(() => User, (user) => user.bookmarks)
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;
}
