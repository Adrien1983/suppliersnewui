export interface Acsetting {
    acumaticaBaseUrl?: string;
    acumaticaLoginName?: string;
    acumaticaLoginPassword?: string;
    acumaticaLoginEndpoint?: string;
    acumaticaVendorEndpoint?: string;
    acumaticaPurchaseOrderEndpoint?: string;
    acumaticaBillEndpoint?: string;
    acumaticaCheckEndpoint?: string;
    acumaticaReceptionEndpoint?: string;

    syncFrequencyMinutes?: number;
    //lastSyncDate?: Date;
    lastSyncDate?: string;
    lastSyncSuccessful?: boolean;
    executeSync?: boolean;
    isSyncing?: boolean;
    syncResult?: string;
    syncCount?: number;

    ownerUserId?: string;
    ownerUserName?: string;
    acumaticaSettingId?: string;
  }