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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const crypto_1 = require("crypto");
const prisma_service_1 = require("../../database/prisma.service");
let AuthService = class AuthService {
    constructor(prisma, jwtService, configService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.configService = configService;
        this.logger = new common_1.Logger('AuthService');
        this.authSessions = new Map();
    }
    /**
     * Send SMS code to user phone
     * - Generates random 6-digit code
     * - Stores in session (TODO: Redis)
     * - Sends SMS via Twilio
     * - Returns sessionId
     */
    async sendCode(dto) {
        try {
            // 1. Generate code
            const code = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
            const sessionId = (0, crypto_1.randomUUID)();
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
            // 2. Store in memory (TODO: Redis cache)
            this.authSessions.set(sessionId, {
                code,
                phone: dto.phone,
                expiresAt,
            });
            // 3. Send SMS via Twilio (mock in development)
            this.logger.log(`📱 SMS enviado para ${dto.phone}: Código ${code}`);
            console.log(`\n🔑 DEBUG AUTH CODE: ${code} (valid for 10 minutes)\n`);
            // TODO: Implement real Twilio SMS
            // await this.twilioService.sendSms({
            //   to: dto.phone,
            //   body: `CorrePix: Seu código é ${code}. Válido por 10 minutos.`,
            // });
            return {
                sessionId,
                message: 'Código enviado para o telefone',
                expiresIn: '10 minutes',
                // DEBUG: Remove in production
                ...(this.configService.get('NODE_ENV') === 'development' && { code }),
            };
        }
        catch (error) {
            this.logger.error('Erro ao enviar código:', error);
            throw new common_1.BadRequestException('Falha ao enviar código SMS');
        }
    }
    /**
     * Verify SMS code and create/update user
     * - Validates code
     * - Finds or creates user
     * - Returns JWT tokens
     */
    async verifyCode(dto) {
        try {
            // 1. Retrieve stored code
            const session = this.authSessions.get(dto.sessionId);
            if (!session) {
                throw new common_1.BadRequestException('Sessão expirada ou inválida');
            }
            if (session.expiresAt < new Date()) {
                this.authSessions.delete(dto.sessionId);
                throw new common_1.BadRequestException('Código expirado');
            }
            if (session.code !== dto.code) {
                throw new common_1.BadRequestException('Código inválido');
            }
            // 2. Find or create user
            let user = await this.prisma.user.findUnique({
                where: { phone: session.phone },
                include: {
                    reputation: true,
                    wallet: true,
                },
            });
            if (!user) {
                user = await this.prisma.user.create({
                    data: {
                        phone: session.phone,
                        email: `${session.phone.replace(/\D/g, '')}@correpix.local`,
                        cpf: 'PENDING_KYC',
                        name: 'Novo Usuário',
                        role: 'EXECUTOR',
                        phoneVerified: true,
                        reputation: {
                            create: {},
                        },
                        wallet: {
                            create: {
                                balance: 0,
                            },
                        },
                    },
                    include: {
                        reputation: true,
                        wallet: true,
                    },
                });
                this.logger.log(`✨ New user created: ${user.id}`);
            }
            else if (!user.phoneVerified) {
                await this.prisma.user.update({
                    where: { id: user.id },
                    data: { phoneVerified: true },
                });
            }
            // 3. Generate JWT tokens
            const payload = {
                sub: user.id,
                phone: user.phone,
                role: user.role,
            };
            const accessToken = this.jwtService.sign(payload, {
                expiresIn: this.configService.get('JWT_EXPIRATION', '24h'),
            });
            const refreshToken = this.jwtService.sign({ ...payload, type: 'refresh' }, { expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION', '7d') });
            // 4. Clean up session
            this.authSessions.delete(dto.sessionId);
            return {
                accessToken,
                refreshToken,
                user: {
                    id: user.id,
                    phone: user.phone,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    kycStatus: user.kycStatus,
                    phoneVerified: user.phoneVerified,
                },
            };
        }
        catch (error) {
            this.logger.error('Erro ao verificar código:', error.message);
            if (error instanceof common_1.BadRequestException) {
                throw error;
            }
            throw new common_1.BadRequestException('Falha ao verificar código');
        }
    }
    /**
     * Validate JWT token (used by guards)
     */
    async validateToken(token) {
        try {
            const payload = this.jwtService.verify(token);
            return payload;
        }
        catch (error) {
            this.logger.error('Token inválido:', error.message);
            throw new common_1.BadRequestException('Token inválido ou expirado');
        }
    }
    /**
     * Refresh access token
     */
    async refreshToken(refreshToken) {
        try {
            const payload = this.jwtService.verify(refreshToken);
            if (payload.type !== 'refresh') {
                throw new common_1.BadRequestException('Token inválido');
            }
            const user = await this.prisma.user.findUnique({
                where: { id: payload.sub },
            });
            if (!user) {
                throw new common_1.BadRequestException('Usuário não encontrado');
            }
            const newAccessToken = this.jwtService.sign({
                sub: user.id,
                phone: user.phone,
                role: user.role,
            }, { expiresIn: this.configService.get('JWT_EXPIRATION', '24h') });
            return { accessToken: newAccessToken };
        }
        catch (error) {
            this.logger.error('Erro ao renovar token:', error.message);
            throw new common_1.BadRequestException('Falha ao renovar token');
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
