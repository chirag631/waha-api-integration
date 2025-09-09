import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  @Public()
  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({
    status: 200,
    description: 'API health status',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        message: { type: 'string', example: 'Multi-tenant Messaging API' },
        timestamp: { type: 'string', format: 'date-time' },
        version: { type: 'string', example: '1.0.0' },
        features: {
          type: 'array',
          items: { type: 'string' },
          example: [
            'Multi-tenant isolation',
            'JWT authentication',
            'RBAC (Role-based access control)',
            'WAHA integration',
            'Message tracking',
            'PostgreSQL/SQLite database'
          ]
        }
      }
    }
  })
  getHealth() {
    return {
      status: 'ok',
      message: 'Multi-tenant Messaging API',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      features: [
        'Multi-tenant isolation',
        'JWT authentication', 
        'RBAC (Role-based access control)',
        'WAHA integration',
        'Message tracking',
        'PostgreSQL/SQLite database'
      ]
    };
  }
}
