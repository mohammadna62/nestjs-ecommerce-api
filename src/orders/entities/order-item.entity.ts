
import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Order } from './order.entity.js';
import { Product } from '../../products/entities/product.entity.js';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @ManyToOne(() => Order, (order) => order.items, {
    onDelete: 'CASCADE',
  })
  order: Relation<Order>;

  @ManyToOne(() => Product)
  product: Relation<Product>;

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @Column({ type: 'bigint' })
  unit_price: number;
}
