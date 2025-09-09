// generated-with-ai
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

describe('RBAC (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let adminToken: string;
  let managerToken: string;
  let agentToken: string;
  let auditorToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    dataSource = moduleFixture.get<DataSource>(DataSource);
    
    await app.init();

    // Login as different roles
    const adminResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'admin@demo.com',
        password: 'admin123',
      });
    adminToken = adminResponse.body.accessToken;

    const managerResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'manager@demo.com',
        password: 'manager123',
      });
    managerToken = managerResponse.body.accessToken;

    const agentResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'agent@demo.com',
        password: 'agent123',
      });
    agentToken = agentResponse.body.accessToken;

    const auditorResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'auditor@demo.com',
        password: 'auditor123',
      });
    auditorToken = auditorResponse.body.accessToken;
  });

  afterAll(async () => {
    await dataSource.destroy();
    await app.close();
  });

  describe('User management permissions', () => {
    it('should allow TENANT_ADMIN to create users', async () => {
      await request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          email: 'newuser@demo.com',
          firstName: 'New',
          lastName: 'User',
          password: 'password123',
          role: 'AGENT',
        })
        .expect(201);
    });

    it('should deny MANAGER from creating users', async () => {
      await request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          email: 'another@demo.com',
          firstName: 'Another',
          lastName: 'User',
          password: 'password123',
          role: 'AGENT',
        })
        .expect(403);
    });

    it('should deny AGENT from creating users', async () => {
      await request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({
          email: 'test@demo.com',
          firstName: 'Test',
          lastName: 'User',
          password: 'password123',
          role: 'AGENT',
        })
        .expect(403);
    });
  });

  describe('Session management permissions', () => {
    it('should allow TENANT_ADMIN to create sessions', async () => {
      await request(app.getHttpServer())
        .post('/api/waha/sessions')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'test-session',
          engine: 'WEBJS',
        })
        .expect(201);
    });

    it('should allow MANAGER to create sessions', async () => {
      await request(app.getHttpServer())
        .post('/api/waha/sessions')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          name: 'manager-session',
          engine: 'WEBJS',
        })
        .expect(201);
    });

    it('should deny AGENT from creating sessions', async () => {
      await request(app.getHttpServer())
        .post('/api/waha/sessions')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({
          name: 'agent-session',
          engine: 'WEBJS',
        })
        .expect(403);
    });

    it('should deny AUDITOR from creating sessions', async () => {
      await request(app.getHttpServer())
        .post('/api/waha/sessions')
        .set('Authorization', `Bearer ${auditorToken}`)
        .send({
          name: 'auditor-session',
          engine: 'WEBJS',
        })
        .expect(403);
    });
  });

  describe('Read permissions', () => {
    it('should allow all roles to read their own profile', async () => {
      const tokens = [adminToken, managerToken, agentToken, auditorToken];
      
      for (const token of tokens) {
        await request(app.getHttpServer())
          .get('/api/users/me')
          .set('Authorization', `Bearer ${token}`)
          .expect(200);
      }
    });

    it('should allow AUDITOR to read messages', async () => {
      await request(app.getHttpServer())
        .get('/api/messages')
        .set('Authorization', `Bearer ${auditorToken}`)
        .expect(200);
    });

    it('should allow AUDITOR to read sessions', async () => {
      await request(app.getHttpServer())
        .get('/api/waha/sessions')
        .set('Authorization', `Bearer ${auditorToken}`)
        .expect(200);
    });
  });
});
