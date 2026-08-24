import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Admin, AdminSchema } from "./models/admin.model";
import { AdminSession, AdminSessionSchema } from "./models/admin-session.model";
import { Permission, PermissionSchema } from "./models/permission.model";
import {
  PermissionEndpoint,
  PermissionEndpointSchema,
} from "./models/permission-endpoint.model";
import { User, UserSchema } from "./models/user.model";
import { UserSession, UserSessionSchema } from "./models/user-session.model";
import { MongoServiceModule } from "./mongodb/mongo.module";
import { AdminSessionRepository, PermissionEndpointRepository, PermissionRepository } from "./repositories";
import { UserSessionRepository } from "./repositories/user-session.repository";
import { UserRepository } from "./repositories/user.repository";

const REGISTERED = [
  { name: AdminSession.name, schema: AdminSessionSchema },
  { name: UserSession.name, schema: UserSessionSchema },
  { name: User.name, schema: UserSchema },
  { name: Admin.name, schema: AdminSchema },
  { name: Permission.name, schema: PermissionSchema },
  { name: PermissionEndpoint.name, schema: PermissionEndpointSchema },
];

@Module({
  imports: [MongoServiceModule, MongooseModule.forFeature(REGISTERED)],
  providers: [
    AdminSessionRepository,
    UserRepository,
    UserSessionRepository,
    PermissionRepository,
    PermissionEndpointRepository,
  ],
  exports: [
    MongoServiceModule,
    AdminSessionRepository,
    UserRepository,
    UserSessionRepository,
    PermissionRepository,
    PermissionEndpointRepository,
    MongooseModule,
  ],
})
export class DataBaseModule {}
