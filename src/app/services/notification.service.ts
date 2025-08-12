import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface NotificationConfig {
  message: string;
  action?: string;
  duration?: number;
  type?: 'success' | 'error' | 'warning' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor(private snackBar: MatSnackBar) { }

  show(config: NotificationConfig): void {
    const cssClass = this.getCssClass(config.type || 'info');
    
    this.snackBar.open(
      config.message,
      config.action || 'Kapat',
      {
        duration: config.duration || 4000,
        horizontalPosition: 'end',
        verticalPosition: 'top',
        panelClass: [cssClass]
      }
    );
  }

  success(message: string, action?: string): void {
    this.show({ message, action, type: 'success' });
  }

  error(message: string, action?: string): void {
    this.show({ message, action, type: 'error', duration: 6000 });
  }

  warning(message: string, action?: string): void {
    this.show({ message, action, type: 'warning' });
  }

  info(message: string, action?: string): void {
    this.show({ message, action, type: 'info' });
  }

  private getCssClass(type: string): string {
    switch (type) {
      case 'success': return 'notification-success';
      case 'error': return 'notification-error';
      case 'warning': return 'notification-warning';
      default: return 'notification-info';
    }
  }
}