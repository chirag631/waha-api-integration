// generated-with-ai
import { ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { User, UserRole } from '../../database/entities';

export class UserResponseDto {
  @ApiProperty({ description: 'User ID' })
  id: string;

  @ApiProperty({ description: 'Tenant ID' })
  tenantId: string;

  @ApiProperty({ description: 'User email address' })
  email: string;

  @ApiProperty({ description: 'User first name' })
  firstName: string;

  @ApiProperty({ description: 'User last name' })
  lastName: string;

  @ApiProperty({ description: 'User full name' })
  fullName: string;

  @ApiProperty({ 
    description: 'User role',
    enum: UserRole,
  })
  role: UserRole;

  @ApiProperty({ description: 'Whether the user account is active' })
  isActive: boolean;

  @ApiProperty({ description: 'Whether the account is currently locked' })
  isLocked: boolean;

  @ApiProperty({ description: 'Last login timestamp' })
  lastLoginAt?: Date;

  @ApiProperty({ description: 'Failed login attempts count' })
  failedLoginAttempts: number;

  @ApiProperty({ description: 'Account locked until timestamp' })
  lockedUntil?: Date;

  @ApiProperty({ description: 'User creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'User last update timestamp' })
  updatedAt: Date;

  static fromEntity(user: User): UserResponseDto {
    return {
      id: user.id,
      tenantId: user.tenantId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive,
      isLocked: user.isLocked,
      lastLoginAt: user.lastLoginAt || undefined,
      failedLoginAttempts: user.failedLoginAttempts,
      lockedUntil: user.lockedUntil || undefined,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}

export class UpdateUserDto {
  @ApiProperty({
    description: 'User first name',
    required: false,
  })
  firstName?: string;

  @ApiProperty({
    description: 'User last name',
    required: false,
  })
  lastName?: string;

  @ApiProperty({
    description: 'User role',
    enum: UserRole,
    required: false,
  })
  role?: UserRole;

  @ApiProperty({
    description: 'Whether the user account is active',
    required: false,
  })
  isActive?: boolean;
}
