import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Table } from 'primeng/table';
import { BillService } from 'src/app/demo/service/Owner/Bill/bill.service';
import { DatePipe } from '@angular/common';
import { Billdetails } from 'src/app/demo/api/Bill/billdetails-owner.model';
import { ActivatedRoute } from '@angular/router';
import { ErrorService } from '../../../service/error.service';

@Component({
    selector: 'app-owner-billdetails',
    templateUrl: './billdetails.component.html',
    styleUrl: './billdetails.component.scss',
    providers: [MessageService, DatePipe]
})
export class BilldetailsComponent implements OnInit {
    billId: string;
    referenceNbr: string | null = null;

    billdetails: Billdetails[] = [];

    billdetail: Billdetails = {};

    cols: any[] = [];

    loading: boolean = false; // Add this property

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown

    //rowsPerPageOptions = [5, 10, 20];
    
    constructor(
      private route: ActivatedRoute,
      private messageService: MessageService,
      private billService: BillService,
      private datePipe: DatePipe,
      private errorService: ErrorService
    ) { }

    ngOnInit() {
        this.billId = this.route.snapshot.params['id'];
        this.referenceNbr = this.route.snapshot.queryParams['referenceNbr'] || null;

        this.loading = true; // Start loading
        this.billService.getBillDetails(this.billId).subscribe(
          data => {
            this.billdetails = data;
            this.loading = false; // Stop loading
            //console.log('Bill details:', this.billdetails);
          },
          error => this.handleError(error, 'Error loading bill details')
        );
        
        this.cols = [
          { field: 'poOrderNbr', header: 'PO number' },
          { field: 'inventoryID', header: 'Inventory Id' },
          { field: 'description', header: 'Description' },
          { field: 'qty', header: 'Qty' },
          { field: 'uom', header: 'Uom' },
          { field: 'unitCost', header: 'Unit cost' },
          { field: 'amount', header: 'Amount' },
          { field: 'poReceiptNbr', header: 'PO receipt number' },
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
                key: 'billdetails-owner',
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
              key: 'billdetails-owner',
              severity: 'error',
              summary: 'Error',
              detail: error.detail || defaultMessage,
              life: 3000
          });
      }
    }
}

