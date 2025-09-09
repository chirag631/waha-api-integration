// generated-with-ai
import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { WahaService } from './waha.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { SessionResponseDto, QrCodeResponseDto } from './dto/session-response.dto';
import { PaginatedResponseDto, PaginationDto } from '../common/dto/pagination.dto';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { TenantId } from '../common/decorators/tenant.decorator';
import { UserRole, SessionEngine } from '../database/entities';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('waha')
@Controller('waha')
export class WahaController {
  constructor(private readonly wahaService: WahaService) {}

  @Public()
  @Get('health')
  @ApiOperation({
    summary: 'WAHA health check',
    description: 'Check if WAHA service is running and accessible',
  })
  @ApiResponse({
    status: 200,
    description: 'Health check result',
  })
  async health() {
    return this.wahaService.healthCheck();
  }

  @Post('sessions')
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER)
  @ApiOperation({
    summary: '🚀 Step 1: Create WhatsApp Session',
    description: `Create a new WhatsApp session for the tenant.

    **Next steps after creating:**
    1. Copy the 'id' from the response
    2. Use POST /api/waha/sessions/{id}/start to start the session
    3. Use GET /api/waha/sessions/{id}/qr to get QR code
    4. Scan QR code with WhatsApp mobile app`,
  })
  @ApiResponse({
    status: 201,
    description: 'Session created successfully',
    type: SessionResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Session with this name already exists',
    type: ErrorResponseDto,
  })
  async createSession(
    @TenantId() tenantId: string,
    @Body() createSessionDto: CreateSessionDto,
  ): Promise<SessionResponseDto> {
    return this.wahaService.createSession(tenantId, createSessionDto);
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT, UserRole.AUDITOR)
  @ApiOperation({
    summary: 'Get all sessions for tenant',
    description: 'Retrieve all WhatsApp sessions belonging to the tenant',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Sessions retrieved successfully',
    type: PaginatedResponseDto<SessionResponseDto>,
  })
  async getSessions(
    @TenantId() tenantId: string,
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResponseDto<SessionResponseDto>> {
    return this.wahaService.getSessionsByTenant(
      tenantId,
      pagination.page,
      pagination.limit,
    );
  }

  @Post('sessions/default')
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT)
  @ApiOperation({
    summary: '🎯 Get or Create Default Session',
    description: `Get existing default session or create it if it doesn't exist.

    **This is the recommended way to work with WAHA Core:**
    - WAHA Core only supports one session called 'default'
    - This endpoint handles the session automatically
    - Returns existing session if found, creates new one if not
    - Always syncs with actual WAHA status`,
  })
  @ApiResponse({
    status: 200,
    description: 'Default session retrieved or created successfully',
    type: SessionResponseDto,
  })
  async getOrCreateDefaultSession(@TenantId() tenantId: string): Promise<SessionResponseDto> {
    // Try to create default session (will return existing if found due to our updated logic)
    return await this.wahaService.createSession(tenantId, {
      name: 'default',
      engine: SessionEngine.WEBJS,
    });
  }

  @Get('sessions/:id')
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT, UserRole.AUDITOR)
  @ApiOperation({
    summary: 'Get session by ID',
    description: 'Retrieve a specific WhatsApp session',
  })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({
    status: 200,
    description: 'Session retrieved successfully',
    type: SessionResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Session not found',
    type: ErrorResponseDto,
  })
  async getSession(
    @TenantId() tenantId: string,
    @Param('id') sessionId: string,
  ): Promise<SessionResponseDto> {
    return this.wahaService.getSessionById(tenantId, sessionId);
  }

  @Post('sessions/:id/start')
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER)
  @ApiOperation({
    summary: '▶️ Step 2: Start WhatsApp Session',
    description: `Start a WhatsApp session and begin authentication process.

    **After starting:**
    - Session status will change to 'SCAN_QR_CODE'
    - Use GET /api/waha/sessions/{id}/qr to get QR code
    - Wait 5-10 seconds before getting QR code`,
  })
  @ApiParam({
    name: 'id',
    description: 'Session ID from create session response',
    example: 'b8a99cdd-e0a6-4f98-a4be-86b2f72b558a'
  })
  @ApiResponse({
    status: 200,
    description: 'Session started successfully',
    type: SessionResponseDto,
  })
  async startSession(
    @TenantId() tenantId: string,
    @Param('id') sessionId: string,
  ): Promise<SessionResponseDto> {
    return this.wahaService.startSession(tenantId, sessionId);
  }

  @Post('sessions/:id/stop')
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER)
  @ApiOperation({
    summary: 'Stop WhatsApp session',
    description: 'Stop a running WhatsApp session',
  })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({
    status: 200,
    description: 'Session stopped successfully',
    type: SessionResponseDto,
  })
  async stopSession(
    @TenantId() tenantId: string,
    @Param('id') sessionId: string,
  ): Promise<SessionResponseDto> {
    return this.wahaService.stopSession(tenantId, sessionId);
  }

  @Get('sessions/:id/qr')
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT)
  @ApiOperation({
    summary: '📱 Get WhatsApp QR Code',
    description: `Get QR code for WhatsApp authentication.

    **Steps to connect WhatsApp:**
    1. First create a session using POST /api/waha/sessions
    2. Start the session using POST /api/waha/sessions/{id}/start
    3. Get QR code using this endpoint
    4. Copy the qrCode value (base64 data URL)
    5. Paste it in browser address bar to view QR code
    6. Scan with WhatsApp mobile app: Settings → Linked Devices → Link a Device

    **Alternative:** View QR code directly at http://localhost:3001/dashboard`,
  })
  @ApiParam({
    name: 'id',
    description: 'Session ID from create session response',
    example: 'b8a99cdd-e0a6-4f98-a4be-86b2f72b558a'
  })
  @ApiResponse({
    status: 200,
    description: 'QR code retrieved successfully - Copy qrCode value and paste in browser to view',
    type: QrCodeResponseDto,
  })
  async getQrCode(
    @TenantId() tenantId: string,
    @Param('id') sessionId: string,
  ): Promise<QrCodeResponseDto> {
    return this.wahaService.getQrCode(tenantId, sessionId);
  }

  @Delete('sessions/:id')
  @UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete WhatsApp session',
    description: 'Delete a WhatsApp session and all associated data',
  })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({
    status: 204,
    description: 'Session deleted successfully',
  })
  async deleteSession(
    @TenantId() tenantId: string,
    @Param('id') sessionId: string,
  ): Promise<void> {
    return this.wahaService.deleteSession(tenantId, sessionId);
  }
}
