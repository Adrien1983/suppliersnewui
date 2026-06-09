import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
//import { Table } from 'primeng/table';
import { PurchaseorderService } from 'src/app/demo/service/Supplier/Purchaseorder/purchaseorder.service';
import { DatePipe } from '@angular/common';
import { Purchaseorder } from 'src/app/demo/api/Purchaseorder/purchaseorder-supplier.model';
import { Router } from '@angular/router';
import { ErrorService } from '../../../service/error.service';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Utils } from 'src/app/demo/shared/utils/utils';

@Component({
    selector: 'app-purchaseorder',
    templateUrl: './purchaseorder.component.html',
    styleUrl: './purchaseorder.component.scss',
    providers: [MessageService, DatePipe]
})
export class PurchaseorderComponent implements OnInit {
    utils: Utils;

    purchaseorders: Purchaseorder[] = [];
    originalPurchaseOrders: Purchaseorder[] = [];

    purchaseorder: Purchaseorder = {};

    cols: any[] = [];

    rowsPerPageOptions = [5, 10, 20];

    loading: boolean = false; // Add this property

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown

    includedColumns = ['orderNbr', 'vendorID', 'type', 'currencyID', 'status']; // Define the columns to include in global filter
    
    //filters placed in view
    filters = {
      orderNbr: null,
      vendorID: null,
      type: null,
      currencyID: null,
      status: null,
      dateFrom: null, 
      dateTo: null,   
      promisedOnFrom: null, 
      promisedOnTo: null,   
      orderTotalMin: null,
      orderTotalMax: null,

      globalFilterValue: null
    };

    //date
    dateDialogVisible: boolean = false;
    isDateFilterApplied: boolean = false;
    
    //promised on
    promisedOnDialogVisible: boolean = false;
    isPromisedOnFilterApplied: boolean = false;

    //order total
    orderTotalDialogVisible: boolean = false;
    isOrderTotalFilterApplied: boolean = false;

    //globalFilterValue: string = ''; // Holds the value of the global search input
    
    constructor(
      private messageService: MessageService,
      private purchaseorderService: PurchaseorderService,
      private datePipe: DatePipe,
      private router: Router,
      private errorService: ErrorService
    ) 
    { 
      this.utils = new Utils(datePipe);
    }

    ngOnInit() {

        this.loading = true; // Start loading
        this.purchaseorderService.getPurchaseorders().subscribe(
          data => {
            this.purchaseorders = data;
            this.loading = false; // Stop loading
            //console.log('Purchase orders:', this.purchaseorders);

            this.originalPurchaseOrders = [...this.purchaseorders]; // Store the original data for filtering
          },
          error => this.handleError(error, 'Error loading purchase orders')
        );

        this.cols = [
          { field: 'orderNbr', header: 'Order number' },
          { field: 'vendorID', header: 'Vendor' },
          { field: 'date', header: 'Date' },
          { field: 'promisedOn', header: 'Due date' },
          { field: 'status', header: 'Status' },
          { field: 'orderTotal', header: 'Order total' },
          { field: 'currencyID', header: 'Currency' },
          { field: 'type', header: 'Type' },
        ];
    }

    viewPurchaseOrderDetails(purchaseOrderId: string, orderNbr: string) {
        //console.log('Viewing purchase order details:', purchaseOrderId);
        this.router.navigate(['/supplier/purchaseorder', purchaseOrderId], { queryParams: { orderNbr } });
    }

    viewReceptions(orderNbr: string) {
      //console.log('Viewing purchase order receptions:', purchaseOrderId);
      this.router.navigate(['/supplier/reception'], { queryParams: { orderNbr } });
    }
    
