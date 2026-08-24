import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { STATUS } from "src/common/constants";
import { AdminSession, AdminSessionDocument } from "../models/admin-session.model";

@Injectable()
export class AdminSessionRepository {
  constructor(
    @InjectModel(AdminSession.name)
    private readonly adminSessionModel: Model<AdminSessionDocument>,
  ) {}

  async create(data: Partial<AdminSession>): Promise<AdminSessionDocument> {
    const doc = new this.adminSessionModel(data);
    return doc.save();
  }

  async getSession(data: SessionData): Promise<AdminSessionDocument | null> {
    return this.adminSessionModel
      .findOne({
        userId: data.userId,
        deviceId: data.deviceId,
        userType: data.userType,
        isLogin: true,
      })
      .exec();
  }

  async removeSession(data: SessionData): Promise<void> {
    const where: Record<string, unknown> = {
      userId: data.userId,
      userType: data.userType,
    };
    if (data.deviceId) where["deviceId"] = data.deviceId;
    const currentTime = Date.now();
    await this.adminSessionModel
      .updateMany(where, {
        $set: {
          lastLogin: currentTime,
          status: STATUS.INACTIVE,
          isLogin: false,
        },
      })
      .exec();
  }

  async updateSession(
    userId: string,
    deviceId: string,
    data: Partial<AdminSession>,
  ): Promise<{ modifiedCount: number }> {
    const res = await this.adminSessionModel
      .updateMany({ userId, deviceId }, { $set: data })
      .exec();
    return { modifiedCount: res.modifiedCount ?? 0 };
  }

  async findAdminTokenById(params: {
    userId: string;
  }): Promise<AdminSessionDocument[]> {
    return this.adminSessionModel
      .find({
        userId: params.userId,
        isLogin: true,
      })
      .exec();
  }

  async findAdminSessionByToken(token: string): Promise<AdminSessionDocument | null> {
    return this.adminSessionModel
      .findOne({
        accessTokenKey: token,
        isLogin: true,
      })
      .exec();
  }

  async findAdminSessionByRefreshToken(
    token: string,
  ): Promise<AdminSessionDocument | null> {
    return this.adminSessionModel
      .findOne({
        refreshTokenKey: token,
        isLogin: true,
      })
      .exec();
  }

  async findAdminSessionByDeviceId(
    deviceId: string,
  ): Promise<AdminSessionDocument | null> {
    return this.adminSessionModel
      .findOne({
        deviceId,
        isLogin: true,
      })
      .exec();
  }

  async findAdminSessionByUserId(userId: string): Promise<AdminSessionDocument[]> {
    return this.adminSessionModel
      .find({
        userId,
        isLogin: true,
      })
      .exec();
  }

  async findAdminSessionByUserIdAndDeviceId(
    userId: string,
    deviceId: string,
  ): Promise<AdminSessionDocument | null> {
    return this.adminSessionModel
      .findOne({
        userId,
        deviceId,
        isLogin: true,
      })
      .exec();
  }

  async findAdminSessionByUserIdAndUserType(
    userId: string,
    userType: string,
  ): Promise<AdminSessionDocument[]> {
    return this.adminSessionModel
      .find({
        userId,
        userType,
        isLogin: true,
      })
      .exec();
  }

  async findAdminSessionByUserIdAndUserTypeAndDeviceId(
    userId: string,
    userType: string,
    deviceId: string,
  ): Promise<AdminSessionDocument | null> {
    return this.adminSessionModel
      .findOne({
        userId,
        userType,
        deviceId,
        isLogin: true,
      })
      .exec();
  }

  async findAdminSessionByUserIdAndUserTypeAndDeviceIdAndToken(
    userId: string,
    userType: string,
    deviceId: string,
    token: string,
  ): Promise<AdminSessionDocument | null> {
    return this.adminSessionModel
      .findOne({
        userId,
        userType,
        deviceId,
        accessTokenKey: token,
        isLogin: true,
      })
      .exec();
  }

  async findAdminSessionByUserIdAndUserTypeAndDeviceIdAndRefreshToken(
    userId: string,
    userType: string,
    deviceId: string,
    token: string,
  ): Promise<AdminSessionDocument | null> {
    return this.adminSessionModel
      .findOne({
        userId,
        userType,
        deviceId,
        refreshTokenKey: token,
        isLogin: true,
      })
      .exec();
  }

  async findLatestLoginByUserId(userId: string): Promise<AdminSessionDocument | null> {
    return this.adminSessionModel
      .findOne({ userId })
      .sort({ lastLogin: -1, createdAt: -1 })
      .exec();
  }
}
