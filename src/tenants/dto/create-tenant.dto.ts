// generated-with-ai
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsObject, MinLength, MaxLength } from 'class-validator';

export class CreateTenantDto {
  @ApiProperty({
    description: 'Tenant name',
    example: 'Acme Corporation',
    minLength: 2,
    maxLength: 255,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  name: string;

  @ApiProperty({
    description: 'Tenant status',
    example: 'active',
    default: 'active',
    required: false,
  })
  @IsOptional()
  @IsString()
  status?: string = 'active';

  @ApiProperty({
    description: 'Tenant configuration',
    example: { maxSessions: 10, maxUsers: 50 },
    required: false,
  })
  @IsOptional()
  @IsObject()
  config?: Record<string, any>;
}
