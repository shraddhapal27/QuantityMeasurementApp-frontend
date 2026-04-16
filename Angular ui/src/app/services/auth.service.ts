import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap, catchError, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { UserInfo } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly authUrl = environment.authUrl;
  private readonly tokenKey = 'qm_auth_token';
  private readonly userKey = 'qm_user';

  private tokenSubject = new BehaviorSubject<string | null>(this.getStoredToken());
  private userSubject = new BehaviorSubject<UserInfo | null>(this.getStoredUser());

  readonly token$ = this.tokenSubject.asObservable();
  readonly user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {}

  get token(): string | null {
    return this.tokenSubject.value;
  }

  get user(): UserInfo | null {
    return this.userSubject.value;
  }

  get isAuthenticated(): boolean {
    return !!this.token;
  }

  loginWithGoogle(): void {
    window.location.href = `${environment.backendBaseUrl}/oauth2/authorization/google`;
  }

  handleRedirectToken(token: string): Observable<UserInfo | null> {
    this.storeToken(token);
    return this.fetchCurrentUser().pipe(
      catchError(() => of(null))
    );
  }

  fetchCurrentUser(): Observable<UserInfo> {
    return this.http.get<UserInfo>(`${this.authUrl}/me`).pipe(
      tap((user) => this.storeUser(user))
    );
  }

  logout(): Observable<{ message?: string } | null> {
    return this.http.post<{ message?: string }>(`${this.authUrl}/logout`, {}).pipe(
      catchError(() => of(null)),
      tap(() => this.clearSession())
    );
  }

  clearSession(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.tokenSubject.next(null);
    this.userSubject.next(null);
  }

  private storeToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
    this.tokenSubject.next(token);
  }

  private storeUser(user: UserInfo): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.userSubject.next(user);
  }

  private getStoredToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private getStoredUser(): UserInfo | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserInfo;
    } catch {
      return null;
    }
  }
}
