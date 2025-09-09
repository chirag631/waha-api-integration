// generated-with-ai
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';
import { WahaClientService } from '../src/waha/waha-client.service';
import { ConfigService } from '@nestjs/config';

describe('Messaging (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let adminToken: string;
  let agentToken: string;
  let wahaClientService: WahaClientService;
  let configService: ConfigService;
  let sessionId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    dataSource = moduleFixture.get<DataSource>(DataSource);
    wahaClientService = moduleFixture.get<WahaClientService>(WahaClientService);
    configService = moduleFixture.get<ConfigService>(ConfigService);
    
    await app.init();

    // Login as admin and agent
    const adminResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'admin@demo.com',
        password: 'admin123',
      });
    adminToken = adminResponse.body.accessToken;

    const agentResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'agent@demo.com',
        password: 'agent123',
      });
    agentToken = agentResponse.body.accessToken;

    // Mock WAHA client
    jest.spyOn(wahaClientService, 'createSession').mockResolvedValue({
      name: 'messaging-session',
      status: 'STOPPED',
      engine: 'WEBJS',
      config: {}
    });

    jest.spyOn(wahaClientService, 'startSession').mockResolvedValue({
      name: 'messaging-session',
      status: 'WORKING',
      engine: 'WEBJS'
    });

    jest.spyOn(wahaClientService, 'sendMessage').mockResolvedValue({
      id: 'msg-123',
      timestamp: Date.now(),
      from: 'messaging-session',
      to: '1234567890@c.us',
      body: 'Test message',
      fromMe: true,
      hasMedia: false
    });

    // Create a session for testing
    const sessionResponse = await request(app.getHttpServer())
      .post('/api/waha/sessions')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'messaging-session',
        engine: 'WEBJS',
      });
    sessionId = sessionResponse.body.id;

    // Start the session
    await request(app.getHttpServer())
      .post(`/api/waha/sessions/${sessionId}/start`)
      .set('Authorization', `Bearer ${adminToken}`);
  });

  afterAll(async () => {
    await dataSource.destroy();
    await app.close();
  });

  describe('/messages/send (POST)', () => {
    it('should send a message successfully', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/messages/send')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({
          sessionId,
          to: '1234567890',
          text: 'Hello, this is a test message!',
          metadata: { campaign: 'test' }
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('direction', 'out');
      expect(response.body).toHaveProperty('body', 'Hello, this is a test message!');
      expect(response.body).toHaveProperty('status', 'SENT');
    });

    it('should reject message with invalid session', async () => {
      await request(app.getHttpServer())
        .post('/api/messages/send')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({
          sessionId: 'invalid-session-id',
          to: '1234567890',
          text: 'This should fail',
        })
        .expect(404);
    });

    it('should validate message payload', async () => {
      await request(app.getHttpServer())
        .post('/api/messages/send')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({
          sessionId,
          // Missing 'to' field
          text: 'This should fail validation',
        })
        .expect(400);
    });

    it('should handle WAHA service failure gracefully', async () => {
      jest.spyOn(wahaClientService, 'sendMessage').mockRejectedValueOnce(new Error('WAHA service error'));

      await request(app.getHttpServer())
        .post('/api/messages/send')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({
          sessionId,
          to: '1234567890',
          text: 'This message will fail to send',
        })
        .expect(400);
    });
  });

  describe('/messages (GET)', () => {
    it('should retrieve messages for tenant', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/messages')
        .set('Authorization', `Bearer ${agentToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('meta');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should filter messages by session', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/messages?sessionId=${sessionId}`)
        .set('Authorization', `Bearer ${agentToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      response.body.data.forEach((message: any) => {
        expect(message.sessionId).toBe(sessionId);
      });
    });

    it('should filter messages by direction', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/messages?direction=out')
        .set('Authorization', `Bearer ${agentToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      response.body.data.forEach((message: any) => {
        expect(message.direction).toBe('out');
      });
    });

    it('should support pagination', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/messages?page=1&limit=5')
        .set('Authorization', `Bearer ${agentToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('meta');
      expect(response.body.meta).toHaveProperty('page', 1);
      expect(response.body.meta).toHaveProperty('limit', 5);
    });
  });

  describe('/messages/webhook (POST)', () => {
    it('should process webhook with valid secret', async () => {
      const webhookSecret = configService.get('WEBHOOK_SECRET');
      
      const response = await request(app.getHttpServer())
        .post('/api/messages/webhook')
        .set('X-Webhook-Secret', webhookSecret)
        .send({
          event: 'message',
          session: 'messaging-session',
          payload: {
            id: 'incoming-msg-123',
            timestamp: Date.now(),
            from: '1234567890@c.us',
            fromMe: false,
            to: 'messaging-session@c.us',
            body: 'Hello from WhatsApp!',
            hasMedia: false,
            type: 'text'
          }
        })
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
    });

    it('should reject webhook with invalid secret', async () => {
      await request(app.getHttpServer())
        .post('/api/messages/webhook')
        .set('X-Webhook-Secret', 'invalid-secret')
        .send({
          event: 'message',
          session: 'messaging-session',
          payload: {
            id: 'incoming-msg-123',
            from: '1234567890@c.us',
            body: 'This should be rejected',
          }
        })
        .expect(401);
    });

    it('should reject webhook without secret header', async () => {
      await request(app.getHttpServer())
        .post('/api/messages/webhook')
        .send({
          event: 'message',
          session: 'messaging-session',
          payload: {
            id: 'incoming-msg-123',
            from: '1234567890@c.us',
            body: 'This should be rejected',
          }
        })
        .expect(401);
    });
  });

  describe('Message retrieval by ID', () => {
    let messageId: string;

    beforeAll(async () => {
      // Send a message to get an ID
      const response = await request(app.getHttpServer())
        .post('/api/messages/send')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({
          sessionId,
          to: '1234567890',
          text: 'Message for ID test',
        });
      messageId = response.body.id;
    });

    it('should retrieve message by ID', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/messages/${messageId}`)
        .set('Authorization', `Bearer ${agentToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', messageId);
      expect(response.body).toHaveProperty('body', 'Message for ID test');
    });

    it('should return 404 for non-existent message', async () => {
      await request(app.getHttpServer())
        .get('/api/messages/non-existent-id')
        .set('Authorization', `Bearer ${agentToken}`)
        .expect(404);
    });
  });
});
