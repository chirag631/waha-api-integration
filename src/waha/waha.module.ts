// generated-with-ai
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { WahaService } from './waha.service';
import { WahaController } from './waha.controller';
import { WahaClientService } from './waha-client.service';
import { WahaSession } from '../database/entities';

@Module({
  imports: [
    TypeOrmModule.forFeature([WahaSession]),
    HttpModule.register({
      timeout: 30000,
      maxRedirects: 5,
    }),
  ],
  providers: [WahaService, WahaClientService],
  controllers: [WahaController],
  exports: [WahaService, WahaClientService],
})
export class WahaModule {}
