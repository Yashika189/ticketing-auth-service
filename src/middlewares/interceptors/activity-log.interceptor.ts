import {
    CallHandler,
    ExecutionContext,
    Injectable,
    NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ActivityLogService } from 'src/modules/activity-log/activity-log.service';

@Injectable()
export class ActivityLogInterceptor implements NestInterceptor {
    constructor(private readonly activityLogService: ActivityLogService) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || !user.id) {
            return next.handle();
        }

        const endpoint = request.url.split('?')[0];
        const method = request.method;
        const ip = request.ip || request.headers['x-forwarded-for'] || request.connection.remoteAddress;

        return next.handle().pipe(
            tap(() => {
                this.activityLogService.logActivity({
                    adminId: user.id,
                    adminName: user.fullName || user.email,
                    role: user.role?.name || 'Unknown',
                    email: user.email,
                    endpoint,
                    method,
                    ip,
                    actionDescription: this.generateInterceptorDescription(endpoint, method),
                }).catch(err => {
                    console.error('Failed to log activity:', err);
                });
            })
        );
    }

    private generateInterceptorDescription(endpoint: string, method: string): string {
        const methodDescriptions: { [key: string]: string } = {
            'GET': 'Accessed',
            'POST': 'Created',
            'PUT': 'Updated',
            'PATCH': 'Modified',
            'DELETE': 'Deleted',
        };

        const methodDesc = methodDescriptions[method.toUpperCase()] || 'Performed action';
        const cleanEndpoint = endpoint.replace(/\/\d+/g, '/:id').replace(/^\/api\/v\d+\//, '');
        const resource = cleanEndpoint.split('/').pop() || 'resource';

        return `${methodDesc} ${resource} via ${method} ${endpoint}`;
    }
}

