export interface Purchaseorderdetails {
    inventoryId?: string;
    lineDescription?: string;
    uom?: string;
    orderedQty?: number;
    qtyOnReceipts?: number;
    unitCost?: number;
    amount?: number;
    promised?: Date;
    purchaseOrderDetailId?: string;   
  }