// generated-with-ai
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../database/entities';

export class AuthResponseDto {
  @ApiProperty({ description: 'JWT access token' })
  accessToken: string;

  @ApiProperty({ description: 'JWT refresh token' })
  refreshToken: string;

  @ApiProperty({ description: 'Token type', example: 'Bearer' })
  tokenType: string = 'Bearer';

  @ApiProperty({ description: 'Access token expiration time in seconds' })
  expiresIn: number;

  @ApiProperty({ description: 'User information' })
  user: Partial<User>;
}

export class RefreshTokenDto {
  @ApiProperty({ description: 'Refresh token' })
  refreshToken: string;
}
