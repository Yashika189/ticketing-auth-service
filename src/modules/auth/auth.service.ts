import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { randomBytes } from 'crypto';
import * as fs from 'fs';
import * as jwt from 'jsonwebtoken';
import { firstValueFrom } from 'rxjs';
import { ERROR, STATUS, SUCCESS, TOKEN_TYPE, USER_TYPE } from 'src/common/constants';
import { UserRepository } from 'src/database/repositories/user.repository';
import { GrpcService } from 'src/providers/grpc/grpc.service';
import { DeleteMedia, tokenData } from 'src/proto/auth';
import { AWSServices } from 'src/utils/aws.utils';
import { PreSignedDto, UploadDto } from './dtos/admin-auth.dto';
import { AdminSessionService } from './services/admin-session.service';
import { AdminService } from './services/admin.service';
import { UserSessionService } from './services/user-session.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private userGrpcClient;

  constructor(
    private jwtService: JwtService,
    private userRepository: UserRepository,
    private readonly configService: ConfigService,
    private readonly adminSessionService: AdminSessionService,
    private readonly adminService: AdminService,
    private readonly userSessionService: UserSessionService,
    private readonly grpcService: GrpcService,
    private readonly awsService: AWSServices,
  ) {
    this.userGrpcClient = this.grpcService.userService;
  }

  /** Symmetric secret used for HS256; must match JwtModule registration. */
  private getJwtPass(): string {
    const s = this.configService.get<string>('JWT_PASS')?.trim();
    if (!s) {
      throw new BadRequestException('JWT_PASS is not configured');
    }
    return s;
  }

  /**
   * Verifies JWTs issued by this service. Nest JwtService.verify() expects an
   * options object `{ secret, algorithms }` — passing a raw string as the 2nd
   * argument breaks verification and yields JsonWebTokenError: invalid signature.
   */
  private verifyAccessToken(token: string): any {
    const secret = this.getJwtPass();
    try {
      return this.jwtService.verify(token, {
        secret,
        algorithms: ['HS256'],
      });
    } catch (e: any) {
      if (
        e?.name === 'JsonWebTokenError' &&
        e?.message === 'invalid signature'
      ) {
        const pubPath = this.configService.get<string>('JWT_PUBLIC_KEY');
        if (pubPath && fs.existsSync(pubPath)) {
          try {
            const publicKey = fs.readFileSync(pubPath, 'utf8');
            return jwt.verify(token, publicKey, { algorithms: ['RS256'] });
          } catch {
            /* fall through */
          }
        }
      }
      throw e;
    }
  }

  async verifyToken(token: string, originalRequest: any) {
    try {
      const payload: any = this.verifyAccessToken(token);
      console.log(JSON.stringify(payload, undefined, 2), "payload");
      if (!payload || !payload.sub) {
        console.log('Invalid payload in token verification');
        return { isValid: false };
      }
      if (payload && payload.aud) {
        payload["userType"] = payload.aud;
      }

      if ([USER_TYPE.ADMIN, USER_TYPE.SUB_ADMIN].includes(payload.userType)) {
        return this.adminService.verifyToken(payload, originalRequest);
      }

      if (payload.type === TOKEN_TYPE.FORGOT_EMAIL || payload.type === TOKEN_TYPE.OTP_VERIFY) {
        const [userDetails, adminDetails] = await Promise.all([
          this.getUser(payload.sub),
          null//this.getAdmin(payload.sub),
        ]);

        if (userDetails || adminDetails) {
          let email = null;
          let fullName = null;
          let phoneNo = null;
          if (userDetails && userDetails.email) {
            email = userDetails.email
            fullName = userDetails.fullName
            phoneNo = userDetails.fullPhoneNo ? userDetails.fullPhoneNo : null
          }
          // else if (adminDetails && adminDetails.email) {
          //   email = adminDetails.email;
          //   fullName = adminDetails.fullName;
          // }

          return { ...payload, isValid: true, email, fullName, phoneNo };
        } else {
          // try migrated token fallback
          const migrated = await this.verifyMigratedToken(token, originalRequest);
          if (migrated && migrated.isValid) return migrated;
          return Promise.reject(ERROR.INVALID_TOKEN);
        }
      }

      const [userSession, adminSession] = await Promise.all([
        this.userSessionService.getSession({ userId: payload.sub, deviceId: payload.deviceId, userType: payload.userType }),
        this.adminSessionService.getSession({ userId: payload.sub, deviceId: payload.deviceId, userType: payload.userType }),
      ]);
      console.log(JSON.stringify(userSession, undefined, 2), "userSession");
      console.log(JSON.stringify(adminSession, undefined, 2), "adminSession");

      const [userDetails, adminDetails] = await Promise.all([
        this.getUser(payload.sub),
        null//this.getAdmin(payload.sub),
      ]);

      console.log(JSON.stringify(userDetails, undefined, 2), "userDetails");
      console.log(JSON.stringify(adminDetails, undefined, 2), "adminDetails");

      let isDeleted = false;

      if (userDetails && userDetails.status === STATUS.INACTIVE) {
        console.log('User is blocked==========================');
        // throw new UnauthorizedException(ERROR.BLOCKED);
        return { ...payload, isValid: false, email: null };
      }
      if (userDetails) {
        console.log('Checking user status for deletion/inactivation');
        isDeleted = userDetails.status === STATUS.DELETED
      }


      // if (adminDetails) {
      //   isDeleted = adminDetails.status === STATUS.DELETED || adminDetails.status === STATUS.INACTIVE;
      // }

      const tokenSessionKey = payload.prm;
      const matchedUserSession =
        !!userSession && !!tokenSessionKey && userSession.accessTokenKey === tokenSessionKey;
      const matchedAdminSession =
        !!adminSession && !!tokenSessionKey && adminSession.accessTokenKey === tokenSessionKey;

      if (!isDeleted) {
        if (matchedUserSession || matchedAdminSession) {
          if (userDetails || adminDetails) {
            console.log('Token is valid and user/admin details found');
            let email = null;
            let fullName = null;
            let phoneNo = null;
            let role = null;

            if (userDetails) {
              if (userDetails.email) {
                email = userDetails.email;
                fullName = userDetails.fullName;
                phoneNo = userDetails.fullPhoneNo ? userDetails.fullPhoneNo : null;
                // role = userDetails.role ? userDetails.role : null;
              }
            }
            // else if (adminDetails && adminDetails.email) {
            //   email = adminDetails.email;
            //   fullName = adminDetails.fullName;
            // }


            return { ...payload, isValid: true, email, fullName, phoneNo, role };
          }
          console.log('User/Admin details not found');
        }
        console.log('No active session found for the token key');
      }

      console.log('Token is invalid or user/admin is deleted - trying migrated users');
      const migrated = await this.verifyMigratedToken(token, originalRequest);
      if (migrated && migrated.isValid) return migrated;

      return Promise.reject(ERROR.INVALID_TOKEN);
    } catch (error) {
      console.error('Error verifying token:', error);
      // try migrated users when verification fails
      const migrated = await this.verifyMigratedToken(token, originalRequest);
      if (migrated && migrated.isValid) return migrated;
      return Promise.reject(ERROR.INVALID_TOKEN);
    }
  }

  // Verify tokens that were created using the old migration flow (stored in temp_users.jwt_sign)
  async verifyMigratedToken(token: string, originalRequest?: any) {
    try {
      // const decoded: any = this.jwtService.decode(token);
      const decoded = this.jwtService.verify(token, {
        secret: 'jav#R0use',
        algorithms: ['HS256'],
      });
      if (!decoded) return { isValid: false };
      console.log("decodeddecodeddecoded", decoded)
      const jwtSign = decoded.jwt_sign || decoded.jwtSign || decoded.prm;
      const customerId = decoded.customer_id || decoded.customerId || decoded.sub || decoded.userId;
      if (!jwtSign || !customerId) return { isValid: false };

      // const tempUser:any = await this.tempUserModel.findOne({ where: [{ id: String(customerId) }, { id: String(customerId) }] });
      const tempUser: any = await this.getUser(decoded.sub.toString());
      console.log("tempUsertempUsertempUser", tempUser)
      if (!tempUser) return { isValid: false };

      const isDeleted = tempUser.status === STATUS.DELETED || tempUser.status === STATUS.INACTIVE;
      console.log("isDeletedisDeleted", isDeleted)
      if (isDeleted) return { isValid: false };

      // if (String(tempUser.jwt_sign) !== String(jwtSign)) return { isValid: false };
      tempUser.userId = tempUser.id
      const newToken = await this.generateLoginHistoryWithToken(tempUser)
      console.log("newTokennewTokennewTokennewToken", newToken)
      return {
        sub: tempUser.id,
        userId: tempUser.id,
        userType: tempUser.userType || USER_TYPE.USER,
        isValid: true,
        email: tempUser.email || null,
        fullName: tempUser.fullName || null,
        phoneNo: tempUser.fullPhoneNo || tempUser.phone || null,
        migrated: true,
        ...newToken
      };
    } catch (err) {
      return { isValid: false };
    }
  }

  private async getSessionForUser(data: { userId: string; deviceId: string; userType: string }) {
    if ([USER_TYPE.ADMIN, USER_TYPE.SUB_ADMIN].includes(data.userType as any)) {
      return this.adminSessionService.getSession(data);
    }

    return this.userSessionService.getSession(data);
  }

  async refreshToken(data: { refreshToken?: string; refresh_token?: string }) {
    const incomingRefreshToken =
      typeof data?.refreshToken === 'string'
        ? data.refreshToken.trim()
        : typeof data?.refresh_token === 'string'
          ? data.refresh_token.trim()
          : '';

    if (!incomingRefreshToken) {
      throw new UnauthorizedException(ERROR.INVALID_TOKEN);
    }

    let payload: any;
    try {
      payload = this.verifyAccessToken(incomingRefreshToken);
    } catch {
      throw new UnauthorizedException(ERROR.INVALID_TOKEN);
    }

    const userId = payload?.sub;
    const userType = payload?.aud;
    const deviceId = payload?.deviceId;
    const refreshTokenKey = payload?.prm;

    if (!userId || !userType || !deviceId || !refreshTokenKey) {
      throw new UnauthorizedException(ERROR.INVALID_TOKEN);
    }

    if (
      payload?.type === TOKEN_TYPE.FORGOT_EMAIL ||
      payload?.type === TOKEN_TYPE.OTP_VERIFY
    ) {
      throw new UnauthorizedException(ERROR.INVALID_TOKEN);
    }

    const activeSession = await this.getSessionForUser({
      userId,
      deviceId,
      userType,
    });

    if (!activeSession || activeSession.refreshTokenKey !== refreshTokenKey) {
      throw new UnauthorizedException(ERROR.INVALID_TOKEN);
    }

    const rotatedTokens = await this.generateLoginHistoryWithToken({
      userId,
      userType,
      deviceId,
      deviceToken: activeSession.deviceToken || payload?.deviceToken,
      deviceType: activeSession.deviceType || payload?.deviceType,
      type: payload?.type,
      timezone: activeSession.timezone,
      language: activeSession.language,
      email: activeSession.email,
      fullName: activeSession.fullName,
    });

    return rotatedTokens;
  }

  async generateLoginHistoryWithToken(data: any) {
    if ([USER_TYPE.ADMIN, USER_TYPE.SUB_ADMIN].includes(data.userType)) {
      console.log("[generateLoginHistoryWithToken] routing to AdminService (ADMIN/SUB_ADMIN)", {
        userId: data?.userId,
        userType: data?.userType,
      });
      return this.adminService.generateLoginHistoryWithToken(data);
    }

    console.log({ data }, "data data data")
    const accessTokenKey = randomBytes(64).toString('hex');
    const refreshTokenKey = randomBytes(64).toString('hex');
    const currentTime = new Date().getTime();

    // Extract user data from result if it exists
    let email = data.email;
    if (!email && data.userType !== "USER") {
      // const userData = await this.adminRepository.findById(data.userId);
      // email = userData.email
    }
    let tokenData: any = {
      email: email || "",
      userId: data.userId,
      accessTokenKey: accessTokenKey,
      refreshTokenKey: refreshTokenKey,
      type: data.type,
      userType: data?.userType,
      deviceId: data.deviceId,
      deviceToken: data.deviceToken,
      deviceType: data.deviceType,
      created: currentTime,
      timezone: data.headers?.['timezone'] || data.timezone || 'IST',
      language: data.headers?.['language'] || data.language || 'en',
      phoneNo: data.fullPhoneNo || "",
    };
    console.log({ tokenData }, "tokenData tokenData tokenData");
    const { accessToken, refreshToken } = await this.createToken(tokenData);

    tokenData.accessToken = accessToken;

    if (tokenData.userType === USER_TYPE.ADMIN || tokenData.userType === USER_TYPE.SUB_ADMIN) {
      await this.adminSessionService.removeSession({
        userId: tokenData.userId,
        deviceId: tokenData.deviceId,
        userType: tokenData.userType,
      });
      await this.adminSessionService.createAdminLoginHistory(tokenData);
    } else {
      await this.userSessionService.removeSession({
        userId: tokenData.userId,
        deviceId: tokenData.deviceId,
        userType: tokenData.userType,
      });

      await this.userSessionService.createUserLoginHistory(tokenData);

      void this.notifyNewDeviceLogin(tokenData).catch((error) => {
        this.logger.warn(
          `New-device login notification failed for user=${tokenData.userId}: ${(error as Error)?.message ?? 'unknown'}`,
        );
      });
    }

    return { accessToken, refreshToken };
  }

  async createToken(
    data: Auth.CreateToken,
    signOptions: JwtSignOptions = {},
  ) {
    if ([USER_TYPE.ADMIN, USER_TYPE.SUB_ADMIN].includes(data.userType as any)) {
      return this.adminService.createToken(data);
    }
    const accessTokenPayload = {
      userId: data.userId,
      deviceToken: data.deviceToken,
      aud: data.userType,
      sub: data.userId,
      deviceType: data.deviceType,
      deviceId: data.deviceId,
      type: data.type,
      iat: Math.floor(Date.now() / 1000),
      prm: data.accessTokenKey,
    };

    const refreshTokenPayload = {
      userId: data.userId,
      aud: data.userType,
      sub: data.userId,
      deviceType: data.deviceType,
      deviceId: data.deviceId,
      deviceToken: data.deviceToken,
      type: data.type,
      iat: Math.floor(Date.now() / 1000),
      prm: data.refreshTokenKey,
    };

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

  async createResetPasswordToken(tokenData: tokenData) {
    if ([USER_TYPE.ADMIN, USER_TYPE.SUB_ADMIN].includes(tokenData.userType as any)) {
      return this.adminService.createResetPasswordToken(tokenData);
    }
  }

  async getUser(userId: string) {
    return this.userRepository.findById(userId);
  }

  async removeSession(data: { userId: string; deviceId?: string; userType: string }) {
    if (data.userType === USER_TYPE.ADMIN || data.userType === USER_TYPE.SUB_ADMIN) {
      await this.adminSessionService.removeSession(data);
    } else {
      await this.userSessionService.removeSession(data);
    }
  }

  async logout(user: any) {
    const userId = user?.userId ?? user?.user_id ?? user?.sub;
    const userType = user?.userType ?? user?.aud;
    const deviceId = user?.deviceId ?? user?.device_id;

    if ([USER_TYPE.ADMIN, USER_TYPE.SUB_ADMIN].includes(userType as any)) {
      return this.adminService.logout({
        userId,
        deviceId,
        userType,
      });
    }
    try {
      await this.removeSession({
        userId,
        deviceId,
        userType,
      });
      return { message: SUCCESS.LOGOUT };
    } catch (error) {
      throw error;
    }
  }

  async getPreSignedUrl(params: PreSignedDto) {
    try {
      const resp = await this.awsService.getPresignedUrl(params);
      return resp;
    } catch (error) {
      throw error;
    }
  }

  async getPreSignedUrls(params: PreSignedDto[]) {
    try {
      const resp = await this.awsService.getPresignedUrls(params);
      return { presignedUrls: resp };
    } catch (error) {
      throw error;
    }
  }

  async deleteMedia(params: DeleteMedia) {
    try {
      const resp = await this.awsService.deleteMedia(params.key);
      return resp;
    } catch (error) {
      throw error;
    }
  }

  async removeUserSession(userId: string) {
    try {
      const resp = await this.userSessionService.removeUserSession(userId);
      return resp;
    } catch (error) {
      throw error;
    }
  }

  async updateDeviceToken(data: { userId: string; deviceId: string; deviceToken: string }) {
    try {
      const deviceId = typeof data.deviceId === "string" ? data.deviceId.trim() : "";
      if (!deviceId) {
        throw new BadRequestException(ERROR.DEVICE_CONTEXT_REQUIRED);
      }
      await this.userSessionService.updateDeviceToken(data.userId, deviceId, data.deviceToken);
      return { message: SUCCESS.DEVICE_TOKEN_UPDATED };
    } catch (error) {
      throw error;
    }
  }

  async getLastLogin(userId: string) {
    const lastLogin = await this.adminSessionService.getLastLoginByUserId(userId);
    return { lastLogin: lastLogin ?? 0 };
  }

  async upload(params: UploadDto) {
    try {
      const resp = await this.awsService.upload(params);
      return resp;
    } catch (error) {
      throw error;
    }
  }

  private async notifyNewDeviceLogin(tokenData: {
    userId: string;
    userType: string;
    deviceId?: string;
    deviceType?: string | null;
  }): Promise<void> {
    const deviceId = typeof tokenData.deviceId === 'string' ? tokenData.deviceId.trim() : '';
    if (!deviceId) {
      return;
    }

    const sessions = await this.userSessionService.findUserSessionByUserIdAndUserType(
      tokenData.userId,
      tokenData.userType,
    );
    const hasOtherActiveDevices = sessions.some(
      (session) => session.deviceId && session.deviceId !== deviceId,
    );
    if (!hasOtherActiveDevices) {
      return;
    }

    const deviceLabel = tokenData.deviceType?.trim() || 'another device';
    // await firstValueFrom(
    //   this.grpcService.notificationService.SendBulkNotification({
    //     userIds: [tokenData.userId],
    //     userType: USER_TYPE.USER,
    //     title: 'New sign-in detected',
    //     body: `Your account was signed in on ${deviceLabel}. If this wasn't you, secure your account immediately.`,
    //     data: {
    //       triggerType: 'NEW_DEVICE_LOGIN',
    //       deviceId,
    //       ...(tokenData.deviceType ? { deviceType: tokenData.deviceType } : {}),
    //     },
    //     createdBy: 'clearlink-auth',
    //     type: ['PUSH', 'IN_APP'],
    //   }),
    // );
  }
}