import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
//import { Table } from 'primeng/table';
import { PaymentService } from 'src/app/demo/service/Owner/Payment/payment.service';
import { DatePipe } from '@angular/common';
import { Payment } from 'src/app/demo/api/Payment/payment-owner.model';
//import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { ErrorService } from '../../../service/error.service';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Utils } from 'src/app/demo/shared/utils/utils';

@Component({
    selector: 'app-owner-payment',
    templateUrl: './payment.component.html',
    styleUrl: './payment.component.scss',
    providers: [MessageService, DatePipe]
})
export class PaymentComponent implements OnInit {
    utils: Utils;
    
    payments: Payment[] = [];
    originalPayments: Payment[] = [];

    payment: Payment = {};

    cols: any[] = [];

    rowsPerPageOptions = [5, 10, 20];

    loading: boolean = false; // Add this property

    //filter by bill parameters
    billId: string | null = null;
    billReferenceNbr: string | null = null;
    isFilteredFromBill: boolean = false;

    //filter by calendar parameters
    date: string | null = null;
    type: string | null = null;
    status: string | null = null;
    quantity: string | null = null;
    isFilteredFromCalendar: boolean = false;

    //filter by vendor parameters
    vendorId: string | null = null;
    isFilteredFromVendor: boolean = false;

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown
    
    includedColumns = ['referenceNbr', 'vendor', 'status', 'currencyID', 'paymentRef', 'paymentMethod', 'type', 'description']; // Define the columns to include in global filter

    filters = {
      referenceNbr: null,
      vendor: null,
      applicationDateFrom: null,
      applicationDateTo: null,
      status: null,
      paymentAmountMin: null,
      paymentAmountMax: null,
      currencyID: null,
      paymentRef: null,
      paymentMethod: null,
      type: null,
      description: null,
      
      globalFilterValue: null,
    };

    //application date
    applicationDateDialogVisible: boolean = false;
    isApplicationDateFilterApplied: boolean = false;
    
    //amount
    amountDialogVisible: boolean = false;
    isAmountFilterApplied: boolean = false;
    
    constructor(
      private messageService: MessageService,
      private paymentService: PaymentService,
      private datePipe: DatePipe,
      private errorService: ErrorService,
      //private router: Router,
      private route: ActivatedRoute
    ) 
    {
      this.utils = new Utils(datePipe);
    }

    ngOnInit() {

        this.route.queryParams.subscribe(params => {          
          //from bill
          this.billId = params['billId'] || null;
          this.billReferenceNbr = params['referenceNbr'] || null;

          //from calendar
          this.date = params['date'] || null;
          this.type = params['type'] || null;
          this.status = params['status'] || null;
          this.quantity = params['quantity'] || null;
          //console.log('Filtering bills for:', { date: this.date, type: this.type, status: this.status, quantity: this.quantity });

          //from vendor
          this.vendorId = params['vendorId'] || null;
        });

        this.loading = true; // Start loading
        this.paymentService.getPayments().subscribe(
          data => {
            this.payments = data;
            this.loading = false; // Stop loading

            //filtered from bill
            if (this.billReferenceNbr) {
              this.payments = this.payments.filter(payment => payment.billId === this.billId);
              this.isFilteredFromBill = true;
            }

            //filtered from calendar
            if (this.date && this.type && this.status && this.quantity) {
              this.payments = this.payments.filter(paymment => 
                paymment.status === this.status && 
                this.utils.formatDate_yyyy_mm_dd(paymment.applicationDate) === this.date
              );
              this.isFilteredFromCalendar = true;
            }

            //filtered from vendor
            if (this.vendorId) {
              this.payments = this.payments.filter(payment => payment.vendor === this.vendorId);
              this.isFilteredFromVendor = true;
            }

            this.originalPayments = [...this.payments]; // Store the original data for filtering
          },
          error => this.handleError(error, 'Error loading payments')
        );
        
        this.cols = [
          { field: 'referenceNbr', header: 'Reference number' },
          { field: 'vendor', header: 'Vendor' },
          { field: 'applicationDate', header: 'Application date' },
          { field: 'status', header: 'Status' },
          { field: 'paymentAmount', header: 'Amount' },
          { field: 'currencyID', header: 'Currency' },
          { field: 'paymentRef', header: 'Reference' },
          { field: 'paymentMethod', header: 'Method' },
          { field: 'type', header: 'Type' },         
          { field: 'description', header: 'Description' },               
        ];
    }
    
    exportAsPDF() 
    {
      const doc = new jsPDF({ orientation: 'landscape' });
  
      const totalPages = '{total_pages_count_string}'; // Placeholder for total pages
  
      // Format the payments data to include formatted dates and numbers
      const formattedPayments = this.payments.map(payment => {
          return {
              ...payment,
              applicationDate: this.utils.formatDate_dd_mm_yyyy(payment.applicationDate),
              paymentAmount: this.utils.formatNumber(payment.paymentAmount), // Format paymentAmount with thousands separator
          };
      });
      
      // Prepare table data
      const tableData = formattedPayments.map(payment => this.cols.map(col => payment[col.field]));
  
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
              doc.text('Payments Report', 14, 15);
  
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
      doc.save('payments-report.pdf');
    }
        
