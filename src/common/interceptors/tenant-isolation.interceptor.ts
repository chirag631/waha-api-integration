// generated-with-ai
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class TenantIsolationInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (user && user.tenantId) {
      // Add tenant context to the request for use in services
      request.tenantContext = {
        tenantId: user.tenantId,
        userId: user.id,
        userRole: user.role,
      };
    }

    return next.handle();
  }
}