    exportAsPDF() 
    {
      const doc = new jsPDF({ orientation: 'landscape' });
  
      const totalPages = '{total_pages_count_string}'; // Placeholder for total pages
  
      // Format the purchase orders data to include formatted dates
      const formattedPurchaseOrders = this.purchaseorders.map(po => {
          return {
              ...po,
              date: this.utils.formatDate_dd_mm_yyyy(po.date),
              promisedOn: this.utils.formatDate_dd_mm_yyyy(po.promisedOn),
              orderTotal: this.utils.formatNumber(po.orderTotal), // Format orderTotal with thousands separator
          };
      });
  
      // Prepare table data
      const tableData = formattedPurchaseOrders.map(po => this.cols.map(col => po[col.field]));
  
      // Prepare table headers
      const tableHeaders = this.cols.map(col => col.header);
  
      autoTable(doc, {
          head: [tableHeaders], // Table headers
          body: tableData, // Table data
          startY: 20, // Start below the header for the first page
          tableWidth: 'auto', // Scale table to fit the page width
          margin: { top: 20 }, // Ensure consistent spacing between header and table on all pages
          styles: { fontSize: 8, overflow: 'linebreak' }, // Adjust font size and wrap text
          didDrawPage: (data) => {
              // Add title to each page
              doc.setFontSize(14);
              doc.text('Purchase Orders Report', 14, 15);
  
              // Add page number
              const currentPage = doc.internal.pages.length; // Get the current page number
              const pageNumber = `Page ${currentPage - 1} of ${totalPages}`;
              doc.setFontSize(10);
              doc.text(pageNumber, data.settings.margin.left, doc.internal.pageSize.height - 10); // Bottom-left corner
          },
      });
  
      // Replace the placeholder with the actual total page count
      if (typeof doc.putTotalPages === 'function') {
          doc.putTotalPages(totalPages);
      }
  
      // Save the PDF
      doc.save('purchaseorders-report.pdf');
    }
        
