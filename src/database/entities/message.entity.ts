// generated-with-ai
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Tenant } from './tenant.entity';
import { WahaSession } from './waha-session.entity';

export enum MessageDirection {
  IN = 'in',
  OUT = 'out',
}

export enum MessageStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  READ = 'READ',
  FAILED = 'FAILED',
}

export enum MessageType {
  TEXT = 'TEXT',
  IMAGE = 'image',
  DOCUMENT = 'document',
  AUDIO = 'audio',
  VIDEO = 'video',
  LOCATION = 'location',
  CONTACT = 'contact',
  STICKER = 'sticker',
}

@Entity('messages')
@Index(['tenantId', 'createdAt'])
@Index(['sessionId', 'createdAt'])
@Index(['direction', 'status'])
export class Message {
  @ApiProperty({ description: 'Unique identifier for the message' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Tenant ID this message belongs to' })
  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ApiProperty({ description: 'Session ID this message was sent/received through' })
  @Column({ type: 'uuid', name: 'session_id' })
  sessionId: string;

  @ApiProperty({
    description: 'Message direction (inbound or outbound)',
    enum: MessageDirection,
  })
  @Column({
    type: 'varchar',
  })
  direction: MessageDirection;

  @ApiProperty({
    description: 'Message type',
    enum: MessageType,
  })
  @Column({
    type: 'varchar',
    default: MessageType.TEXT,
  })
  type: MessageType;

  @ApiProperty({ description: 'Recipient phone number (with country code)' })
  @Column({ type: 'varchar', length: 20, name: 'to_msisdn' })
  toMsisdn: string;

  @ApiProperty({ description: 'Sender phone number (with country code)' })
  @Column({ type: 'varchar', length: 20, name: 'from_msisdn' })
  fromMsisdn: string;

  @ApiProperty({ description: 'Message body/content' })
  @Column({ type: 'text' })
  body: string;

  @ApiProperty({
    description: 'Message status',
    enum: MessageStatus,
  })
  @Column({
    type: 'varchar',
    default: MessageStatus.PENDING,
  })
  status: MessageStatus;

  @ApiProperty({ description: 'External message ID from WAHA/WhatsApp' })
  @Column({ type: 'varchar', length: 255, nullable: true, name: 'external_id' })
  externalId: string;

  @ApiProperty({ description: 'Raw message data from WAHA' })
  @Column({ type: 'text', nullable: true })
  raw: Record<string, any>;

  @ApiProperty({ description: 'Message metadata' })
  @Column({ type: 'text', nullable: true })
  metadata: Record<string, any>;

  @ApiProperty({ description: 'Error message if sending failed' })
  @Column({ type: 'text', nullable: true, name: 'error_message' })
  errorMessage: string;

  @ApiProperty({ description: 'Number of retry attempts' })
  @Column({ type: 'int', default: 0, name: 'retry_count' })
  retryCount: number;

  @ApiProperty({ description: 'When the message was created' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'When the message was last updated' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Tenant, (tenant) => tenant.messages)
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @ManyToOne(() => WahaSession, (session) => session.messages)
  @JoinColumn({ name: 'session_id' })
  session: WahaSession;

  // Virtual properties
  @ApiProperty({ description: 'Whether this is an inbound message' })
  get isInbound(): boolean {
    return this.direction === MessageDirection.IN;
  }

  @ApiProperty({ description: 'Whether this is an outbound message' })
  get isOutbound(): boolean {
    return this.direction === MessageDirection.OUT;
  }

  @ApiProperty({ description: 'Whether the message sending failed' })
  get hasFailed(): boolean {
    return this.status === MessageStatus.FAILED;
  }
}
