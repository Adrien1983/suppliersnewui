export interface License {
    validFrom?: Date;
    validUntil?: Date;
    status?: string;
    ownerUserId?: string;
    ownerUserName?: string;
    licenseId?: string;
    daysUntilExpiration?: number;
  }