// generated-with-ai
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Tenant } from './tenant.entity';
import { Message } from './message.entity';

export enum SessionStatus {
  STOPPED = 'STOPPED',
  STARTING = 'STARTING',
  SCAN_QR_CODE = 'SCAN_QR_CODE',
  WORKING = 'WORKING',
  FAILED = 'FAILED',
}

export enum SessionEngine {
  WEBJS = 'WEBJS',
  NOWEB = 'NOWEB',
  VENOM = 'VENOM',
}

@Entity('waha_sessions')
@Index(['tenantId', 'externalSessionId'], { unique: true })
export class WahaSession {
  @ApiProperty({ description: 'Unique identifier for the session' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Tenant ID this session belongs to' })
  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ApiProperty({ description: 'External session ID from WAHA' })
  @Column({ type: 'varchar', length: 255, name: 'external_session_id' })
  externalSessionId: string;

  @ApiProperty({ description: 'Session name/label' })
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({
    description: 'Current session status',
    enum: SessionStatus,
  })
  @Column({
    type: 'varchar',
    default: SessionStatus.STOPPED,
  })
  status: SessionStatus;

  @ApiProperty({
    description: 'WhatsApp engine being used',
    enum: SessionEngine,
  })
  @Column({
    type: 'varchar',
    default: SessionEngine.WEBJS,
  })
  engine: SessionEngine;

  @ApiProperty({ description: 'QR code for session authentication' })
  @Column({ type: 'text', nullable: true, name: 'qr_code' })
  qrCode: string;

  @ApiProperty({ description: 'WhatsApp phone number associated with session' })
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'phone_number' })
  phoneNumber: string;

  @ApiProperty({ description: 'Session configuration as JSON' })
  @Column({ type: 'text', nullable: true })
  config: Record<string, any>;

  @ApiProperty({ description: 'Session metadata from WAHA' })
  @Column({ type: 'text', nullable: true })
  meta: Record<string, any>;

  @ApiProperty({ description: 'Last error message if any' })
  @Column({ type: 'text', nullable: true, name: 'last_error' })
  lastError: string;

  @ApiProperty({ description: 'Last time session was active' })
  @Column({ type: 'timestamp', nullable: true, name: 'last_active_at' })
  lastActiveAt: Date;

  @ApiProperty({ description: 'When the session was created' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'When the session was last updated' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Tenant, (tenant) => tenant.wahaSessions)
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @OneToMany(() => Message, (message) => message.session, { cascade: true })
  messages: Message[];

  // Virtual properties
  @ApiProperty({ description: 'Whether the session is currently active' })
  get isActive(): boolean {
    return this.status === SessionStatus.WORKING;
  }

  @ApiProperty({ description: 'Whether the session needs QR code scan' })
  get needsQrScan(): boolean {
    return this.status === SessionStatus.SCAN_QR_CODE;
  }
}
