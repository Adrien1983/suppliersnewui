export interface PaymentsStatistic {
    paymentsCount?: number;
    openPaymentsCount?: number;
    closedPaymentsCount?: number;
  }

  export interface PurchaseOrdersStatistic {
    purchaseOrdersCount?: number;
    openPurchaseOrdersCount?: number;
    closedPurchaseOrdersCount?: number;
    completedPurchaseOrdersCount?: number;
    canceledPurchaseOrdersCount?: number;
  }

  export interface BillsStatistic {
    billsCount?: number;
    openBillsCount?: number;
    closedBillsCount?: number;
    onholdBillsCount?: number;
  }