import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Table } from 'primeng/table';
//import { AcsettingService } from 'src/app/demo/service/Acsetting/acsetting.service';
import { GlobalsettingService } from 'src/app/demo/service/Admin/Globalsetting/globalsetting.service';
import { DatePipe } from '@angular/common';
//import { Acsetting } from 'src/app/demo/api/Acsettings/acsetting.model';
import { Globalsetting } from 'src/app/demo/api/Globalsettings/globalsetting.model';
import { ErrorService } from '../../../service/error.service';
//import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-globalsettings',
    templateUrl: './globalsettings.component.html',
    styleUrl: './globalsettings.component.scss',
    providers: [MessageService, DatePipe]
})
export class GlobalsettingsComponent implements OnInit {

    globalsettingDialog: boolean = false;

    deleteGlobalsettingDialog: boolean = false;

    deleteGlobalsettingsDialog: boolean = false;

    globalsettings: Globalsetting[] = [];
    //filteredGlobalsettings: Globalsetting[] = [];

    globalsetting: Globalsetting = {};

    selectedGlobalsettings: Globalsetting[] = [];

    submitted: boolean = false;

    cols: any[] = [];

    rowsPerPageOptions = [5, 10, 20];

    isNewSetting: boolean = false; // Flag to determine if it's a new setting

    //owners: any[] = []; // Variable to store owners

    //acumaticaSettingId: string | null = null;
    //isFiltered: boolean = false;

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown
    
    constructor(private messageService: MessageService,
       private globalsettingService: GlobalsettingService, private datePipe: DatePipe, private errorService: ErrorService) { }

    ngOnInit() {
        this.globalsettingService.getGlobalsettings().subscribe(
          data => {
          this.globalsettings = data;
          },
          error => this.handleError(error, 'Error loading global settings')
        );
        
        this.cols = [
          { field: 'satUuidValidationUrl', header: 'SAT Validation Url' },
        ];
    }

    openNew() {
        this.globalsetting = { executeSync: false } as Globalsetting; // Initialize executeSync to false
        console.log('Creating new globalsetting:', this.globalsetting);
        this.isNewSetting = true;
        this.globalsettingDialog = true;
    }

    deleteSelectedAcsettings() {
      this.deleteGlobalsettingsDialog = true;
    }

    editAcsetting(globalsetting: Globalsetting) {
      this.globalsetting = { ...globalsetting };
      console.log('Editing globalsetting:', this.globalsetting);
      this.isNewSetting = false;
      this.globalsettingDialog = true;
    }

    deleteAcsetting(globalsetting: Globalsetting) {
      this.deleteGlobalsettingDialog = true;
      this.globalsetting = { ...globalsetting };
    }

    confirmDeleteSelected() {
      this.deleteGlobalsettingsDialog = false;
      const ids = this.selectedGlobalsettings.map(globalsetting => globalsetting.settingId);
      this.globalsettingService.deleteGlobalsettings(ids).subscribe(
        response => {
          if (response.success) {
            this.globalsettings = this.globalsettings.filter(val => !this.selectedGlobalsettings.includes(val));
            this.messageService.add({ key: 'globalsettings', severity: 'success', summary: 'Successful', detail: 'Settings Deleted', life: 3000 });
            this.selectedGlobalsettings = [];
          } else {
            const errorDetails = this.errorService.formatErrors(response.errors);
            this.messageService.add({ key: 'globalsettings', severity: 'error', summary: 'Error', detail: errorDetails || 'Error deleting settings', life: 3000 });
          }
        },
        error => this.handleError(error, 'Error deleting settings')
      );
    }

    confirmDelete() {
      this.deleteGlobalsettingDialog = false;
      const ids = [this.globalsetting.settingId];
      this.globalsettingService.deleteGlobalsettings(ids).subscribe(
        response => {
          if (response.success) {
            this.globalsettings = this.globalsettings.filter(val => val.settingId !== this.globalsetting.settingId);
            this.messageService.add({ key: 'globalsettings', severity: 'success', summary: 'Successful', detail: 'Setting Deleted', life: 3000 });
            this.globalsetting = {};
          } else {
            const errorDetails = this.errorService.formatErrors(response.errors);
            this.messageService.add({ key: 'globalsettings', severity: 'error', summary: 'Error', detail: errorDetails || 'Error deleting setting', life: 3000 });
          }
        },
        error => this.handleError(error, 'Error deleting setting')
      );
    }

    hideDialog() {
      this.globalsettingDialog = false;
      this.submitted = false;
    }

    saveAcsetting() {
      const globalsettingData = {
        satUuidValidationUrl: this.globalsetting.satUuidValidationUrl,
        settingId: this.globalsetting.settingId,
      };
  
      if (this.isNewSetting) {
          this.globalsettingService.createGlobalsetting(globalsettingData).subscribe(
              response => {
                  if (response.success) {
                      this.messageService.add({
                          key: 'globalsettings',
                          severity: 'success',
                          summary: 'Successful',
                          detail: 'Global setting created successfully',
                          life: 3000
                      });
                      this.globalsettings = [...this.globalsettings, response.data]; // Create a new array reference
                      //this.acsettings.push(response.data);
                      this.globalsettingDialog = false;
                  } else {
                      const errorDetails = this.errorService.formatErrors(response.errors);
                      this.messageService.add({
                          key: 'globalsettings',
                          severity: 'error',
                          summary: 'Error',
                          detail: errorDetails || 'Error creating global setting',
                          //detail: 'Error creating acumatica setting',
                          life: 3000
                      });
                  }
              },
              error => this.handleError(error, 'Error creating global setting')
          );
      } else {
          this.globalsettingService.updateGlobalsetting(globalsettingData).subscribe(
              response => {
                  if (response.success) {
                      this.messageService.add({
                          key: 'globalsettings',
                          severity: 'success',
                          summary: 'Successful',
                          detail: 'Global setting updated successfully',
                          life: 3000
                      });
                      const index = this.globalsettings.findIndex(a => a.settingId === this.globalsetting.settingId);
                      this.globalsettings[index] = response.data;
                      this.globalsettingDialog = false;
                  } else {
                      const errorDetails = this.errorService.formatErrors(response.errors);
                      this.messageService.add({
                          key: 'globalsettings',
                          severity: 'error',
                          summary: 'Error',
                          //detail: 'Error updating acumatica setting',
                          detail: errorDetails || 'Error updating global setting',
                          life: 3000
                      });
                  }
              },
              error => this.handleError(error, 'Error updating global setting')
          );
      }
    }
    
    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    formatDate(date: string): string {
      return this.datePipe.transform(date, 'dd-MM-yyyy HH:mm:ss');
  }

  handleError(error: any, defaultMessage: string): void {
    if (error.status === 401) {
      if (!this.sessionExpiredMessageShown) {
          this.messageService.add({
              key: 'globalsettings',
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
            key: 'globalsettings',
            severity: 'error',
            summary: 'Error',
            detail: errorDetails || defaultMessage,
            life: 3000
        });
    }
  }
  
}

