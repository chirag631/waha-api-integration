// generated-with-ai
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { TenantsService } from './tenants.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { TenantResponseDto } from './dto/tenant-response.dto';
import { PaginatedResponseDto, PaginationDto } from '../common/dto/pagination.dto';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../database/entities';

@ApiTags('tenants')
@Controller('tenants')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Post()
  @Roles(UserRole.TENANT_ADMIN) // Only platform admins can create tenants
  @ApiOperation({
    summary: 'Create new tenant',
    description: 'Create a new tenant (platform admin only)',
  })
  @ApiResponse({
    status: 201,
    description: 'Tenant created successfully',
    type: TenantResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Tenant with this name already exists',
    type: ErrorResponseDto,
  })
  async createTenant(@Body() createTenantDto: CreateTenantDto): Promise<TenantResponseDto> {
    return this.tenantsService.createTenant(createTenantDto);
  }

  @Get()
  @Roles(UserRole.TENANT_ADMIN) // Only platform admins can list all tenants
  @ApiOperation({
    summary: 'Get all tenants',
    description: 'Retrieve paginated list of all tenants (platform admin only)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Tenants retrieved successfully',
    type: PaginatedResponseDto<TenantResponseDto>,
  })
  async getAllTenants(
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<TenantResponseDto>> {
    return this.tenantsService.getAllTenants(pagination.page, pagination.limit);
  }

  @Get(':id')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT, UserRole.AUDITOR)
  @ApiOperation({
    summary: 'Get tenant by ID',
    description: 'Retrieve a specific tenant by its ID',
  })
  @ApiParam({ name: 'id', description: 'Tenant ID' })
  @ApiResponse({
    status: 200,
    description: 'Tenant retrieved successfully',
    type: TenantResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Tenant not found',
    type: ErrorResponseDto,
  })
  async getTenant(@Param('id') id: string): Promise<TenantResponseDto> {
    return this.tenantsService.getTenantById(id);
  }

  @Put(':id')
  @Roles(UserRole.TENANT_ADMIN) // Only platform admins can update tenants
  @ApiOperation({
    summary: 'Update tenant',
    description: 'Update tenant information (platform admin only)',
  })
  @ApiParam({ name: 'id', description: 'Tenant ID' })
  @ApiResponse({
    status: 200,
    description: 'Tenant updated successfully',
    type: TenantResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Tenant not found',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Tenant name already exists',
    type: ErrorResponseDto,
  })
  async updateTenant(
    @Param('id') id: string,
    @Body() updateData: Partial<CreateTenantDto>,
  ): Promise<TenantResponseDto> {
    return this.tenantsService.updateTenant(id, updateData);
  }

  @Delete(':id')
  @Roles(UserRole.TENANT_ADMIN) // Only platform admins can delete tenants
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete tenant',
    description: 'Delete a tenant and all associated data (platform admin only)',
  })
  @ApiParam({ name: 'id', description: 'Tenant ID' })
  @ApiResponse({
    status: 204,
    description: 'Tenant deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Tenant not found',
    type: ErrorResponseDto,
  })
  async deleteTenant(@Param('id') id: string): Promise<void> {
    return this.tenantsService.deleteTenant(id);
  }
}
