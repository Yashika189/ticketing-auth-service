import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Permission, PermissionDocument } from "../models/permission.model";

@Injectable()
export class PermissionRepository {
  constructor(
    @InjectModel(Permission.name)
    private readonly repository: Model<PermissionDocument>,
  ) {}

  async findByModuleAndAction(
    module: string,
    action: string,
  ): Promise<PermissionDocument | null> {
    return this.repository.findOne({ module, action }).exec();
  }

  async findAll(): Promise<PermissionDocument[]> {
    return this.repository.find().sort({ module: 1, action: 1 }).exec();
  }
}
