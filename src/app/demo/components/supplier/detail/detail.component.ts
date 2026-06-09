import { Component } from '@angular/core';
import { DetailService } from '../../../service/Supplier/Detail/detail.service';
import { MessageService } from 'primeng/api';
import { Detail } from 'src/app/demo/api/Vendor/detail-supplier.model';
import { ErrorService } from '../../../service/error.service';


@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
  providers: [MessageService]
})
export class DetailComponent {

  detail: Detail = {};

  sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown

  constructor(
    private messageService: MessageService,
    private detailService: DetailService,
    private errorService: ErrorService,
  ) {}

  ngOnInit() {

    this.detailService.getDetail().subscribe(
      data => {
        this.detail = data;
        //console.log('Detail:', this.detail);
      },
      error => this.handleError(error, 'Error loading detail')
    );
  }

  // Method to handle errors
  handleError(error: any, defaultMessage: string): void 
  {
    if (error.status === 401) {
      if (!this.sessionExpiredMessageShown) {
          this.messageService.add({
              key: 'detail',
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
            key: 'detail',
            severity: 'error',
            summary: 'Error',
            detail: error.detail || defaultMessage,
            life: 3000
        });
    }
  }
}
