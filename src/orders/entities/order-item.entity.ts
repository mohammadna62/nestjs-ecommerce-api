import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Order } from './order.entity.js';
import { Product } from './../../products/entities/product.entity.js'; 
@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: string;

  @Column({ type: 'bigint' })
  order_id: string;

  @Column({ type: 'bigint' })
  product_id: string;

  // ---- Relations ----

  @ManyToOne(() => Order, (order) => order.items)
  order: Relation<Order>;

  @ManyToOne(() => Product, )
  product: Relation<Product>;
}