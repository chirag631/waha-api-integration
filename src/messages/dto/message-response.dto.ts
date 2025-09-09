// generated-with-ai
import { ApiProperty } from '@nestjs/swagger';
import { Message, MessageDirection, MessageStatus, MessageType } from '../../database/entities';

export class MessageResponseDto {
  @ApiProperty({ description: 'Message ID' })
  id: string;

  @ApiProperty({ description: 'Session ID' })
  sessionId: string;

  @ApiProperty({ 
    description: 'Message direction',
    enum: MessageDirection,
  })
  direction: MessageDirection;

  @ApiProperty({ 
    description: 'Message type',
    enum: MessageType,
  })
  type: MessageType;

  @ApiProperty({ description: 'Recipient phone number' })
  toMsisdn: string;

  @ApiProperty({ description: 'Sender phone number' })
  fromMsisdn: string;

  @ApiProperty({ description: 'Message content' })
  body: string;

  @ApiProperty({ 
    description: 'Message status',
    enum: MessageStatus,
  })
  status: MessageStatus;

  @ApiProperty({ description: 'External message ID from WAHA' })
  externalId?: string;

  @ApiProperty({ description: 'Message metadata' })
  metadata?: Record<string, any>;

  @ApiProperty({ description: 'Whether this is an inbound message' })
  isInbound: boolean;

  @ApiProperty({ description: 'Whether this is an outbound message' })
  isOutbound: boolean;

  @ApiProperty({ description: 'Whether the message sending failed' })
  hasFailed: boolean;

  @ApiProperty({ description: 'Error message if sending failed' })
  errorMessage?: string;

  @ApiProperty({ description: 'Number of retry attempts' })
  retryCount: number;

  @ApiProperty({ description: 'Message creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Message last update timestamp' })
  updatedAt: Date;

  static fromEntity(message: Message): MessageResponseDto {
    return {
      id: message.id,
      sessionId: message.sessionId,
      direction: message.direction,
      type: message.type,
      toMsisdn: message.toMsisdn,
      fromMsisdn: message.fromMsisdn,
      body: message.body,
      status: message.status,
      externalId: message.externalId,
      metadata: message.metadata,
      isInbound: message.isInbound,
      isOutbound: message.isOutbound,
      hasFailed: message.hasFailed,
      errorMessage: message.errorMessage,
      retryCount: message.retryCount,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt,
    };
  }
}
