import { AdminSession } from "../models/admin-session.model";
import { Admin } from "../models/admin.model";
import { UserSession } from "../models/user-session.model";
import { User } from "../models/user.model";
import { PermissionEndpoint } from "./permission-endpoint.model";
import { Permission } from "./permission.model";

export const MODELS = [
  Admin,
  User,
  AdminSession,
  UserSession,
  Permission,
  PermissionEndpoint,
];

export * from "../models/admin-session.model";
export * from "../models/admin.model";
export * from "../models/user-session.model";
export * from "../models/user.model";
export * from "./permission-endpoint.model";
export * from "./permission.model";