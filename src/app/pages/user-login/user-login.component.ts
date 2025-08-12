import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { NotificationService } from '../../services/notification.service';
import { LoadingService } from '../../services/loading.service';

@Component({
  selector: 'app-user-login',
  templateUrl: './user-login.component.html',
  styleUrls: ['./user-login.component.scss']
})
export class UserLoginComponent implements OnInit {
  loginForm!: FormGroup;
  hidePassword = true;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private notificationService: NotificationService,
    private loadingService: LoadingService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onLogin(): void {
    if (this.loginForm.invalid) return;
    
    this.isLoading = true;
    this.loadingService.show();

    const { username, password } = this.loginForm.value;
    this.authService.login(username, password).subscribe(success => {
      this.isLoading = false;
      this.loadingService.hide();

      if (success) {
        this.notificationService.success('Giriş başarılı!');
        setTimeout(() => {
          this.router.navigate(['/profile']);
        }, 1000);
      } else {
        this.notificationService.error('Kullanıcı adı veya şifre hatalı!');
        this.loginForm.patchValue({ password: '' });
      }
    });
  }
}





