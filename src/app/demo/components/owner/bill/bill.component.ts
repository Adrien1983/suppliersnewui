import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
//import { Table } from 'primeng/table';
import { BillService } from 'src/app/demo/service/Owner/Bill/bill.service';
import { DatePipe } from '@angular/common';
import { Bill } from 'src/app/demo/api/Bill/bill-owner.model';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { ErrorService } from '../../../service/error.service';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Utils } from 'src/app/demo/shared/utils/utils';
//import { co } from '@fullcalendar/core/internal-common';

@Component({
    selector: 'app-owner-bill',
    templateUrl: './bill.component.html',
    styleUrl: './bill.component.scss',
    providers: [MessageService, DatePipe]
})
export class BillComponent implements OnInit {
    utils: Utils;
    
    bills: Bill[] = [];
    originalBills: Bill[] = [];

    bill: Bill = {};

    cols: any[] = [];

    rowsPerPageOptions = [5, 10, 20];

    loading: boolean = false; // Add this property

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown
    
    //filter by calendar parameters
    date: string | null = null;
    type: string | null = null;
    status: string | null = null;
    quantity: string | null = null;
    isFilteredFromCalendar: boolean = false;

    //filter by vendor parameters
    vendorId: string | null = null;
    isFilteredFromVendor: boolean = false;
    
    includedColumns = ['referenceNbr', 'vendor', 'status', 'currencyID', 'vendorRef', 'type', 'terms']; // Define the columns to include in global filter
    
    filters = {
      referenceNbr: null,
      vendor: null,
      dateFrom: null,
      dateTo: null,
      dueDateFrom: null,
      dueDateTo: null,
      status: null,
      amountMin: null,
      amountMax: null,
      balanceMin: null,
      balanceMax: null,
      currencyID: null,
      vendorRef: null,
      type: null,
      terms: null,

      globalFilterValue: null,
    };

    //date
    dateDialogVisible: boolean = false;
    isDateFilterApplied: boolean = false;
    
    //due date
    dueDateDialogVisible: boolean = false;
    isDueDateFilterApplied: boolean = false;

    //amount
    amountDialogVisible: boolean = false;
    isAmountFilterApplied: boolean = false;

    //balance
    balanceDialogVisible: boolean = false;
    isBalanceFilterApplied: boolean = false;
    
    constructor(
      private messageService: MessageService,
      private billService: BillService,
      private datePipe: DatePipe,
      private router: Router,
      private route: ActivatedRoute,
      private errorService: ErrorService
    ) 
    { 
      this.utils = new Utils(datePipe); 
    }

