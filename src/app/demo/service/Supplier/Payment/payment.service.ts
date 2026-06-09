import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Payment } from '../../../api/Payment/payment-supplier.model';
import { ErrorService } from '../../error.service';
//import { Billdetails } from '../../api/Bill/billdetails.model';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getPayments(): Observable<Payment[]> {
    return this.http.get<any>("/suppliers/getpayments")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Payment[];
          } else {
            //throw new Error('Failed to load payments');
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load payments', detail: formattedError }); 
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load payments', detail: formattedError, status: error.status });
        })
      );
  }
}