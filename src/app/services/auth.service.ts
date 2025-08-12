import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { StorageService } from './storage.service';
import { UserService } from './user.service';

export interface User {
  username: string;
  role: 'admin' | 'user';
  isLoggedIn: boolean;
  email?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
  };

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private storageService: StorageService, private userService: UserService) {
    this.loadCurrentUser();
  }

  private loadCurrentUser(): void {
    const user = this.storageService.getItem<User>('currentUser');
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

  login(username: string, password: string): Observable<boolean> {
    return new Observable(observer => {
      setTimeout(() => {
        let matched = false;
        let role: 'admin' | 'user' = 'user';
        let email: string | undefined = undefined;

        // 1) Sabit admin
        if (username === this.ADMIN_CREDENTIALS.username && password === this.ADMIN_CREDENTIALS.password) {
          matched = true;
          role = 'admin';
        }

        // 2) Normal kullanıcılar (UserService)
        if (!matched) {
          const users = (this as any).userService['readUsers']?.() || [];
          const found = users.find((u: any) => u.username === username && u.password === password);
          if (found) {
            matched = true;
            role = 'user';
            email = found.email;
          }
        }

        if (matched) {
          const user: User = {
            username,
            role,
            isLoggedIn: true,
            email
          };
          this.currentUserSubject.next(user);
          this.storageService.setItem('currentUser', user);
          observer.next(true);
        } else {
          observer.next(false);
        }
        observer.complete();
      }, 500);
    });
  }

  logout(): void {
    this.currentUserSubject.next(null);
    this.storageService.removeItem('currentUser');
  }

  register(username: string, email: string, password: string): Observable<{ success: boolean; message: string }> {
    return new Observable(observer => {
      setTimeout(() => {
        // Check if username already exists
        const currentUser = this.currentUserSubject.value;
        if (currentUser && currentUser.username === username) {
          observer.next({ success: false, message: 'Bu kullanıcı adı zaten kullanımda.' });
          observer.complete();
          return;
        }

        // For demo purposes, create a new admin user
        const newUser: User = {
          username,
          email,
          role: 'admin',
          isLoggedIn: false
        };

        // Store the new user (in a real app, this would go to a database)
        this.storageService.setItem('adminUsers', [...(this.storageService.getItem<User[]>('adminUsers') || []), newUser]);
        
        observer.next({ success: true, message: 'Admin kullanıcısı başarıyla oluşturuldu! Giriş yapabilirsiniz.' });
        observer.complete();
      }, 500);
    });
  }

  isLoggedIn(): boolean {
    const user = this.currentUserSubject.value;
    return user ? user.isLoggedIn : false;
  }

  isAdmin(): boolean {
    const user = this.currentUserSubject.value;
    return user ? user.role === 'admin' && user.isLoggedIn : false;
  }
}