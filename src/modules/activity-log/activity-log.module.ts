import { Module } from '@nestjs/common';
import { DataBaseModule } from 'src/database';
import { GrpcModule } from '../../providers/grpc/grpc.module';
import { ActivityLogService } from './activity-log.service';

@Module({
    imports: [
        DataBaseModule,
        GrpcModule,
    ],
    providers: [ActivityLogService],
    exports: [ActivityLogService],
})
export class ActivityLogModule { }

