import { Component, OnInit } from '@angular/core';
import { Product } from 'src/app/demo/api/product';
import { MessageService } from 'primeng/api';
import { Table } from 'primeng/table';
import { ProductService } from 'src/app/demo/service/product.service';
import { LicenseService } from 'src/app/demo/service/Admin/License/license.service';
import { License } from 'src/app/demo/api/License/license.model';
import { DatePipe } from '@angular/common';
import { ErrorService } from '../../../service/error.service';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-license',
    templateUrl: './license.component.html',
    styleUrl: './license.component.scss',
    providers: [MessageService, DatePipe]
})
export class LicenseComponent implements OnInit {

    licenseDialog: boolean = false;

    deleteLicenseDialog: boolean = false;

    deleteLicensesDialog: boolean = false;

    licenses: License[] = [];
    filteredLicenses: License[] = [];

    license: License = {};

    selectedLicenses: License[] = [];

    submitted: boolean = false;

    cols: any[] = [];

    rowsPerPageOptions = [5, 10, 20];

    isNewLicense: boolean = false; // Flag to determine if it's a new license

    licenseId: string | null = null;
    isFiltered: boolean = false;
    
    statusOptions: any[] = [
      { label: 'Active', value: 'Active' },
      { label: 'Revoked', value: 'Revoked' }
      //{ label: 'Expired', value: 'Expired' }
    ];

    newLicenseStatusOptions: any[] = [
      { label: 'Active', value: 'Active' }
    ];

    owners: any[] = []; // Variable to store owners

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown
    
    constructor(private productService: ProductService,
       private messageService: MessageService, private licenseService: LicenseService,
       private datePipe: DatePipe, private errorService: ErrorService,
       private route: ActivatedRoute) { }

    ngOnInit() {

        this.route.queryParams.subscribe(params => {
          this.licenseId = params['licenseId'] || null;
        });

        this.licenseService.getLicenses().subscribe(
          data => {
            this.licenses = data.map(license => ({
              ...license,
              validFrom: new Date(license.validFrom),
              validUntil: new Date(license.validUntil),
              daysUntilExpiration: (license.status === 'Active' || license.status === 'Expired') ? license.daysUntilExpiration : null
            }));
            if (this.licenseId) {
              this.filteredLicenses = this.licenses.filter(license => license.licenseId === this.licenseId);
              this.isFiltered = true;
            } else {
              this.filteredLicenses = this.licenses;
              this.isFiltered = false;
            }
            //console.log("Licenses:", this.licenses);
          },
          error => this.handleError(error, 'Error loading licenses')
        );

        this.licenseService.getOwners().subscribe(
          data => {
          this.owners = data;
          },
          error => this.handleError(error, 'Error loading owners')
        );

        this.cols = [
          { field: 'license', header: 'License' },
          { field: 'ownerUser', header: 'Owner User' },
          { field: 'status', header: 'Status' },
          { field: 'validFrom', header: 'Valid From' },
          { field: 'validUntil', header: 'Valid Until' },
          { field: 'daysUntilExpiration', header: 'Days Until Expiration' }
        ];
    }

    openNew() {
        this.license = {} as License;
        this.isNewLicense = true;
        this.license.status = 'Active'; 
        this.licenseDialog = true;
    }

    deleteSelectedLicenses() {
      this.deleteLicensesDialog = true;
    }

    editLicense(license: License) {
      this.license = { ...license };
      //this.license.validFrom = new Date(this.license.validFrom);
      //this.license.validUntil = new Date(this.license.validUntil);
      this.license.validFrom = this.license.validFrom;
      this.license.validUntil = this.license.validUntil;
      //console.log('Editing license:', this.license);
      this.isNewLicense = false;
      this.licenseDialog = true;
    }

    deleteLicense(license: License) {
      this.deleteLicenseDialog = true;
      this.license = { ...license };
    }

