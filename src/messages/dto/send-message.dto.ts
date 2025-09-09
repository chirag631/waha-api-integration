// generated-with-ai
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional, Matches, IsObject } from 'class-validator';

export class SendMessageDto {
  @ApiProperty({
    description: 'Session ID to send message through - Copy from session list or create session response',
    example: 'b8a99cdd-e0a6-4f98-a4be-86b2f72b558a',
  })
  @IsUUID()
  sessionId: string;

  @ApiProperty({
    description: 'Recipient phone number with country code (without + sign) - Use your own number for testing',
    example: '919876543210',
    pattern: '^[1-9]\\d{1,14}$',
  })
  @IsString()
  @Matches(/^[1-9]\d{1,14}$/, {
    message: 'Phone number must be in international format without + sign (e.g., 919876543210)',
  })
  to: string;

  @ApiProperty({
    description: 'Message text content - Your WhatsApp message',
    example: 'Hello! This is a test message from the Multi-Tenant WhatsApp API 🚀',
  })
  @IsString()
  text: string;

  @ApiProperty({
    description: 'Optional metadata for the message - Add any custom data',
    required: false,
    example: {
      campaign: 'demo_test',
      source: 'swagger_ui',
      timestamp: new Date().toISOString()
    },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
