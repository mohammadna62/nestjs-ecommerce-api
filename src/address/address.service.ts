import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Address } from './entities/address.entity.js';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';

@Injectable()
export class AddressService {
  constructor(
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}
  private sanitizeAddress(address: Address) {
    const { user, ...safeAddress } = address;
    return safeAddress;
  }
  async create(userId: number, createAddressDto: CreateAddressDto) {
    const user = await this.userRepository.findOneBy({
      id: userId,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const address = this.addressRepository.create({
      ...createAddressDto,
      user,
    });

    const savedAddress = await this.addressRepository.save(address);

    return this.sanitizeAddress(savedAddress);
  }
  async findOneByUser(addressId: number, userId: number): Promise<Address> {
    const address = await this.addressRepository.findOne({
      where: {
        id: addressId,
        user: { id: userId },
      },
      relations: { user: true },
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  async findAll(): Promise<Omit<Address, 'user'>[]> {
    const addresses = await this.addressRepository.find({
      relations: { user: true },
    });

    return addresses.map((address) => this.sanitizeAddress(address));
  }

  async findOne(id: number): Promise<Omit<Address, 'user'>> {
    const address = await this.addressRepository.findOne({
      where: { id },
      relations: { user: true },
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return this.sanitizeAddress(address);
  }
  async update(
    id: number,
    userId: number,
    updateAddressDto: UpdateAddressDto,
  ): Promise<Omit<Address, 'user'>> {
    const address = await this.findOneByUser(id, userId);

    Object.assign(address, updateAddressDto);

    const updatedAddress = await this.addressRepository.save(address);

    return this.sanitizeAddress(updatedAddress);
  }
  private async findAddressById(id: number): Promise<Address> {
    const address = await this.addressRepository.findOne({
      where: { id },
      relations: { user: true },
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  async remove(id: number): Promise<void> {
    const address = await this.findAddressById(id);

    await this.addressRepository.remove(address);
  }
}
