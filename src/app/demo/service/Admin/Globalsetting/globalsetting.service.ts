import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Globalsetting } from '../../../api/Globalsettings/globalsetting.model';
import { ErrorService } from '../../error.service';

@Injectable({
  providedIn: 'root'
})
export class GlobalsettingService {

  constructor(private http: HttpClient, private errorService: ErrorService) { }

  getGlobalsettings(): Observable<Globalsetting[]> {
    return this.http.get<any>("/settings/get")
      .pipe(
        map(response => {
          if (response.success) {
            return response.data as Globalsetting[];
          } else {
            const formattedError = this.errorService.formatErrors(response.errors);
            throw({ message: response.message || 'Failed to load global settings', detail: formattedError });
          }
        }),
        catchError(error => {
          const formattedError = this.errorService.formatErrors(error.Errors || error.errors);
          return throwError({ message: error.Message || 'Failed to load global settings', detail: formattedError, status: error.status });
        })
      );
  }
    
  /*getOwners(): Observable<any[]> {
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
  }*/

  createGlobalsetting(globalsettings: Partial<Globalsetting>): Observable<any> {
    return this.http.post("/settings", globalsettings);
  }

  updateGlobalsetting(globalsettings: Partial<Globalsetting>): Observable<any> {
    return this.http.put("/settings/update", globalsettings);
  }

  deleteGlobalsettings(ids: string[]): Observable<any> {
    return this.http.delete("/settings/delete", { body: { ids } });
  }
}