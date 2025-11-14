import { IsEnum, IsString, Length, IsUrl, IsNotEmpty } from 'class-validator';

export enum DocumentType {
  CPF = 'CPF',
  RG = 'RG',
  CNH = 'CNH',
  PASSPORT = 'PASSPORT',
}

export class SubmitKycDto {
  @IsEnum(DocumentType)
  @IsNotEmpty()
  documentType: DocumentType;

  @IsString()
  @Length(11, 20, { message: 'Document number must be between 11-20 characters' })
  @IsNotEmpty()
  documentNumber: string;

  @IsUrl()
  @IsNotEmpty()
  documentUrl: string;

  @IsUrl()
  @IsNotEmpty()
  selfieUrl: string;
}
