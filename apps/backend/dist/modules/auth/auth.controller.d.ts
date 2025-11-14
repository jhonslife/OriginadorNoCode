import { AuthService } from './auth.service';
import { SendCodeDto } from './dto/send-code.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    sendCode(dto: SendCodeDto): Promise<{
        code?: string | undefined;
        sessionId: `${string}-${string}-${string}-${string}-${string}`;
        message: string;
        expiresIn: string;
    }>;
    verifyCode(dto: VerifyCodeDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            phone: string;
            name: string;
            email: string | null;
            role: import(".prisma/client").$Enums.UserRole;
            kycStatus: import(".prisma/client").$Enums.KycStatus;
            phoneVerified: boolean;
        };
    }>;
    refresh(body: {
        refreshToken: string;
    }): Promise<{
        accessToken: string;
    }>;
}