    exportAsCSV() 
    {
      // Format the purchase orders data to include formatted dates
      const formattedPurchaseOrders = this.purchaseorders.map(po => {
        return {
            ...po,
            date: this.utils.formatDate_dd_mm_yyyy(po.date),
            promisedOn: this.utils.formatDate_dd_mm_yyyy(po.promisedOn),
            //orderTotal: this.formatNumber(po.orderTotal), // Format orderTotal with thousands separator
        };
      });
  
      // Generate CSV data manually
      const csvData = [
          this.cols.map(col => col.header).join(','), // Add headers
          ...formattedPurchaseOrders.map(po => this.cols.map(col => po[col.field]).join(',')) // Add rows
      ].join('\n');
  
      // Create a Blob for the CSV data
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
  
      // Create a download link
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.setAttribute('download', 'purchaseorders.csv');
      document.body.appendChild(link);
      link.click();
  
      // Clean up
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    showDateDialog() 
    {
      if (!this.isDateFilterApplied) {
          this.filters.dateFrom = null;
          this.filters.dateTo = null;
      }
      this.dateDialogVisible = true;
    }

    cancelDateFilters() 
    {
      this.filters.dateFrom = null;
      this.filters.dateTo = null;
      this.applyFilters(); // Reapply filters without date
      this.dateDialogVisible = false; // Close the dialog
    }

    showPromisedOnDialog() 
    {
      if (!this.isPromisedOnFilterApplied) {
          this.filters.promisedOnFrom = null;
          this.filters.promisedOnTo = null;
      }
      this.promisedOnDialogVisible = true;
    }

    cancelPromisedOnFilters()
    {
      this.filters.promisedOnFrom = null;
      this.filters.promisedOnTo = null;
      this.applyFilters(); // Reapply filters without promised on
      this.promisedOnDialogVisible = false; // Close the dialog
    }

    showOrderTotalDialog() 
    {
      if (!this.isOrderTotalFilterApplied) {
          this.filters.orderTotalMin = null;
          this.filters.orderTotalMax = null;
      }
      this.orderTotalDialogVisible = true;
    }

    cancelOrderTotalFilters() 
    {
      this.filters.orderTotalMin = null;
      this.filters.orderTotalMax = null;
      this.applyFilters(); // Reapply filters without order total
      this.orderTotalDialogVisible = false; // Close the dialog
    }

    applyFilters() 
    {
      // Update the flag based on the filters
      this.isDateFilterApplied = !!this.filters.dateFrom || !!this.filters.dateTo;
      this.isPromisedOnFilterApplied = !!this.filters.promisedOnFrom || !!this.filters.promisedOnTo;
      this.isOrderTotalFilterApplied = !!this.filters.orderTotalMin || !!this.filters.orderTotalMax;

      // Sanitize and parse the order total filters
      const orderTotalMin = this.filters.orderTotalMin ? parseFloat(this.filters.orderTotalMin.replace(/,/g, '')) : null;
      const orderTotalMax = this.filters.orderTotalMax ? parseFloat(this.filters.orderTotalMax.replace(/,/g, '')) : null;

      //console.log(this.originalPurchaseOrders);
      
      this.purchaseorders = this.originalPurchaseOrders.filter(po => {
          
          const matchesGlobalFilter = !this.filters.globalFilterValue || Object.entries(po)
          .filter(([key]) => this.includedColumns.includes(key)) // Include only specific columns
          .some(([_, value]) =>
          value && value.toString().toLowerCase().includes(this.filters.globalFilterValue.toLowerCase())
          );

          const isOrderNbrMatch = !this.filters.orderNbr || po.orderNbr?.toLowerCase().includes(this.filters.orderNbr.toLowerCase());
          
          const isVendorMatch = !this.filters.vendorID || po.vendorID?.toLowerCase().includes(this.filters.vendorID.toLowerCase());
          
          const isTypeMatch = !this.filters.type || po.type?.toLowerCase().includes(this.filters.type.toLowerCase());
          
          const isCurrencyMatch = !this.filters.currencyID || po.currencyID?.toLowerCase().includes(this.filters.currencyID.toLowerCase());
          
          const isStatusMatch = !this.filters.status || po.status?.toLowerCase().includes(this.filters.status.toLowerCase());
          
          // Handle date filtering
          const isDateMatch = (!this.filters.dateFrom || this.utils.isSameOrBetweenDates(po.date, this.filters.dateFrom, this.filters.dateTo)) &&
                (!this.filters.dateTo || this.utils.isSameOrBetweenDates(po.date, this.filters.dateFrom, this.filters.dateTo));

          // Handle promisedOn filtering
          const isPromisedOnMatch = (!this.filters.promisedOnFrom || this.utils.isSameOrBetweenDates(po.promisedOn, this.filters.promisedOnFrom, this.filters.promisedOnTo)) &&
                (!this.filters.promisedOnTo || this.utils.isSameOrBetweenDates(po.promisedOn, this.filters.promisedOnFrom, this.filters.promisedOnTo));

          const isOrderTotalMatch = 
              (orderTotalMin !== null && orderTotalMin !== undefined ? po.orderTotal >= orderTotalMin : true) &&
              (orderTotalMax !== null && orderTotalMax !== undefined ? po.orderTotal <= orderTotalMax : true);

          return matchesGlobalFilter && isOrderNbrMatch && isVendorMatch && isTypeMatch && isCurrencyMatch && isStatusMatch && isDateMatch && isPromisedOnMatch && isOrderTotalMatch;
      });
    }

    resetFilters() 
    {
      this.filters = {
          orderNbr: '',
          vendorID: '',
          type: '',
          currencyID: '',
          status: '',
          dateFrom: null,
          dateTo: null,
          promisedOnFrom: null,
          promisedOnTo: null,
          orderTotalMin: null,
          orderTotalMax: null,

          globalFilterValue: '',
      };
      this.isDateFilterApplied = false; // Reset the date filter flag
      this.isPromisedOnFilterApplied = false; // Reset the promised on filter flag
      this.isOrderTotalFilterApplied = false; // Reset the order total filter flag
      
      this.purchaseorders = [...this.originalPurchaseOrders]; // Restore original data
    }

    // Method to handle errors
    handleError(error: any, defaultMessage: string): void 
    {
      this.loading = false; // Stop loading even if there's an error
      if (error.status === 401) {
        if (!this.sessionExpiredMessageShown) {
            this.messageService.add({
                key: 'purchaseorder-supplier',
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
              key: 'purchaseorder-supplier',
              severity: 'error',
              summary: 'Error',
              detail: error.detail || defaultMessage,
              life: 3000
          });
      }
    }
}

