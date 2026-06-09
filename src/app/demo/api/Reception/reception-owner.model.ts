
  export interface Reception {  
    receptionId?: string;
    vendorID?: string;
    createdAt?: Date;
    //updatedAt?: Date;
    updatedAt?: string;
    note?: string;
    currencyID?: string;
    orderTotal?: number;
    //docDate?: Date;
    docDate?: string;
    type?: string;
    docType?: string;
    invoiceNbr?: string;
    orderNbr?: string;
    //receiptDate?: Date;
    receiptDate?: string;
    receiptNbr?: string;
    refNbr?: string;
    unbilledQty?: number;
    custom?: string;
    fileName?: string;
    uploadedFromPortal?: boolean;
    uploadedResult?: string;
    xmlContent?: string;
  }