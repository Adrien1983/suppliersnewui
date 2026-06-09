export interface Purchaseorder {
    orderNbr?: string;
    vendorID?: string;
    type?: string;
    orderTotal?: number;
    currencyID?: string;
    //date?: Date;
    date?: string;
    //promisedOn?: Date;
    promisedOn?: string;
    status?: string;
    purchaseOrderId?: string;
    hasDetails?: boolean;
    hasReceptions?: boolean;  
  }