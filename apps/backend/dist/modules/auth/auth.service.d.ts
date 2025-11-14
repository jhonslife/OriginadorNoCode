import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@database/prisma.service';
import { SendCodeDto } from './dto/send-code.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';
export declare class AuthService {
    private prisma;
    private jwtService;
    private configService;
    private logger;
    private authSessions;
    constructor(prisma: PrismaService, jwtService: JwtService, configService: ConfigService);
    /**
     * Send SMS code to user phone
     * - Generates random 6-digit code
     * - Stores in session (TODO: Redis)
     * - Sends SMS via Twilio
     * - Returns sessionId
     */
    sendCode(dto: SendCodeDto): Promise<{
        code?: string | undefined;
        sessionId: `${string}-${string}-${string}-${string}-${string}`;
        message: string;
        expiresIn: string;
    }>;
    /**
     * Verify SMS code and create/update user
     * - Validates code
     * - Finds or creates user
     * - Returns JWT tokens
     */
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
    /**
     * Validate JWT token (used by guards)
     */
    validateToken(token: string): Promise<any>;
    /**
     * Refresh access token
     */
    refreshToken(refreshToken: string): Promise<{
        accessToken: string;
    }>;
}
