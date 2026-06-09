import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Reception } from '../../../api/Reception/reception-supplier.model';
import { ErrorService } from '../../error.service';

@Injectable({
  providedIn: 'root'
})
export class ReceptionService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getReceptions(): Observable<Reception[]> {
    return this.http.get<any>("/suppliers/receptions/get")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Reception[];
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load receptions', detail: formattedError });          
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load receptions', detail: formattedError, status: error.status });
        })
      );
  }

  getXmlReception(id: string): Observable<Reception> {
    return this.http.get<any>(`/suppliers/receptions/getreceptionxml?receptionId=${id}`)
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Reception;
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to download xml', detail: formattedError });          
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to download xml', detail: formattedError, status: error.status });
        })
      );
  }

  updateReception(formData: FormData): Observable<any> {
    return this.http.put("/suppliers/receptions/update", formData);
  }
}