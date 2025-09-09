// generated-with-ai
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsObject, IsOptional } from 'class-validator';

export class WebhookPayloadDto {
  @ApiProperty({ description: 'Event type' })
  @IsString()
  event: string;

  @ApiProperty({ description: 'Session name from WAHA' })
  @IsString()
  session: string;

  @ApiProperty({ description: 'Event payload data' })
  @IsObject()
  payload: any;

  @ApiProperty({ description: 'Webhook timestamp' })
  @IsOptional()
  @IsString()
  timestamp?: string;
}

export class MessageWebhookPayload {
  @ApiProperty({ description: 'Message ID from WAHA' })
  id: string;

  @ApiProperty({ description: 'Message timestamp' })
  timestamp: number;

  @ApiProperty({ description: 'Sender chat ID' })
  from: string;

  @ApiProperty({ description: 'Whether message is from the bot' })
  fromMe: boolean;

  @ApiProperty({ description: 'Recipient chat ID' })
  to: string;

  @ApiProperty({ description: 'Message body/text' })
  body: string;

  @ApiProperty({ description: 'Whether message has media' })
  hasMedia: boolean;

  @ApiProperty({ description: 'Message type' })
  type?: string;

  // Additional message data
  [key: string]: any;
}
