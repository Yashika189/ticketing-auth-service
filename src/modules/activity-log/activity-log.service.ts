import { Injectable, Logger } from '@nestjs/common';
import { lastValueFrom } from 'rxjs';
import { PermissionEndpointRepository, PermissionRepository } from 'src/database/repositories';
import { GrpcService } from '../../providers/grpc/grpc.service';
import { API_PATTERNS } from './activity-log.constant';

@Injectable()
export class ActivityLogService {
    private readonly logger = new Logger(ActivityLogService.name);

    constructor(
        private readonly grpcService: GrpcService,
        private readonly permissionEndpointRepository: PermissionEndpointRepository,
        private readonly permissionRepository: PermissionRepository,
    ) { }

    async logActivity(data: {
        adminId: string;
        adminName: string;
        role: string;
        email: string;
        endpoint: string;
        method: string;
        ip: string;
        actionDescription?: string;
    }) {
        try {
            const normalizedEndpoint = this.normalizeEndpoint(data.endpoint);
            let permissionEndpoint = await this.permissionEndpointRepository.findByEndpointAndMethod(
                normalizedEndpoint,
                data.method
            );

            if (!permissionEndpoint) {
                const actionDescription = this.generateActionDescription(normalizedEndpoint, data.method, data.actionDescription);
                const { module, action } = this.inferModuleAndAction(normalizedEndpoint, data.method);

                const permission = await this.permissionRepository.findByModuleAndAction(module, action);

                if (permission) {
                    permissionEndpoint = await this.permissionEndpointRepository.create({
                        endpoint: normalizedEndpoint,
                        method: data.method,
                        module: permission.module,
                        action: permission.action,
                        permissionId: permission._id,
                        actionDescription: actionDescription,
                    });
                } else {
                    this.logger.warn(`No permission found for module: ${module}, action: ${action}`);
                    permissionEndpoint = await this.permissionEndpointRepository.create({
                        endpoint: normalizedEndpoint,
                        method: data.method,
                        module: module,
                        action: action,
                        permissionId: null,
                        actionDescription: actionDescription,
                    });
                }
            }

            const activityLog = {
                adminId: data.adminId,
                adminName: data.adminName,
                role: data.role,
                email: data.email,
                endpoint: data.endpoint,
                method: data.method,
                module: permissionEndpoint.module,
                actionTaken: permissionEndpoint.action,
                actionDescription: permissionEndpoint.actionDescription,
                ip: data.ip,
            };

            const result = await lastValueFrom(
                this.grpcService.adminService.createActivityLog(activityLog)
            );

            if (!result.success) {
                this.logger.error(`Failed to create activity log: ${result.message}`);
            }
        } catch (error) {
            this.logger.error('Error logging activity:', error);
        }
    }

    private normalizeEndpoint(endpoint: string): string {
        return endpoint.replace(/\/\d+/g, '/:id');
    }

    private inferModuleAndAction(endpoint: string, method: string): { module: string; action: string } {
        const normalizedEndpoint = this.normalizeEndpoint(endpoint);
        const parts = normalizedEndpoint.split('/').filter(p => p && p !== 'api' && !p.startsWith('v'));

        // Extract module from endpoint
        const module = this.extractModule(parts);

        // Extract action from endpoint and method
        const action = this.extractAction(normalizedEndpoint, method, parts);

        return { module, action };
    }

    private extractModule(parts: string[]): string {
        if (parts.length === 0) return 'general';

        // Try to find module from path parts
        for (const part of parts) {
            const cleanPart = part.toLowerCase().replace(/[^a-z]/g, '');
            if (API_PATTERNS.MODULE_PATTERNS[cleanPart]) {
                return API_PATTERNS.MODULE_PATTERNS[cleanPart];
            }
        }

        // Fallback to first part
        const firstPart = parts[0].toLowerCase().replace(/[^a-z]/g, '');
        return API_PATTERNS.MODULE_PATTERNS[firstPart] || firstPart;
    }

    private extractAction(endpoint: string, method: string, parts: string[]): string {
        // Check for special actions first
        for (const [pattern, action] of Object.entries(API_PATTERNS.SPECIAL_ACTIONS)) {
            if (endpoint.includes(pattern)) {
                return action;
            }
        }

        // Check endpoint patterns
        for (const [patternName, pattern] of Object.entries(API_PATTERNS.ENDPOINT_PATTERNS)) {
            if (pattern.test(endpoint)) {
                switch (patternName) {
                    case 'CREATE':
                        return 'add';
                    case 'LIST':
                        return 'view_list';
                    case 'DETAILS':
                        return 'view_details';
                    case 'UPDATE':
                        return 'edit';
                    case 'DELETE':
                        return 'delete';
                    case 'STATUS':
                        return 'change_status';
                    case 'ACTIVATE':
                        return endpoint.includes('inactivate') || endpoint.includes('block') ? 'inactivate' : 'activate';
                    case 'BULK_UPLOAD':
                        return 'bulk_upload';
                    case 'BULK_DELETE':
                        return 'bulk_delete';
                    case 'EXPORT':
                        return 'export';
                    case 'IMPORT':
                        return 'import';
                    case 'SEARCH':
                        return 'search';
                    case 'SYNC':
                        return 'sync';
                    case 'AUTH':
                        return this.getAuthAction(endpoint);
                    case 'MEDIA':
                        return 'manage_media';
                    default:
                        return API_PATTERNS.METHOD_ACTIONS[method] || 'view';
                }
            }
        }

        // Fallback to method-based action
        return API_PATTERNS.METHOD_ACTIONS[method] || 'view';
    }

