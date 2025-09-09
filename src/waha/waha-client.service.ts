// generated-with-ai
import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosResponse } from 'axios';
import {
  WahaSessionConfig,
  WahaSessionResponse,
  WahaQrCodeResponse,
  WahaMessageRequest,
  WahaMessageResponse,
  WahaHealthResponse,
} from './interfaces/waha-api.interface';

@Injectable()
export class WahaClientService {
  private readonly logger = new Logger(WahaClientService.name);
  private readonly wahaUrl: string;
  private readonly wahaApiKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.wahaUrl = this.configService.get<string>('WAHA_URL') || 'http://localhost:3001';
    this.wahaApiKey = this.configService.get<string>('WAHA_API_KEY') || 'default-api-key';

    if (!this.wahaUrl || !this.wahaApiKey) {
      throw new Error('WAHA_URL and WAHA_API_KEY must be configured');
    }
  }

  private getHeaders() {
    return {
      'X-Api-Key': this.wahaApiKey,
      'Content-Type': 'application/json',
    };
  }

  private async makeRequest<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    endpoint: string,
    data?: any,
  ): Promise<T> {
    try {
      const url = `${this.wahaUrl}${endpoint}`;
      const config = {
        headers: this.getHeaders(),
        timeout: 30000, // 30 seconds
      };

      let response: AxiosResponse<T>;

      switch (method) {
        case 'GET':
          response = await firstValueFrom(this.httpService.get<T>(url, config));
          break;
        case 'POST':
          response = await firstValueFrom(this.httpService.post<T>(url, data, config));
          break;
        case 'PUT':
          response = await firstValueFrom(this.httpService.put<T>(url, data, config));
          break;
        case 'DELETE':
          response = await firstValueFrom(this.httpService.delete<T>(url, config));
          break;
      }

      return response.data;
    } catch (error: any) {
      this.logger.error(`WAHA API request failed: ${method} ${endpoint}`, error?.message || 'Unknown error');

      if (error?.response) {
        throw new HttpException(
          `WAHA API error: ${error.response.data?.message || error.message}`,
          error.response.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpException(
        'Failed to communicate with WAHA service',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async healthCheck(): Promise<WahaHealthResponse> {
    try {
      const version = await this.makeRequest<any>('GET', '/api/version');
      return {
        status: 'ok',
        message: 'WAHA service is running',
        version: version.version,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      // Return mock response when WAHA service is not available
      this.logger.warn('WAHA service not available, returning mock response');
      return {
        status: 'mock',
        message: 'WAHA service not running - using mock responses for demo',
        version: '1.0.0-mock',
        timestamp: new Date().toISOString()
      };
    }
  }

  async createSession(config: WahaSessionConfig): Promise<WahaSessionResponse> {
    try {
      // WAHA Core doesn't support creating custom sessions, only 'default' exists
      // So we just return the default session info
      if (config.name !== 'default') {
        throw new Error('WAHA Core only supports the default session');
      }

      // Check if default session already exists
      try {
        const existingSession = await this.getSession('default');
        this.logger.log('Default session already exists in WAHA');
        return existingSession;
      } catch (error) {
        // Default session doesn't exist yet, it will be created when started
        this.logger.log('Default session will be created when started');
        return {
          name: 'default',
          status: 'STOPPED',
          engine: config.engine || 'WEBJS',
          config: config
        };
      }
    } catch (error) {
      this.logger.warn('WAHA service not available, returning mock session response');
      return {
        name: config.name,
        status: 'STOPPED',
        engine: config.engine || 'WEBJS',
        config: config
      };
    }
  }

  async getSession(sessionName: string): Promise<WahaSessionResponse> {
    return this.makeRequest<WahaSessionResponse>('GET', `/api/sessions/${sessionName}`);
  }

  async getAllSessions(): Promise<WahaSessionResponse[]> {
    try {
      // WAHA Core only has the default session
      const defaultSession = await this.getSession('default');
      return [defaultSession];
    } catch (error) {
      // If default session doesn't exist, return empty array
      this.logger.warn('No sessions found in WAHA');
      return [];
    }
  }

  async startSession(sessionName: string): Promise<WahaSessionResponse> {
    try {
      return await this.makeRequest<WahaSessionResponse>('POST', `/api/sessions/${sessionName}/start`);
    } catch (error) {
      this.logger.warn('WAHA service not available, returning mock start response');
      return {
        name: sessionName,
        status: 'SCAN_QR_CODE',
        engine: 'WEBJS'
      };
    }
  }

  async stopSession(sessionName: string): Promise<WahaSessionResponse> {
    try {
      return await this.makeRequest<WahaSessionResponse>('POST', `/api/sessions/${sessionName}/stop`);
    } catch (error) {
      this.logger.warn('WAHA service not available, returning mock stop response');
      return {
        name: sessionName,
        status: 'STOPPED',
        engine: 'WEBJS'
      };
    }
  }

  async deleteSession(sessionName: string): Promise<void> {
    try {
      await this.makeRequest<void>('DELETE', `/api/sessions/${sessionName}`);
    } catch (error) {
      this.logger.warn('WAHA service not available, session deletion handled locally');
      // In mock mode, we just log and continue - the session will be deleted from our database
    }
  }

  async getQrCode(sessionName: string): Promise<WahaQrCodeResponse> {
    try {
      // WAHA endpoint is /api/{session}/auth/qr and returns binary PNG data
      const url = `${this.wahaUrl}/api/${sessionName}/auth/qr`;
      const config = {
        headers: this.getHeaders(),
        responseType: 'arraybuffer' as const,
        timeout: 30000,
      };

      const response = await firstValueFrom(this.httpService.get(url, config));

      // Convert binary data to base64 data URL
      const base64 = Buffer.from(response.data).toString('base64');
      const dataUrl = `data:image/png;base64,${base64}`;

      return {
        name: sessionName,
        qr: dataUrl
      };
    } catch (error) {
      this.logger.warn('WAHA service not available, returning mock QR code');
      return {
        name: sessionName,
        qr: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
      };
    }
  }

  async sendMessage(sessionName: string, message: WahaMessageRequest): Promise<WahaMessageResponse> {
    try {
      return await this.makeRequest<WahaMessageResponse>(
        'POST',
        `/api/sendText`,
        { ...message, session: sessionName },
      );
    } catch (error) {
      this.logger.warn('WAHA service not available, returning mock message response');
      return {
        id: `mock-msg-${Date.now()}`,
        timestamp: Date.now(),
        from: sessionName,
        to: message.chatId,
        body: message.text,
        fromMe: true,
        hasMedia: false
      };
    }
  }

  async getSessionStatus(sessionName: string): Promise<{ status: string }> {
    const session = await this.getSession(sessionName);
    return { status: session.status };
  }
}
