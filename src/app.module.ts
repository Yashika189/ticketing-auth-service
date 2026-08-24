import { Module, OnApplicationBootstrap } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_FILTER, APP_INTERCEPTOR } from "@nestjs/core";
import { AcceptLanguageResolver, I18nModule, QueryResolver } from "nestjs-i18n";
import { join } from "path";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { configuration } from "./config/configuration";
import { DataBaseModule } from "./database";
import { AllExceptionsFilter } from "./middlewares/filters/exceptions.filter";
import { ActivityLogInterceptor } from "./middlewares/interceptors/activity-log.interceptor";
import { SimpleResponseInterceptor } from "./middlewares/interceptors/response.interceptor";
import { ActivityLogModule } from "./modules/activity-log/activity-log.module";
import { AuthModule } from "./modules/auth/auth.module";
import { EncryptionModule } from "./providers/encryption";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // envFilePath:
      //   process.env['NODE_ENV'] === "local"
      //     ? join(__dirname, `../bin/${process.env.NODE_ENV}.env`)
      //     : undefined,
      load: [configuration],
    }),
    I18nModule.forRoot({
      fallbackLanguage: "en",
      loaderOptions: {
        path: join(__dirname, "../src/", "/i18n/"),
        watch: true,
      },
      resolvers: [QueryResolver, AcceptLanguageResolver],
    }),
    DataBaseModule,
    // RedisModule,
    EncryptionModule,
    AuthModule,
    ActivityLogModule
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // AdminRepository,
    {
      provide: APP_INTERCEPTOR,
      useClass: SimpleResponseInterceptor,
    },
    //  Activity logging interceptor is disabled for auth service
    // to avoid storing auth events (login/logout/password changes)
    // in the shared activity log. 
    // {
    //   provide: APP_INTERCEPTOR,
    //   useClass: ActivityLogInterceptor,
    // },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule implements OnApplicationBootstrap {
  constructor(
    private readonly configService: ConfigService
    // private readonly adminRepository: AdminRepository,
  ) { }

  async onApplicationBootstrap() {
    // const adminData = {
    //   fullName: this.configService.get<string>('ADMIN_CREDENTIALS.NAME'),
    //   email: this.configService.get<string>('ADMIN_CREDENTIALS.EMAIL'),
    //   password: this.configService.get<string>('ADMIN_CREDENTIALS.PASSWORD'),
    // };
    // const step1 = await this.adminRepository.findByEmail(adminData.email);
    // if (!step1) await this.adminRepository.createAdmin(adminData);
  }
}
