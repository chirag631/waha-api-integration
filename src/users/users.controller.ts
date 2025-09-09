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
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UserResponseDto, UpdateUserDto } from './dto/user-response.dto';
import { PaginatedResponseDto, PaginationDto } from '../common/dto/pagination.dto';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { TenantId, CurrentUser } from '../common/decorators/tenant.decorator';
import { UserRole } from '../database/entities';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(UserRole.TENANT_ADMIN)
  @ApiOperation({
    summary: 'Create new user',
    description: 'Create a new user within the tenant (tenant admin only)',
  })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'User with this email already exists',
    type: ErrorResponseDto,
  })
  async createUser(
    @TenantId() tenantId: string,
    @Body() createUserDto: CreateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.createUser(tenantId, createUserDto);
  }

  @Get()
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AUDITOR)
  @ApiOperation({
    summary: 'Get all users in tenant',
    description: 'Retrieve paginated list of users within the tenant',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Users retrieved successfully',
    type: PaginatedResponseDto<UserResponseDto>,
  })
  async getUsers(
    @TenantId() tenantId: string,
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<UserResponseDto>> {
    return this.usersService.getUsersByTenant(
      tenantId,
      pagination.page,
      pagination.limit,
    );
  }

  @Get('me')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT, UserRole.AUDITOR)
  @ApiOperation({
    summary: 'Get current user profile',
    description: 'Retrieve the current authenticated user profile',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    type: UserResponseDto,
  })
  async getCurrentUser(@CurrentUser() user: any): Promise<UserResponseDto> {
    return this.usersService.getCurrentUser(user.id);
  }

  @Get(':id')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AUDITOR)
  @ApiOperation({
    summary: 'Get user by ID',
    description: 'Retrieve a specific user by their ID',
  })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User retrieved successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
    type: ErrorResponseDto,
  })
  async getUser(
    @TenantId() tenantId: string,
    @Param('id') userId: string,
  ): Promise<UserResponseDto> {
    return this.usersService.getUserById(tenantId, userId);
  }

  @Put(':id')
  @Roles(UserRole.TENANT_ADMIN)
  @ApiOperation({
    summary: 'Update user',
    description: 'Update user information (tenant admin only)',
  })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
    type: ErrorResponseDto,
  })
  async updateUser(
    @TenantId() tenantId: string,
    @Param('id') userId: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.updateUser(tenantId, userId, updateUserDto);
  }

  @Delete(':id')
  @Roles(UserRole.TENANT_ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete user',
    description: 'Delete a user from the tenant (tenant admin only)',
  })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 204,
    description: 'User deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
    type: ErrorResponseDto,
  })
  async deleteUser(
    @TenantId() tenantId: string,
    @Param('id') userId: string,
  ): Promise<void> {
    return this.usersService.deleteUser(tenantId, userId);
  }

  @Post(':id/unlock')
  @Roles(UserRole.TENANT_ADMIN)
  @ApiOperation({
    summary: 'Unlock user account',
    description: 'Unlock a locked user account (tenant admin only)',
  })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({
    status: 200,
    description: 'User account unlocked successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
    type: ErrorResponseDto,
  })
  async unlockUser(
    @TenantId() tenantId: string,
    @Param('id') userId: string,
  ): Promise<UserResponseDto> {
    return this.usersService.unlockUser(tenantId, userId);
  }
}
