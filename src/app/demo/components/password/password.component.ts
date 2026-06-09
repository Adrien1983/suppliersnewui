import { Component } from '@angular/core';
import { RegisterService } from '../../service/Register/register.service';
import { MessageService } from 'primeng/api';
import { Password_ } from 'src/app/demo/api/Password/password.model';
import { ErrorService } from '../../service/error.service';
import { Router } from "@angular/router";


@Component({
  selector: 'app-password',
  templateUrl: './password.component.html',
  styleUrls: ['./password.component.scss'],
  providers: [MessageService]
})
export class PasswordComponent {

  password: Password_ = {};
  sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown

  ngOnInit() 
  {

  }

  constructor(
    private registerService: RegisterService,
    private messageService: MessageService,
    private errorService: ErrorService,
    private router: Router
  ) {}

  confirmDialogVisible: boolean = false;

  showConfirmDialog() {
    this.confirmDialogVisible = true;
  }

  updatePassword(): void {

    this.confirmDialogVisible = false;

    // Check if new password and confirm password are not null or empty
    if (!this.password.newPassword || !this.password.confirmPassword) {
      this.messageService.add({ key: 'password', severity: 'error', summary: 'Error', detail: 'New Password and Confirm Password cannot be empty', life: 3000 });
      return;
    }

    // Compare new password with confirm password
    if (this.password.newPassword !== this.password.confirmPassword) {
      this.messageService.add({ key: 'password', severity: 'error', summary: 'Error', detail: 'New Password and Confirm Password do not match', life: 3000 });
      return;
    }
    
    const pwd = {
      password: this.password.newPassword
    };

    this.registerService.changePassword(pwd).subscribe(
      response => {
        if (response.success) 
        {
          this.password = {};
          this.messageService.add({ key: 'password', severity: 'success', summary: 'Successful', detail: 'Password changed successfully', life: 3000 });
        } 
        else 
        {
          const errorDetails = this.errorService.formatErrors(response.errors);
          this.messageService.add({ key: 'password', severity: 'error', summary: 'Error', detail: errorDetails || 'Error changing password', life: 3000 });
        }
      },
      error => this.handleError(error, 'Error changing password')
    );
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

  handleError(error: any, defaultMessage: string): void {
    if (error.status === 401) {
      if (!this.sessionExpiredMessageShown) {
          this.messageService.add({
              key: 'password',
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
            key: 'password',
            severity: 'error',
            summary: 'Error',
            detail: errorDetails || defaultMessage,
            life: 3000
        });
    }
  }
}
