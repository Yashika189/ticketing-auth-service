export * from './app.constants';
export * from './message.constants';

export const SUCCESS = {
    DEFAULT: 'Success',
    LOGIN: 'Login successful',
    FORGOT_PASSWORD: 'Forgot password email sent successfully',
    RESEND_VERIFICATION_LINK: 'Verification link sent successfully',
    PROFILE: 'Profile fetched successfully',
    UPDATE_PROFILE: 'Profile updated successfully',
    RESET_PASSWORD: 'Password reset successfully',
    LOGOUT: 'Logout successful',
    CHANGE_PASSWORD: 'Password changed successfully',
    RESET_PASSWORD_EMAIL_SENT: 'Reset password email sent successfully',
    PASSWORD_RESET: 'Password reset successful',
    PROFILE_UPDATED: 'Profile updated successfully',
    PASSWORD_CHANGED: 'Password changed successfully',
    OTP_SENT: 'OTP sent successfully',
    DEVICE_TOKEN_UPDATED: 'Device token updated successfully',
};

export const ERROR = {
    DEFAULT: 'Something went wrong',
    INVALID_EMAIL: 'Invalid email',
    BLOCKED: 'Your account has been deactivated, kindly contact admin.',
    INCORRECT_PASSWORD: 'Incorrect password',
    TOKEN_GENERATE_ERROR: 'Error generating token',
    INVALID_OTP: 'Invalid OTP',
    OTP_EXPIRED: 'OTP expired',
    EMAIL_EXISTS: 'Email already exists',
    UNAUTHORIZED_ACCESS: 'Unauthorized access',
    USER_NOT_FOUND: 'User not found',
    INVALID_RESET_TOKEN: 'Invalid reset token',
    INVALID_TOKEN: 'Invalid token',
    PASSWORD_MISMATCH: 'New password and confirm password do not match',
    FORGOT_BLOCKED: (attempts: number) => `Too many attempts. Please try again after ${attempts} minutes.`,
    ATTEMPTS_EXHAUSTED: 'Maximum attempts reached. Please try again later.',
    DEVICE_CONTEXT_REQUIRED:
        'Device identifier is required to end this session. Use the same device headers as login or re-authenticate.',
};