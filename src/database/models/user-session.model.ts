import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { PLATFORM, STATUS, USER_TYPE } from "src/common/constants";

export type UserSessionDocument = HydratedDocument<UserSession>;

@Schema({ collection: "user_sessions", timestamps: true })
export class UserSession {
  @Prop({ type: String, required: true, index: true })
  userId: string;

  @Prop()
  fullName?: string;

  @Prop({ default: "" })
  email: string;

  @Prop({ type: String, enum: USER_TYPE, required: true })
  userType: string;

  @Prop({ default: STATUS.ACTIVE })
  status: string;

  @Prop({ default: "" })
  accessTokenKey: string;

  @Prop({ default: "" })
  refreshTokenKey: string;

  @Prop({ default: true })
  isLogin: boolean;

  @Prop()
  lastLogin?: number;

  @Prop()
  remoteAddress?: string;

  @Prop()
  deviceToken?: string;

  @Prop({ default: "" })
  deviceId: string;

  @Prop({ type: String, enum: PLATFORM, default: PLATFORM.WEB })
  deviceType: string;

  @Prop({ default: "IST" })
  timezone: string;

  @Prop({ default: "en" })
  language: string;

  @Prop({ default: "" })
  accessToken: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSessionSchema = SchemaFactory.createForClass(UserSession);
UserSessionSchema.index({ userId: 1, isLogin: 1 });
UserSessionSchema.index({ userId: 1, deviceId: 1 });
UserSessionSchema.index({ accessTokenKey: 1, isLogin: 1 });
UserSessionSchema.index({ refreshTokenKey: 1, isLogin: 1 });
