import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
//import { Table } from 'primeng/table';
import { ReceptionService } from 'src/app/demo/service/Owner/Reception/reception.service';
import { Reception } from 'src/app/demo/api/Reception/reception-owner.model';
import { DatePipe } from '@angular/common';
import { ErrorService } from '../../../service/error.service';
import { ActivatedRoute } from '@angular/router';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Utils } from 'src/app/demo/shared/utils/utils';

@Component({
    selector: 'app-owner-reception',
    templateUrl: './reception.component.html',
    styleUrl: './reception.component.scss',
    providers: [MessageService, DatePipe]
})
export class ReceptionComponent implements OnInit {
    utils: Utils;
    
    receptions: Reception[] = [];
    originalReceptions: Reception[] = [];

    reception: Reception = {};

    cols: any[] = [];

    rowsPerPageOptions = [5, 10, 20];

    loading: boolean = false; // Add this property

    //filter by purchase order parameters
    orderNbr: string | null = null;
    isFilteredByPO: boolean = false;

    //filter by vendor parameters
    vendorId: string | null = null;
    isFilteredFromVendor: boolean = false;

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown
    
    includedColumns = ['vendorID', 'refNbr', 'orderNbr', 'receiptNbr', 'invoiceNbr', 'currencyID', 'docType', 'fileName']; // Define the columns to include in global filter
    
    filters = {
      vendorID: null,
      refNbr: null,
      orderNbr: null,
      receiptNbr: null,
      invoiceNbr: null,
      docDateFrom: null,
      docDateTo: null,
      receiptDateFrom: null,
      receiptDateTo: null,
      orderTotalMin: null,
      orderTotalMax: null,
      currencyID: null,
      unbilledQtyMin: null,
      unbilledQtyMax: null,
      docType: null,
      uploadedFromPortal: null,
      fileName: null,    
      //uploadedResult: null,
      updatedAtFrom: null,
      updatedAtTo: null,
      
      globalFilterValue: null,
    };

    //doc date
    docDateDialogVisible: boolean = false;
    isDocDateFilterApplied: boolean = false;

    //receipt date
    receiptDateDialogVisible: boolean = false;
    isReceiptDateFilterApplied: boolean = false;

    //updated at date
    updatedAtDialogVisible: boolean = false;
    isUpdatedAtFilterApplied: boolean = false;
    
    //order total
    orderTotalDialogVisible: boolean = false;
    isOrderTotalFilterApplied: boolean = false;

    //unbilled quantity
    unbilledQtyDialogVisible: boolean = false;
    isUnbilledQtyFilterApplied: boolean = false;

    //unbilled quantity
    uploadedFromPortalDialogVisible: boolean = false;
    isUploadedFromPortalFilterApplied: boolean = false;

    //globalFilterValue: string = ''; // Holds the value of the global search input
    
    constructor(
       private messageService: MessageService,
       private receptionService: ReceptionService,
       private errorService: ErrorService,
       private datePipe: DatePipe,
       private route: ActivatedRoute
      ) 
      { 
        this.utils = new Utils(datePipe); // Initialize DateUtils 
      }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
          //from purchase order
          this.orderNbr = params['orderNbr'] || null;

