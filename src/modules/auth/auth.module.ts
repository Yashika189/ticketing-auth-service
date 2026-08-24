import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { DataBaseModule } from 'src/database';
import { GrpcModule } from 'src/providers/grpc/grpc.module';
import { RedisModule } from 'src/providers/redis/redis.module';
import { AWSServices } from 'src/utils/aws.utils';
import { ActivityLogService } from '../activity-log/activity-log.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AdminSessionService } from './services';
import { AdminService } from './services/admin.service';
import { UserSessionService } from './services/user-session.service';
import { BasicStrategy } from './strategies/basic.strategies';
import { JwtStrategy } from './strategies/jwt.strategies';

@Module({
  imports: [
    DataBaseModule,
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const jwtSecret = configService.get<string>('JWT_PASS')?.trim();
        if (!jwtSecret) {
          throw new Error(
            'JWT_PASS is required for JWT signing and verification (symmetric HS256).',
          );
        }
        return {
          secret: jwtSecret,
          signOptions: {
            algorithm: 'HS256' as const,
          },
        };
      },
    }),
    RedisModule,
    GrpcModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    BasicStrategy,
    AdminService,
    AdminSessionService,
    UserSessionService,
    AWSServices,
    ActivityLogService,
  ],
  exports: [AuthService],
})
export class AuthModule { }
