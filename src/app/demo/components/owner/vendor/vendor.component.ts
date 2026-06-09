import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Table } from 'primeng/table';
import { VendorService } from 'src/app/demo/service/Owner/Vendor/vendor.service';
import { DatePipe } from '@angular/common';
import { Detail } from 'src/app/demo/api/Vendor/vendor-owner.model';
import { ActivatedRoute } from '@angular/router';
import { ErrorService } from '../../../service/error.service';
import { Router } from '@angular/router';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
    selector: 'app-owner-vendor',
    templateUrl: './vendor.component.html',
    styleUrl: './vendor.component.scss',
    providers: [MessageService, DatePipe]
})
export class VendorComponent implements OnInit {
    vendors: Detail[] = [];
    originalVendors: Detail[] = [];
    vendor: Detail = {};

    cols: any[] = [];

    rowsPerPageOptions = [5, 10, 20];

    loading: boolean = false; // Add this property

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown
    
    includedColumns = ['vendorID', 'vendorName', 'email', 'phone1', 'phone1Type', 'phone2', 'phone2Type', 'currencyID', 'taxRegistrationID']; // Define the columns to include in global filter

    //filters placed in view
    filters = {
      vendorID: null,
      vendorName: null,
      email: null,
      phone1: null,
      phone1Type: null,
      phone2: null,
      phone2Type: null,
      currencyID: null,
      taxRegistrationID: null,

      globalFilterValue: null,
    };

    constructor(
      private messageService: MessageService,
      private vendorService: VendorService,
      private datePipe: DatePipe,
      private errorService: ErrorService,
      private route: ActivatedRoute,
      private router: Router,
    ) { }

    ngOnInit() {
        this.loading = true; // Start loading
        this.vendorService.getVendors().subscribe(
          data => {
            this.vendors = data;
            this.loading = false; // Stop loading

            this.originalVendors = [...this.vendors]; // Store the original data for filtering
          },
          error => this.handleError(error, 'Error loading vendors')
        );
        
        this.cols = [
          { field: 'vendorID', header: 'Vendor' },
          { field: 'vendorName', header: 'Name' },
          { field: 'email', header: 'Email' },
          { field: 'phone1', header: 'Phone 1' },
          { field: 'phone1Type', header: 'Phone 1 Type' },
          { field: 'phone2', header: 'Phone 2' },
          { field: 'phone2Type', header: 'Phone 2 Type' },
          { field: 'currencyID', header: 'Currency' },
          { field: 'taxRegistrationID', header: 'Tax Reg' },      
        ];
    }

    viewPurchaseOrders(vendorId: string) {
      this.router.navigate(['/owner/purchaseorder'], { queryParams: { vendorId } });
    }

    viewBills(vendorId: string) {
      this.router.navigate(['/owner/bill'], { queryParams: { vendorId } });
    }
    
    viewPayments(vendorId: string) {
      this.router.navigate(['/owner/payment'], { queryParams: { vendorId } });
    }
    
    viewReceptions(vendorId: string) {
      this.router.navigate(['/owner/reception'], { queryParams: { vendorId } });
    }

    exportAsPDF() {
        const doc = new jsPDF({ orientation: 'landscape' });
    
        const totalPages = '{total_pages_count_string}'; // Placeholder for total pages
    
        // Prepare table data
        const tableData = this.vendors.map(vendor => this.cols.map(col => vendor[col.field]));
    
        // Prepare table headers
        const tableHeaders = this.cols.map(col => col.header);
    
        autoTable(doc, {
            head: [tableHeaders], // Table headers
            body: tableData, // Table data
            startY: 20, // Start below the header for the first page
            tableWidth: 'auto', // Scale table to fit the page width
            margin: { top: 20 }, // Ensure consistent spacing between header and table on all pages
            styles: { fontSize: 10, overflow: 'linebreak' }, // Adjust font size and wrap text
            didDrawPage: (data) => {
                // Add title to each page
                doc.setFontSize(14);
                doc.text('Vendors Report', 14, 15);
    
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
        doc.save('vendors-report.pdf');
    }

    exportAsCSV() 
    {
  
      // Generate CSV data manually
      const csvData = [
          this.cols.map(col => col.header).join(','), // Add headers
          ...this.vendors.map(vendor => this.cols.map(col => vendor[col.field]).join(',')) // Add rows
      ].join('\n');
  
      // Create a Blob for the CSV data
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
  
      // Create a download link
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.setAttribute('download', 'vendors.csv');
      document.body.appendChild(link);
      link.click();
  
      // Clean up
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    applyFilters() 
    {  
      this.vendors = this.originalVendors.filter(vendor => {
          
          const matchesGlobalFilter = !this.filters.globalFilterValue || Object.entries(vendor)
          .filter(([key]) => this.includedColumns.includes(key)) // Include only specific columns
          .some(([_, value]) =>
          value && value.toString().toLowerCase().includes(this.filters.globalFilterValue.toLowerCase())
          );
        
          const isVendorMatch = !this.filters.vendorID || vendor.vendorID?.toLowerCase().includes(this.filters.vendorID.toLowerCase());

          const isNameMatch = !this.filters.vendorName || vendor.vendorName?.toLowerCase().includes(this.filters.vendorName.toLowerCase());
          
          const isEmailMatch = !this.filters.email || vendor.email?.toLowerCase().includes(this.filters.email.toLowerCase());
          
          const isPhone1Match = !this.filters.phone1 || vendor.phone1?.toLowerCase().includes(this.filters.phone1.toLowerCase());
          
          const isPhone1TypeMatch = !this.filters.phone1Type || vendor.phone1Type?.toLowerCase().includes(this.filters.phone1Type.toLowerCase());
          
          const isPhone2Match = !this.filters.phone2 || vendor.phone2?.toLowerCase().includes(this.filters.phone2.toLowerCase());
          
          const isPhone2TypeMatch = !this.filters.phone2Type || vendor.phone2Type?.toLowerCase().includes(this.filters.phone2Type.toLowerCase());
          
          const isCurrencyMatch = !this.filters.currencyID || vendor.currencyID?.toLowerCase().includes(this.filters.currencyID.toLowerCase());
          
          const isTaxRegistrationMatch = !this.filters.taxRegistrationID || vendor.taxRegistrationID?.toLowerCase().includes(this.filters.taxRegistrationID.toLowerCase());

          return matchesGlobalFilter && isVendorMatch && isNameMatch && isEmailMatch && isPhone1Match && isPhone1TypeMatch && isPhone2Match && isPhone2TypeMatch && isCurrencyMatch && isTaxRegistrationMatch;
      });
    }

    resetFilters() 
    {
      this.filters = {
        vendorID: null,
        vendorName: null,
        email: null,
        phone1: null,
        phone1Type: null,
        phone2: null,
        phone2Type: null,
        currencyID: null,
        taxRegistrationID: null,

        globalFilterValue: null,
      };

      this.vendors = [...this.originalVendors]; // Reset to original data
    }

    // Method to handle errors
    handleError(error: any, defaultMessage: string): void 
      {
        this.loading = false; // Stop loading even if there's an error
        if (error.status === 401) {
          if (!this.sessionExpiredMessageShown) {
              this.messageService.add({
                  key: 'vendor-owner',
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
                key: 'vendor-owner',
                severity: 'error',
                summary: 'Error',
                detail: error.detail || defaultMessage,
                life: 3000
            });
        }
      }
}

