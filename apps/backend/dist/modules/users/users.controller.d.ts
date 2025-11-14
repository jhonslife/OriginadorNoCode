import { UsersService } from './users.service';
import { SubmitKycDto } from './dto/submit-kyc.dto';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    /**
     * Submit KYC documents
     * Protected route - requires JWT
     */
    submitKyc(req: any, dto: SubmitKycDto): Promise<{
        kycSubmissionId: string;
        status: string;
        message: string;
        submittedAt: Date;
    }>;
    /**
     * Get KYC status
     * Protected route - requires JWT
     */
    getKycStatus(req: any): Promise<{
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
     * Protected route - requires JWT
     */
    getProfile(req: any): Promise<{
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
     * Protected route - requires JWT
     */
    updateProfile(req: any, data: any): Promise<{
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
}
