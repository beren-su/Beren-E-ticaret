import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { ThemeService } from '../../services/theme.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  animations: [
    trigger('slideDown', [
      transition(':enter', [
        style({ height: '0', opacity: 0 }),
        animate('300ms ease-out', style({ height: '*', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ height: '0', opacity: 0 }))
      ])
    ])
  ]
})
export class HeaderComponent implements OnInit {
  cartItemCount$!: Observable<number>;
  wishlistCount$!: Observable<number>;
  isLoggedIn$!: Observable<boolean>;
  isAdmin$!: Observable<boolean>;
  isDarkMode$!: Observable<boolean>;
  showMobileMenu = false;

  constructor(
    private cartService: CartService,
    private wishlistService: WishlistService,
    private authService: AuthService,
    private notificationService: NotificationService,
    private themeService: ThemeService,
    private confirmDialogService: ConfirmDialogService
  ) { }

  ngOnInit(): void {
    this.cartItemCount$ = this.cartService.cartItems$.pipe(
      map(items => items.reduce((total, item) => total + item.quantity, 0))
    );

    this.wishlistCount$ = this.wishlistService.wishlist$.pipe(
      map(items => items.length)
    );

    this.isLoggedIn$ = this.authService.currentUser$.pipe(
      map(user => user ? user.isLoggedIn : false)
    );

    this.isAdmin$ = this.authService.currentUser$.pipe(
      map(user => user ? user.role === 'admin' && user.isLoggedIn : false)
    );

    this.isDarkMode$ = this.themeService.darkMode$;
  }

  toggleMobileMenu(): void {
    this.showMobileMenu = !this.showMobileMenu;
  }

  closeMobileMenu(): void {
    this.showMobileMenu = false;
  }

  logout(): void {
    this.confirmDialogService.confirm({
      title: 'Çıkış Yap',
      message: 'Çıkış yapmak istediğinizden emin misiniz?',
      confirmText: 'Çıkış Yap',
      cancelText: 'İptal'
    }).subscribe(result => {
      if (result) {
        this.authService.logout();
        this.notificationService.info('Başarıyla çıkış yaptınız.');
        this.closeMobileMenu();
      }
    });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}