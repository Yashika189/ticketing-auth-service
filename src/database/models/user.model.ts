import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import {
  GENDER,
  LANGUAGE,
  PLATFORM,
  STATUS,
  USER_LOGIN_TYPE,
  USER_TYPE,
} from "src/common/constants";

export type UserDocument = HydratedDocument<User>;

@Schema({ collection: "users", timestamps: true })
export class User {
  @Prop({ type: Types.ObjectId, ref: "Tier" })
  tierId?: Types.ObjectId;

  @Prop()
  fullName?: string;

  @Prop()
  profilePicture?: string;

  @Prop()
  email?: string;

  @Prop()
  countryCode?: string;

  @Prop()
  phone?: string;

  @Prop()
  fullPhoneNo?: string;

  @Prop()
  password?: string;

  @Prop({ type: String, enum: USER_TYPE, default: USER_TYPE.USER })
  userType: USER_TYPE;

  @Prop({ type: String, enum: STATUS, default: STATUS.ACTIVE })
  status: string;

  @Prop({ default: true })
  isFirstLogin: boolean;

  @Prop({ default: false })
  deletedByAdmin: boolean;

  @Prop({ type: String, enum: USER_LOGIN_TYPE })
  loginType?: USER_LOGIN_TYPE;

  @Prop({ type: String, enum: GENDER })
  gender?: string;

  @Prop({ type: String, enum: LANGUAGE, default: LANGUAGE.ENGLISH })
  selectedLanguage: string;

  @Prop()
  dob?: string;

  @Prop({ default: false })
  isGuest: boolean;

  @Prop()
  guestId?: string;

  @Prop({ type: String, enum: PLATFORM })
  platform?: string;

  @Prop()
  customerId?: string;

  @Prop({ default: 0 })
  points: number;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.index({ email: 1 });
UserSchema.index({ fullPhoneNo: 1 });
UserSchema.index({ status: 1, userType: 1 });
