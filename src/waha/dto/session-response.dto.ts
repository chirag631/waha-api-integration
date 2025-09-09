// generated-with-ai
import { ApiProperty } from '@nestjs/swagger';
import { WahaSession, SessionStatus, SessionEngine } from '../../database/entities';

export class SessionResponseDto {
  @ApiProperty({ description: 'Session ID' })
  id: string;

  @ApiProperty({ description: 'External session ID from WAHA' })
  externalSessionId: string;

  @ApiProperty({ description: 'Session name' })
  name: string;

  @ApiProperty({ 
    description: 'Session status',
    enum: SessionStatus,
  })
  status: SessionStatus;

  @ApiProperty({ 
    description: 'WhatsApp engine',
    enum: SessionEngine,
  })
  engine: SessionEngine;

  @ApiProperty({ 
    description: 'QR code for authentication (if needed)',
    required: false,
  })
  qrCode?: string;

  @ApiProperty({ 
    description: 'Associated phone number',
    required: false,
  })
  phoneNumber?: string;

  @ApiProperty({ description: 'Whether session is active' })
  isActive: boolean;

  @ApiProperty({ description: 'Whether QR scan is needed' })
  needsQrScan: boolean;

  @ApiProperty({ description: 'Last active timestamp' })
  lastActiveAt?: Date;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  static fromEntity(session: WahaSession): SessionResponseDto {
    return {
      id: session.id,
      externalSessionId: session.externalSessionId,
      name: session.name,
      status: session.status,
      engine: session.engine,
      qrCode: session.qrCode,
      phoneNumber: session.phoneNumber,
      isActive: session.isActive,
      needsQrScan: session.needsQrScan,
      lastActiveAt: session.lastActiveAt,
      createdAt: session.createdAt,
    };
  }
}

export class QrCodeResponseDto {
  @ApiProperty({ description: 'Session ID' })
  sessionId: string;

  @ApiProperty({ description: 'QR code data' })
  qrCode: string;

  @ApiProperty({ description: 'Instructions for scanning' })
  instructions: string = 'Scan this QR code with your WhatsApp mobile app';
}
