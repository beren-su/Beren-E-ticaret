import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly STORAGE_KEY = 'darkModeEnabled';
  private darkModeSubject = new BehaviorSubject<boolean>(this.readInitialTheme());
  public darkMode$ = this.darkModeSubject.asObservable();

  constructor() {
    this.applyBodyClass(this.darkModeSubject.value);
  }

  toggleTheme(): void {
    const next = !this.darkModeSubject.value;
    this.darkModeSubject.next(next);
    this.applyBodyClass(next);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(next));
  }

  private readInitialTheme(): boolean {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored !== null) {
      try { return JSON.parse(stored) as boolean; } catch { return false; }
    }
    // Sistem temasını tercih et (isteğe bağlı)
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private applyBodyClass(enabled: boolean): void {
    document.body.classList.toggle('dark-theme', enabled);
  }
}