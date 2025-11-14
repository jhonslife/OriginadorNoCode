export declare class KycStatusDto {
    status: string;
    userKycStatus?: string;
    lastSubmission?: {
        id: string;
        documentType: string;
        submittedAt: Date;
        reviewedAt?: Date;
        rejectionReason?: string;
    };
    message?: string;
}
