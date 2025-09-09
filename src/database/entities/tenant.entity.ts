// generated-with-ai
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from './user.entity';
import { WahaSession } from './waha-session.entity';
import { Message } from './message.entity';

@Entity('tenants')
export class Tenant {
  @ApiProperty({ description: 'Unique identifier for the tenant' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Tenant name' })
  @Column({ type: 'varchar', length: 255, unique: true })
  name: string;

  @ApiProperty({ description: 'Tenant status' })
  @Column({ type: 'varchar', length: 50, default: 'active' })
  status: string;

  @ApiProperty({ description: 'Tenant configuration as JSON' })
  @Column({ type: 'text', nullable: true })
  config: Record<string, any>;

  @ApiProperty({ description: 'When the tenant was created' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'When the tenant was last updated' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => User, (user) => user.tenant)
  users: User[];

  @OneToMany(() => WahaSession, (session) => session.tenant)
  wahaSessions: WahaSession[];

  @OneToMany(() => Message, (message) => message.tenant)
  messages: Message[];
}
