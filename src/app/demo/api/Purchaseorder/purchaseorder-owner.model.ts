export interface Purchaseorder {
    orderNbr?: string;
    vendorID?: string;
    type?: string;
    orderTotal?: number;
    currencyID?: string;
    //date?: Date;
    //promisedOn?: Date;
    date?: string;
    promisedOn?: string;
    status?: string;
    purchaseOrderId?: string;
    hasDetails?: boolean;
    hasReceptions?: boolean;  
  }