import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { STATUS } from "src/common/constants";

export type PermissionEndpointDocument = HydratedDocument<PermissionEndpoint>;

@Schema({ collection: "permission_endpoints", timestamps: true })
export class PermissionEndpoint {
  @Prop({ required: true, unique: true })
  endpoint: string;

  @Prop({ required: true })
  method: string;

  @Prop({ required: true })
  module: string;

  @Prop({ required: true })
  action: string;

  @Prop()
  actionDescription?: string;

  @Prop({ type: Types.ObjectId, ref: "Permission" })
  permissionId?: Types.ObjectId;

  @Prop({ type: String, enum: STATUS, default: STATUS.ACTIVE })
  status: string;

  @Prop()
  createdBy?: string;

  @Prop()
  updatedBy?: string;

  @Prop()
  deletedBy?: string;
}

export const PermissionEndpointSchema =
  SchemaFactory.createForClass(PermissionEndpoint);
PermissionEndpointSchema.index({ endpoint: 1, method: 1 });
PermissionEndpointSchema.index({ permissionId: 1 });
