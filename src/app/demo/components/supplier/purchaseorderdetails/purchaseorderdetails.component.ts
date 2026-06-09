import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Table } from 'primeng/table';
import { PurchaseorderService } from 'src/app/demo/service/Supplier/Purchaseorder/purchaseorder.service';
import { DatePipe } from '@angular/common';
import { Purchaseorderdetails } from 'src/app/demo/api/Purchaseorder/purchaseorderdetails-supplier.model';
import { ActivatedRoute } from '@angular/router';
import { ErrorService } from '../../../service/error.service';

@Component({
    selector: 'app-purchaseorderdetails',
    templateUrl: './purchaseorderdetails.component.html',
    styleUrl: './purchaseorderdetails.component.scss',
    providers: [MessageService, DatePipe]
})
export class PurchaseorderdetailsComponent implements OnInit {
    purchaseOrderId: string;
    orderNbr: string | null = null;

    purchaseorderdetails: Purchaseorderdetails[] = [];

    purchaseorderdetail: Purchaseorderdetails = {};

    cols: any[] = [];

    loading: boolean = false; // Add this property

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown

    //rowsPerPageOptions = [5, 10, 20];
    
    constructor(
      private route: ActivatedRoute,
      private messageService: MessageService,
      private purchaseorderService: PurchaseorderService,
      private datePipe: DatePipe,
      private errorService: ErrorService
    ) { }

    ngOnInit() {
        this.purchaseOrderId = this.route.snapshot.params['id'];
        this.orderNbr = this.route.snapshot.queryParams['orderNbr'] || null;

        this.loading = true; // Start loading
        this.purchaseorderService.getPurchaseOrderDetails(this.purchaseOrderId).subscribe(
          data => {
            this.purchaseorderdetails = data;
            this.loading = false; // Stop loading
          },
          error => this.handleError(error, 'Error loading purchase order details')
        );

        this.cols = [
          { field: 'inventoryId', header: 'Inventory Id' },
          { field: 'lineDescription', header: 'Line description' },
          { field: 'uom', header: 'UOM' },
          { field: 'orderedQty', header: 'Order Qty' },
          { field: 'qtyOnReceipts', header: 'Received Qty' },
          { field: 'unitCost', header: 'Unit cost' },
          { field: 'amount', header: 'Amount' },
          { field: 'promised', header: 'Promised date' },
        ];
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    formatDate(date: string): string {
      return this.datePipe.transform(date, 'dd-MM-yyyy');
    }

    // Method to handle errors
    handleError(error: any, defaultMessage: string): void 
    {
      this.loading = false; // Stop loading even if there's an error
      if (error.status === 401) {
        if (!this.sessionExpiredMessageShown) {
            this.messageService.add({
                key: 'purchaseorderdetails-supplier',
                severity: 'warn',
                summary: 'Session Expired',
                detail: 'Your session has expired. Please log in again.',
                life: 3000
            });
            this.errorService.handleUnauthorizedError();
            this.sessionExpiredMessageShown = true; // Set the flag to true
        }
      } else {
          this.messageService.add({
              key: 'purchaseorderdetails-supplier',
              severity: 'error',
              summary: 'Error',
              detail: error.detail || defaultMessage,
              life: 3000
          });
      }
    }
}

