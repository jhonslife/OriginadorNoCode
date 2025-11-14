export declare enum DocumentType {
    CPF = "CPF",
    RG = "RG",
    CNH = "CNH",
    PASSPORT = "PASSPORT"
}
export declare class SubmitKycDto {
    documentType: DocumentType;
    documentNumber: string;
    documentUrl: string;
    selfieUrl: string;
}
