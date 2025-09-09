// generated-with-ai
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { Message, WahaSession } from '../database/entities';
import { WahaModule } from '../waha/waha.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Message, WahaSession]),
    WahaModule,
  ],
  providers: [MessagesService],
  controllers: [MessagesController],
  exports: [MessagesService],
})
export class MessagesModule {}
