import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Table } from 'primeng/table';
import { AcsettingService } from 'src/app/demo/service/Admin/Acsetting/acsetting.service';
import { DatePipe } from '@angular/common';
import { Acsetting } from 'src/app/demo/api/Acsettings/acsetting.model';
import { ErrorService } from '../../../service/error.service';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-acsettings',
    templateUrl: './acsettings.component.html',
    styleUrl: './acsettings.component.scss',
    providers: [MessageService, DatePipe]
})
export class AcsettingsComponent implements OnInit {

    acsettingDialog: boolean = false;

    deleteAcsettingDialog: boolean = false;

    deleteAcsettingsDialog: boolean = false;

    acsettings: Acsetting[] = [];
    filteredAcsettings: Acsetting[] = [];

    acsetting: Acsetting = {};

    selectedAcsettings: Acsetting[] = [];

    submitted: boolean = false;

    cols: any[] = [];

    rowsPerPageOptions = [5, 10, 20];

    isNewSetting: boolean = false; // Flag to determine if it's a new setting

    owners: any[] = []; // Variable to store owners

    acumaticaSettingId: string | null = null;
    isFiltered: boolean = false;

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown
    
    constructor(private messageService: MessageService, private acsettingService: AcsettingService,
       private datePipe: DatePipe, private errorService: ErrorService,
       private route: ActivatedRoute) { }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
          this.acumaticaSettingId = params['acumaticaSettingId'] || null;
        });

        this.acsettingService.getAcsettings().subscribe(
          data => {
          this.acsettings = data;
          if (this.acumaticaSettingId) {
            this.filteredAcsettings = this.acsettings.filter(acsetting => acsetting.acumaticaSettingId === this.acumaticaSettingId);
            this.isFiltered = true;
          } else {
            this.filteredAcsettings = this.acsettings;
            this.isFiltered = false;
          }
          console.log(this.filteredAcsettings);
          },
          error => this.handleError(error, 'Error loading acumatica settings')
        );
        
        this.acsettingService.getOwners().subscribe(
          data => {
          this.owners = data;
          },
          error => this.handleError(error, 'Error loading owners')
        );
        
        this.cols = [
          { field: 'ownerUserName', header: 'Owner' },
          { field: 'acumaticaBaseUrl', header: 'Base Url' },
          { field: 'acumaticaLoginName', header: 'Login Name' },
          { field: 'acumaticaLoginPassword', header: 'Login Password' },
          { field: 'acumaticaLoginEndpoint', header: 'Login Endpoint' },
          { field: 'acumaticaVendorEndpoint', header: 'Vendor Endpoint' },
          { field: 'acumaticaPurchaseOrderEndpoint', header: 'Purchase Order Endpoint' },
          { field: 'acumaticaBillEndpoint', header: 'Bill Endpoint' },
          { field: 'acumaticaCheckEndpoint', header: 'Check Endpoint' },
          { field: 'acumaticaReceptionEndpoint', header: 'Reception Endpoint' },          
          { field: 'syncFrequencyMinutes', header: 'Sync Frequency(min)' },
          { field: 'lastSyncDate', header: 'Last Sync Date' },
          { field: 'lastSyncSuccessful', header: 'Last Sync Result' },
          { field: 'executeSync', header: 'Execute Sync' },
          { field: 'isSyncing', header: 'Is Syncing' },
          { field: 'syncCount', header: 'Sync Count' },
          { field: 'syncResult', header: 'Sync Message' },    
        ];
    }

    openNew() {
        //this.acsetting = {} as Acsetting;
        this.acsetting = { executeSync: false } as Acsetting; // Initialize executeSync to false
        console.log('Creating new acsetting:', this.acsetting);
        this.isNewSetting = true;
        this.acsettingDialog = true;
    }

    deleteSelectedAcsettings() {
      this.deleteAcsettingsDialog = true;
    }

    editAcsetting(acsetting: Acsetting) {
      this.acsetting = { ...acsetting };
      console.log('Editing acsetting:', this.acsetting);
      this.isNewSetting = false;
      this.acsettingDialog = true;
    }

    deleteAcsetting(acsetting: Acsetting) {
      this.deleteAcsettingDialog = true;
      this.acsetting = { ...acsetting };
    }

    confirmDeleteSelected() {
      this.deleteAcsettingsDialog = false;
      const ids = this.selectedAcsettings.map(acsetting => acsetting.ownerUserId);
      this.acsettingService.deleteAcsettings(ids).subscribe(
        response => {
          if (response.success) {
            this.filteredAcsettings = this.filteredAcsettings.filter(val => !this.selectedAcsettings.includes(val));
            this.messageService.add({ key: 'acsettings', severity: 'success', summary: 'Successful', detail: 'Settings Deleted', life: 3000 });
            this.selectedAcsettings = [];
          } else {
            const errorDetails = this.errorService.formatErrors(response.errors);
            this.messageService.add({ key: 'acsettings', severity: 'error', summary: 'Error', detail: errorDetails || 'Error deleting settings', life: 3000 });
          }
        },
        error => this.handleError(error, 'Error deleting settings')
      );
    }

    confirmDelete() {
      this.deleteAcsettingDialog = false;
      const ids = [this.acsetting.ownerUserId];
      this.acsettingService.deleteAcsettings(ids).subscribe(
        response => {
          if (response.success) {
            this.filteredAcsettings = this.filteredAcsettings.filter(val => val.acumaticaSettingId !== this.acsetting.acumaticaSettingId);
            this.messageService.add({ key: 'acsettings', severity: 'success', summary: 'Successful', detail: 'Setting Deleted', life: 3000 });
            this.acsetting = {};
          } else {
            const errorDetails = this.errorService.formatErrors(response.errors);
            this.messageService.add({ key: 'acsettings', severity: 'error', summary: 'Error', detail: errorDetails || 'Error deleting setting', life: 3000 });
          }
        },
        error => this.handleError(error, 'Error deleting setting')
      );
    }

    hideDialog() {
      this.acsettingDialog = false;
      this.submitted = false;
    }

    saveAcsetting() {
      const acsettingData = {
          ownerUserId: this.acsetting.ownerUserId,
          acumaticaBaseUrl: this.acsetting.acumaticaBaseUrl,
          acumaticaLoginName: this.acsetting.acumaticaLoginName,
          acumaticaLoginPassword: this.acsetting.acumaticaLoginPassword,
          acumaticaLoginEndpoint: this.acsetting.acumaticaLoginEndpoint,
          acumaticaVendorEndpoint: this.acsetting.acumaticaVendorEndpoint,
          acumaticaPurchaseOrderEndpoint: this.acsetting.acumaticaPurchaseOrderEndpoint,
          acumaticaBillEndpoint: this.acsetting.acumaticaBillEndpoint,
          acumaticaCheckEndpoint: this.acsetting.acumaticaCheckEndpoint,
          acumaticaReceptionEndpoint: this.acsetting.acumaticaReceptionEndpoint,

          syncFrequencyMinutes: this.acsetting.syncFrequencyMinutes,
          //lastSyncDate: this.acsetting.lastSyncDate,
          //lastSyncSuccessful: this.acsetting.lastSyncSuccessful,
          isSyncing: this.acsetting.isSyncing,
          syncCount: this.acsetting.syncCount,         
          executeSync: this.acsetting.executeSync,
          //syncResult: this.acsetting.syncResult,
      };
  
      if (this.isNewSetting) {
          this.acsettingService.createAcsetting(acsettingData).subscribe(
              response => {
                  if (response.success) {
                      this.messageService.add({
                          key: 'acsettings',
                          severity: 'success',
                          summary: 'Successful',
                          detail: 'Acumatica setting created successfully',
                          life: 3000
                      });
                      this.filteredAcsettings = [...this.filteredAcsettings, response.data]; // Create a new array reference
                      //this.acsettings.push(response.data);
                      this.acsettingDialog = false;
                  } else {
                      const errorDetails = this.errorService.formatErrors(response.errors);
                      this.messageService.add({
                          key: 'acsettings',
                          severity: 'error',
                          summary: 'Error',
                          detail: errorDetails || 'Error creating acumatica setting',
                          //detail: 'Error creating acumatica setting',
                          life: 3000
                      });
                  }
              },
              error => this.handleError(error, 'Error creating acumatica setting')
          );
      } else {
          //acsettingData.isSyncing = this.acsetting.isSyncing;
          //acsettingData.syncCount = this.acsetting.syncCount; 
          this.acsettingService.updateAcsetting(acsettingData).subscribe(
              response => {
                  if (response.success) {
                      this.messageService.add({
                          key: 'acsettings',
                          severity: 'success',
                          summary: 'Successful',
                          detail: 'Acumatica setting updated successfully',
                          life: 3000
                      });
                      const index = this.filteredAcsettings.findIndex(a => a.acumaticaSettingId === this.acsetting.acumaticaSettingId);
                      this.filteredAcsettings[index] = response.data;
                      this.acsettingDialog = false;
                  } else {
                      const errorDetails = this.errorService.formatErrors(response.errors);
                      this.messageService.add({
                          key: 'acsettings',
                          severity: 'error',
                          summary: 'Error',
                          //detail: 'Error updating acumatica setting',
                          detail: errorDetails || 'Error creating acumatica setting',
                          life: 3000
                      });
                  }
              },
              error => this.handleError(error, 'Error updating acumatica setting')
          );
      }
    }
    
    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

  /*formatDate(date: string): string {
      return this.datePipe.transform(date, 'dd-MM-yyyy HH:mm:ss');
  }*/

  formatDate(date: string): string 
  {
    // Append 'Z' to the date string to ensure it is treated as UTC
    const utcDate = new Date(date + 'Z'); // 'Z' indicates UTC time
    return this.datePipe.transform(utcDate, 'dd-MM-yyyy HH:mm:ss'); // Convert to local time
  }

  getOwner(): string {
    return this.filteredAcsettings.length > 0 ? this.filteredAcsettings[0].ownerUserName : '';
  }

  handleError(error: any, defaultMessage: string): void {
    if (error.status === 401) {
      if (!this.sessionExpiredMessageShown) {
          this.messageService.add({
              key: 'acsettings',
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
            key: 'acsettings',
            severity: 'error',
            summary: 'Error',
            detail: errorDetails || defaultMessage,
            life: 3000
        });
    }
  }
  
}

