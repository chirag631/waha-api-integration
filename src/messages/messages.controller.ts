// generated-with-ai
import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
  ApiHeader,
} from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { WebhookPayloadDto } from './dto/webhook-payload.dto';
import { PaginatedResponseDto, PaginationDto } from '../common/dto/pagination.dto';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { TenantId } from '../common/decorators/tenant.decorator';
import { UserRole, MessageDirection } from '../database/entities';
import { Public } from '../auth/decorators/public.decorator';
import { ConfigService } from '@nestjs/config';

@ApiTags('messages')
@Controller('messages')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class MessagesController {
  constructor(
    private readonly messagesService: MessagesService,
    private readonly configService: ConfigService,
  ) {}

  @Post('send')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT)
  @ApiOperation({
    summary: 'Send WhatsApp message',
    description: 'Send a text message through a WhatsApp session',
  })
  @ApiResponse({
    status: 201,
    description: 'Message sent successfully',
    type: MessageResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request or session not active',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Session not found',
    type: ErrorResponseDto,
  })
  async sendMessage(
    @TenantId() tenantId: string,
    @Body() sendMessageDto: SendMessageDto,
  ): Promise<MessageResponseDto> {
    return this.messagesService.sendMessage(tenantId, sendMessageDto);
  }

  @Get()
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT, UserRole.AUDITOR)
  @ApiOperation({
    summary: 'Get messages for tenant',
    description: 'Retrieve paginated list of messages for the tenant',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sessionId', required: false, type: String, description: 'Filter by session ID' })
  @ApiQuery({
    name: 'direction',
    required: false,
    enum: MessageDirection,
    description: 'Filter by message direction'
  })
  @ApiResponse({
    status: 200,
    description: 'Messages retrieved successfully',
    type: PaginatedResponseDto<MessageResponseDto>,
  })
  async getMessages(
    @TenantId() tenantId: string,
    @Query() pagination: PaginationDto,
    @Query('sessionId') sessionId?: string,
    @Query('direction') direction?: MessageDirection,
  ): Promise<PaginatedResponseDto<MessageResponseDto>> {
    return this.messagesService.getMessagesByTenant(
      tenantId,
      pagination.page,
      pagination.limit,
      sessionId,
      direction,
    );
  }

  @Get(':id')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT, UserRole.AUDITOR)
  @ApiOperation({
    summary: 'Get message by ID',
    description: 'Retrieve a specific message by its ID',
  })
  @ApiParam({ name: 'id', description: 'Message ID' })
  @ApiResponse({
    status: 200,
    description: 'Message retrieved successfully',
    type: MessageResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Message not found',
    type: ErrorResponseDto,
  })
  async getMessage(
    @TenantId() tenantId: string,
    @Param('id') messageId: string,
  ): Promise<MessageResponseDto> {
    return this.messagesService.getMessageById(tenantId, messageId);
  }

  @Public()
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'WAHA webhook endpoint',
    description: 'Receive webhooks from WAHA for inbound messages and session updates',
  })
  @ApiHeader({
    name: 'X-Webhook-Secret',
    description: 'Webhook secret token for authentication',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Webhook processed successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid webhook secret',
    type: ErrorResponseDto,
  })
  async handleWebhook(
    @Headers('x-webhook-secret') webhookSecret: string,
    @Body() webhookPayload: WebhookPayloadDto,
  ): Promise<{ status: string }> {
    // Verify webhook secret
    const expectedSecret = this.configService.get<string>('WEBHOOK_SECRET');
    if (!webhookSecret || webhookSecret !== expectedSecret) {
      throw new UnauthorizedException('Invalid webhook secret');
    }

    await this.messagesService.handleWebhook(webhookPayload);
    return { status: 'ok' };
  }
}