    confirmDeleteSelected() {
      this.deleteLicensesDialog = false;
      const ids = this.selectedLicenses.map(license => license.ownerUserId);
      this.licenseService.deleteLicenses(ids).subscribe(
        response => {
          if (response.success) {
            this.filteredLicenses = this.filteredLicenses.filter(val => !this.selectedLicenses.includes(val));
            this.messageService.add({ key: 'license', severity: 'success', summary: 'Successful', detail: 'Licenses Deleted', life: 3000 });
            this.selectedLicenses = [];
          } else {
            //console.error('Error deleting licenses', response.errors);
            //this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error deleting licenses', life: 3000 });
            const errorDetails = this.errorService.formatErrors(response.errors);
            this.messageService.add({ key: 'license', severity: 'error', summary: 'Error', detail: errorDetails || 'Error deleting licenses', life: 3000 });
          
          }
        },
        error => this.handleError(error, 'Error deleting licenses')
      );
    }

    confirmDelete() {
      this.deleteLicenseDialog = false;
      const ids = [this.license.ownerUserId];
      this.licenseService.deleteLicenses(ids).subscribe(
        response => {
          if (response.success) {
            this.filteredLicenses = this.filteredLicenses.filter(val => val.licenseId !== this.license.licenseId);
            this.messageService.add({ key: 'license', severity: 'success', summary: 'Successful', detail: 'License Deleted', life: 3000 });
            this.license = {};
          } else {
            //console.error('Error deleting license', response.errors);
            //this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error deleting license', life: 3000 });
            const errorDetails = this.errorService.formatErrors(response.errors);
            this.messageService.add({ key: 'license', severity: 'error', summary: 'Error', detail: errorDetails || 'Error deleting license', life: 3000 });
          }
        },
        error => this.handleError(error, 'Error deleting license')
      );
    }

    hideDialog() {
      this.licenseDialog = false;
      this.submitted = false;
    }

    saveLicense() {
      if (this.isNewLicense) {
        const newLicense = {
          validFrom: this.license.validFrom,
          validUntil: this.license.validUntil,
          ownerUserId: this.license.ownerUserId
        };
        this.licenseService.createLicense(newLicense).subscribe(
          response => {
            if (response.success) {
              this.messageService.add({ key: 'license', severity: 'success', summary: 'Successful', detail: 'License created successfully', life: 3000 });
              this.filteredLicenses = [...this.filteredLicenses, response.data]; // Create a new array reference
              this.licenseDialog = false;
            } else {
              const errorDetails = this.errorService.formatErrors(response.errors);
              this.messageService.add({ key: 'license', severity: 'error', summary: 'Error', detail: errorDetails || 'Error creating license', life: 3000 });
            }
          },
          error => this.handleError(error, 'Error creating license')
        );
      } else {
        const updatedLicense = {
          validFrom: this.license.validFrom,
          validUntil: this.license.validUntil,
          status: this.license.status,
          ownerUserId: this.license.ownerUserId
        };
        this.licenseService.updateLicense(updatedLicense).subscribe(
          response => {
            if (response.success) {
              this.messageService.add({ key: 'license', severity: 'success', summary: 'Successful', detail: 'License updated successfully', life: 3000 });
              const index = this.filteredLicenses.findIndex(l => l.licenseId === this.license.licenseId);
              //this.licenses[index] = response.data;
              this.filteredLicenses[index] = {
                ...response.data,
                daysUntilExpiration: (response.data.status === 'Active' || response.data.status === 'Expired') ? response.data.daysUntilExpiration : null
              };
              this.licenseDialog = false;
            } else {
              const errorDetails = this.errorService.formatErrors(response.errors);
              this.messageService.add({ key: 'license', severity: 'error', summary: 'Error', detail: errorDetails || 'Error updating license', life: 3000 });
            }
          },
          error => this.handleError(error, 'Error updating license')
        );
      }
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    formatDate(date: string): string {
      return this.datePipe.transform(date, 'dd-MM-yyyy');
    }

    getOwner(): string {
      return this.filteredLicenses.length > 0 ? this.filteredLicenses[0].ownerUserName : '';
    }

    handleError(error: any, defaultMessage: string): void {
      if (error.status === 401) {
        if (!this.sessionExpiredMessageShown) {
            this.messageService.add({
                key: 'license',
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
              key: 'license',
              severity: 'error',
              summary: 'Error',
              detail: errorDetails || defaultMessage,
              life: 3000
          });
      }
    }
}

