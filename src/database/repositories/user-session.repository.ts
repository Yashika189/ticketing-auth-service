import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { UserSession, UserSessionDocument } from "../models/user-session.model";

@Injectable()
export class UserSessionRepository {
  constructor(
    @InjectModel(UserSession.name)
    private readonly userSessionModel: Model<UserSessionDocument>,
  ) {}

  async create(data: Partial<UserSession>): Promise<UserSessionDocument> {
    const doc = new this.userSessionModel(data);
    return doc.save();
  }

  async getSession(data: {
    userId: string;
    deviceId: string;
    userType: string;
  }): Promise<UserSessionDocument | null> {
    return this.userSessionModel
      .findOne({
        userId: data.userId,
        deviceId: data.deviceId,
        userType: data.userType,
        isLogin: true,
      })
      .exec();
  }

  async removeSession(data: {
    userId: string;
    deviceId?: string;
    userType: string;
  }): Promise<{ deletedCount?: number }> {
    const where: Record<string, unknown> = {
      userId: data.userId,
      userType: data.userType,
    };
    if (data.deviceId) where["deviceId"] = data.deviceId;
    return this.userSessionModel.deleteMany(where).exec();
  }

  async removeUserSession(userId: string): Promise<{ deletedCount?: number }> {
    return this.userSessionModel.deleteMany({ userId }).exec();
  }

  async updateSession(
    userId: string,
    deviceId: string,
    data: Partial<UserSession>,
  ): Promise<{ modifiedCount: number }> {
    const res = await this.userSessionModel
      .updateMany({ userId, deviceId }, { $set: data })
      .exec();
    return { modifiedCount: res.modifiedCount ?? 0 };
  }

  async findUserTokenById(params: {
    userId: string;
  }): Promise<UserSessionDocument[]> {
    return this.userSessionModel
      .find({
        userId: params.userId,
        isLogin: true,
      })
      .exec();
  }

  async findUserSessionByToken(token: string): Promise<UserSessionDocument | null> {
    return this.userSessionModel
      .findOne({
        accessTokenKey: token,
        isLogin: true,
      })
      .exec();
  }

  async findUserSessionByRefreshToken(
    token: string,
  ): Promise<UserSessionDocument | null> {
    return this.userSessionModel
      .findOne({
        refreshTokenKey: token,
        isLogin: true,
      })
      .exec();
  }

  async findUserSessionByDeviceId(
    deviceId: string,
  ): Promise<UserSessionDocument | null> {
    return this.userSessionModel
      .findOne({
        deviceId,
        isLogin: true,
      })
      .exec();
  }

  async findUserSessionByUserId(userId: string): Promise<UserSessionDocument[]> {
    return this.userSessionModel
      .find({
        userId,
        isLogin: true,
      })
      .exec();
  }

  async findUserSessionByUserIdAndDeviceId(
    userId: string,
    deviceId: string,
  ): Promise<UserSessionDocument | null> {
    return this.userSessionModel
      .findOne({
        userId,
        deviceId,
        isLogin: true,
      })
      .exec();
  }

  async findUserSessionByUserIdAndUserType(
    userId: string,
    userType: string,
  ): Promise<UserSessionDocument[]> {
    return this.userSessionModel
      .find({
        userId,
        userType,
        isLogin: true,
      })
      .exec();
  }

  async findUserSessionByUserIdAndUserTypeAndDeviceId(
    userId: string,
    userType: string,
    deviceId: string,
  ): Promise<UserSessionDocument | null> {
    return this.userSessionModel
      .findOne({
        userId,
        userType,
        deviceId,
        isLogin: true,
      })
      .exec();
  }

  async findUserSessionByUserIdAndUserTypeAndDeviceIdAndToken(
    userId: string,
    userType: string,
    deviceId: string,
    token: string,
  ): Promise<UserSessionDocument | null> {
    return this.userSessionModel
      .findOne({
        userId,
        userType,
        deviceId,
        accessTokenKey: token,
        isLogin: true,
      })
      .exec();
  }

  async findUserSessionByUserIdAndUserTypeAndDeviceIdAndRefreshToken(
    userId: string,
    userType: string,
    deviceId: string,
    token: string,
  ): Promise<UserSessionDocument | null> {
    return this.userSessionModel
      .findOne({
        userId,
        userType,
        deviceId,
        refreshTokenKey: token,
        isLogin: true,
      })
      .exec();
  }
}
