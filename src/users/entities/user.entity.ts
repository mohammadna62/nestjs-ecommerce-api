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
import { Address } from '../../address/entities/address.entity.js';
import { Ticket } from '../../tickets/entities/ticket.entity.js';
import { BookmarkProduct } from '../../products/entities/product-bookmark.entity.js';
import { Product } from '../../products/entities/product.entity.js';
import { Order } from '../../orders/entities/order.entity.js';
import { Role } from './../../auth/entities/role.entity.js';
import RoleEnum  from './../enums/Role.js'
import { Permission } from '../../auth/entities/permission.entity.js';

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
    enum: RoleEnum,
    default: RoleEnum.NormalUser,
  })
  role: RoleEnum;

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

  @ManyToMany(() => Role, { eager: true })
  @JoinTable({name:'user_roles'})
  roles: Relation<Role[]>;

  @ManyToMany(()=>Permission , {eager:true})
  @JoinTable({name:'user_permissions'})
  permissions:Relation<Permission[]>
}
