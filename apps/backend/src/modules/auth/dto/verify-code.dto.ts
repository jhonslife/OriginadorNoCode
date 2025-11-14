import { IsUUID, IsString, Length, IsNotEmpty } from 'class-validator';

export class VerifyCodeDto {
  @IsUUID()
  @IsNotEmpty()
  sessionId: string;

  @IsString()
  @Length(6, 6, { message: 'Code must be exactly 6 digits' })
  @IsNotEmpty()
  code: string;
}
