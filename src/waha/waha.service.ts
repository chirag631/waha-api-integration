// generated-with-ai
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WahaSession, SessionStatus, SessionEngine } from '../database/entities';
import { BaseTenantService } from '../common/base-tenant.service';
import { WahaClientService } from './waha-client.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { SessionResponseDto, QrCodeResponseDto } from './dto/session-response.dto';
import { PaginatedResponseDto } from '../common/dto/pagination.dto';
import { Message } from '../database/entities/message.entity';

@Injectable()
export class WahaService extends BaseTenantService<WahaSession> {
  private readonly logger = new Logger(WahaService.name);

  constructor(
    @InjectRepository(WahaSession)
    private readonly sessionRepository: Repository<WahaSession>,
    private readonly wahaClient: WahaClientService,
  ) {
    super(sessionRepository);
  }

  async healthCheck() {
    try {
      const health = await this.wahaClient.healthCheck();
      return {
        status: 'ok',
        waha: health,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error('WAHA health check failed', (error as Error).message);
      return {
        status: 'error',
        error: (error as Error).message,
        timestamp: new Date().toISOString(),
      };
    }
  }

  async createSession(
    tenantId: string,
    createSessionDto: CreateSessionDto,
  ): Promise<SessionResponseDto> {
    const { name, engine, webhooks } = createSessionDto;
    // Check if session already exists for this tenant
    const existingSession = await this.sessionRepository.findOne({
      where: { tenantId, name },
    });

    if (existingSession) {
      throw new ConflictException(`Session with name '${name}' already exists`);
    }

    // WAHA Core only supports 'default' session - handle existing sessions
    const defaultSessionInUse = await this.sessionRepository.findOne({
      where: { externalSessionId: 'default' },
    });
    console.log('waha session1:::', defaultSessionInUse)

    if (defaultSessionInUse) {
      if (name !== 'default') {
        throw new ConflictException(
          `WAHA Core only supports one session called 'default'. Please use name 'default' or delete the existing default session first. Current session: ${defaultSessionInUse.name}`
        );
      } else {
        // If trying to create 'default' but it already exists, return the existing one
        this.logger.log(`Default session already exists, returning existing session`);
        await this.syncSessionStatus(defaultSessionInUse);
        return SessionResponseDto.fromEntity(defaultSessionInUse);
      }
    }

    try {
      // Get current WAHA session status
      let wahaSession;
      try {
        wahaSession = await this.wahaClient.getSession('default');
        console.log('waha session:::', wahaSession)
        this.logger.log('Using existing WAHA default session');
      } catch (error) {
        // Session doesn't exist in WAHA, this is expected for first time
        this.logger.log('WAHA default session will be created when started');
        wahaSession = {
          name: 'default',
          status: 'STOPPED',
          engine: engine || SessionEngine.WEBJS,
        };
      }

      // Save session to our database
      const session = this.sessionRepository.create({
        tenantId,
        externalSessionId: 'default',
        name,
        status: this.mapWahaStatus(wahaSession.status),
        engine: engine || SessionEngine.WEBJS,
        config: {
          name: 'default',
          engine: engine || SessionEngine.WEBJS,
          webhooks: webhooks || [],
        },
        meta: wahaSession,
      });

      const savedSession = await this.sessionRepository.save(session);
      this.logger.log(`Created session ${name} for tenant ${tenantId} (mapped to WAHA default session)`);

      return SessionResponseDto.fromEntity(savedSession);
    } catch (error) {
      this.logger.error(`Failed to create session ${name}`, (error as Error).message);
      throw new BadRequestException(`Failed to create session: ${(error as Error).message}`);
    }
  }

  async getSessionsByTenant(
    tenantId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<PaginatedResponseDto<SessionResponseDto>> {
    const result = await this.findAllByTenant(tenantId, page, limit, {
      order: { createdAt: 'DESC' },
    });

    // Sync all sessions with WAHA status
    for (const session of result.data) {
      await this.syncSessionStatus(session);
    }

    return new PaginatedResponseDto(
      result.data.map(SessionResponseDto.fromEntity),
      result.meta.total,
      page,
      limit,
    );
  }

  async getSessionById(tenantId: string, sessionId: string): Promise<SessionResponseDto> {
    const session = await this.findOneByTenant(tenantId, sessionId);

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    // Sync status with WAHA
    await this.syncSessionStatus(session);

    return SessionResponseDto.fromEntity(session);
  }

  async startSession(tenantId: string, sessionId: string): Promise<SessionResponseDto> {
    const session = await this.findOneByTenant(tenantId, sessionId);

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    try {
      const wahaSession = await this.wahaClient.startSession('default');

      // Update session status
      session.status = this.mapWahaStatus(wahaSession.status);
      session.meta = wahaSession;
      session.lastActiveAt = new Date();

      const updatedSession = await this.sessionRepository.save(session);
      this.logger.log(`Started session ${session.name} for tenant ${tenantId}`);

      return SessionResponseDto.fromEntity(updatedSession);
    } catch (error) {
      this.logger.error(`Failed to start session ${session.name}`, (error as Error).message);
      throw new BadRequestException(`Failed to start session: ${(error as Error).message}`);
    }
  }

  async stopSession(tenantId: string, sessionId: string): Promise<SessionResponseDto> {
    const session = await this.findOneByTenant(tenantId, sessionId);

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    try {
      const wahaSession = await this.wahaClient.stopSession('default');

      // Update session status
      session.status = this.mapWahaStatus(wahaSession.status);
      session.meta = wahaSession;

      const updatedSession = await this.sessionRepository.save(session);
      this.logger.log(`Stopped session ${session.name} for tenant ${tenantId}`);

      return SessionResponseDto.fromEntity(updatedSession);
    } catch (error) {
      this.logger.error(`Failed to stop session ${session.name}`, (error as Error).message);
      throw new BadRequestException(`Failed to stop session: ${(error as Error).message}`);
    }
  }

  async getQrCode(tenantId: string, sessionId: string): Promise<QrCodeResponseDto> {
    const session = await this.findOneByTenant(tenantId, sessionId);

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    try {
      const qrResponse = await this.wahaClient.getQrCode('default');

      // Update session with QR code
      session.qrCode = qrResponse.qr;
      session.status = SessionStatus.SCAN_QR_CODE;
      await this.sessionRepository.save(session);

      return {
        sessionId: session.id,
        qrCode: qrResponse.qr,
        instructions: 'Scan this QR code with your WhatsApp mobile app',
      };
    } catch (error) {
      this.logger.error(`Failed to get QR code for session ${session.name}`, (error as Error).message);
      throw new BadRequestException(`Failed to get QR code: ${(error as Error).message}`);
    }
  }

 async deleteSession(tenantId: string, sessionId: string): Promise<void> {
  const session = await this.findOneByTenant(tenantId, sessionId);

  if (!session) {
    throw new NotFoundException('Session not found');
  }

  try {
    // Stop and delete session from WAHA
    try {
      await this.wahaClient.stopSession(session.externalSessionId);
      this.logger.log(`Stopped WAHA session: ${session.externalSessionId}`);
      await this.wahaClient.deleteSession(session.externalSessionId);
      this.logger.log(`Deleted WAHA session: ${session.externalSessionId}`);
    } catch (wahaError) {
      this.logger.warn(
        `WAHA deletion failed for session ${session.name}, continuing with database cleanup`,
      );
    }

    await this.sessionRepository.manager.transaction(
      async (transactionalEntityManager) => {
        // Delete related messages
        await transactionalEntityManager.delete(Message, { sessionId: session.id });

        // Delete the session itself
        await transactionalEntityManager.delete(WahaSession, { id: session.id });
      },
    );

    this.logger.log(`Deleted session ${session.name} for tenant ${tenantId}`);
  } catch (error) {
    this.logger.error(
      `Failed to delete session ${session.name}`,
      (error as Error).message,
    );
    throw new BadRequestException(
      `Failed to delete session: ${(error as Error).message}`,
    );
  }
}




  private async syncSessionStatus(session: WahaSession): Promise<void> {
    try {
      // All our sessions map to WAHA's 'default' session
      const wahaSession = await this.wahaClient.getSession('default');

      const newStatus = this.mapWahaStatus(wahaSession.status);
      if (newStatus !== session.status) {
        session.status = newStatus;
        session.meta = wahaSession;
        session.lastActiveAt = new Date();

        if (wahaSession.me?.id) {
          session.phoneNumber = wahaSession.me.id.split('@')[0];
        }

        await this.sessionRepository.save(session);
        this.logger.log(`Synced session ${session.name} status to ${newStatus}`);
      }
    } catch (error) {
      this.logger.warn(`Failed to sync session status for ${session.name}`, (error as Error).message);
    }
  }

  private mapWahaStatus(wahaStatus: string): SessionStatus {
    switch (wahaStatus) {
      case 'STOPPED':
        return SessionStatus.STOPPED;
      case 'STARTING':
        return SessionStatus.STARTING;
      case 'SCAN_QR_CODE':
        return SessionStatus.SCAN_QR_CODE;
      case 'WORKING':
        return SessionStatus.WORKING;
      case 'FAILED':
        return SessionStatus.FAILED;
      default:
        return SessionStatus.STOPPED;
    }
  }
}
