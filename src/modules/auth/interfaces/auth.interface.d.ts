declare namespace Auth {

  export interface login {
    email?: string;
    password?: string;
  }

  export interface CreateToken {
    userId: string;
    deviceId?: string;
    deviceToken?: string;
    accessTokenKey?: string;
    refreshTokenKey?: string;
    type: string;
    userType: string;
    deviceType?: string;

  }
}