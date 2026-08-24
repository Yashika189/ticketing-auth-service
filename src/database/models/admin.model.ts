import * as bcrypt from "bcrypt";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { SALT_ROUNDS, STATUS, USER_TYPE } from "src/common/constants";

export type AdminDocument = HydratedDocument<Admin>;

@Schema({ collection: "admins", timestamps: true })
export class Admin {
  @Prop({ required: true })
  email: string;

  @Prop({ default: "" })
  password: string;

  @Prop({ default: "" })
  salt: string;

  @Prop()
  fullName?: string;

  @Prop({ default: USER_TYPE.ADMIN })
  userType: string;

  @Prop({ default: STATUS.ACTIVE })
  status: string;

  @Prop()
  profilePicture?: string;

  @Prop()
  roleId?: string;

  @Prop()
  branchId?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const AdminSchema = SchemaFactory.createForClass(Admin);
AdminSchema.index({ email: 1 });
AdminSchema.index({ status: 1 });
AdminSchema.index({ roleId: 1 });
AdminSchema.index({ branchId: 1 });

AdminSchema.pre("save", async function () {
  const doc = this as AdminDocument;
  if (!doc.isModified("password")) return;
  if (!doc.salt) doc.salt = await bcrypt.genSalt(SALT_ROUNDS);
  doc.password = await bcrypt.hash(doc.password, doc.salt);
});
