// generated-with-ai
import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from '../database/entities';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { TenantResponseDto } from './dto/tenant-response.dto';
import { PaginatedResponseDto } from '../common/dto/pagination.dto';

@Injectable()
export class TenantsService {
  private readonly logger = new Logger(TenantsService.name);

  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
  ) {}

  async createTenant(createTenantDto: CreateTenantDto): Promise<TenantResponseDto> {
    const { name, status, config } = createTenantDto;

    // Check if tenant with this name already exists
    const existingTenant = await this.tenantRepository.findOne({
      where: { name },
    });

    if (existingTenant) {
      throw new ConflictException(`Tenant with name '${name}' already exists`);
    }

    const tenant = this.tenantRepository.create({
      name,
      status: status || 'active',
      config,
    });

    const savedTenant = await this.tenantRepository.save(tenant);
    this.logger.log(`Created tenant: ${savedTenant.name}`);

    return TenantResponseDto.fromEntity(savedTenant);
  }

  async getAllTenants(
    page: number = 1,
    limit: number = 10,
  ): Promise<PaginatedResponseDto<TenantResponseDto>> {
    const skip = (page - 1) * limit;

    const [tenants, total] = await this.tenantRepository.findAndCount({
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return new PaginatedResponseDto(
      tenants.map(TenantResponseDto.fromEntity),
      total,
      page,
      limit,
    );
  }

  async getTenantById(id: string): Promise<TenantResponseDto> {
    const tenant = await this.tenantRepository.findOne({
      where: { id },
      relations: ['users', 'wahaSessions'],
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return TenantResponseDto.fromEntity(tenant);
  }

  async updateTenant(
    id: string,
    updateData: Partial<CreateTenantDto>,
  ): Promise<TenantResponseDto> {
    const tenant = await this.tenantRepository.findOne({
      where: { id },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    // Check for name conflicts if name is being updated
    if (updateData.name && updateData.name !== tenant.name) {
      const existingTenant = await this.tenantRepository.findOne({
        where: { name: updateData.name },
      });

      if (existingTenant) {
        throw new ConflictException(`Tenant with name '${updateData.name}' already exists`);
      }
    }

    Object.assign(tenant, updateData);
    const updatedTenant = await this.tenantRepository.save(tenant);

    this.logger.log(`Updated tenant: ${updatedTenant.name}`);
    return TenantResponseDto.fromEntity(updatedTenant);
  }

  async deleteTenant(id: string): Promise<void> {
    const tenant = await this.tenantRepository.findOne({
      where: { id },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    await this.tenantRepository.remove(tenant);
    this.logger.log(`Deleted tenant: ${tenant.name}`);
  }
}
