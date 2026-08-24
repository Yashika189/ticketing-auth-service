import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PreSignedDto, UploadDto } from "src/modules/auth/dtos/admin-auth.dto";

@Injectable()
export class AWSServices {
  private s3: any;

  constructor(private readonly configService: ConfigService) {
    const region = this.configService.get("SERVER.AWS_REGION");
    // const AWS_ACCESS_KEY_ID = this.configService.get("SERVER.ACCESS_KEY");
    // const AWS_SECRET_ACCESS_KEY = this.configService.get("SERVER.SECRET_ACCESS_KEY");
    this.s3 = new S3Client({
      region: region,
      // credentials: {
      //   accessKeyId: AWS_ACCESS_KEY_ID,
      //   secretAccessKey: AWS_SECRET_ACCESS_KEY,
      // },
    });
  }

  async getPresignedUrl(params: PreSignedDto) {
    try {
      const subfolder = this.configService.get<string>("SERVER.S3_SUBFOLDER");
      const prefix = subfolder ? `${subfolder}/` : "";
      let key = prefix + params.uploadType + params.filename;
      const payload: any = {
        Bucket: this.configService.get("SERVER.BUCKET_NAME"),
        Key: key,
        ResponseContentDisposition: `attachment; filename="${params.filename}"`,
        ContentType: "application/octet-stream",
      };
      const command = new PutObjectCommand(payload);
      const presignedUrl = await getSignedUrl(this.s3, command, {
        expiresIn: this.configService.get("SERVER.S3_LINK_EXPIRY_TIME"),
      });
      if (presignedUrl) {
        return { presignedUrl, key };
      } else {
        return null;
      }
    } catch (error) {
      if (error?.response?.data) {
        throw error.response.data;
      } else {
        throw error;
      }
    }
  }

  async getPresignedUrls(params: PreSignedDto[]) {
    try {
      const promises = params.map(async (item) => {
        return this.getPresignedUrl(item);
      });

      const results = await Promise.all(promises);
      return results;
    } catch (error) {
      if (error?.response?.data) {
        throw error.response.data;
      } else {
        throw error;
      }
    }
  }

  async upload(params: UploadDto) {
    try {
      const command = new PutObjectCommand({
        Bucket: this.configService.get("SERVER.BUCKET_NAME"),
        Key: params.key,
        Body: params.content,
        ContentType: params.contentType,
      });

      await this.s3.send(command);

      return {
        fileUrl: `${this.configService.get("SERVER.AWS_CDN")}/${params.key}`,
      };
    } catch (error) {
      if (error?.response?.data) throw error.response.data;
      throw error;
    }
  }


  async deleteMedia(key: string) {
    console.log("key in aws service", key);
    try {
      console.log("vvvvvvvvvvvvv", this.configService.get("SERVER.BUCKET_NAME"));
      const command = new DeleteObjectCommand({
        Bucket: this.configService.get("SERVER.BUCKET_NAME"),
        Key: key,
      });

      await this.s3.send(command);

      return { message: "File deleted successfully", key };
    } catch (error) {
      if (error?.response?.data) throw error.response.data;
      throw error;
    }
  }
}
