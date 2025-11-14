import { PrismaService } from '@database/prisma.service';
import { SubmitKycDto } from './dto/submit-kyc.dto';
export declare class UsersService {
    private prisma;
    private logger;
    constructor(prisma: PrismaService);
    /**
     * Submit KYC documents
     * - Validates document format
     * - Creates KYC submission record
     * - Stores document URLs
     * - Triggers automatic validation (mock)
     */
    submitKyc(userId: string, dto: SubmitKycDto): Promise<{
        kycSubmissionId: string;
        status: string;
        message: string;
        submittedAt: Date;
    }>;
    /**
     * Get KYC status
     */
    getKycStatus(userId: string): Promise<{
        status: string;
        message: string;
        lastSubmission: null;
        userKycStatus?: undefined;
    } | {
        status: import(".prisma/client").$Enums.KycStatus;
        userKycStatus: import(".prisma/client").$Enums.KycStatus;
        lastSubmission: {
            id: string;
            documentType: string;
            submittedAt: Date;
            reviewedAt: Date | null;
            rejectionReason: string | null;
        };
        message?: undefined;
    }>;
    /**
     * Get user profile
     */
    getUserProfile(userId: string): Promise<{
        id: string;
        phone: string;
        email: string | null;
        name: string;
        bio: string | null;
        avatarUrl: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        kycStatus: import(".prisma/client").$Enums.KycStatus;
        phoneVerified: boolean;
        emailVerified: boolean;
        reputation: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            totalRatings: number;
            averageRating: number;
            completedMissions: number;
            cancelledMissions: number;
            disputedMissions: number;
            responseTimeAvg: number;
            trustScore: number;
            isVerified: boolean;
            isSuperuser: boolean;
            userId: string;
        } | null;
        wallet: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            balance: number;
            totalEarned: number;
            totalSpent: number;
            totalWithdrawn: number;
            pixKey: string | null;
            bankAccount: string | null;
            userId: string;
        } | null;
        addresses: {
            number: string;
            city: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            street: string;
            complement: string | null;
            neighborhood: string;
            state: string;
            zipCode: string;
            latitude: number;
            longitude: number;
            isDefault: boolean;
        }[];
        createdAt: Date;
    }>;
    /**
     * Update user profile
     */
    updateUserProfile(userId: string, data: any): Promise<{
        id: string;
        phone: string;
        email: string | null;
        name: string;
        bio: string | null;
        avatarUrl: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        kycStatus: import(".prisma/client").$Enums.KycStatus;
        reputation: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            totalRatings: number;
            averageRating: number;
            completedMissions: number;
            cancelledMissions: number;
            disputedMissions: number;
            responseTimeAvg: number;
            trustScore: number;
            isVerified: boolean;
            isSuperuser: boolean;
            userId: string;
        } | null;
        wallet: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            balance: number;
            totalEarned: number;
            totalSpent: number;
            totalWithdrawn: number;
            pixKey: string | null;
            bankAccount: string | null;
            userId: string;
        } | null;
    }>;
    /**
     * Validate CPF format (basic check)
     * Real implementation should use algorithm
     */
    private isValidCpf;
    /**
     * Automatic KYC validation (mock implementation)
     * In production: call document verification service
     */
    private validateKycAutomatically;
}
