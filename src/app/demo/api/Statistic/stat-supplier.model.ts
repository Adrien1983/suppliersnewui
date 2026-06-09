export interface PaymentsStatistic {
    paymentsCount?: number;
    openPaymentsCount?: number;
    closedPaymentsCount?: number;
  }

  export interface PurchaseOrdersStatistic {
    purchaseOrdersCount?: number;
    closedPurchaseOrdersCount?: number;
    openPurchaseOrdersCount?: number;
    completedPurchaseOrdersCount?: number;
    canceledPurchaseOrdersCount?: number;
  }

  export interface BillsStatistic {
    billsCount?: number;
    closedBillsCount?: number;
    openBillsCount?: number;
    onholdBillsCount?: number;
  }