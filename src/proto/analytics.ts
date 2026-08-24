import { Metadata } from "@grpc/grpc-js";
import { Observable } from "rxjs";

export const protoBufPackage = "clearlink.analytics";

export interface RecordEventRequest {
  event_name: string;
  actor_id?: string;
  properties?: Record<string, string>;
}

export interface RecordEventResponse {
  success: boolean;
  event_id: string;
  message: string;
}

export const ANALYTICS_PACKAGE_NAME = "clearlink.analytics";

export interface AnalyticsServiceClient {
  RecordEvent(
    request: RecordEventRequest,
    metadata?: Metadata
  ): Observable<RecordEventResponse>;
}

export const ANALYTICS_SERVICE_NAME = "AnalyticsService";
