import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested
} from 'class-validator';
import { STORAGE_PATH, VALIDATION_MESSAGE } from 'src/common/constants';

export class AdminLoginDto {
  @ApiProperty({ example: 'example@gmail.com', description: 'admin email' })
  @IsEmail({}, { message: VALIDATION_MESSAGE.INVALID_EMAIL_ADDRESS })
  @IsNotEmpty()
  @Transform((param) => param.value.toLowerCase())
  readonly email: string;

  @ApiProperty({ example: 'password@123', description: 'Admin password' })
  @IsNotEmpty()
  @MinLength(6)
  readonly password: string;
}

export class AdminForgotPasswordDto {
  @ApiProperty({ example: 'example@gmail.com', description: 'admin email' })
  @IsEmail({}, { message: VALIDATION_MESSAGE.INVALID_EMAIL_ADDRESS })
  @IsNotEmpty()
  @Transform((param) => param.value.toLowerCase())
  readonly email: string;
}

export class AdminResendOtpDto {
  @ApiProperty({ example: 'example@gmail.com', description: 'admin email' })
  @IsEmail({}, { message: VALIDATION_MESSAGE.INVALID_EMAIL_ADDRESS })
  @IsNotEmpty()
  @Transform((param) => param.value.toLowerCase())
  readonly email: string;
}

export class AdminUpdateProfileDto {
  @ApiProperty({ example: 'John Doe', description: "admin name" })
  @IsString()
  @IsOptional()
  readonly fullName?: string;

  @ApiProperty({ example: "profilepic.png", description: "Admin profile picture" })
  @IsString()
  @IsOptional()
  readonly profilePicture?: string;

  @ApiProperty({ example: "countryCode", description: "Country code" })
  @IsString()
  @IsOptional()
  readonly countryCode?: string;

  @ApiProperty({ example: "phone", description: "Phone" })
  @IsString()
  @IsOptional()
  readonly phone?: string;

  @ApiProperty({ example: "dob", description: "Date of birth" })
  @IsString()
  @IsOptional()
  readonly dob?: string;
}

export class AdminResetPasswordDto {
  @ApiProperty({ description: "verification token" })
  @IsEmail()
  @IsNotEmpty()
  readonly email: string;

  @ApiProperty({ example: "otp", description: "OTP" })
  @IsString()
  @IsNotEmpty()
  readonly otp: string;

  @ApiProperty({ example: "Password@123", description: "New password will be entered here" })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  readonly password: string;

  @ApiProperty({ example: "Password@123", description: "New password will be entered here" })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  readonly confirmPassword: string;
}

export class ChangePasswordDto {
  @ApiProperty({ example: "Password@123", description: "Old Password will be entered here" })
  @IsString()
  @IsNotEmpty()
  readonly currentPassword: string;

  @ApiProperty({ example: "Password@123", description: "New password will be entered here" })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  readonly newPassword: string;

  @ApiProperty({ example: "Password@123", description: "Confirm password will be entered here" })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  readonly confirmPassword: string;
}

export class PreSignedDto {
  @ApiProperty({ description: "upload type", enum: STORAGE_PATH })
  @IsString()
  @IsNotEmpty()
  @IsEnum(STORAGE_PATH)
  readonly uploadType: STORAGE_PATH;

  @ApiProperty({ example: "image.jpg", description: "file name" })
  @IsString()
  @IsNotEmpty()
  readonly filename: string;
}

export class PreSignedUrlsDto {
  @ApiProperty({
    description: "Array of upload items", type: [PreSignedDto], example: [
      { uploadType: "xlsx/", filename: "abc.xlsx" },
      { uploadType: "profile/", filename: "image.jpg" }
    ]
  })
  @IsArray()
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => PreSignedDto)
  readonly items: PreSignedDto[];
}

export class UpdateDeviceTokenAxiosDto {
  @ApiProperty({ description: "User id" })
  @IsString()
  @IsNotEmpty()
  readonly userId: string;

  @ApiProperty({ description: "Device id" })
  @IsString()
  @IsNotEmpty()
  readonly deviceId: string;

  @ApiProperty({ description: "Push notification device token (FCM/APNS)" })
  @IsString()
  @IsNotEmpty()
  readonly deviceToken: string;

  @ApiProperty({ description: "User type", required: false })
  @IsString()
  @IsOptional()
  readonly userType?: string;
}

export class UploadDto {
  @ApiProperty({ description: "content" })
  @IsNotEmpty()
  readonly content: any;

  @ApiProperty({ description: "key" })
  @IsString()
  @IsNotEmpty()
  readonly key: string;

  @ApiProperty({ description: "content type" })
  @IsString()
  @IsNotEmpty()
  readonly contentType: string;
}

