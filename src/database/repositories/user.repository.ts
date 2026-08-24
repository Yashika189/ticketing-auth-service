import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { STATUS } from "src/common/constants";
import { orRegexFields } from "src/utils/mongo.utils";
import { User, UserDocument } from "../models/user.model";

@Injectable()
export class UserRepository {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async isEmailExist(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async findByPhone(phone: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ phone }).exec();
  }

  async findByFullPhoneNo(fullPhoneNo: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ fullPhoneNo }).exec();
  }

  async update(id: string, data: Partial<User>): Promise<{ modifiedCount: number }> {
    const res = await this.userModel.updateOne({ _id: id }, { $set: data }).exec();
    return { modifiedCount: res.modifiedCount ?? 0 };
  }

  async create(data: Partial<User>): Promise<UserDocument> {
    const doc = new this.userModel(data);
    return doc.save();
  }

  async findAll(params: {
    offset?: number;
    limit?: number;
    search?: string;
    status?: string;
    userType?: string;
  }): Promise<{ rows: UserDocument[]; count: number }> {
    const { offset = 0, limit = 10, search, status, userType } = params;

    const base: Record<string, unknown> = {
      ...(userType ? { userType } : {}),
    };
    if (status) base["status"] = status;
    else base["status"] = STATUS.ACTIVE;

    let filter: Record<string, unknown>;
    if (search) {
      const terms = search.split(",").map((s) => s.trim()).filter(Boolean);
      const or = orRegexFields<User>(
        ["fullName", "email", "phone"],
        terms,
      ).map((clause) => ({ ...base, ...clause }));
      filter = { $or: or };
    } else {
      filter = { ...base };
    }

    const [rows, count] = await Promise.all([
      this.userModel
        .find(filter)
        .skip(offset)
        .limit(limit)
        .sort({ createdAt: -1 })
        .exec(),
      this.userModel.countDocuments(filter),
    ]);

    return { count, rows };
  }
}
