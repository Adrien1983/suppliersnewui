export interface Bill {
    referenceNbr?: string;
    vendor?: string;
    type?: string;
    status?: string;
    //date?: Date;
    date?: string;
    vendorRef?: string;
    currencyID?: string;
    terms?: string;
    //dueDate?: Date;
    dueDate?: string;
    amount?: number;
    balance?: number;
    billId?: string;
    hasDetails?: boolean;
    hasPayments?: boolean  
  }