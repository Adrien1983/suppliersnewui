export interface OwnerDetails {
  userName?: string;
  email?: string;
  address?: string;
  companyName?: string;
  phoneNumber?: string;
}

export interface LicenseDetails {
  validFrom?: Date;
  validUntil?: Date;
  status?: string;
  daysUntilExpiration?: number;
}