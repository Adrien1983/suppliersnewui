import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ErrorService } from '../../error.service';
//import { PaymentsStatistic } from '../../../api/Statistic/stat-owner.model';
import { PaymentsForCalendar } from '../../../api/Calendar/calendar-owner.model';
import { BillsForCalendar } from '../../../api/Calendar/calendar-owner.model';
import { PurchaseOrdersForCalendar } from '../../../api/Calendar/calendar-owner.model';
//import { PurchaseOrdersStatistic } from '../../../api/Statistic/stat-owner.model';
//mport { BillsStatistic } from '../../../api/Statistic/stat-owner.model';

@Injectable({
  providedIn: 'root'
})
export class CalendarService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getPaymentsForCalendar(): Observable<PaymentsForCalendar[]> {
      return this.http.get<any>("/owners/getpaymentsforcalendar")
        .pipe(
          map(response => {
            if (response.success) {
              return response.data as PaymentsForCalendar[];
            } else {
              const formattedError = this.errorService.formatErrors(response.errors);
              throw({ message: response.message || 'Failed to load payments for calendar', detail: formattedError });          
            }
          }),
          catchError(error => {
            const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
            return throwError({ message: error.Message || 'Failed to load payments for calendar', detail: formattedError, status: error.status });
          })
        );
  }

  getBillsForCalendar(): Observable<BillsForCalendar[]> {
    return this.http.get<any>("/owners/getbillsforcalendar")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as BillsForCalendar[];
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load bills for calendar', detail: formattedError });          
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load bills for calendar', detail: formattedError, status: error.status });
        })
      );
  }

  getPurchaseOrdersForCalendar(): Observable<PurchaseOrdersForCalendar[]> {
    return this.http.get<any>("/owners/getpurchaseordersforcalendar")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as PurchaseOrdersForCalendar[];
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load purchase orders for calendar', detail: formattedError });          
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load purchase orders for calendar', detail: formattedError, status: error.status });
        })
      );
  }

  /*getPaymentsStatistic(): Observable<PaymentsStatistic> {
    return this.http.get<any>("/owners/getpaymentsstatistic")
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
    return this.http.get<any>("/owners/getpurchaseordersstatistic")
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
    return this.http.get<any>("/owners/getbillsstatistic")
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
  }*/

}