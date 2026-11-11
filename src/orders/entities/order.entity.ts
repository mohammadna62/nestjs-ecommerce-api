import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { OrderStatus } from '../enums/order-status.enum.js';
import { User } from '../../users/entities/user.entity.js';
import { Address } from '../../address/entities/address.entity.js';
import { OrderItem } from './order-item.entity.js';
@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'bigint' })
  user_id: string;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status: OrderStatus;

  @Column({ type: 'timestamp', nullable: true })
  paid_time: Date | null;

  @Column({ type: 'bigint', nullable: true })
  address_id: string | null;

  @Column({ type: 'bigint', default: 0 })
  total_price: string;

  @Column({ type: 'varchar', nullable: true })
  discount_code: string | null;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @ManyToOne(() => User, (user) => user.orders)
  user: Relation<User>;

  @ManyToOne(() => Address, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'address_id' })
  address: Relation<Address>;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.order)
  items: Relation<OrderItem[]>;
}
