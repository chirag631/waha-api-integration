// generated-with-ai
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { SessionEngine } from '../../database/entities';

class WebhookConfigDto {
  @ApiProperty({ description: 'Webhook URL' })
  @IsString()
  url: string;

  @ApiProperty({ 
    description: 'Events to subscribe to',
    type: [String],
    example: ['message', 'session.status'],
  })
  @IsArray()
  @IsString({ each: true })
  events: string[];
}

export class CreateSessionDto {
  @ApiProperty({
    description: 'Session name/identifier - Use a unique name for your WhatsApp session',
    example: 'my-whatsapp-business',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'WhatsApp engine to use - WEBJS is recommended for most use cases',
    enum: SessionEngine,
    default: SessionEngine.WEBJS,
    example: SessionEngine.WEBJS,
    required: false,
  })
  @IsOptional()
  @IsEnum(SessionEngine)
  engine?: SessionEngine = SessionEngine.WEBJS;

  @ApiProperty({
    description: 'Webhook configuration (optional) - Leave empty for basic usage',
    type: [WebhookConfigDto],
    required: false,
    example: [],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WebhookConfigDto)
  webhooks?: WebhookConfigDto[];
}
