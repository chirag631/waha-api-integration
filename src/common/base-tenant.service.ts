// generated-with-ai
import { Repository, FindManyOptions, FindOneOptions } from 'typeorm';
import { PaginatedResponseDto } from './dto/pagination.dto';

export abstract class BaseTenantService<T extends { tenantId: string }> {
  constructor(protected readonly repository: Repository<T>) {}

  /**
   * Find all entities for a specific tenant with pagination
   */
  async findAllByTenant(
    tenantId: string,
    page: number = 1,
    limit: number = 10,
    options?: Omit<FindManyOptions<T>, 'where' | 'skip' | 'take'>,
  ): Promise<PaginatedResponseDto<T>> {
    const skip = (page - 1) * limit;

    const [data, total] = await this.repository.findAndCount({
      ...options,
      where: { tenantId } as any,
      skip,
      take: limit,
    });

    return new PaginatedResponseDto(data, total, page, limit);
  }

  /**
   * Find one entity by ID within tenant scope
   */
  async findOneByTenant(
    tenantId: string,
    id: string,
    options?: Omit<FindOneOptions<T>, 'where'>,
  ): Promise<T | null> {
    return this.repository.findOne({
      ...options,
      where: { tenantId, id } as any,
    });
  }

  /**
   * Create entity with tenant ID
   */
  async createForTenant(tenantId: string, entityData: Partial<T>): Promise<T> {
    const entity = this.repository.create({
      ...entityData,
      tenantId,
    } as any);

    return this.repository.save(entity) as any;
  }

  /**
   * Update entity within tenant scope
   */
  async updateByTenant(
    tenantId: string,
    id: string,
    updateData: Partial<T>,
  ): Promise<T | null> {
    const entity = await this.findOneByTenant(tenantId, id);
    if (!entity) {
      return null;
    }

    Object.assign(entity, updateData);
    return this.repository.save(entity);
  }

  /**
   * Delete entity within tenant scope
   */
  async deleteByTenant(tenantId: string, id: string): Promise<boolean> {
    const result = await this.repository.delete({
      tenantId,
      id,
    } as any);

    return (result.affected || 0) > 0;
  }

  /**
   * Count entities for a tenant
   */
  async countByTenant(tenantId: string): Promise<number> {
    return this.repository.count({
      where: { tenantId } as any,
    });
  }
}
