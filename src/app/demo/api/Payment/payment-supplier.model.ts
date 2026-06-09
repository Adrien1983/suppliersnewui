export interface Payment {
    referenceNbr?: string;
    vendor?: string;
    type?: string;
    status?: string;
    //applicationDate?: Date;
    applicationDate?: string;
    paymentRef?: string;
    paymentMethod?: string;
    currencyID?: string;
    description?: string;
    paymentAmount?: number;
    paymentId?: string;
    billId?: string;
  }