    private getAuthAction(endpoint: string): string {
        if (endpoint.includes('login')) return 'login';
        if (endpoint.includes('logout')) return 'logout';
        if (endpoint.includes('forgot-password')) return 'forgot_password';
        if (endpoint.includes('reset-password')) return 'reset_password';
        if (endpoint.includes('verify-otp')) return 'verify_otp';
        if (endpoint.includes('resend-otp')) return 'resend_otp';
        if (endpoint.includes('change-password')) return 'change_password';
        if (endpoint.includes('profile')) return endpoint.includes('update') ? 'update_profile' : 'view_profile';
        return 'authenticate';
    }

    private getActionFromMethod(method: string): string {
        const methodMap: { [key: string]: string } = {
            'GET': 'view',
            'POST': 'add',
            'PUT': 'edit',
            'PATCH': 'edit',
            'DELETE': 'delete',
        };

        return methodMap[method.toUpperCase()] || 'view';
    }

    private generateActionDescription(endpoint: string, method: string, action: string): string {
        // Get resource name from endpoint
        const resource = this.extractResourceName(endpoint);

        // Use predefined action descriptions if available
        if (API_PATTERNS.ACTION_DESCRIPTIONS[action]) {
            return API_PATTERNS.ACTION_DESCRIPTIONS[action].replace('{resource}', resource);
        }

        // Fallback to method-based descriptions
        const methodDescriptions: { [key: string]: string } = {
            'GET': 'Viewed',
            'POST': 'Created',
            'PUT': 'Updated',
            'PATCH': 'Modified',
            'DELETE': 'Deleted',
        };

        const actionDescriptions: { [key: string]: string } = {
            'view': 'Viewed',
            'add': 'Added',
            'edit': 'Edited',
            'delete': 'Deleted',
            'activate': 'Activated',
            'inactivate': 'Deactivated',
            'bulk_upload': 'Bulk uploaded',
            'bulk_delete': 'Bulk deleted',
            'export': 'Exported',
            'import': 'Imported',
            'sync': 'Synchronized',
            'process': 'Processed',
            'retry': 'Retried',
            'search': 'Searched',
            'login': 'Logged in',
            'logout': 'Logged out',
            'forgot_password': 'Requested password reset',
            'reset_password': 'Reset password',
            'change_password': 'Changed password',
            'view_profile': 'Viewed profile',
            'update_profile': 'Updated profile'
        };

        const methodDesc = methodDescriptions[method.toUpperCase()] || 'Accessed';
        const actionDesc = actionDescriptions[action] || methodDesc;

        return `${actionDesc} ${resource}`; //via ${method} ${endpoint}`;
    }

    private extractResourceName(endpoint: string): string {
        if (endpoint.includes('?')) endpoint = endpoint.split('?')[0];
        const cleanEndpoint = endpoint.replace(/\/\d+/g, '/:id').replace(/^\/api\/v\d+\//, '');
        let parts = cleanEndpoint.split('/').filter(p => p && p !== 'api' && !p.startsWith('v'));

        if (parts.length === 0) return 'resource';

        parts = parts.filter(p => !p.startsWith(':'));

        // Get the last meaningful part
        const lastPart = parts[parts.length - 1];

        // Handle special cases
        if (lastPart === 'list' || lastPart === 'for-dropdown') {
            return parts[parts.length - 2] || 'resource';
        }

        // Clean up the resource name
        return this.formatResourceName(lastPart);
    }

    private formatResourceName(name: string): string {
        if (!name) return 'resource';

        // Handle hyphen-separated words (kebab-case)
        if (name.includes('-')) {
            return name.replace(/-/g, ' ').toLowerCase();
        }

        // Handle camelCase and PascalCase
        if (/[a-z][A-Z]/.test(name)) {
            return name
                .replace(/([a-z])([A-Z])/g, '$1 $2')
                .toLowerCase();
        }

        // Handle snake_case
        if (name.includes('_')) {
            return name.replace(/_/g, ' ').toLowerCase();
        }

        // Default: return as lowercase
        return name.toLowerCase();
    }

    public addModulePattern(moduleName: string, patterns: string[]): void {
        patterns.forEach(pattern => {
            API_PATTERNS.MODULE_PATTERNS[pattern.toLowerCase()] = moduleName;
        });
        this.logger.log(`Added module pattern for ${moduleName}: ${patterns.join(', ')}`);
    }


    public addActionPattern(endpointPattern: string, action: string, description?: string): void {
        API_PATTERNS.SPECIAL_ACTIONS[endpointPattern] = action;
        if (description) {
            API_PATTERNS.ACTION_DESCRIPTIONS[action] = description;
        }
        this.logger.log(`Added action pattern: ${endpointPattern} -> ${action}`);
    }

    public getModulePatterns(): Record<string, string> {
        return API_PATTERNS.MODULE_PATTERNS;
    }


    public getActionPatterns(): Record<string, string> {
        return API_PATTERNS.SPECIAL_ACTIONS;
    }
}

