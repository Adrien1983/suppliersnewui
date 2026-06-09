import { Component } from '@angular/core';
//import { UserService } from '../../../service/User/user.service';
import { RegisterService } from '../../../service/Register/register.service';
import { MessageService } from 'primeng/api';
import { Register } from 'src/app/demo/api/Register/register.model';
import { ErrorService } from '../../../service/error.service';


@Component({
  selector: 'app-admin-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
  providers: [MessageService]
})
export class ProfileComponent {

  register: Register = {};
  sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown

  ngOnInit() {
    this.registerService.getSupplierProfile().subscribe(
      data => {
        this.register = data;
        console.log('Registers:', this.register);
      },
      error => this.handleError(error, 'Error loading profile')
    );
  }

  constructor(
    //private userService: UserService,
    private registerService: RegisterService,
    private messageService: MessageService,
    private errorService: ErrorService
  ) {}

  confirmDialogVisible: boolean = false;
  
  showConfirmDialog() {
    this.confirmDialogVisible = true;
  }

  updateProfile(): void {
    this.confirmDialogVisible = false
    const register = {
      userName: this.register.userName,
      email: this.register.email,
      address: this.register.address,
      companyName: this.register.companyName,
      phoneNumber: this.register.phoneNumber,
      //password: this.register.password,
      userType: this.register.userType,
      id: this.register.id
    };
    this.registerService.updateUser(register).subscribe(
      response => {
        if (response.success) 
        {
          this.register = response.data;
          this.messageService.add({ key: 'supplier-profile', severity: 'success', summary: 'Successful', detail: 'Profile updated successfully', life: 3000 });
        } 
        else 
        {
          const errorDetails = this.errorService.formatErrors(response.errors);
          this.messageService.add({ key: 'supplier-profile', severity: 'error', summary: 'Error', detail: errorDetails || 'Error updating profile', life: 3000 });
        }
      },
      error => this.handleError(error, 'Error updating profile')
    );
  }

  handleError(error: any, defaultMessage: string): void {
    if (error.status === 401) {
      if (!this.sessionExpiredMessageShown) {
          this.messageService.add({
              key: 'supplier-profile',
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
            key: 'supplier-profile',
            severity: 'error',
            summary: 'Error',
            detail: errorDetails || defaultMessage,
            life: 3000
        });
    }
  }
}
