import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface AppUser {
  id: string;
  username: string;
  email: string;
  password: string; // Demo amaçlı düz metin; üretimde hash kullanılmalı
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly STORAGE_KEY = 'users';

  private readUsers(): AppUser[] {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AppUser[]) : [];
    } catch {
      return [];
    }
  }

  private writeUsers(users: AppUser[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
  }

  isUsernameTaken(username: string): boolean {
    return this.readUsers().some(u => u.username.toLowerCase() === username.toLowerCase());
  }

  isEmailTaken(email: string): boolean {
    return this.readUsers().some(u => u.email.toLowerCase() === email.toLowerCase());
  }

  register(username: string, email: string, password: string): Observable<{ success: boolean; message: string }>{
    return new Observable(observer => {
      setTimeout(() => {
        if (this.isUsernameTaken(username)) {
          observer.next({ success: false, message: 'Bu kullanıcı adı zaten kullanımda.' });
          observer.complete();
          return;
        }
        if (this.isEmailTaken(email)) {
          observer.next({ success: false, message: 'Bu e‑posta adresi zaten kullanımda.' });
          observer.complete();
          return;
        }

        const users = this.readUsers();
        const newUser: AppUser = {
          id: 'USR-' + Date.now().toString(),
          username,
          email,
          password,
          createdAt: new Date().toISOString()
        };
        users.push(newUser);
        this.writeUsers(users);
        observer.next({ success: true, message: 'Kullanıcı kaydı başarılı! Giriş yapabilirsiniz.' });
        observer.complete();
      }, 500);
    });
  }
}







