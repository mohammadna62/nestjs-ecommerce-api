import { Column, Entity, JoinTable, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Permission } from './permission.entity.js';
import type { Relation } from 'typeorm';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ unique: true })
  name: string;// admin , support , warehouse , accounting 


  @ManyToMany(()=>Permission, {eager:true}) 
  @JoinTable({name:'role_permissions'})
  permissions:  Relation<Permission[]>
}
