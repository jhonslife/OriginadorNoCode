"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../database/prisma.service");
let UsersService = class UsersService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger('UsersService');
    }
    /**
     * Submit KYC documents
     * - Validates document format
     * - Creates KYC submission record
     * - Stores document URLs
     * - Triggers automatic validation (mock)
     */
    async submitKyc(userId, dto) {
        try {
            // 1. Check if user exists
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
            });
            if (!user) {
                throw new common_1.NotFoundException('Usuário não encontrado');
            }
            // 2. Validate document number format (basic CPF validation)
            if (dto.documentType === 'CPF') {
                if (!this.isValidCpf(dto.documentNumber)) {
                    throw new common_1.BadRequestException('CPF inválido');
                }
            }
            // 3. Check if already submitted (pending review)
            const pendingSubmission = await this.prisma.kycSubmission.findFirst({
                where: {
                    userId,
                    status: 'PENDING',
                },
            });
            if (pendingSubmission) {
                throw new common_1.BadRequestException('Você já possui uma submissão de KYC pendente de revisão');
            }
            // 4. Create KYC submission
            const kycSubmission = await this.prisma.kycSubmission.create({
                data: {
                    userId,
                    documentType: dto.documentType,
                    documentNumber: dto.documentNumber,
                    documentUrl: dto.documentUrl,
                    selfieUrl: dto.selfieUrl,
                    status: 'PENDING',
                    submittedAt: new Date(),
                },
            });
            // 5. Trigger automatic validation (mock)
            await this.validateKycAutomatically(userId, kycSubmission.id, dto);
            // 6. Update user KYC status
            await this.prisma.user.update({
                where: { id: userId },
                data: { kycStatus: 'IN_REVIEW' },
            });
            this.logger.log(`✅ KYC submitted for user ${userId}`);
            return {
                kycSubmissionId: kycSubmission.id,
                status: 'PENDING',
                message: 'KYC enviado para revisão',
                submittedAt: kycSubmission.submittedAt,
            };
        }
        catch (error) {
            this.logger.error('Erro ao submeter KYC:', error.message);
            if (error instanceof common_1.BadRequestException ||
                error instanceof common_1.NotFoundException) {
                throw error;
            }
            throw new common_1.BadRequestException('Falha ao submeter KYC');
        }
    }
    /**
     * Get KYC status
     */
    async getKycStatus(userId) {
        try {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
            });
            if (!user) {
                throw new common_1.NotFoundException('Usuário não encontrado');
            }
            // Get latest KYC submission
            const latestSubmission = await this.prisma.kycSubmission.findFirst({
                where: { userId },
                orderBy: { createdAt: 'desc' },
            });
            if (!latestSubmission) {
                return {
                    status: 'NOT_SUBMITTED',
                    message: 'Nenhuma submissão de KYC encontrada',
                    lastSubmission: null,
                };
            }
            return {
                status: latestSubmission.status,
                userKycStatus: user.kycStatus,
                lastSubmission: {
                    id: latestSubmission.id,
                    documentType: latestSubmission.documentType,
                    submittedAt: latestSubmission.submittedAt,
                    reviewedAt: latestSubmission.reviewedAt,
                    rejectionReason: latestSubmission.rejectionReason,
                },
            };
        }
        catch (error) {
            this.logger.error('Erro ao obter status KYC:', error.message);
            if (error instanceof common_1.NotFoundException) {
                throw error;
            }
            throw new common_1.BadRequestException('Falha ao obter status KYC');
        }
    }
    /**
     * Get user profile
     */
    async getUserProfile(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                reputation: true,
                wallet: true,
                addresses: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('Usuário não encontrado');
        }
        return {
            id: user.id,
            phone: user.phone,
            email: user.email,
            name: user.name,
            bio: user.bio,
            avatarUrl: user.avatarUrl,
            role: user.role,
            kycStatus: user.kycStatus,
            phoneVerified: user.phoneVerified,
            emailVerified: user.emailVerified,
            reputation: user.reputation,
            wallet: user.wallet,
            addresses: user.addresses,
            createdAt: user.createdAt,
        };
    }
    /**
     * Update user profile
     */
    async updateUserProfile(userId, data) {
        const user = await this.prisma.user.update({
            where: { id: userId },
            data: {
                name: data.name || undefined,
                bio: data.bio || undefined,
                avatarUrl: data.avatarUrl || undefined,
                email: data.email || undefined,
            },
            include: {
                reputation: true,
                wallet: true,
            },
        });
        return {
            id: user.id,
            phone: user.phone,
            email: user.email,
            name: user.name,
            bio: user.bio,
            avatarUrl: user.avatarUrl,
            role: user.role,
            kycStatus: user.kycStatus,
            reputation: user.reputation,
            wallet: user.wallet,
        };
    }
    // ============================================================
    // PRIVATE HELPERS
    // ============================================================
    /**
     * Validate CPF format (basic check)
     * Real implementation should use algorithm
     */
    isValidCpf(cpf) {
        // Remove non-digits
        const cleaned = cpf.replace(/\D/g, '');
        // Must be 11 digits
        if (cleaned.length !== 11) {
            return false;
        }
        // Check if all digits are the same
        if (/^(\d)\1{10}$/.test(cleaned)) {
            return false;
        }
        // TODO: Implement proper CPF validation algorithm
        // For MVP, this basic check is enough
        return true;
    }
    /**
     * Automatic KYC validation (mock implementation)
     * In production: call document verification service
     */
    async validateKycAutomatically(userId, submissionId, dto) {
        try {
            // Simulate async validation
            // In production: call external API for OCR/document verification
            const isValid = Math.random() > 0.3; // 70% approval rate for demo
            if (isValid) {
                // Auto-approve
                await this.prisma.kycSubmission.update({
                    where: { id: submissionId },
                    data: {
                        status: 'APPROVED',
                        reviewedAt: new Date(),
                    },
                });
                await this.prisma.user.update({
                    where: { id: userId },
                    data: { kycStatus: 'APPROVED' },
                });
                this.logger.log(`✅ KYC auto-approved for user ${userId}`);
            }
            else {
                // Mark for manual review (in production)
                this.logger.log(`⏳ KYC marked for manual review: ${userId}`);
            }
        }
        catch (error) {
            this.logger.error('Erro na validação automática de KYC:', error);
        }
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
