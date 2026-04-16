import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiIndexResponse, MeasurementType, QuantityInputDTO, QuantityMeasurementDTO } from '../models';

@Injectable({ providedIn: 'root' })
export class MeasurementService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getApiIndex(): Observable<ApiIndexResponse> {
    return this.http.get<ApiIndexResponse>(this.apiUrl);
  }

  compare(payload: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${this.apiUrl}/compare`, payload);
  }

  convert(payload: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${this.apiUrl}/convert`, payload);
  }

  add(payload: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${this.apiUrl}/add`, payload);
  }

  subtract(payload: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${this.apiUrl}/subtract`, payload);
  }

  divide(payload: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${this.apiUrl}/divide`, payload);
  }

  getHistoryByOperation(operation: string): Observable<QuantityMeasurementDTO[]> {
    return this.http.get<QuantityMeasurementDTO[]>(`${this.apiUrl}/history/operation/${operation}`);
  }

  getHistoryByType(measurementType: MeasurementType): Observable<QuantityMeasurementDTO[]> {
    return this.http.get<QuantityMeasurementDTO[]>(`${this.apiUrl}/history/type/${measurementType}`);
  }

  getErroredHistory(): Observable<QuantityMeasurementDTO[]> {
    return this.http.get<QuantityMeasurementDTO[]>(`${this.apiUrl}/history/errored`);
  }

  getOperationCount(operation: string): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/count/${operation}`);
  }
}
