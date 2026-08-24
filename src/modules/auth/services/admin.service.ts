import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { randomBytes } from 'crypto';
import * as fs from 'fs';
import { lastValueFrom } from 'rxjs';
import { ERROR, STATUS, SUCCESS, TOKEN_TYPE } from 'src/common/constants';
import { ActivityLogService } from 'src/modules/activity-log/activity-log.service';
import { GrpcService } from 'src/providers/grpc/grpc.service';
import { AdminServiceClient } from 'src/proto/admin';
import { buildTokenData, buildTokenPayload } from 'src/utils';
import { AdminSessionService } from '.';



@Injectable()
export class AdminService {
  private secretKey;
  private adminGrpcClient: AdminServiceClient;

  constructor(
    private jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly adminSessionService: AdminSessionService,
    private readonly activityLogService: ActivityLogService,
    private readonly grpcService: GrpcService,
  ) {
    // this.secretKey = fs.readFileSync(configService.get<string>('JWT_PUBLIC_KEY')).toString();
     this.secretKey = configService.get<string>('JWT_PUBLIC_KEY');
    this.adminGrpcClient = this.grpcService.adminService;
  }

  async getAdmin(id: string) {
    console.log("[AdminService.getAdmin] calling admin gRPC findById with id:", { id });
    return lastValueFrom(this.adminGrpcClient.findById({ id }))
  }

  async isEmailExist(email: string) {
    return lastValueFrom(this.adminGrpcClient.isEmailExist({ email }))
  }

  async verifyToken(payload: any, originalRequest: any) {
    try {
      if (payload.type === TOKEN_TYPE.FORGOT_EMAIL || payload.type === TOKEN_TYPE.OTP_VERIFY) {
        const adminDetails = await this.getAdmin(payload.sub);

        if (adminDetails) {
          let email = adminDetails.email;
          let fullName = adminDetails.fullName;
          let phoneNo = null;

          // this.logActivity(originalRequest, adminDetails);

          return { ...payload, isValid: true, email, fullName, phoneNo };
        } else {
          return Promise.reject(ERROR.INVALID_TOKEN);
        }
      }

      const adminSession = await this.adminSessionService.getSession({ userId: payload.sub, deviceId: payload.deviceId, userType: payload.userType });

      console.log(JSON.stringify(adminSession, undefined, 2), "adminSession");

      const adminDetails = await this.getAdmin(payload.sub);

      console.log(JSON.stringify(adminDetails, undefined, 2), "adminDetails");

      let isDeleted = adminDetails.status === STATUS.DELETED || adminDetails.status === STATUS.INACTIVE;

      const tokenSessionKey = payload.prm;
      const matchedAdminSession =
        !!adminSession && !!tokenSessionKey && adminSession.accessTokenKey === tokenSessionKey;

      if (!isDeleted) {
        if (matchedAdminSession) {
          if (adminDetails) {
            let email = adminDetails.email;
            let fullName = adminDetails.fullName;
            let phoneNo = null;
            let role = null;
            // this.logActivity(originalRequest, adminDetails);
            return { ...payload, isValid: true, email, fullName, phoneNo, role };
          }
        }
      }

      return Promise.reject(ERROR.INVALID_TOKEN);
    } catch (error) {
      console.error('Error verifying admin token:', error);
      return Promise.reject(ERROR.INVALID_TOKEN);
    }
  }

  async generateLoginHistoryWithToken(data: any) {
    console.log({ data }, "data data data")
    const accessTokenKey = randomBytes(64).toString('hex');
    const refreshTokenKey = randomBytes(64).toString('hex');
    const currentTime = new Date().getTime();

    let email = data.email;
    if (!email && data.userType !== "USER") {
      console.log("[AdminService.generateLoginHistoryWithToken] email missing, calling admin gRPC getAdmin(findById)", {
        userId: data?.userId,
      });
      const userData = await this.getAdmin(data.userId);
      email = userData.email
    }
    
    console.log({ email }, "email email email")
    const tokenData = buildTokenData(email, data, accessTokenKey, refreshTokenKey);

    console.log({ tokenData }, "tokenData tokenData tokenData");
    const { accessToken, refreshToken } = await this.createToken(tokenData);

    await this.adminSessionService.removeSession({
      userId: tokenData.userId,
      deviceId: tokenData.deviceId,
      userType: tokenData.userType,
    });
    await this.adminSessionService.createAdminLoginHistory(tokenData);

    console.log("[AdminService.generateLoginHistoryWithToken] done", { userId: data?.userId });
    return { accessToken, refreshToken };
  }

  async createToken(
    data: Auth.CreateToken,
    signOptions: JwtSignOptions = {},
  ) {
    const accessTokenPayload = buildTokenPayload(data, data.accessTokenKey);

    const refreshTokenPayload = buildTokenPayload(data, data.refreshTokenKey);

    const accessToken = await this.jwtService.sign(accessTokenPayload, {
      expiresIn: this.configService.get('TOKEN_INFO.EXPIRATION_TIME.ACCESS_TOKEN'),
      ...signOptions,
    });
    const refreshToken = await this.jwtService.sign(refreshTokenPayload, {
      expiresIn: this.configService.get('TOKEN_INFO.EXPIRATION_TIME.REFRESH_TOKEN'),
      ...signOptions,
    });

    if (!accessToken || !refreshToken) {
      throw new BadRequestException(ERROR.TOKEN_GENERATE_ERROR);
    }

    return { accessToken, refreshToken };
  }

  async createResetPasswordToken(tokenData: TokenData) {
    try {
      const resetPasswordTokenPayload = buildTokenPayload(tokenData, null);

      const resetToken = await this.jwtService.sign(resetPasswordTokenPayload);
      if (!resetToken) {
        throw new BadRequestException(ERROR.TOKEN_GENERATE_ERROR);
      }

      return { resetToken };
    } catch (error) {
      console.error('Error creating reset password token:', error);
      throw error;
    }
  }

  async logout(user: SessionData) {
    try {
      await this.adminSessionService.removeSession(user);
      return { message: SUCCESS.LOGOUT };
    } catch (error) {
      throw error;
    }
  }

  private async logActivity(originalRequest: any, adminDetails: any) {
    try {
      await this.activityLogService.logActivity({
        adminId: adminDetails.id,
        adminName: adminDetails.fullName,
        role: adminDetails.role,
        email: adminDetails.email,
        endpoint: originalRequest.endpoint,
        method: originalRequest.method,
        ip: originalRequest.ip,
      });
    }
    catch (error) {
      console.error('Error logging activity:', error);
    }
  }
}