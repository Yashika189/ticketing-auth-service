import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { STATUS } from "src/common/constants";

export type PermissionDocument = HydratedDocument<Permission>;

@Schema({ collection: "permissions", timestamps: true })
export class Permission {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ required: true })
  module: string;

  @Prop({ required: true })
  action: string;

  @Prop({ type: String, enum: STATUS, default: STATUS.ACTIVE })
  status: string;

  @Prop()
  createdBy?: string;

  @Prop()
  updatedBy?: string;

  @Prop()
  deletedBy?: string;
}

export const PermissionSchema = SchemaFactory.createForClass(Permission);
PermissionSchema.index({ module: 1, action: 1 });
// PermissionSchema.index({ name: 1 });
