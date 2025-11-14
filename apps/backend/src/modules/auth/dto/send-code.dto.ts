import { IsPhoneNumber, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class SendCodeDto {
  @IsPhoneNumber('BR')
  @IsNotEmpty()
  phone: string;
}
