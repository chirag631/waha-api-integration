// generated-with-ai
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';
import { WahaClientService } from '../src/waha/waha-client.service';

describe('WAHA Integration (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let adminToken: string;
  let wahaClientService: WahaClientService;

  // Mock WAHA responses
  const mockWahaResponses = {
    health: {
      status: 'ok',
      message: 'WAHA service is running',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    },
    createSession: {
      name: 'test-session',
      status: 'STOPPED',
      engine: 'WEBJS',
      config: {}
    },
    startSession: {
      name: 'test-session',
      status: 'SCAN_QR_CODE',
      engine: 'WEBJS'
    },
    sendMessage: {
      id: 'msg-123',
      timestamp: Date.now(),
      from: 'test-session',
      to: '1234567890@c.us',
      body: 'Test message',
      fromMe: true,
      hasMedia: false
    }
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    dataSource = moduleFixture.get<DataSource>(DataSource);
    wahaClientService = moduleFixture.get<WahaClientService>(WahaClientService);
    
    await app.init();

    // Login as admin
    const adminResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'admin@demo.com',
        password: 'admin123',
      });
    adminToken = adminResponse.body.accessToken;

    // Mock WAHA client methods
    jest.spyOn(wahaClientService, 'healthCheck').mockResolvedValue(mockWahaResponses.health);
    jest.spyOn(wahaClientService, 'createSession').mockResolvedValue(mockWahaResponses.createSession);
    jest.spyOn(wahaClientService, 'startSession').mockResolvedValue(mockWahaResponses.startSession);
    jest.spyOn(wahaClientService, 'sendMessage').mockResolvedValue(mockWahaResponses.sendMessage);
  });

  afterAll(async () => {
    await dataSource.destroy();
    await app.close();
  });

  describe('/waha/health (GET)', () => {
    it('should return WAHA health status', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/waha/health')
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('waha');
    });
  });

  describe('Session lifecycle', () => {
    let sessionId: string;

    it('should create a new WAHA session', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/waha/sessions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'test-session-e2e',
          engine: 'WEBJS',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('name', 'test-session-e2e');
      expect(response.body).toHaveProperty('status', 'STOPPED');
      sessionId = response.body.id;
    });

    it('should start the session', async () => {
      const response = await request(app.getHttpServer())
        .post(`/api/waha/sessions/${sessionId}/start`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'SCAN_QR_CODE');
    });

    it('should get session details', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/waha/sessions/${sessionId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', sessionId);
      expect(response.body).toHaveProperty('name', 'test-session-e2e');
    });

    it('should list all sessions', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/waha/sessions')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should stop the session', async () => {
      jest.spyOn(wahaClientService, 'stopSession').mockResolvedValue({
        name: 'test-session',
        status: 'STOPPED',
        engine: 'WEBJS'
      });

      const response = await request(app.getHttpServer())
        .post(`/api/waha/sessions/${sessionId}/stop`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'STOPPED');
    });

    it('should delete the session', async () => {
      jest.spyOn(wahaClientService, 'deleteSession').mockResolvedValue(undefined);

      await request(app.getHttpServer())
        .delete(`/api/waha/sessions/${sessionId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(204);
    });
  });

  describe('Error handling', () => {
    it('should handle WAHA service unavailable', async () => {
      jest.spyOn(wahaClientService, 'createSession').mockRejectedValue(new Error('WAHA service unavailable'));

      const response = await request(app.getHttpServer())
        .post('/api/waha/sessions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'failing-session',
          engine: 'WEBJS',
        })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should prevent duplicate session names', async () => {
      // First create a session
      await request(app.getHttpServer())
        .post('/api/waha/sessions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'duplicate-session',
          engine: 'WEBJS',
        })
        .expect(201);

      // Try to create another with the same name
      await request(app.getHttpServer())
        .post('/api/waha/sessions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'duplicate-session',
          engine: 'WEBJS',
        })
        .expect(409);
    });
  });
});
