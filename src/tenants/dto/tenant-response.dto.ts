// generated-with-ai
import { ApiProperty } from '@nestjs/swagger';
import { Tenant } from '../../database/entities';

export class TenantResponseDto {
  @ApiProperty({ description: 'Tenant ID' })
  id: string;

  @ApiProperty({ description: 'Tenant name' })
  name: string;

  @ApiProperty({ description: 'Tenant status' })
  status: string;

  @ApiProperty({ description: 'Tenant configuration' })
  config?: Record<string, any>;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;

  static fromEntity(tenant: Tenant): TenantResponseDto {
    return {
      id: tenant.id,
      name: tenant.name,
      status: tenant.status,
      config: tenant.config,
      createdAt: tenant.createdAt,
      updatedAt: tenant.updatedAt,
    };
  }
}
