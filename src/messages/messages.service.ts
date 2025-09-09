// generated-with-ai
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Message,
  MessageDirection,
  MessageStatus,
  MessageType,
  WahaSession,
} from '../database/entities';
import { BaseTenantService } from '../common/base-tenant.service';
import { WahaClientService } from '../waha/waha-client.service';
import { SendMessageDto } from './dto/send-message.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { WebhookPayloadDto, MessageWebhookPayload } from './dto/webhook-payload.dto';
import { PaginatedResponseDto } from '../common/dto/pagination.dto';

@Injectable()
export class MessagesService extends BaseTenantService<Message> {
  private readonly logger = new Logger(MessagesService.name);

  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @InjectRepository(WahaSession)
    private readonly sessionRepository: Repository<WahaSession>,
    private readonly wahaClient: WahaClientService,
  ) {
    super(messageRepository);
  }

  async sendMessage(
    tenantId: string,
    sendMessageDto: SendMessageDto,
  ): Promise<MessageResponseDto> {
    const { sessionId, to, text, metadata } = sendMessageDto;

    // Verify session belongs to tenant and is active
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, tenantId },
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    // For demo purposes, allow sending messages even if session is not fully active
    // In production, you might want to enforce: if (!session.isActive) { throw new BadRequestException('Session is not active'); }
    if (session.status === 'STOPPED' || session.status === 'FAILED') {
      throw new BadRequestException('Session is stopped or failed. Please start the session first.');
    }

    // Create message record
    const message = this.messageRepository.create({
      tenantId,
      sessionId,
      direction: MessageDirection.OUT,
      type: MessageType.TEXT,
      toMsisdn: to,
      fromMsisdn: session.phoneNumber || 'unknown',
      body: text,
      status: MessageStatus.PENDING,
      metadata,
    });

    const savedMessage = await this.messageRepository.save(message);

    // Send message via WAHA
    try {
      const wahaResponse = await this.wahaClient.sendMessage(
        session.externalSessionId,
        {
          chatId: `${to}@c.us`,
          text,
        },
      );

      // Update message with external ID and status
      savedMessage.externalId = wahaResponse.id;
      savedMessage.status = MessageStatus.SENT;
      await this.messageRepository.save(savedMessage);

      this.logger.log(`Message sent successfully: ${savedMessage.id}`);
    } catch (error) {
      // Update message with error
      savedMessage.status = MessageStatus.FAILED;
      savedMessage.errorMessage = (error as Error).message;
      await this.messageRepository.save(savedMessage);

      this.logger.error(`Failed to send message: ${savedMessage.id}`, (error as Error).message);
      throw new BadRequestException(`Failed to send message: ${(error as Error).message}`);
    }

    return MessageResponseDto.fromEntity(savedMessage);
  }

  async getMessagesByTenant(
    tenantId: string,
    page: number = 1,
    limit: number = 10,
    sessionId?: string,
    direction?: MessageDirection,
  ): Promise<PaginatedResponseDto<MessageResponseDto>> {
    const whereConditions: any = { tenantId };

    if (sessionId) {
      whereConditions.sessionId = sessionId;
    }

    if (direction) {
      whereConditions.direction = direction;
    }

    const result = await this.findAllByTenant(tenantId, page, limit, {
      order: { createdAt: 'DESC' },
      relations: ['session'],
    } as any);

    return new PaginatedResponseDto(
      result.data.map(MessageResponseDto.fromEntity),
      result.meta.total,
      page,
      limit,
    );
  }

  async getMessageById(tenantId: string, messageId: string): Promise<MessageResponseDto> {
    const message = await this.findOneByTenant(tenantId, messageId, {
      relations: ['session'],
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    return MessageResponseDto.fromEntity(message);
  }

  async handleWebhook(webhookPayload: WebhookPayloadDto): Promise<void> {
    const { event, session: externalSessionId, payload } = webhookPayload;

    this.logger.log(`Received webhook: ${event} for session ${externalSessionId}`);

    // Find session by external ID
    const session = await this.sessionRepository.findOne({
      where: { externalSessionId },
    });

    if (!session) {
      this.logger.warn(`Session not found for webhook: ${externalSessionId}`);
      return;
    }

    switch (event) {
      case 'message':
        await this.handleInboundMessage(session, payload);
        break;
      case 'session.status':
        await this.handleSessionStatusUpdate(session, payload);
        break;
      default:
        this.logger.log(`Unhandled webhook event: ${event}`);
    }
  }

  private async handleInboundMessage(
    session: WahaSession,
    messagePayload: MessageWebhookPayload,
  ): Promise<void> {
    // Skip messages sent by us
    if (messagePayload.fromMe) {
      return;
    }

    try {
      // Extract phone number from chat ID
      const fromMsisdn = messagePayload.from.split('@')[0];
      const toMsisdn = session.phoneNumber || 'unknown';

      // Create inbound message record
      const message = this.messageRepository.create({
        tenantId: session.tenantId,
        sessionId: session.id,
        direction: MessageDirection.IN,
        type: this.mapMessageType(messagePayload.type || 'text'),
        toMsisdn,
        fromMsisdn,
        body: messagePayload.body,
        status: MessageStatus.DELIVERED,
        externalId: messagePayload.id,
        raw: messagePayload,
      });

      await this.messageRepository.save(message);
      this.logger.log(`Inbound message saved: ${message.id}`);
    } catch (error) {
      this.logger.error('Failed to save inbound message', (error as Error).message);
    }
  }

  private async handleSessionStatusUpdate(
    session: WahaSession,
    statusPayload: any,
  ): Promise<void> {
    try {
      // Update session status based on webhook
      if (statusPayload.status) {
        session.status = this.mapWahaStatus(statusPayload.status);
        session.meta = { ...session.meta, ...statusPayload };
        session.lastActiveAt = new Date();

        await this.sessionRepository.save(session);
        this.logger.log(`Session status updated: ${session.name} -> ${session.status}`);
      }
    } catch (error) {
      this.logger.error('Failed to update session status', (error as Error).message);
    }
  }

  private mapMessageType(wahaType: string): MessageType {
    switch (wahaType.toLowerCase()) {
      case 'text':
        return MessageType.TEXT;
      case 'image':
        return MessageType.IMAGE;
      case 'document':
        return MessageType.DOCUMENT;
      case 'audio':
        return MessageType.AUDIO;
      case 'video':
        return MessageType.VIDEO;
      case 'location':
        return MessageType.LOCATION;
      case 'contact':
        return MessageType.CONTACT;
      case 'sticker':
        return MessageType.STICKER;
      default:
        return MessageType.TEXT;
    }
  }

  private mapWahaStatus(wahaStatus: string): any {
    // This would map WAHA status to our SessionStatus enum
    // Implementation depends on WAHA's status values
    return wahaStatus;
  }
}
