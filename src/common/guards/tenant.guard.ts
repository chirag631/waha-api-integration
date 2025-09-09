// generated-with-ai
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    if (!user.tenantId) {
      throw new ForbiddenException('User has no tenant association');
    }

    // Check if the request contains tenant-specific parameters
    const params = request.params;
    const body = request.body;
    const query = request.query;

    // If there's a tenantId in params, ensure it matches the user's tenant
    if (params.tenantId && params.tenantId !== user.tenantId) {
      throw new ForbiddenException('Access denied to this tenant resource');
    }

    // If there's a tenantId in body, ensure it matches the user's tenant
    if (body.tenantId && body.tenantId !== user.tenantId) {
      throw new BadRequestException('Invalid tenant ID in request body');
    }

    // If there's a tenantId in query, ensure it matches the user's tenant
    if (query.tenantId && query.tenantId !== user.tenantId) {
      throw new BadRequestException('Invalid tenant ID in query parameters');
    }

    // Add tenant context to request for use in services
    request.tenantId = user.tenantId;

    return true;
  }
}
