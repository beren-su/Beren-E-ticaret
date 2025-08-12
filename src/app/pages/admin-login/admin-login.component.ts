import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingService } from '../../services/loading.service';

@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.scss']
})
export class AdminLoginComponent implements OnInit {
  loginForm!: FormGroup;
  hidePassword = true;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private notificationService: NotificationService,
    private loadingService: LoadingService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // Eğer zaten giriş yapmışsa admin paneline yönlendir
    if (this.authService.isAdmin()) {
      this.router.navigate(['/admin']);
      return;
    }

    this.initializeForm();
  }

  initializeForm(): void {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onLogin(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.loadingService.show();

      const { username, password } = this.loginForm.value;

      this.authService.login(username, password).subscribe(success => {
        this.isLoading = false;
        this.loadingService.hide();

        if (success) {
          this.notificationService.success('Giriş başarılı! Admin paneline yönlendiriliyorsunuz.');
          setTimeout(() => {
            this.router.navigate(['/admin']);
          }, 1000);
        } else {
          this.notificationService.error('Kullanıcı adı veya şifre hatalı!');
          this.loginForm.patchValue({ password: '' });
        }
      });
    }
  }
}