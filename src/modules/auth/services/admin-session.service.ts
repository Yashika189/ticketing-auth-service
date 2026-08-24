import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { STATUS } from 'src/common/constants';
import { AdminSessionRepository } from 'src/database/repositories/admin-session.repository';

@Injectable()
export class AdminSessionService {
  constructor(
    private adminSessionRepo: AdminSessionRepository,
    private configService: ConfigService,
  ) { }

  async getSession(data: SessionData) {
    return this.adminSessionRepo.getSession(data);
  }

  async removeSession(data: SessionData) {
    try {
      await this.adminSessionRepo.removeSession({
        userId: data.userId,
        deviceId: data.deviceId,
        userType: data.userType,
      });
    } catch (error) {
      throw error;
    }
  }

  async createAdminLoginHistory(data: any) {
    try {
      const sessionData = {
        userId: data.userId,
        fullName: data.fullName,
        email: data.email,
        userType: data.userType,
        status: STATUS.ACTIVE,
        accessTokenKey: data.accessTokenKey,
        accessToken: data.accessToken,
        refreshTokenKey: data.refreshTokenKey,
        isLogin: true,
        lastLogin: Date.now(),
        remoteAddress: data.remoteAddress,
        deviceToken: data.deviceToken,
        deviceId: data.deviceId,
        deviceType: data.deviceType,
        timezone: data.timezone || 'IST',
        language: data.language || 'en',
      };
      return await this.adminSessionRepo.create(sessionData);
    } catch (error) {
      throw error;
    }
  }

  async findAdminTokenById(params: { userId: string }) {
    try {
      return await this.adminSessionRepo.findAdminTokenById(params);
    } catch (err) {
      throw err;
    }
  }

  async findAdminSessionByToken(token: string) {
    try {
      return await this.adminSessionRepo.findAdminSessionByToken(token);
    } catch (err) {
      throw err;
    }
  }

  async findAdminSessionByRefreshToken(token: string) {
    try {
      return await this.adminSessionRepo.findAdminSessionByRefreshToken(token);
    } catch (err) {
      throw err;
    }
  }

  async findAdminSessionByDeviceId(deviceId: string) {
    try {
      return await this.adminSessionRepo.findAdminSessionByDeviceId(deviceId);
    } catch (err) {
      throw err;
    }
  }

  async findAdminSessionByUserId(userId: string) {
    try {
      return await this.adminSessionRepo.findAdminSessionByUserId(userId);
    } catch (err) {
      throw err;
    }
  }

  async findAdminSessionByUserIdAndDeviceId(userId: string, deviceId: string) {
    try {
      return await this.adminSessionRepo.findAdminSessionByUserIdAndDeviceId(userId, deviceId);
    } catch (err) {
      throw err;
    }
  }

  async findAdminSessionByUserIdAndUserType(userId: string, userType: string) {
    try {
      return await this.adminSessionRepo.findAdminSessionByUserIdAndUserType(userId, userType);
    } catch (err) {
      throw err;
    }
  }

  async findAdminSessionByUserIdAndUserTypeAndDeviceId(
    userId: string,
    userType: string,
    deviceId: string,
  ) {
    try {
      return await this.adminSessionRepo.findAdminSessionByUserIdAndUserTypeAndDeviceId(
        userId,
        userType,
        deviceId,
      );
    } catch (err) {
      throw err;
    }
  }

  async findAdminSessionByUserIdAndUserTypeAndDeviceIdAndToken(
    userId: string,
    userType: string,
    deviceId: string,
    token: string,
  ) {
    try {
      return await this.adminSessionRepo.findAdminSessionByUserIdAndUserTypeAndDeviceIdAndToken(
        userId,
        userType,
        deviceId,
        token,
      );
    } catch (err) {
      throw err;
    }
  }

  async findAdminSessionByUserIdAndUserTypeAndDeviceIdAndRefreshToken(
    userId: string,
    userType: string,
    deviceId: string,
    token: string,
  ) {
    try {
      return await this.adminSessionRepo.findAdminSessionByUserIdAndUserTypeAndDeviceIdAndRefreshToken(
        userId,
        userType,
        deviceId,
        token,
      );
    } catch (err) {
      throw err;
    }
  }

  async getLastLoginByUserId(userId: string): Promise<number | null> {
    try {
      const session = await this.adminSessionRepo.findLatestLoginByUserId(userId);
      return session?.lastLogin ?? null;
    } catch (err) {
      throw err;
    }
  }
}