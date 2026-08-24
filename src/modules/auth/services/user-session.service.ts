import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ERROR } from 'src/common/constants';
import { UserSessionRepository } from 'src/database/repositories/user-session.repository';

@Injectable()
export class UserSessionService {
  constructor(
    private userSessionRepo: UserSessionRepository,
    private configService: ConfigService,
  ) { }

  async getSession(data: { userId: string; deviceId: string; userType: string }) {
    return this.userSessionRepo.getSession(data);
  }

  async removeSession(data: { userId: string; deviceId?: string; userType: string }) {
    try {
      const isSingleSession: boolean = this.configService.get(
        `IS_SINGLE_DEVICE_LOGIN.${data.userType}`,
      );
      if (isSingleSession) {
        await this.userSessionRepo.removeSession({
          userId: data.userId,
          userType: data.userType,
        });
      } else {
        const deviceId =
          typeof data.deviceId === "string" ? data.deviceId.trim() : "";
        if (!deviceId) {
          throw new BadRequestException(ERROR.DEVICE_CONTEXT_REQUIRED);
        }
        await this.userSessionRepo.removeSession({
          userId: data.userId,
          deviceId,
          userType: data.userType,
        });
      }
    } catch (error) {
      throw error;
    }
  }

  async createUserLoginHistory(data: any) {
    try {
      return await this.userSessionRepo.create(data);
    } catch (error) {
      throw error;
    }
  }

  async findUserTokenById(params: { userId: string }) {
    try {
      return await this.userSessionRepo.findUserTokenById(params);
    } catch (err) {
      throw err;
    }
  }

  async findUserSessionByToken(token: string) {
    try {
      return await this.userSessionRepo.findUserSessionByToken(token);
    } catch (err) {
      throw err;
    }
  }

  async findUserSessionByRefreshToken(token: string) {
    try {
      return await this.userSessionRepo.findUserSessionByRefreshToken(token);
    } catch (err) {
      throw err;
    }
  }

  async removeUserSession(userId: string) {
    try {
      return await this.userSessionRepo.removeUserSession(userId );
    } catch (err) {
      throw err;
    }
  }

  async updateDeviceToken(userId: string, deviceId: string, deviceToken: string) {
    try {
      return await this.userSessionRepo.updateSession(userId, deviceId, { deviceToken });
    } catch (err) {
      throw err;
    }
  }

  async findUserSessionByDeviceId(deviceId: string) {
    try {
      return await this.userSessionRepo.findUserSessionByDeviceId(deviceId);
    } catch (err) {
      throw err;
    }
  }

  async findUserSessionByUserId(userId: string) {
    try {
      return await this.userSessionRepo.findUserSessionByUserId(userId);
    } catch (err) {
      throw err;
    }
  }

  async findUserSessionByUserIdAndDeviceId(userId: string, deviceId: string) {
    try {
      return await this.userSessionRepo.findUserSessionByUserIdAndDeviceId(userId, deviceId);
    } catch (err) {
      throw err;
    }
  }

  async findUserSessionByUserIdAndUserType(userId: string, userType: string) {
    try {
      return await this.userSessionRepo.findUserSessionByUserIdAndUserType(userId, userType);
    } catch (err) {
      throw err;
    }
  }

  async findUserSessionByUserIdAndUserTypeAndDeviceId(
    userId: string,
    userType: string,
    deviceId: string,
  ) {
    try {
      return await this.userSessionRepo.findUserSessionByUserIdAndUserTypeAndDeviceId(
        userId,
        userType,
        deviceId,
      );
    } catch (err) {
      throw err;
    }
  }

  async findUserSessionByUserIdAndUserTypeAndDeviceIdAndToken(
    userId: string,
    userType: string,
    deviceId: string,
    token: string,
  ) {
    try {
      return await this.userSessionRepo.findUserSessionByUserIdAndUserTypeAndDeviceIdAndToken(
        userId,
        userType,
        deviceId,
        token,
      );
    } catch (err) {
      throw err;
    }
  }

  async findUserSessionByUserIdAndUserTypeAndDeviceIdAndRefreshToken(
    userId: string,
    userType: string,
    deviceId: string,
    token: string,
  ) {
    try {
      return await this.userSessionRepo.findUserSessionByUserIdAndUserTypeAndDeviceIdAndRefreshToken(
        userId,
        userType,
        deviceId,
        token,
      );
    } catch (err) {
      throw err;
    }
  }
} 