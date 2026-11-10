import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Category } from '../../categories/entities/category.entity.js';
import { BookmarkProduct } from './product-bookmark.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity("products")
export class Product {
  
    @PrimaryGeneratedColumn()
    id:number

    @Column({nullable:false})
    title:string

    @Column({nullable:false})
    price:number

    @Column({nullable:false})
    description:string

    @Column({nullable:false})
    stock:number

    @CreateDateColumn({nullable:false})
    created_at:Date

    @UpdateDateColumn({nullable:false})
    updated_at:Date


  @ManyToMany(()=>Category ,(Category)=>Category.products)
  @JoinTable({
    name : "product_category",
    joinColumn:{name  : "product_id",referencedColumnName:"id"},
    inverseJoinColumn:{name:"category_id", referencedColumnName:"id"}
  })
  categories: Relation<Category[]>


  @OneToMany(()=>BookmarkProduct , (bookmark)=>bookmark.product)
  bookmarks:Relation<BookmarkProduct[]>

  @ManyToMany(()=>User , (user)=>user.basket_items)
  baskets:Relation<User[]>
}
