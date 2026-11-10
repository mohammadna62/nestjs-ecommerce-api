import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import type { Relation } from 'typeorm';
import UserRoleEnum from '../enums/userRoleEnum.js';
import { Address } from '../../address/entities/address.entity.js';
import { Ticket } from '../../tickets/entities/ticket.entity.js';
import { BookmarkProduct } from '../../products/entities/product-bookmark.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { Order } from '../../orders/entities/order.entity.js';

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  display_name: string;

  @Column({ unique: true })
  mobile: string;

  @Column({ nullable: false })
  password: string;

  @Column({
    type: 'enum',
    enum: UserRoleEnum,
    default: UserRoleEnum.NormalUser,
  })
  role: UserRoleEnum;

  @OneToMany(() => Address, (address) => address.user)
  addresses: Relation<Address[]>;
  @OneToMany(() => Ticket, (ticket) => ticket.user)
  tickets: Relation<Ticket[]>;
  @OneToMany(() => BookmarkProduct, (bookmark) => bookmark.user)
  bookmarks: Relation<BookmarkProduct[]>;
  

  @ManyToMany(() => Product, (product) => product.baskets)
  @JoinTable({
    name: 'basket_items',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'product_id', referencedColumnName: 'id' },
  })
  basket_items: Relation<Product[]>;

  @OneToMany(() => Order, (order) => order.user)
  orders: Relation<Order[]>;

  @CreateDateColumn()
  created_at: Date;
  @UpdateDateColumn()
  updated_at: Date;
}