          //from vendor
          this.vendorId = params['vendorId'] || null;

        });
        this.loading = true; // Start loading
        this.receptionService.getReceptions().subscribe(
          data => {
            this.receptions = data;
            this.loading = false; // Stop loading
            if (this.orderNbr) {
              this.receptions = this.receptions.filter(reception => reception.orderNbr === this.orderNbr);
              this.isFilteredByPO = true;
            } 
            //filtered from vendor
            if (this.vendorId) {
              this.receptions = this.receptions.filter(reception => reception.vendorID === this.vendorId);
              this.isFilteredFromVendor = true;
            }
            this.originalReceptions = [...this.receptions]; // Store the original data for filtering
          },
          error => this.handleError(error, 'Error loading receptions')
        );

        this.cols = [
          { field: 'vendorID', header: 'Vendor' },
          { field: 'refNbr', header: 'Reference Number' },
          { field: 'orderNbr', header: 'Order Number' },
          { field: 'receiptNbr', header: 'Receipt Number' },
          { field: 'invoiceNbr', header: 'Invoice Number' },
          { field: 'docDate', header: 'Doc Date' },
          { field: 'receiptDate', header: 'Receipt Date' },                   
          { field: 'orderTotal', header: 'Order Total' },
          { field: 'currencyID', header: 'Currency' },
          { field: 'unbilledQty', header: 'Unbilled Quantity' },
          { field: 'docType', header: 'Doc Type' },                 
          //{ field: 'note', header: 'Note' },                                                    
          //{ field: 'custom', header: 'Custom' }, 
          { field: 'uploadedFromPortal', header: 'Uploaded From Portal' },
          { field: 'fileName', header: 'Portal File Name' },
          //{ field: 'uploadedResult', header: 'Portal Upload Result' },
          { field: 'updatedAt', header: 'Portal Updated Date' }
        ];
    }

    onSelect(event: any, fileUpload: any, reception: Reception) { 
      const file = event.files[0];
      const formData = new FormData();
      formData.append('file', file, file.name);
      formData.append('receptionId', reception.receptionId);
      this.reception = { ...reception };
  
      this.receptionService.updateReception(formData).subscribe(
        response => {
          if (response.success) 
          {
            this.messageService.add({ key: 'reception-owner', severity: 'success', summary: 'Success', detail: 'Reception updated successfully', life: 3000 });
            const index = this.receptions.findIndex(r => r.receptionId === this.reception.receptionId);
            this.receptions[index] = response.data;
            fileUpload.clear(); // Reset the file upload component
          }
          else
          {
            //console.error("Upload error:", response);
            const errorDetails = this.errorService.formatErrors(response.errors);
            this.messageService.add({ key: 'reception-owner', severity: 'error', summary: 'Error', detail: errorDetails || 'Reception updated failed', life: 3000 });
            fileUpload.clear(); // Reset the file upload component
          }
        },
        error => {
          fileUpload.clear(); // Reset the file upload component
          this.handleError(error, 'Reception updated failed');
        }
      );
    }

    getOrderNbr(): string {
      return this.receptions.length > 0 ? this.receptions[0].orderNbr : '';
    }

    downloadXml(receptionId: string): void {
      this.receptionService.getXmlReception(receptionId).subscribe(
        data => {
          const blob = new Blob([data.xmlContent], { type: 'application/xml' }); // Create a Blob from the XML string
          //const fileName = `reception-${receptionId}.xml`;
          const fileName = `${data.fileName}`;

          // Use native browser APIs to download the file
          const link = document.createElement('a');
          link.href = window.URL.createObjectURL(blob);
          link.download = fileName;
          link.style.display = 'none'; // Hide the link element

          // Append the link to the document, trigger the download, and clean up
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(link.href); // Clean up the object URL

          // Add a success message
          this.messageService.add({
          key: 'reception-owner',
          severity: 'success',
          summary: 'Download Successful',
          detail: `The file "${fileName}" has been downloaded successfully.`,
          life: 3000
          });
        },
        error => this.handleError(error, 'Error downloading xml')
      );
      
    }
    
    exportAsPDF() 
    {
      const doc = new jsPDF({ orientation: 'landscape' });
  
      const totalPages = '{total_pages_count_string}'; // Placeholder for total pages
  
      // Format the receptions data to include formatted dates and numbers
      const formattedReceptions = this.receptions.map(reception => {
          return {
              ...reception,
              receiptDate: this.utils.formatDate_dd_mm_yyyy(reception.receiptDate),
              docDate: this.utils.formatDate_dd_mm_yyyy(reception.docDate),
              updatedAt: this.utils.formatDate_dd_mm_yyyy_hh_mm(reception.updatedAt),
              orderTotal: this.utils.formatNumber(reception.orderTotal), // Format orderTotal with thousands separator
              unbilledQty: this.utils.formatNumber(reception.unbilledQty), // Format unbilledQty with thousands separator
          };
      });

      // Exclude the last 4 columns for this report
      const filteredCols = this.cols.slice(0, -4); // Remove the last 4 columns

      // Prepare table data
      const tableData = formattedReceptions.map(reception => filteredCols.map(col => reception[col.field]));
  
      // Prepare table headers
      const tableHeaders = filteredCols.map(col => col.header);
  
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
              doc.text('Receptions Report', 14, 15);
  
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
      doc.save('receptions-report.pdf');
    }
        
    exportAsCSV() 
    {
      // Format the receptions data to include formatted dates and numbers
      const formattedReceptions = this.receptions.map(reception => {
        return {
            ...reception,
            receiptDate: this.utils.formatDate_dd_mm_yyyy(reception.receiptDate),
            docDate: this.utils.formatDate_dd_mm_yyyy(reception.docDate),
            updatedAt: this.utils.formatDate_dd_mm_yyyy_hh_mm(reception.updatedAt),
            //orderTotal: this.formatNumber(reception.orderTotal), // Format orderTotal with thousands separator
            //unbilledQty: this.formatNumber(reception.unbilledQty), // Format unbilledQty with thousands separator
        };
      });
  
      // Exclude the last 4 columns
      const filteredCols = this.cols.slice(0, -4); // Remove the last 4 columns

      // Generate CSV data manually
      const csvData = [
        filteredCols.map(col => col.header).join(','), // Add headers
        ...formattedReceptions.map(reception => filteredCols.map(col => reception[col.field]).join(',')) // Add rows
      ].join('\n');
  
      // Create a Blob for the CSV data
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
  
      // Create a download link
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.setAttribute('download', 'receptions.csv');
      document.body.appendChild(link);
      link.click();
  
      // Clean up
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    showDocDateDialog() 
    {
      if (!this.isDocDateFilterApplied) {
          this.filters.docDateFrom = null;
          this.filters.docDateTo = null;
      }
      this.docDateDialogVisible = true;
    }

    cancelDocDateFilters() 
    {
      this.filters.docDateFrom = null;
      this.filters.docDateTo = null;
      this.applyFilters(); // Reapply filters without application date
      this.docDateDialogVisible = false; // Close the dialog
    }

    showReceiptDateDialog() 
    {
      if (!this.isReceiptDateFilterApplied) {
          this.filters.receiptDateFrom = null;
          this.filters.receiptDateTo = null;
      }
      this.receiptDateDialogVisible = true;
    }

    cancelReceiptDateFilters() 
    {
      this.filters.receiptDateFrom = null;
      this.filters.receiptDateTo = null;
      this.applyFilters(); // Reapply filters without application date
      this.receiptDateDialogVisible = false; // Close the dialog
    }

    showUpdatedAtDateDialog() 
    {
      if (!this.isUpdatedAtFilterApplied) {
          this.filters.updatedAtFrom = null;
          this.filters.updatedAtTo = null;
      }
      this.updatedAtDialogVisible = true;
    }

    cancelUpdatedAtDateFilters() 
    {
      this.filters.updatedAtFrom = null;
      this.filters.updatedAtTo = null;
      this.applyFilters(); // Reapply filters
      this.updatedAtDialogVisible = false; // Close the dialog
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
      this.applyFilters(); // Reapply filters
      this.orderTotalDialogVisible = false; // Close the dialog
    }

    showUnbilledQtyDialog() 
    {
      if (!this.isUnbilledQtyFilterApplied) {
          this.filters.unbilledQtyMin = null;
          this.filters.unbilledQtyMax = null;
      }
      this.unbilledQtyDialogVisible = true;
    }

    cancelUnbilledQtyFilters() 
    {
      this.filters.unbilledQtyMin = null;
      this.filters.unbilledQtyMax = null;
      this.applyFilters(); // Reapply filters
      this.unbilledQtyDialogVisible = false; // Close the dialog
    }

    showUploadedFromPortalDialog() 
    {
      if (!this.isUploadedFromPortalFilterApplied) {
          this.filters.uploadedFromPortal = null; // Reset filter to "All"
      }
      this.uploadedFromPortalDialogVisible = true;
    }
  
    cancelUploadedFromPortalFilters() 
    {
      this.filters.uploadedFromPortal = null; // Reset filter to "All"
      this.applyFilters(); // Reapply filters without the boolean filter
      this.uploadedFromPortalDialogVisible = false; // Close the dialog
    }

    applyFilters() 
    {
      // Update the flag based on the filters
      this.isDocDateFilterApplied = !!this.filters.docDateFrom || !!this.filters.docDateTo;
      this.isReceiptDateFilterApplied = !!this.filters.receiptDateFrom || !!this.filters.receiptDateTo;
      this.isUpdatedAtFilterApplied = !!this.filters.updatedAtFrom || !!this.filters.updatedAtTo;
      this.isOrderTotalFilterApplied = !!this.filters.orderTotalMin || !!this.filters.orderTotalMax;
      this.isUnbilledQtyFilterApplied = !!this.filters.unbilledQtyMin || !!this.filters.unbilledQtyMax;
      this.isUploadedFromPortalFilterApplied = this.filters.uploadedFromPortal !== null; // Check if the filter is set to "All" or a specific value
            
      const orderTotalMin = this.filters.orderTotalMin ? parseFloat(this.filters.orderTotalMin.replace(/,/g, '')) : null;
      const orderTotalMax = this.filters.orderTotalMax ? parseFloat(this.filters.orderTotalMax.replace(/,/g, '')) : null;
      const unbilledQtyMin = this.filters.unbilledQtyMin ? parseFloat(this.filters.unbilledQtyMin.replace(/,/g, '')) : null;
      const unbilledQtyMax = this.filters.unbilledQtyMax ? parseFloat(this.filters.unbilledQtyMax.replace(/,/g, '')) : null;

      this.receptions = this.originalReceptions.filter(reception => {

          const matchesGlobalFilter = !this.filters.globalFilterValue || Object.entries(reception)
          .filter(([key]) => this.includedColumns.includes(key)) // Include only specific columns
          .some(([_, value]) =>
          value && value.toString().toLowerCase().includes(this.filters.globalFilterValue.toLowerCase())
          );
          
          const isVendorMatch = !this.filters.vendorID || reception.vendorID?.toLowerCase().includes(this.filters.vendorID.toLowerCase());
          
          const isReferenceNbrMatch = !this.filters.refNbr || reception.refNbr?.toLowerCase().includes(this.filters.refNbr.toLowerCase());

          const isOrderNbrMatch = !this.filters.orderNbr || reception.orderNbr?.toLowerCase().includes(this.filters.orderNbr.toLowerCase());
          
          const isReceiptNbrMatch = !this.filters.receiptNbr || reception.receiptNbr?.toLowerCase().includes(this.filters.receiptNbr.toLowerCase());

          const isInvoiceNbrMatch = !this.filters.invoiceNbr || reception.invoiceNbr?.toLowerCase().includes(this.filters.invoiceNbr.toLowerCase());
          
          const isCurrencyMatch = !this.filters.currencyID || reception.currencyID?.toLowerCase().includes(this.filters.currencyID.toLowerCase());
          
          const isDocType = !this.filters.docType || reception.docType?.toLowerCase().includes(this.filters.docType.toLowerCase());
          
          const isFileName = !this.filters.fileName || reception.fileName?.toLowerCase().includes(this.filters.fileName.toLowerCase());
          
          // Handle doc date filtering
          const isDocDateMatch = (!this.filters.docDateFrom || this.utils.isSameOrBetweenDates(reception.docDate, this.filters.docDateFrom, this.filters.docDateTo)) &&
                (!this.filters.docDateTo || this.utils.isSameOrBetweenDates(reception.docDate, this.filters.docDateFrom, this.filters.docDateTo));
  
          // Handle receipt date filtering
          const isReceiptDateMatch = (!this.filters.receiptDateFrom || this.utils.isSameOrBetweenDates(reception.receiptDate, this.filters.receiptDateFrom, this.filters.receiptDateTo)) &&
                (!this.filters.receiptDateTo || this.utils.isSameOrBetweenDates(reception.receiptDate, this.filters.receiptDateFrom, this.filters.receiptDateTo));

          // Handle updated at filtering
          const isUpdatedAtMatch = (!this.filters.updatedAtFrom || this.utils.isSameOrBetweenDates(reception.updatedAt, this.filters.updatedAtFrom, this.filters.updatedAtTo)) &&
                (!this.filters.updatedAtTo || this.utils.isSameOrBetweenDates(reception.updatedAt, this.filters.updatedAtFrom, this.filters.updatedAtTo));
           
          const isOrderTotalMatch = 
                (orderTotalMin !== null && orderTotalMin !== undefined ? reception.orderTotal >= orderTotalMin : true) &&
                (orderTotalMax !== null && orderTotalMax !== undefined ? reception.orderTotal <= orderTotalMax : true);
  
          const isUnbilledQtyMatch =
                (unbilledQtyMin !== null && unbilledQtyMin !== undefined ? reception.unbilledQty >= unbilledQtyMin : true) &&
                (unbilledQtyMax !== null && unbilledQtyMax !== undefined ? reception.unbilledQty <= unbilledQtyMax : true);
          
          const isUploadedFromPortalMatch = this.filters.uploadedFromPortal === null || reception.uploadedFromPortal === this.filters.uploadedFromPortal;
          
          return matchesGlobalFilter && isVendorMatch && isReferenceNbrMatch && isOrderNbrMatch && isReceiptNbrMatch && isInvoiceNbrMatch && isCurrencyMatch && isDocType &&
           isDocDateMatch && isFileName && isReceiptDateMatch && isUpdatedAtMatch && isOrderTotalMatch && isUnbilledQtyMatch && isUploadedFromPortalMatch;
      });
    }

    resetFilters()
    {
      this.filters = {
        vendorID: '',
        refNbr: '',
        orderNbr: '',
        receiptNbr: '',
        invoiceNbr: '',
        docDateFrom: null,
        docDateTo: null,
        receiptDateFrom: null,
        receiptDateTo: null,
        orderTotalMin: null,
        orderTotalMax: null,
        currencyID: '',
        unbilledQtyMin: null,
        unbilledQtyMax: null,
        docType: '',
        uploadedFromPortal: null,
        fileName: null,    
        //uploadedResult: null,
        updatedAtFrom: null,
        updatedAtTo: null,
        
        globalFilterValue: '',
      };
      this.isDocDateFilterApplied = false; // Reset the date filter flag
      this.isReceiptDateFilterApplied = false; // Reset the receipt date filter flag
      this.isUpdatedAtFilterApplied = false; // Reset the updated at filter flag
      this.isOrderTotalFilterApplied = false; // Reset the order total filter flag
      this.isUnbilledQtyFilterApplied = false; // Reset the unbilled quantity filter flag
      this.isUploadedFromPortalFilterApplied = false; // Reset the uploaded from portal filter flag
      
      this.receptions = [...this.originalReceptions]; // Restore original data
    }

    handleError(error: any, defaultMessage: string): void {
      this.loading = false; // Stop loading even if there's an error
      if (error.status === 401) {
        if (!this.sessionExpiredMessageShown) {
            this.messageService.add({
                key: 'reception-owner',
                severity: 'warn',
                summary: 'Session Expired',
                detail: 'Your session has expired. Please log in again.',
                life: 3000
            });
            this.errorService.handleUnauthorizedError();
            this.sessionExpiredMessageShown = true; // Set the flag to true
        }
      } else {
          const errorDetails = this.errorService.formatErrors(error.Errors || error.errors || error.detail);
          //const errorDetails = this.errorService.formatErrors(error.Errors || error.errors);
          this.messageService.add({
              key: 'reception-owner',
              severity: 'error',
              summary: 'Error',
              detail: errorDetails || defaultMessage,
              life: 3000
          });
      }
    }
}

