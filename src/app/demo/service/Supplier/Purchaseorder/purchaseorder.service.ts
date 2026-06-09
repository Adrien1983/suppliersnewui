import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError} from 'rxjs/operators';
import { Purchaseorder } from '../../../api/Purchaseorder/purchaseorder-supplier.model';
import { Purchaseorderdetails } from '../../../api/Purchaseorder/purchaseorderdetails-supplier.model';
import { ErrorService } from '../../error.service';

@Injectable({
  providedIn: 'root'
})
export class PurchaseorderService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getPurchaseorders(): Observable<Purchaseorder[]> {
    return this.http.get<any>("/suppliers/getpurchaseorders")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Purchaseorder[];
          } else {
            //throw new Error('Failed to load purchase orders');
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load purchase orders', detail: formattedError });
          }
        }),       
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load purchase orders', detail: formattedError, status: error.status });
        })
      );
  }

  getPurchaseOrderDetails(id: string): Observable<Purchaseorderdetails[]> {
    return this.http.get<any>(`/suppliers/getpurchaseorderdetails?purchaseOrderId=${id}`)
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Purchaseorderdetails[];
          } else {
            //throw new Error('Failed to load purchase order details');
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load purchase order details', detail: formattedError });
          }
        }),       
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load purchase order details', detail: formattedError, status: error.status });
        })
      );
  }
}