    exportAsCSV() 
    {
      // Format the payments data to include formatted dates and numbers
      const formattedPayments = this.payments.map(payment => {
        return {
            ...payment,
            applicationDate: this.utils.formatDate_dd_mm_yyyy(payment.applicationDate),
            //paymentAmount: this.formatNumber(payment.paymentAmount), // Format paymentAmount with thousands separator
        };
      });
  
      // Generate CSV data manually
      const csvData = [
          this.cols.map(col => col.header).join(','), // Add headers
          ...formattedPayments.map(payment => this.cols.map(col => payment[col.field]).join(',')) // Add rows
      ].join('\n');
  
      // Create a Blob for the CSV data
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
  
      // Create a download link
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.setAttribute('download', 'payments.csv');
      document.body.appendChild(link);
      link.click();
  
      // Clean up
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
    
    getBillReferenceNbr(): string {
      return this.payments.length > 0 ? this.payments[0].referenceNbr : '';
    }

    showApplicationDateDialog() 
    {
      if (!this.isApplicationDateFilterApplied) {
          this.filters.applicationDateFrom = null;
          this.filters.applicationDateTo = null;
      }
      this.applicationDateDialogVisible = true;
    }

    cancelApplicationDateFilters() 
    {
      this.filters.applicationDateFrom = null;
      this.filters.applicationDateTo = null;
      this.applyFilters(); // Reapply filters without application date
      this.applicationDateDialogVisible = false; // Close the dialog
    }

    showAmountDialog() 
    {
      if (!this.isAmountFilterApplied) {
          this.filters.paymentAmountMin = null;
          this.filters.paymentAmountMax = null;
      }
      this.amountDialogVisible = true;
    }

    cancelAmountFilters() 
    {
      this.filters.paymentAmountMin = null;
      this.filters.paymentAmountMax = null;
      this.applyFilters(); // Reapply filters
      this.amountDialogVisible = false; // Close the dialog
    }
    
    applyFilters() 
    {
      // Update the flag based on the filters
      this.isApplicationDateFilterApplied = !!this.filters.applicationDateFrom || !!this.filters.applicationDateTo;
      this.isAmountFilterApplied = !!this.filters.paymentAmountMin || !!this.filters.paymentAmountMax;
      
      // Sanitize and parse the numeric filters
      const amountMin = this.filters.paymentAmountMin ? parseFloat(this.filters.paymentAmountMin.replace(/,/g, '')) : null;
      const amountMax = this.filters.paymentAmountMax ? parseFloat(this.filters.paymentAmountMax.replace(/,/g, '')) : null;

      this.payments = this.originalPayments.filter(payment => {

          const matchesGlobalFilter = !this.filters.globalFilterValue || Object.entries(payment)
          .filter(([key]) => this.includedColumns.includes(key)) // Include only specific columns
          .some(([_, value]) =>
          value && value.toString().toLowerCase().includes(this.filters.globalFilterValue.toLowerCase())
          );
          
          const isReferenceNbrMatch = !this.filters.referenceNbr || payment.referenceNbr?.toLowerCase().includes(this.filters.referenceNbr.toLowerCase());
          
          const isVendorMatch = !this.filters.vendor || payment.vendor?.toLowerCase().includes(this.filters.vendor.toLowerCase());
          
          const isStatusMatch = !this.filters.status || payment.status?.toLowerCase().includes(this.filters.status.toLowerCase());
          
          const isCurrencyMatch = !this.filters.currencyID || payment.currencyID?.toLowerCase().includes(this.filters.currencyID.toLowerCase());
          
          const isPaymentRefMatch = !this.filters.paymentRef || payment.paymentRef?.toLowerCase().includes(this.filters.paymentRef.toLowerCase());
          
          const isPaymentMethodMatch = !this.filters.paymentMethod || payment.paymentMethod?.toLowerCase().includes(this.filters.paymentMethod.toLowerCase());
          
          const isTypeMatch = !this.filters.type || payment.type?.toLowerCase().includes(this.filters.type.toLowerCase());
          
          const isDescriptionMatch = !this.filters.description || payment.description?.toLowerCase().includes(this.filters.description.toLowerCase());
  
          // Handle application date filtering
          const isApplicationDateMatch = (!this.filters.applicationDateFrom || this.utils.isSameOrBetweenDates(payment.applicationDate, this.filters.applicationDateFrom, this.filters.applicationDateTo)) &&
                (!this.filters.applicationDateTo || this.utils.isSameOrBetweenDates(payment.applicationDate, this.filters.applicationDateFrom, this.filters.applicationDateTo));
  
          const isAmountMatch = 
                (amountMin !== null && amountMin !== undefined ? payment.paymentAmount >= amountMin : true) &&
                (amountMax !== null && amountMax !== undefined ? payment.paymentAmount <= amountMax : true);
  
          return matchesGlobalFilter && isReferenceNbrMatch && isVendorMatch && isApplicationDateMatch && isStatusMatch &&
                 isAmountMatch && isCurrencyMatch && isPaymentRefMatch && isPaymentMethodMatch && isTypeMatch && isDescriptionMatch;
      });
    }

    resetFilters() 
    {
      this.filters = {
        referenceNbr: '',
        vendor: '',
        applicationDateFrom: null,
        applicationDateTo: null,
        status: '',
        paymentAmountMin: null,
        paymentAmountMax: null,
        currencyID: '',
        paymentRef: '',
        paymentMethod: '',
        type: '',
        description: '',
        
        globalFilterValue: '',
      };
      this.isApplicationDateFilterApplied = false; // Reset the date filter flag
      this.isAmountFilterApplied = false; // Reset the amount filter flag

      this.payments = [...this.originalPayments]; // Restore original data
    }

    // Method to handle errors
    handleError(error: any, defaultMessage: string): void 
    {
      this.loading = false; // Stop loading even if there's an error
      if (error.status === 401) {
        if (!this.sessionExpiredMessageShown) {
            this.messageService.add({
                key: 'payment-owner',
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
              key: 'payment-owner',
              severity: 'error',
              summary: 'Error',
              detail: error.detail || defaultMessage,
              life: 3000
          });
      }
    }
}

