import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Acsetting } from '../../../api/Acsettings/acsetting.model';
import { ErrorService } from '../../error.service';

@Injectable({
  providedIn: 'root'
})
export class AcsettingService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getAcsettings(): Observable<Acsetting[]> {
    return this.http.get<any>("/acumatica_settings/get")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Acsetting[];
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load acumatica settings', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load acumatica settings', detail: formattedError, status: error.status });
        })
      );
  }
    
  getOwners(): Observable<any[]> {
    return this.http.get<any>("/users/getowners")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data
            .filter(owner => !owner.acumaticaSettingId) // Filter owners with null or empty acumaticaSettingId
            .map(owner => ({
              label: owner.userName,
              value: owner.id
            }));
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            return throwError({ message: response.message || 'Failed to load owners', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load owners', detail: formattedError, status: error.status });
        })
      );
  }

  createAcsetting(acsettings: Partial<Acsetting>): Observable<any> {
    return this.http.post("/acumatica_settings", acsettings);
  }

  updateAcsetting(acsettings: Partial<Acsetting>): Observable<any> {
    //return this.http.put("/acumatica_settings", acsettings);
    return this.http.put("/acumatica_settings/update", acsettings);
  }

  deleteAcsettings(ids: string[]): Observable<any> {
    return this.http.delete("/acumatica_settings/delete", { body: { ids } });
  }
}