import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Bill } from '../../../api/Bill/bill-supplier.model';
import { Billdetails } from '../../../api/Bill/billdetails-supplier.model';
import { ErrorService } from '../../error.service';

@Injectable({
  providedIn: 'root'
})
export class BillService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getBills(): Observable<Bill[]> {
    return this.http.get<any>("/suppliers/getbills")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Bill[];
          } else {
            //throw new Error('Failed to load bills');
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load bills', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load bills', detail: formattedError, status: error.status });
        })
      );
  }

  getBillDetails(id: string): Observable<Billdetails[]> {
    return this.http.get<any>(`/suppliers/getbilldetails?billId=${id}`)
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Billdetails[];
          } else {
            //throw new Error('Failed to load bill details');
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load bill details', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load bill details', detail: formattedError, status: error.status });
        })
      );
  }
}