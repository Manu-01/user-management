import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedDataService {
  private readonly values = new Map<string, BehaviorSubject<unknown>>();

  set<T>(key: string, value: T): void {
    if (this.values.has(key)) {
      (this.values.get(key) as BehaviorSubject<T>).next(value);
      return;
    }
    this.values.set(key, new BehaviorSubject<unknown>(value));
  }

  get<T>(key: string): Observable<T> | undefined {
    return this.values.get(key)?.asObservable() as Observable<T> | undefined;
  }

  snapshot<T>(key: string): T | undefined {
    return this.values.get(key)?.value as T | undefined;
  }
}
