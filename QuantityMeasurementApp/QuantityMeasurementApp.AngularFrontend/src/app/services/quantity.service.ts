import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Quantity {
  value: number;
  unit: string;
}

export interface ComparisonResult {
  areEqual: boolean;
  message?: string;
}

export interface QuantityResult {
  value: number;
  unit: string;
  message?: string;
}

export interface DivideResult {
  value: number;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class QuantityService {
  constructor(private http: HttpClient) {}

  private url(type: string, endpoint: string): string {
    return `${environment.apiBase}/Quantity/${type}/${endpoint}`;
  }

  compare(
    type: string,
    firstQuantity: Quantity,
    secondQuantity: Quantity
  ): Observable<ComparisonResult> {
    return this.http.post<ComparisonResult>(this.url(type, 'equals'), {
      firstQuantity,
      secondQuantity
    });
  }

  convert(
    type: string,
    sourceQuantity: Quantity,
    targetUnit: string
  ): Observable<QuantityResult> {
    return this.http.post<QuantityResult>(this.url(type, 'convert'), {
      sourceQuantity,
      targetUnit
    });
  }

  add(
    type: string,
    firstQuantity: Quantity,
    secondQuantity: Quantity,
    targetUnit?: string
  ): Observable<QuantityResult> {
    const endpoint = targetUnit ? 'target-add' : 'same-add';
    const body: any = { firstQuantity, secondQuantity };
    if (targetUnit) body['targetUnit'] = targetUnit;
    return this.http.post<QuantityResult>(this.url(type, endpoint), body);
  }

  subtract(
    type: string,
    firstQuantity: Quantity,
    secondQuantity: Quantity,
    targetUnit?: string
  ): Observable<QuantityResult> {
    const endpoint = targetUnit ? 'target-subtract' : 'same-subtract';
    const body: any = { firstQuantity, secondQuantity };
    if (targetUnit) body['targetUnit'] = targetUnit;
    return this.http.post<QuantityResult>(this.url(type, endpoint), body);
  }

  divide(
    type: string,
    firstQuantity: Quantity,
    secondQuantity: Quantity
  ): Observable<DivideResult> {
    return this.http.post<DivideResult>(this.url(type, 'divide'), {
      firstQuantity,
      secondQuantity
    });
  }
}
