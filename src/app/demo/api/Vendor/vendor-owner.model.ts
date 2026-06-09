export interface Detail {
    vendorID?: string;
    vendorName?: string;
    email?: string;
    phone1?: string;
    phone1Type?: string;
    phone2?: string;
    phone2Type?: string;
    currencyID?: string;
    taxRegistrationID?: string;
    acumaticaSupplierDataId?: number;
    HasPurchaseOrders?: boolean;
    HasBills?: boolean;
    HasPayments?: boolean;
    HasReceptions?: boolean;
  }