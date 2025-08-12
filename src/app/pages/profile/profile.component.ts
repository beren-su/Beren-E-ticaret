import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';

export interface SavedCard {
  id: string;
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  isDefault: boolean;
}

export interface SavedAddress {
  id: string;
  title: string;
  address: string;
  city: string;
  isDefault: boolean;
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  user: any = null;
  selectedTabIndex = 0;
  
  // Formlar
  cardForm: FormGroup;
  addressForm: FormGroup;
  
  // Veriler
  savedCards: SavedCard[] = [];
  savedAddresses: SavedAddress[] = [];
  orders: any[] = [];
  
  // UI State
  showCardForm = false;
  showAddressForm = false;
  editingCardId: string | null = null;
  editingAddressId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private notificationService: NotificationService,
    private confirmDialogService: ConfirmDialogService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.cardForm = this.fb.group({
      cardNumber: ['', [Validators.required, Validators.pattern(/^(\d{4} \d{4} \d{4} \d{4}|\d{4} \d{6} \d{5})$/)]],
      cardHolder: ['', Validators.required],
      expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/(\d{2})$/)]],
      isDefault: [false]
    });

    this.addressForm = this.fb.group({
      title: ['', Validators.required],
      address: ['', Validators.required],
      city: ['', Validators.required],
      isDefault: [false]
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      if (user) {
        this.loadUserData();
      }
    });

    // Query parameter'dan tab seçimi
    this.route.queryParams.subscribe(params => {
      const tab = params['tab'];
      switch (tab) {
        case 'orders':
          this.selectedTabIndex = 0;
          break;
        case 'cards':
          this.selectedTabIndex = 1;
          break;
        case 'addresses':
          this.selectedTabIndex = 2;
          break;
        default:
          this.selectedTabIndex = 0;
      }
    });
  }

  private loadUserData(): void {
    // Kayıtlı kartları yükle
    const cards = localStorage.getItem('savedCards');
    this.savedCards = cards ? JSON.parse(cards) : [];

    // Kayıtlı adresleri yükle
    const addresses = localStorage.getItem('savedAddresses');
    this.savedAddresses = addresses ? JSON.parse(addresses) : [];

    // Siparişleri yükle
    const orders = localStorage.getItem('orders');
    this.orders = orders ? JSON.parse(orders) : [];
  }

  // Kart İşlemleri
  addCard(): void {
    this.showCardForm = true;
    this.editingCardId = null;
    this.cardForm.reset();
  }

  editCard(card: SavedCard): void {
    this.showCardForm = true;
    this.editingCardId = card.id;
    this.cardForm.patchValue({
      cardNumber: card.cardNumber,
      cardHolder: card.cardHolder,
      expiryDate: card.expiryDate,
      isDefault: card.isDefault
    });
  }

  saveCard(): void {
    if (this.cardForm.valid) {
      const cardData = this.cardForm.value;
      
      let newCard: SavedCard | null = null;
      
      if (this.editingCardId) {
        // Kartı güncelle
        const index = this.savedCards.findIndex(c => c.id === this.editingCardId);
        if (index !== -1) {
          this.savedCards[index] = { ...this.savedCards[index], ...cardData };
        }
      } else {
        // Yeni kart ekle
        newCard = {
          id: Date.now().toString(),
          ...cardData
        };
        this.savedCards.push(newCard!);
      }

      // Varsayılan kart ayarla
      if (cardData.isDefault) {
        this.savedCards.forEach(card => {
          if (this.editingCardId) {
            if (card.id !== this.editingCardId) {
              card.isDefault = false;
            }
          } else if (newCard) {
            if (card.id !== newCard.id) {
              card.isDefault = false;
            }
          }
        });
      }

      localStorage.setItem('savedCards', JSON.stringify(this.savedCards));
      this.notificationService.success('Kart başarıyla kaydedildi.');
      this.cancelCardForm();
    }
  }

  deleteCard(cardId: string): void {
    this.confirmDialogService.confirm({
      title: 'Kartı Sil',
      message: 'Bu kartı silmek istediğinizden emin misiniz?',
      confirmText: 'Sil',
      cancelText: 'İptal'
    }).subscribe(result => {
      if (result) {
        this.savedCards = this.savedCards.filter(c => c.id !== cardId);
        localStorage.setItem('savedCards', JSON.stringify(this.savedCards));
        this.notificationService.success('Kart silindi.');
      }
    });
  }

  setDefaultCard(cardId: string): void {
    this.savedCards.forEach(card => {
      card.isDefault = card.id === cardId;
    });
    localStorage.setItem('savedCards', JSON.stringify(this.savedCards));
    this.notificationService.success('Varsayılan kart ayarlandı.');
  }

  cancelCardForm(): void {
    this.showCardForm = false;
    this.editingCardId = null;
    this.cardForm.reset();
  }

  // Adres İşlemleri
  addAddress(): void {
    this.showAddressForm = true;
    this.editingAddressId = null;
    this.addressForm.reset();
  }

  editAddress(address: SavedAddress): void {
    this.showAddressForm = true;
    this.editingAddressId = address.id;
    this.addressForm.patchValue({
      title: address.title,
      address: address.address,
      city: address.city,
      isDefault: address.isDefault
    });
  }

  saveAddress(): void {
    if (this.addressForm.valid) {
      const addressData = this.addressForm.value;
      
      let newAddress: SavedAddress | null = null;
      
      if (this.editingAddressId) {
        // Adresi güncelle
        const index = this.savedAddresses.findIndex(a => a.id === this.editingAddressId);
        if (index !== -1) {
          this.savedAddresses[index] = { ...this.savedAddresses[index], ...addressData };
        }
      } else {
        // Yeni adres ekle
        newAddress = {
          id: Date.now().toString(),
          ...addressData
        };
        this.savedAddresses.push(newAddress!);
      }

      // Varsayılan adres ayarla
      if (addressData.isDefault) {
        this.savedAddresses.forEach(address => {
          if (this.editingAddressId) {
            if (address.id !== this.editingAddressId) {
              address.isDefault = false;
            }
          } else if (newAddress) {
            if (address.id !== newAddress.id) {
              address.isDefault = false;
            }
          }
        });
      }

      localStorage.setItem('savedAddresses', JSON.stringify(this.savedAddresses));
      this.notificationService.success('Adres başarıyla kaydedildi.');
      this.cancelAddressForm();
    }
  }

  deleteAddress(addressId: string): void {
    this.confirmDialogService.confirm({
      title: 'Adresi Sil',
      message: 'Bu adresi silmek istediğinizden emin misiniz?',
      confirmText: 'Sil',
      cancelText: 'İptal'
    }).subscribe(result => {
      if (result) {
        this.savedAddresses = this.savedAddresses.filter(a => a.id !== addressId);
        localStorage.setItem('savedAddresses', JSON.stringify(this.savedAddresses));
        this.notificationService.success('Adres silindi.');
      }
    });
  }

  setDefaultAddress(addressId: string): void {
    this.savedAddresses.forEach(address => {
      address.isDefault = address.id === addressId;
    });
    localStorage.setItem('savedAddresses', JSON.stringify(this.savedAddresses));
    this.notificationService.success('Varsayılan adres ayarlandı.');
  }

  cancelAddressForm(): void {
    this.showAddressForm = false;
    this.editingAddressId = null;
    this.addressForm.reset();
  }

  // Yardımcı metodlar
  getMaskedCardNumber(cardNumber: string): string {
    const parts = cardNumber.split(' ');
    if (parts.length >= 4) {
      return `**** **** **** ${parts[3]}`;
    }
    return cardNumber;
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
        this.notificationService.info('Çıkış yapıldı.');
      }
    });
  }
}
