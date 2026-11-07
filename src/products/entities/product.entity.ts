import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';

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


  // @ManyToMany(()=>Category ,(Category)=>Category.products)
}
