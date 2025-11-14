import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { PrismaService } from '@database/prisma.service';
import { SendCodeDto } from './dto/send-code.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';

@Injectable()
export class AuthService {
  private logger = new Logger('AuthService');
  private authSessions = new Map<string, { code: string; phone: string; expiresAt: Date }>();

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * Send SMS code to user phone
   * - Generates random 6-digit code
   * - Stores in session (TODO: Redis)
   * - Sends SMS via Twilio
   * - Returns sessionId
   */
  async sendCode(dto: SendCodeDto) {
    try {
      // 1. Generate code
      const code = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
      const sessionId = randomUUID();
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
    } catch (error) {
      this.logger.error('Erro ao enviar código:', error);
      throw new BadRequestException('Falha ao enviar código SMS');
    }
  }

  /**
   * Verify SMS code and create/update user
   * - Validates code
   * - Finds or creates user
   * - Returns JWT tokens
   */
  async verifyCode(dto: VerifyCodeDto) {
    try {
      // 1. Retrieve stored code
      const session = this.authSessions.get(dto.sessionId);

      if (!session) {
        throw new BadRequestException('Sessão expirada ou inválida');
      }

      if (session.expiresAt < new Date()) {
        this.authSessions.delete(dto.sessionId);
        throw new BadRequestException('Código expirado');
      }

      if (session.code !== dto.code) {
        throw new BadRequestException('Código inválido');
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
      } else if (!user.phoneVerified) {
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

      const refreshToken = this.jwtService.sign(
        { ...payload, type: 'refresh' },
        { expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION', '7d') },
      );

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
    } catch (error) {
      this.logger.error('Erro ao verificar código:', error.message);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Falha ao verificar código');
    }
  }

  /**
   * Validate JWT token (used by guards)
   */
  async validateToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      return payload;
    } catch (error) {
      this.logger.error('Token inválido:', error.message);
      throw new BadRequestException('Token inválido ou expirado');
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);

      if (payload.type !== 'refresh') {
        throw new BadRequestException('Token inválido');
      }

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new BadRequestException('Usuário não encontrado');
      }

      const newAccessToken = this.jwtService.sign(
        {
          sub: user.id,
          phone: user.phone,
          role: user.role,
        },
        { expiresIn: this.configService.get('JWT_EXPIRATION', '24h') },
      );

      return { accessToken: newAccessToken };
    } catch (error) {
      this.logger.error('Erro ao renovar token:', error.message);
      throw new BadRequestException('Falha ao renovar token');
    }
  }
}
