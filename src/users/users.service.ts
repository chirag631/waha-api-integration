// generated-with-ai
import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../database/entities';
import { BaseTenantService } from '../common/base-tenant.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UserResponseDto, UpdateUserDto } from './dto/user-response.dto';
import { PaginatedResponseDto } from '../common/dto/pagination.dto';

@Injectable()
export class UsersService extends BaseTenantService<User> {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
    super(userRepository);
  }

  async createUser(
    tenantId: string,
    createUserDto: CreateUserDto,
  ): Promise<UserResponseDto> {
    const { email, firstName, lastName, password, role, isActive } = createUserDto;

    // Check if user with this email already exists in the tenant
    const existingUser = await this.userRepository.findOne({
      where: { tenantId, email },
    });

    if (existingUser) {
      throw new ConflictException(`User with email '${email}' already exists in this tenant`);
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    const user = this.userRepository.create({
      tenantId,
      email,
      firstName,
      lastName,
      passwordHash,
      role,
      isActive: isActive ?? true,
    });

    const savedUser = await this.userRepository.save(user);
    this.logger.log(`Created user: ${savedUser.email} for tenant ${tenantId}`);

    return UserResponseDto.fromEntity(savedUser);
  }

  async getUsersByTenant(
    tenantId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    const result = await this.findAllByTenant(tenantId, page, limit, {
      order: { createdAt: 'DESC' },
    });

    return new PaginatedResponseDto(
      result.data.map(UserResponseDto.fromEntity),
      result.meta.total,
      page,
      limit,
    );
  }

  async getUserById(tenantId: string, userId: string): Promise<UserResponseDto> {
    const user = await this.findOneByTenant(tenantId, userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return UserResponseDto.fromEntity(user);
  }

  async getCurrentUser(userId: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['tenant'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return UserResponseDto.fromEntity(user);
  }

  async updateUser(
    tenantId: string,
    userId: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const user = await this.findOneByTenant(tenantId, userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    Object.assign(user, updateUserDto);
    const updatedUser = await this.userRepository.save(user);

    this.logger.log(`Updated user: ${updatedUser.email}`);
    return UserResponseDto.fromEntity(updatedUser);
  }

  async deleteUser(tenantId: string, userId: string): Promise<void> {
    const user = await this.findOneByTenant(tenantId, userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.remove(user);
    this.logger.log(`Deleted user: ${user.email}`);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      relations: ['tenant'],
    });
  }

  async unlockUser(tenantId: string, userId: string): Promise<UserResponseDto> {
    const user = await this.findOneByTenant(tenantId, userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.failedLoginAttempts = 0;
    user.lockedUntil = null;

    const updatedUser = await this.userRepository.save(user);
    this.logger.log(`Unlocked user: ${updatedUser.email}`);

    return UserResponseDto.fromEntity(updatedUser);
  }
}