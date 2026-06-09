import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ErrorService } from '../../error.service';
import { PaymentsStatistic } from '../../../api/Statistic/stat-supplier.model';
import { PurchaseOrdersStatistic } from '../../../api/Statistic/stat-supplier.model';
import { BillsStatistic } from '../../../api/Statistic/stat-supplier.model';

@Injectable({
  providedIn: 'root'
})
export class StatisticService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getPaymentsStatistic(): Observable<PaymentsStatistic> {
    return this.http.get<any>("/suppliers/getpaymentsstatistic")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as PaymentsStatistic;
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load payments statistic', detail: formattedError }); 
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load payments statistic', detail: formattedError, status: error.status });
        })
      );
  }

  getPurchaseOrdersStatistic(): Observable<PurchaseOrdersStatistic> {
    return this.http.get<any>("/suppliers/getpurchaseordersstatistic")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as PurchaseOrdersStatistic;
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load purchase orders statistic', detail: formattedError }); 
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load purchase orders statistic', detail: formattedError, status: error.status });
        })
      );
  }

  getBillsStatistic(): Observable<BillsStatistic> {
    return this.http.get<any>("/suppliers/getbillsstatistic")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as BillsStatistic;
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load bills statistic', detail: formattedError }); 
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load bills statistic', detail: formattedError, status: error.status });
        })
      );
  }

}