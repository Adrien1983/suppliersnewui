import { Component, OnInit } from '@angular/core';
import { MessageService } from 'primeng/api';
import { Table } from 'primeng/table';
import { RegisterService } from 'src/app/demo/service/Register/register.service';
import { UserService } from 'src/app/demo/service/User/user.service';
import { Register } from 'src/app/demo/api/Register/register.model';
import { DatePipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { ErrorService } from '../../../service/error.service';
import { Password_ } from 'src/app/demo/api/Password/password.model';
import { Router } from '@angular/router';

@Component({
    selector: 'app-owner',
    templateUrl: './owner.component.html',
    styleUrl: './owner.component.scss',
    providers: [MessageService, DatePipe]
})
export class OwnerComponent implements OnInit {

    registerDialog: boolean = false;

    deleteRegisterDialog: boolean = false;

    deleteRegistersDialog: boolean = false;

    changePasswordDialog: boolean = false;

    password: Password_ = {};

    registers: Register[] = [];

    register: Register = {};

    selectedRegisters: Register[] = [];

    cols: any[] = [];

    rowsPerPageOptions = [5, 10, 20];

    isNewRegister: boolean = false; // Flag to determine if it's a new register

    userTypes: any[] = [
      //{ name: 'Admin', code: 'Admin' },
      { name: 'Owner', code: 'Owner' },
      //{ name: 'Supplier', code: 'Supplier' }
    ];

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown
    
    constructor(
       private messageService: MessageService,
       private registerService: RegisterService,
       private userService: UserService,
       private datePipe: DatePipe,
       private errorService: ErrorService,
       private router: Router
      ) { }

    ngOnInit() {
        this.registerService.getOwners().subscribe(
          data => {
            this.registers = data;
          },
          error => this.handleError(error, 'Error loading owners')
        );

        this.cols = [
          { field: 'userName', header: 'User Name' },
          { field: 'email', header: 'Email' },
          { field: 'address', header: 'Address' },
          { field: 'companyName', header: 'Company Name' },
          { field: 'rfc', header: 'Rfc' },
          { field: 'phoneNumber', header: 'Phone Number' },
          //{ field: 'userType', header: 'User Type' }
        ];
    }

    openNew() {
      this.register = {} as Register;
      this.isNewRegister = true;
      this.register.userType = 'Owner'; 
      this.registerDialog = true;
    }

    deleteSelectedRegisters() {
      this.deleteRegistersDialog = true;
    }

    editRegister(register: Register) {
      this.register = { ...register };
      this.register.userType = 'Owner';
      //console.log('Editing register:', this.register);
      this.isNewRegister = false;
      this.registerDialog = true;
    }

    deleteRegister(register: Register) {
      this.deleteRegisterDialog = true;
      this.register = { ...register };
    }

    changePassword(register: Register) {
      this.register = { ...register };
      this.register.userType = 'Owner';
      this.changePasswordDialog = true;
    }

    confirmDeleteSelected() {
        this.deleteRegistersDialog = false;
        const ids = this.selectedRegisters.map(register => register.id);
        const deleteRequests = ids.map(id => this.registerService.deleteUser(id));
    
        forkJoin(deleteRequests).subscribe(
            responses => {
                const successfullyDeletedIds = [];
                const failedToDeleteIds = [];
    
                responses.forEach((response, index) => {
                    if (response.success) {
                        successfullyDeletedIds.push(ids[index]);
                    } else {
                        failedToDeleteIds.push(ids[index]);
                    }
                });
    
                if (successfullyDeletedIds.length > 0) {
                    this.registers = this.registers.filter(register => !successfullyDeletedIds.includes(register.id));
                    this.selectedRegisters = this.selectedRegisters.filter(register => !successfullyDeletedIds.includes(register.id));
                    this.messageService.add({ key: 'owner', severity: 'success', summary: 'Successful', detail: 'Owners Deleted', life: 3000 });
                }
    
                if (failedToDeleteIds.length > 0) {
                    this.messageService.add({ key: 'owner', severity: 'error', summary: 'Error', detail: 'Error deleting some owners', life: 3000 });
                }
            },
            error => this.handleError(error, 'Error deleting owners')
        );
    }

    confirmDelete() {
      this.deleteRegisterDialog = false;
      const id = this.register.id;
      this.registerService.deleteUser(id).subscribe(
        response => {
          if (response.success) {
            this.registers = this.registers.filter(val => val.id !== this.register.id);
            this.messageService.add({ key: 'owner', severity: 'success', summary: 'Successful', detail: 'Owner Deleted', life: 3000 });
            this.register = {};
          } else {
            //this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error deleting owner', life: 3000 });
            const errorDetails = this.errorService.formatErrors(response.errors);
            this.messageService.add({ key: 'owner', severity: 'error', summary: 'Error', detail: errorDetails || 'Error deleting owner', life: 3000 });
          }
        },
        error => this.handleError(error, 'Error deleting owner')
      );
    }

    hideDialog() {
      this.registerDialog = false;
    }

    hideChangePasswordDialog() {
      this.changePasswordDialog = false;
    }

    saveNewPassword(){

      // Check if new password and confirm password are not null or empty
      if (!this.password.newPassword || !this.password.confirmPassword) {
        this.messageService.add({ key: 'owner', severity: 'error', summary: 'Error', detail: 'New Password and Confirm Password cannot be empty', life: 3000 });
        return;
      }
  
      // Compare new password with confirm password
      if (this.password.newPassword !== this.password.confirmPassword) {
        this.messageService.add({ key: 'owner', severity: 'error', summary: 'Error', detail: 'New Password and Confirm Password do not match', life: 3000 });
        return;
      }

      const newRegister = {
        userName: this.register.userName,
        email: this.register.email,
        address: this.register.address,
        companyName: this.register.companyName,
        rfc : this.register.rfc,
        phoneNumber: this.register.phoneNumber,
        password: this.password.newPassword,
        userType: this.register.userType,
        id: this.register.id
      };
      this.registerService.updateUser(newRegister).subscribe(
        response => {
          if (response.success) {
            this.messageService.add({ key: 'owner', severity: 'success', summary: 'Successful', detail: 'Password updated successfully', life: 3000 });
            const index = this.registers.findIndex(r => r.id === this.register.id);
            this.registers[index] = response.data;
            this.password = {};
            this.changePasswordDialog = false;
          } else {
            //this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error updating owner', life: 3000 });
            const errorDetails = this.errorService.formatErrors(response.errors);
            this.messageService.add({ key: 'owner', severity: 'error', summary: 'Error', detail: errorDetails || 'Error updating owner password', life: 3000 });
          }
        },
        error => this.handleError(error, 'Error updating owner password')
      );
    }

    saveRegister() {
      if (this.isNewRegister) {
        const newRegister = {
          userName: this.register.userName,
          email: this.register.email,
          address: this.register.address,
          companyName: this.register.companyName,
          rfc : this.register.rfc,
          phoneNumber: this.register.phoneNumber,
          password: this.register.password,
          userType: this.register.userType
        };
        this.userService.register(newRegister).subscribe(
          response => {
            if (response.success) {
              this.messageService.add({ key: 'owner', severity: 'success', summary: 'Successful', detail: 'Owner created successfully', life: 3000 });
              this.registers = [...this.registers, response.data]; // Create a new array reference
              this.registerDialog = false;
            } else {
              //this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error creating owner', life: 3000 });
              const errorDetails = this.errorService.formatErrors(response.errors);
              this.messageService.add({ key: 'owner', severity: 'error', summary: 'Error', detail: errorDetails || 'Error creating owner', life: 3000 });
            }
          },
          error => this.handleError(error, 'Error creating owner')
        );
      } else {
        const newRegister = {
          userName: this.register.userName,
          email: this.register.email,
          address: this.register.address,
          companyName: this.register.companyName,
          rfc : this.register.rfc,
          phoneNumber: this.register.phoneNumber,
          //password: this.register.password,
          userType: this.register.userType,
          id: this.register.id
        };
        this.registerService.updateUser(newRegister).subscribe(
          response => {
            if (response.success) {
              this.messageService.add({ key: 'owner',severity: 'success', summary: 'Successful', detail: 'Owner updated successfully', life: 3000 });
              const index = this.registers.findIndex(r => r.id === this.register.id);
              this.registers[index] = response.data;
              this.registerDialog = false;
            } else {
              //this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error updating owner', life: 3000 });
              const errorDetails = this.errorService.formatErrors(response.errors);
              this.messageService.add({ key: 'owner', severity: 'error', summary: 'Error', detail: errorDetails || 'Error updating owner', life: 3000 });
            }
          },
          error => this.handleError(error, 'Error updating owner')
        );
      }
    }

    preventCopyPaste(event: ClipboardEvent | KeyboardEvent) {
      if (event.type === 'keydown') {
        const keyboardEvent = event as KeyboardEvent;
        if ((keyboardEvent.ctrlKey || keyboardEvent.metaKey) && 
            (keyboardEvent.key === 'c' || keyboardEvent.key === 'v' || keyboardEvent.key === 'x')) {
          event.preventDefault();
        }
      } else {
        event.preventDefault();
      }
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    viewOwnerLicense(licenseId: string): void {
      this.router.navigate(['/admin/license'], { queryParams: { licenseId } });
    }

    viewOwnerAcumaticaSettings(acumaticaSettingId: string): void {
      this.router.navigate(['/admin/acsettings'], { queryParams: { acumaticaSettingId } });
    }

    handleError(error: any, defaultMessage: string): void {
      if (error.status === 401) {
        if (!this.sessionExpiredMessageShown) {
            this.messageService.add({
                key: 'owner',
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
              key: 'owner',
              severity: 'error',
              summary: 'Error',
              detail: errorDetails || defaultMessage,
              life: 3000
          });
      }
    }
}