    ngOnInit() {

        this.route.queryParams.subscribe(params => {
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
        this.billService.getBills().subscribe(
          data => {
            this.bills = data;
            this.loading = false; // Stop loading

            //filtered from calendar
            if (this.date && this.type && this.status && this.quantity) {
              this.bills = this.bills.filter(bill => 
                bill.status === this.status && 
                this.utils.formatDate_yyyy_mm_dd(bill.dueDate) === this.date
              );
              this.isFilteredFromCalendar = true;
            }

            //filtered from vendor
            if (this.vendorId) {
              this.bills = this.bills.filter(bill => bill.vendor === this.vendorId);
              this.isFilteredFromVendor = true;
            }

            this.originalBills = [...this.bills]; // Store the original data for filtering
            //console.log('Bills:', this.bills);
          },
          error => this.handleError(error, 'Error loading bills')
        );
        
        this.cols = [
          { field: 'referenceNbr', header: 'Reference number' },
          { field: 'vendor', header: 'Vendor' },
          { field: 'date', header: 'Date' },
          { field: 'dueDate', header: 'Due date' },
          { field: 'status', header: 'Status' },
          { field: 'amount', header: 'Amount' },
          { field: 'balance', header: 'Balance' },
          { field: 'currencyID', header: 'Currency' }, 
          { field: 'vendorRef', header: 'Vendor reference' },
          { field: 'type', header: 'Type' },    
          { field: 'terms', header: 'Terms' },              
        ];

    }

    viewBillDetails(billId: string, referenceNbr: string): void {
      this.router.navigate(['/owner/bill', billId], { queryParams: { referenceNbr } });
    }

    viewPayments(billId: string, referenceNbr: string): void {
      this.router.navigate(['/owner/payment'], { queryParams: { billId, referenceNbr } });
    }

    exportAsPDF() {
        const doc = new jsPDF({ orientation: 'landscape' });
    
        const totalPages = '{total_pages_count_string}'; // Placeholder for total pages
    
        // Format the bills data to include formatted dates
        const formattedBills = this.bills.map(bill => {
            return {
                ...bill,
                date: this.utils.formatDate_dd_mm_yyyy(bill.date), // Format the 'date' field
                dueDate: this.utils.formatDate_dd_mm_yyyy(bill.dueDate), // Convert 'dueDate' to string before formatting
                amount: this.utils.formatNumber(bill.amount), // Format amount with thousands separator
                balance: this.utils.formatNumber(bill.balance) // Format balance with thousands separator
            };
        });
    
        // Prepare table data
        const tableData = formattedBills.map(bill => this.cols.map(col => bill[col.field]));
    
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
                doc.text('Bills Report', 14, 15);
    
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
        doc.save('bills-report.pdf');
    }

    exportAsCSV() 
    {
      // Format the bills data to include formatted dates
      const formattedBills = this.bills.map(bill => {
        return {
            ...bill,
            date: this.utils.formatDate_dd_mm_yyyy(bill.date), // Format the 'date' field
            dueDate: this.utils.formatDate_dd_mm_yyyy(bill.dueDate), // Convert 'dueDate' to string before formatting
            //amount: this.formatNumber(bill.amount), // Format amount with thousands separator
            //balance: this.formatNumber(bill.balance) // Format balance with thousands separator
        };
      });
  
      // Generate CSV data manually
      const csvData = [
          this.cols.map(col => col.header).join(','), // Add headers
          ...formattedBills.map(bill => this.cols.map(col => bill[col.field]).join(',')) // Add rows
      ].join('\n');
  
      // Create a Blob for the CSV data
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
  
      // Create a download link
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.setAttribute('download', 'bills.csv');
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

    showDueDateDialog() 
    {
      if (!this.isDueDateFilterApplied) {
          this.filters.dueDateFrom = null;
          this.filters.dueDateTo = null;
      }
      this.dueDateDialogVisible = true;
    }

    cancelDueDateFilters()
    {
      this.filters.dueDateFrom = null;
      this.filters.dueDateTo = null;
      this.applyFilters(); // Reapply filters without promised on
      this.dueDateDialogVisible = false; // Close the dialog
    }

    showAmountDialog() 
    {
      if (!this.isAmountFilterApplied) {
          this.filters.amountMin = null;
          this.filters.amountMax = null;
      }
      this.amountDialogVisible = true;
    }

    cancelAmountFilters() 
    {
      this.filters.amountMin = null;
      this.filters.amountMax = null;
      this.applyFilters(); // Reapply filters without order total
      this.amountDialogVisible = false; // Close the dialog
    }

    showBalanceDialog() 
    {
      if (!this.isBalanceFilterApplied) {
          this.filters.balanceMin = null;
          this.filters.balanceMax = null;
      }
      this.balanceDialogVisible = true;
    }

    cancelBalanceFilters() 
    {
      this.filters.balanceMin = null;
      this.filters.balanceMax = null;
      this.applyFilters(); // Reapply filters without order total
      this.balanceDialogVisible = false; // Close the dialog
    }

    applyFilters() 
    {
      // Update the flag based on the filters
      this.isDateFilterApplied = !!this.filters.dateFrom || !!this.filters.dateTo;
      this.isDueDateFilterApplied = !!this.filters.dueDateFrom || !!this.filters.dueDateTo;
      this.isAmountFilterApplied = !!this.filters.amountMin || !!this.filters.amountMax;
      this.isBalanceFilterApplied = !!this.filters.balanceMin || !!this.filters.balanceMax;
      
      // Sanitize and parse the numeric filters
      const amountMin = this.filters.amountMin ? parseFloat(this.filters.amountMin.replace(/,/g, '')) : null;
      const amountMax = this.filters.amountMax ? parseFloat(this.filters.amountMax.replace(/,/g, '')) : null;
      const balanceMin = this.filters.balanceMin ? parseFloat(this.filters.balanceMin.replace(/,/g, '')) : null;
      const balanceMax = this.filters.balanceMax ? parseFloat(this.filters.balanceMax.replace(/,/g, '')) : null;

      this.bills = this.originalBills.filter(bill => {

          const matchesGlobalFilter = !this.filters.globalFilterValue || Object.entries(bill)
          .filter(([key]) => this.includedColumns.includes(key)) // Include only specific columns
          .some(([_, value]) =>
          value && value.toString().toLowerCase().includes(this.filters.globalFilterValue.toLowerCase())
          );
          
          const isReferenceNbrMatch = !this.filters.referenceNbr || bill.referenceNbr?.toLowerCase().includes(this.filters.referenceNbr.toLowerCase());
          
          const isVendorMatch = !this.filters.vendor || bill.vendor?.toLowerCase().includes(this.filters.vendor.toLowerCase());
          
          const isStatusMatch = !this.filters.status || bill.status?.toLowerCase().includes(this.filters.status.toLowerCase());
          
          const isCurrencyMatch = !this.filters.currencyID || bill.currencyID?.toLowerCase().includes(this.filters.currencyID.toLowerCase());
          
          const isVendorRefMatch = !this.filters.vendorRef || bill.vendorRef?.toLowerCase().includes(this.filters.vendorRef.toLowerCase());
          
          const isTypeMatch = !this.filters.type || bill.type?.toLowerCase().includes(this.filters.type.toLowerCase());
          
          const isTermsMatch = !this.filters.terms || bill.terms?.toLowerCase().includes(this.filters.terms.toLowerCase());
  
          // Handle date filtering
          const isDateMatch = (!this.filters.dateFrom || this.utils.isSameOrBetweenDates(bill.date, this.filters.dateFrom, this.filters.dateTo)) &&
                (!this.filters.dateTo || this.utils.isSameOrBetweenDates(bill.date, this.filters.dateFrom, this.filters.dateTo));

          // Handle due date filtering
          const isDueDateMatch = (!this.filters.dueDateFrom || this.utils.isSameOrBetweenDates(bill.dueDate, this.filters.dueDateFrom, this.filters.dueDateTo)) &&
                (!this.filters.dueDateTo || this.utils.isSameOrBetweenDates(bill.dueDate, this.filters.dueDateFrom, this.filters.dueDateTo));
  
          const isAmountMatch = 
                (amountMin !== null && amountMin !== undefined ? bill.amount >= amountMin : true) &&
                (amountMax !== null && amountMax !== undefined ? bill.amount <= amountMax : true);
  
          const isBalanceMatch =
                (balanceMin !== null && balanceMin !== undefined ? bill.balance >= balanceMin : true) &&
                (balanceMax !== null && balanceMax !== undefined ? bill.balance <= balanceMax : true);
  
          return matchesGlobalFilter && isReferenceNbrMatch && isVendorMatch && isDateMatch && isDueDateMatch && isStatusMatch &&
                 isAmountMatch && isBalanceMatch && isCurrencyMatch && isVendorRefMatch && isTypeMatch && isTermsMatch;
      });
    }

    resetFilters()
    {
      this.filters = {
        referenceNbr: '',
        vendor: '',
        dateFrom: null,
        dateTo: null,
        dueDateFrom: null,
        dueDateTo: null,
        status: '',
        amountMin: null,
        amountMax: null,
        balanceMin: null,
        balanceMax: null,
        currencyID: '',
        vendorRef: '',
        type: '',
        terms: '',

        globalFilterValue: '',
      };
      this.isDateFilterApplied = false; // Reset the date filter flag
      this.isDueDateFilterApplied = false; // Reset the due date filter flag
      this.isAmountFilterApplied = false; // Reset the amount filter flag
      this.isBalanceFilterApplied = false; // Reset the balance filter flag

      this.bills = [...this.originalBills]; // Restore original data
    }

    // Method to handle errors
    handleError(error: any, defaultMessage: string): void 
    {
      this.loading = false; // Stop loading even if there's an error
      if (error.status === 401) {
        if (!this.sessionExpiredMessageShown) {
            this.messageService.add({
                key: 'bill-owner',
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
              key: 'bill-owner',
              severity: 'error',
              summary: 'Error',
              detail: error.detail || defaultMessage,
              life: 3000
          });
      }
    }
}

