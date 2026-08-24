import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import {
  PermissionEndpoint,
  PermissionEndpointDocument,
} from "../models/permission-endpoint.model";

@Injectable()
export class PermissionEndpointRepository {
  constructor(
    @InjectModel(PermissionEndpoint.name)
    private readonly repository: Model<PermissionEndpointDocument>,
  ) {}

  async findByEndpointAndMethod(
    endpoint: string,
    method: string,
  ): Promise<PermissionEndpointDocument | null> {
    return this.repository.findOne({ endpoint, method }).exec();
  }

  async create(
    data: Partial<PermissionEndpoint>,
  ): Promise<PermissionEndpointDocument> {
    const doc = new this.repository(data);
    return doc.save();
  }

  async findAll(): Promise<PermissionEndpointDocument[]> {
    return this.repository.find().sort({ module: 1, action: 1 }).exec();
  }
}
