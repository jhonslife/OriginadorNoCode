import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  HttpCode,
  HttpStatus,
  Request,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { SubmitKycDto } from './dto/submit-kyc.dto';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  /**
   * Submit KYC documents
   * Protected route - requires JWT
   */
  @Post('kyc/submit')
  @HttpCode(HttpStatus.OK)
  async submitKyc(@Request() req: any, @Body() dto: SubmitKycDto) {
    return this.usersService.submitKyc(req.user.sub, dto);
  }

  /**
   * Get KYC status
   * Protected route - requires JWT
   */
  @Get('kyc/status')
  @HttpCode(HttpStatus.OK)
  async getKycStatus(@Request() req: any) {
    return this.usersService.getKycStatus(req.user.sub);
  }

  /**
   * Get user profile
   * Protected route - requires JWT
   */
  @Get('profile')
  @HttpCode(HttpStatus.OK)
  async getProfile(@Request() req: any) {
    return this.usersService.getUserProfile(req.user.sub);
  }

  /**
   * Update user profile
   * Protected route - requires JWT
   */
  @Patch('profile')
  @HttpCode(HttpStatus.OK)
  async updateProfile(@Request() req: any, @Body() data: any) {
    return this.usersService.updateUserProfile(req.user.sub, data);
  }
}
