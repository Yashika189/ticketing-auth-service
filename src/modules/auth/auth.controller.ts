import { Body, Controller, HttpCode, HttpStatus, Put, UseGuards } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { ApiBasicAuth, ApiOperation } from '@nestjs/swagger';
import { SUCCESS } from 'src/common/constants';
import { ResponseMessage } from 'src/common/decorators';
import { BasicAuthGuard } from 'src/middlewares/guards';
import { DeleteMedia, RemoveUserSessionRequest, UpdateDeviceTokenRequest } from 'src/proto/auth';
import { AuthService } from './auth.service';
import { PreSignedDto, PreSignedUrlsDto, UpdateDeviceTokenAxiosDto, UploadDto } from './dtos/admin-auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @GrpcMethod('AuthService', 'verifyToken')
  async verifyToken(authToken: { token: string, originalRequest?: any }) {
    try {
      const user = await this.authService.verifyToken(authToken.token, authToken.originalRequest);
      return user;
    } catch (error) {
      console.log('Error in grpc method verifyToken : ', { error });
      throw error;
    }
  }

  @GrpcMethod('AuthService', 'generateUserToken')
  async generateUserToken(userTokenData: any) {
    try {
      const user = await this.authService.generateLoginHistoryWithToken(userTokenData);
      return user;
    } catch (error) {
      console.log('Error in grpc method generateUserToken : ', { error });
      throw error;
    }
  }


  @GrpcMethod('AuthService', 'createResetPasswordToken')
  async createResetPasswordToken(tokenData: any) {
    try {
      const result = await this.authService.createResetPasswordToken(tokenData);
      return result;
    } catch (error) {
      console.log('Error in grpc method createResetPasswordToken : ', { error });
      throw error;
    }
  }

  @GrpcMethod('AuthService', 'getLastLogin')
  async getLastLogin(data: { userId: string }) {
    try {
      return await this.authService.getLastLogin(data.userId);
    } catch (error) {
      console.log('Error in grpc method getLastLogin : ', { error });
      throw error;
    }
  }

  @GrpcMethod('AuthService', 'logout')
  async logout(userTokenData: any) {
    try {
      const result = await this.authService.logout(userTokenData);
      return result;
    } catch (error) {
      console.log('Error in grpc method logout : ', { error });
      throw error;
    }
  }

  @GrpcMethod('AuthService', 'refreshToken')
  async refreshToken(data: { refreshToken?: string; refresh_token?: string }) {
    try {
      return await this.authService.refreshToken(data);
    } catch (error) {
      console.log('Error in grpc method refreshToken : ', { error });
      throw error;
    }
  }

  @GrpcMethod('AuthService', 'getPreSignedUrl')
  async getPreSignedUrl(params: PreSignedDto) {
    try {
      const result = await this.authService.getPreSignedUrl(params);
      return result;
    } catch (error) {
      console.log('Error in grpc method getPreSignedUrl : ', { error });
      throw error;
    }
  }

  @GrpcMethod('AuthService', 'getPreSignedUrls')
  async getPreSignedUrls(params: PreSignedUrlsDto) {
    try {
      const result = await this.authService.getPreSignedUrls(params.items);
      return result;
    } catch (error) {
      console.log('Error in grpc method getPreSignedUrls : ', { error });
      throw error;
    }
  }

  @GrpcMethod('AuthService', 'deleteMedia')
  async deleteMedia(params: DeleteMedia) {
    try {
      const result = await this.authService.deleteMedia(params);
      return result;
    } catch (error) {
      console.log('Error in grpc method deleteMedia : ', { error });
      throw error;
    }
  }

  //   @Post('verify')
  // async verifyToken(@Body() authToken: { token: string }) {
  //   const user = await this.authService.verifyToken(authToken.token);
  //   if (user) {
  //     return user;
  //   }
  //   return 'Token is valid';
  // }
  //   @Post("user-auth")
  // @ApiOperation({ summary: "authentication API for admin and user" })
  // @ApiBasicAuth()
  // @UseGuards(BasicAuthGuard)
  // @HttpCode(HttpStatus.OK)
  // @ResponseMessage(SUCCESS.DEFAULT)
  // async userAuthAxios(@Body() authToken: { token: string }) {
  //   try {
  //     const user = await this.authService.verifyToken(authToken.token);
  //     console.log({ user }, "useruseruseruseruseruser")
  //     return user;
  //   } catch (error) {
  //     console.log('Error in grpc method userAuth : ', { error });
  //     throw error;
  //   }
  // }

  //  @Post('generateUserToken')
  // @ApiOperation({ summary: "authentication API for generate User Token" })
  // @ApiBasicAuth()
  // @UseGuards(BasicAuthGuard)
  // @HttpCode(HttpStatus.OK)
  // @ResponseMessage(SUCCESS.DEFAULT)
  // async generateUserTokenAPI(@Body() userTokenData: any) {
  //   try {
  //     const result = { ...userTokenData };
  //     const user = await this.authService.generateLoginHistoryWithToken(result);
  //     return user;
  //   } catch (error) {
  //     console.log('Error in generateUserTokenAPI : ', { error });
  //     throw error;
  //   }
  // }

  // @Post('login')
  // async login(@Body() data: AdminLoginDto, @DeviceParams() headers: DeviceParamsDto) {
  //   return this.authService.login(data, headers);
  // }

  // @Post('forgot-password')
  // async forgotPassword(
  //   @Body() params: AdminForgotPasswordDto,
  //   @DeviceParams() headers: DeviceParamsDto,
  // ) {
  //   return this.authService.forgotPassword(params, headers);
  // }

  // @Post('resend-otp')
  // async resendOtp(
  //   @Body() params: AdminResendOtpDto,
  //   @DeviceParams() headers: DeviceParamsDto,
  // ) {
  //   return this.authService.resendOtp(params, headers);
  // }

  // @Post('reset-password')
  // async resetPassword(
  //   @Body() params: AdminResetPasswordDto,
  //   @DeviceParams() headers: DeviceParamsDto,
  // ) {
  //   return this.authService.resetPassword(params);
  // }

  // @UseGuards(JwtAuthGuard)
  // @Get('profile')
  // async getProfile(@User() user: any) {
  //   return this.authService.getProfile(user);
  // }

  // @UseGuards(JwtAuthGuard)
  // @Post('update-profile')
  // async updateProfile(
  //   @User() user: any,
  //   @Body() params: AdminUpdateProfileDto,
  // ) {
  //   return this.authService.updateProfile(user, params);
  // }

  // @Post('create-reset-password')
  // @ApiOperation({ summary: "authentication API for create reset password token" })
  // @HttpCode(HttpStatus.OK)
  // @ResponseMessage(SUCCESS.DEFAULT)
  // async createResetPasswordTokenApi(
  //   @Body() tokenData: any
  // ) {
  //   try {
  //     const result = await this.authService.createAdminResetPasswordToken(tokenData);
  //     return result;
  //   } catch (error) {
  //     console.log('Error in grpc method createResetPasswordToken : ', { error });
  //     throw error;
  //   }
  // }

  @GrpcMethod('AuthService', 'upload')
  async upload(params: UploadDto) {
    try {
      const result = await this.authService.upload(params);
      return result;
    } catch (error) {
      console.log('Error in grpc method upload : ', { error });
      throw error;
    }
  }

  @GrpcMethod('AuthService', 'removeUserSession')
  async removeUserSession(data: RemoveUserSessionRequest) {
    try {
      console.log("removeUserSession userId", data);
      const result = await this.authService.removeUserSession(data?.userId);
      return result;
    } catch (error) {
      console.log('Error in grpc method removeUserSession : ', { error });
      throw error;
    }
  }

  @GrpcMethod('AuthService', 'updateDeviceToken')
  async updateDeviceToken(data: UpdateDeviceTokenRequest) {
    try {
      const result = await this.authService.updateDeviceToken(data);
      return result;
    } catch (error) {
      console.log('Error in grpc method updateDeviceToken : ', { error });
      throw error;
    }
  }

  @Put('device-token')
  @ApiOperation({ summary: "Update user device token API (HTTP/axios variant of the updateDeviceToken RPC)" })
  @ApiBasicAuth()
  @UseGuards(BasicAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ResponseMessage(SUCCESS.DEVICE_TOKEN_UPDATED)
  async updateDeviceTokenAxios(@Body() data: UpdateDeviceTokenAxiosDto) {
    try {
      const result = await this.authService.updateDeviceToken(data);
      return result;
    } catch (error) {
      console.log('Error in updateDeviceTokenAxios : ', { error });
      throw error;
    }
  }

}

