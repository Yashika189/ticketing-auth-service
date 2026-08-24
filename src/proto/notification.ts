import { Metadata } from '@grpc/grpc-js';
import { Observable } from 'rxjs';
import { addMethods } from 'src/utils/grpc.utils';

export const protoBufPackage = 'clearlink.notification';

export interface SendEmailRequest {
  recipientEmail?: string;
  recipient_email?: string;
  templateType?: string;
  template_type?: string;
  templateData?: Record<string, string>;
  template_data?: Record<string, string>;
  createdBy?: string;
}

export interface SendEmailResponse {
  success: boolean;
  message: string;
  emailLogId?: string;
  email_log_id?: string;
}

export interface GetEmailStatusRequest {
  emailLogId?: string;
  email_log_id?: string;
}

export interface GetEmailStatusResponse {
  status: string;
  errorMessage?: string;
  error_message?: string;
  sentAt?: string;
  sent_at?: string;
}

export interface SendSmsRequest {
  recipientPhone?: string;
  recipient_phone?: string;
  message: string;
}

export interface SendSmsResponse {
  success: boolean;
  message: string;
  successId?: string;
  success_id?: string;
}

export interface SendBulkNotificationRequest {
  userIds?: string[];
  user_ids?: string[];
  userType?: string;
  user_type?: string;
  title?: string;
  body?: string;
  data?: Record<string, string>;
  createdBy?: string;
  type?: string[];
}

export interface SendBulkNotificationResponse {
  success: boolean;
  message: string;
  pushLogId?: string;
  push_log_id?: string;
  successCount?: number;
  success_count?: number;
  failureCount?: number;
  failure_count?: number;
  failedUserIds?: string[];
  failed_user_ids?: string[];
}

export const NOTIFICATION_PACKAGE_NAME = 'clearlink.notification';

export interface NotificationServiceClient {
  SendEmail(request: SendEmailRequest, metadata?: Metadata): Observable<SendEmailResponse>;
  GetEmailStatus(request: GetEmailStatusRequest, metadata?: Metadata): Observable<GetEmailStatusResponse>;
  SendSms(request: SendSmsRequest, metadata?: Metadata): Observable<SendSmsResponse>;
  SendBulkNotification(
    request: SendBulkNotificationRequest,
    metadata?: Metadata,
  ): Observable<SendBulkNotificationResponse>;
}

export function NotificationServiceControllerMethods() {
  const grpcMethods: string[] = Object.keys({} as NotificationServiceClient);
  return addMethods('NotificationService', grpcMethods);
}

export const NOTIFICATION_SERVICE_NAME = 'NotificationService';
