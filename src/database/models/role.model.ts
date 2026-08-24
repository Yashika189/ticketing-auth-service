import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { STATUS } from "src/common/constants";

export type RoleDocument = HydratedDocument<Role>;

@Schema({ collection: "roles", timestamps: true })
export class Role {
  @Prop({ unique: true, sparse: true })
  roleId?: string;

  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ default: false })
  isPharmacist: boolean;

  @Prop({ default: false })
  isSuperAdmin: boolean;

  @Prop({ type: String, enum: STATUS, default: STATUS.ACTIVE })
  status: string;

  @Prop()
  createdBy?: string;

  @Prop()
  updatedBy?: string;

  @Prop()
  deletedBy?: string;
}

export const RoleSchema = SchemaFactory.createForClass(Role);
RoleSchema.index({ name: 1 });
