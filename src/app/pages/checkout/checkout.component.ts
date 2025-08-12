import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { trigger, style, transition, animate } from '@angular/animations';
import { Router } from '@angular/router';
import { CartItem } from '../../models/cart-item.model';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { NotificationService } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';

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
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss'],
  animations: [
    trigger('slideDown', [
      transition(':enter', [
        style({ height: '0', opacity: 0 }),
        animate('200ms ease-out', style({ height: '*', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ height: '0', opacity: 0 }))
      ])
    ])
  ]
})
export class CheckoutComponent implements OnInit {
  checkoutForm!: FormGroup;

  get customerInfoForm(): FormGroup { return this.checkoutForm.get('customerInfo') as FormGroup; }
  get addressInfoForm(): FormGroup { return this.checkoutForm.get('addressInfo') as FormGroup; }
  get paymentInfoForm(): FormGroup { return this.checkoutForm.get('paymentInfo') as FormGroup; }

  cartItems: CartItem[] = [];
  isSubmitting = false;
  showCardDetails = false;
  isLoggedIn = false;
  savedCards: SavedCard[] = [];
  savedAddresses: SavedAddress[] = [];
  useSavedCard = false;
  useSavedAddress = false;

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private notificationService: NotificationService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
    });
    
    this.authService.currentUser$.subscribe(user => {
      this.isLoggedIn = user ? user.isLoggedIn : false;
      if (this.isLoggedIn) {
        this.loadSavedData();
      }
    });
  }

  private loadSavedData(): void {
    const cards = localStorage.getItem('savedCards');
    this.savedCards = cards ? JSON.parse(cards) : [];
    
    const addresses = localStorage.getItem('savedAddresses');
    this.savedAddresses = addresses ? JSON.parse(addresses) : [];
  }

  private buildForm(): void {
    this.checkoutForm = this.fb.group({
      customerInfo: this.fb.group({
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', Validators.required]
      }),
      addressInfo: this.fb.group({
        address: ['', Validators.required],
        city: ['', Validators.required],
        saveAddress: [false],
        addressTitle: ['']
      }),
      paymentInfo: this.fb.group({
        paymentMethod: ['credit-card', Validators.required],
        cardNumber: ['', [Validators.required, Validators.minLength(16)]],
        cardHolder: ['', [Validators.required]],
        expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/(\d{2})$/)]],
        cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
        useSavedCard: [false],
        selectedCardId: [''],
        useSavedAddress: [false],
        selectedAddressId: [''],
        saveCard: [false],
        cardTitle: ['']
      })
    });

    // Kart detaylarını her zaman göster
    this.showCardDetails = true;

    this.paymentInfoForm.get('cardNumber')?.valueChanges.subscribe((v: string) => {
      if (typeof v !== 'string') return;
      const raw = v.replace(/\s/g, '').replace(/[^0-9]/g, '');
      const groups = raw.match(/.{1,4}/g) || [];
      const formatted = groups.join(' ').slice(0, 19);
      if (v !== formatted) {
        this.paymentInfoForm.get('cardNumber')?.setValue(formatted, { emitEvent: false });
      }
    });

    this.paymentInfoForm.get('expiryDate')?.valueChanges.subscribe((v: string) => {
      if (typeof v !== 'string') return;
      const raw = v.replace(/\D/g, '').slice(0, 4);
      const formatted = raw.length >= 3 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw;
      if (v !== formatted) {
        this.paymentInfoForm.get('expiryDate')?.setValue(formatted, { emitEvent: false });
      }
    });

    // Kayıtlı kart ve adres seçimlerini dinle
    this.paymentInfoForm.get('useSavedCard')?.valueChanges.subscribe(() => {
      this.onUseSavedCardChange();
      // Ödeme yöntemi değişmemiş olsa da validasyonları güncelle
      const method = this.paymentInfoForm.get('paymentMethod')?.value as string;
      this.applyCardValidators(method === 'credit-card' || method === 'debit-card');
    });

    this.paymentInfoForm.get('selectedCardId')?.valueChanges.subscribe((id: string) => {
      // Seçilen karta göre gerekirse ilave işlemler (şimdilik yalnızca validasyon güncelle)
      this.paymentInfoForm.get('selectedCardId')?.updateValueAndValidity({ emitEvent: false });
    });

    this.paymentInfoForm.get('useSavedAddress')?.valueChanges.subscribe(() => {
      this.onUseSavedAddressChange();
    });

    this.paymentInfoForm.get('selectedAddressId')?.valueChanges.subscribe((id: string) => {
      if (!id) return;
      const selected = this.savedAddresses.find(a => a.id === id);
      if (selected) {
        this.addressInfoForm.patchValue({ address: selected.address, city: selected.city });
      }
    });
  }

  onUseSavedCardChange(): void {
    const useSaved = this.paymentInfoForm.get('useSavedCard')?.value;
    const selectedCardIdCtrl = this.paymentInfoForm.get('selectedCardId');
    const cardNumberCtrl = this.paymentInfoForm.get('cardNumber');
    const cardHolderCtrl = this.paymentInfoForm.get('cardHolder');
    const expiryCtrl = this.paymentInfoForm.get('expiryDate');
    const cvvCtrl = this.paymentInfoForm.get('cvv');

    if (useSaved) {
      // Varsayılan veya tek kart varsa otomatik seç
      const defaultCard = this.savedCards.find(c => c.isDefault) || (this.savedCards.length === 1 ? this.savedCards[0] : undefined);
      if (defaultCard) selectedCardIdCtrl?.setValue(defaultCard.id);

      // Kart alanlarını opsiyonel yap, kayıtlı kart seçimini zorunlu yap
      cardNumberCtrl?.clearValidators();
      cardHolderCtrl?.clearValidators();
      expiryCtrl?.clearValidators();
      cvvCtrl?.clearValidators();
      selectedCardIdCtrl?.setValidators([Validators.required]);

      this.showCardDetails = false;
    } else {
      // Kart alanlarını tekrar zorunlu yap, kayıtlı kart seçimini opsiyonel yap
      cardNumberCtrl?.setValidators([Validators.required, Validators.minLength(16)]);
      cardHolderCtrl?.setValidators([Validators.required]);
      expiryCtrl?.setValidators([Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/(\d{2})$/)]);
      cvvCtrl?.setValidators([Validators.required, Validators.pattern(/^\d{3,4}$/)]);
      selectedCardIdCtrl?.clearValidators();

      this.showCardDetails = true;
    }

    cardNumberCtrl?.updateValueAndValidity();
    cardHolderCtrl?.updateValueAndValidity();
    expiryCtrl?.updateValueAndValidity();
    cvvCtrl?.updateValueAndValidity();
    selectedCardIdCtrl?.updateValueAndValidity();
  }

  onUseSavedAddressChange(): void {
    const useSaved = this.paymentInfoForm.get('useSavedAddress')?.value;
    if (useSaved) {
      const chosen = this.savedAddresses.find(a => a.isDefault) || this.savedAddresses[0];
      if (chosen) {
        this.paymentInfoForm.get('selectedAddressId')?.setValue(chosen.id);
        this.addressInfoForm.patchValue({ address: chosen.address, city: chosen.city });
      }
    } else {
      // Kayıtlı adres kullanılmıyorsa form alanlarını temizle
      this.addressInfoForm.patchValue({
        address: '',
        city: ''
      });
    }
  }

  onPaymentMethodChange(method: string): void {
    const requiresCard = method === 'credit-card' || method === 'debit-card';
    this.applyCardValidators(requiresCard);
  }

  private applyCardValidators(requiresCard: boolean): void {
    const useSaved = this.paymentInfoForm.get('useSavedCard')?.value === true;

    const cardNumberCtrl = this.paymentInfoForm.get('cardNumber');
    const cardHolderCtrl = this.paymentInfoForm.get('cardHolder');
    const expiryCtrl = this.paymentInfoForm.get('expiryDate');
    const cvvCtrl = this.paymentInfoForm.get('cvv');
    const selectedCardIdCtrl = this.paymentInfoForm.get('selectedCardId');

    if (!requiresCard) {
      // Kapıda ödeme vb.
      cardNumberCtrl?.clearValidators();
      cardHolderCtrl?.clearValidators();
      expiryCtrl?.clearValidators();
      cvvCtrl?.clearValidators();
      selectedCardIdCtrl?.clearValidators();
      this.showCardDetails = false;
    } else if (useSaved) {
      // Kayıtlı kart ile ödeme
      cardNumberCtrl?.clearValidators();
      cardHolderCtrl?.clearValidators();
      expiryCtrl?.clearValidators();
      cvvCtrl?.clearValidators();
      selectedCardIdCtrl?.setValidators([Validators.required]);
      this.showCardDetails = false;
    } else {
      // Yeni kart ile ödeme
      cardNumberCtrl?.setValidators([Validators.required, Validators.minLength(16)]);
      cardHolderCtrl?.setValidators([Validators.required]);
      expiryCtrl?.setValidators([Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/(\d{2})$/)]);
      cvvCtrl?.setValidators([Validators.required, Validators.pattern(/^\d{3,4}$/)]);
      selectedCardIdCtrl?.clearValidators();
      this.showCardDetails = true;
    }

    cardNumberCtrl?.updateValueAndValidity();
    cardHolderCtrl?.updateValueAndValidity();
    expiryCtrl?.updateValueAndValidity();
    cvvCtrl?.updateValueAndValidity();
    selectedCardIdCtrl?.updateValueAndValidity();
  }

  formatCardNumber(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (!input) return;

    // Sadece sayıları al
    let value = (input.value || '').replace(/\D/g, '');
    
    // Maksimum 16 karakter
    if (value.length > 16) {
      value = value.slice(0, 16);
    }

    // 4'lü gruplar halinde formatla
    const parts = [];
    for (let i = 0; i < value.length; i += 4) {
      parts.push(value.slice(i, i + 4));
    }

    const formattedValue = parts.join(' ');
    // Hem input görünümünü hem form değerini güncelle, valueChanges döngüsünü önle
    if (input.value !== formattedValue) {
      input.value = formattedValue;
    }
    if (this.paymentInfoForm.get('cardNumber')?.value !== formattedValue) {
      this.paymentInfoForm.get('cardNumber')?.setValue(formattedValue, { emitEvent: false });
    }
  }

  formatExpiryDate(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (!input) return;

    let value = (input.value || '').replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    input.value = value;
    this.paymentInfoForm.get('expiryDate')?.setValue(value);
  }

  getCartTotal(): number {
    return this.cartService.getCartTotal();
  }

  getShippingCost(): number {
    return this.getCartTotal() > 500 ? 0 : 29.9;
  }

  getFinalTotal(): number {
    return this.getCartTotal() + this.getShippingCost();
  }

  getPaymentMethodName(method: string): string {
    switch (method) {
      case 'credit-card':
        return 'Kredi Kartı';
      case 'debit-card':
        return 'Banka Kartı';
      case 'cash-on-delivery':
        return 'Kapıda Ödeme';
      default:
        return method;
    }
  }

  getLastFourDigits(): string {
    const raw = (this.paymentInfoForm.get('cardNumber')?.value || '').replace(/\s/g, '');
    return raw.slice(-4);
  }

  getMaskedCardNumber(cardNumber: string): string {
    const parts = cardNumber.split(' ');
    if (parts.length >= 4) {
      return `**** **** **** ${parts[3]}`;
    }
    return cardNumber;
  }

  saveCardToProfile(): void {
    const cardData = this.paymentInfoForm.value;
    const cardTitle = cardData.cardTitle || 'Yeni Kart';
    
    const newCard: SavedCard = {
      id: Date.now().toString(),
      cardNumber: cardData.cardNumber,
      cardHolder: cardData.cardHolder,
      expiryDate: cardData.expiryDate,
      isDefault: cardData.saveCard && this.savedCards.length === 0
    };

    this.savedCards.push(newCard);
    localStorage.setItem('savedCards', JSON.stringify(this.savedCards));
    this.notificationService.success('Kart profilinize kaydedildi!');
  }

  saveAddressToProfile(): void {
    const addressData = this.addressInfoForm.value;
    const addressTitle = addressData.addressTitle || 'Yeni Adres';
    
    const newAddress: SavedAddress = {
      id: Date.now().toString(),
      title: addressTitle,
      address: addressData.address,
      city: addressData.city,
      isDefault: addressData.saveAddress && this.savedAddresses.length === 0
    };

    this.savedAddresses.push(newAddress);
    localStorage.setItem('savedAddresses', JSON.stringify(this.savedAddresses));
    this.notificationService.success('Adres profilinize kaydedildi!');
  }

  onSubmit(): void {
    if (this.checkoutForm.invalid || this.cartItems.length === 0) {
      return;
    }

    this.isSubmitting = true;

    // Kart ve adres kaydetme işlemleri
    if (this.isLoggedIn) {
      if (this.paymentInfoForm.get('saveCard')?.value && !this.paymentInfoForm.get('useSavedCard')?.value) {
        this.saveCardToProfile();
      }
      
      if (this.addressInfoForm.get('saveAddress')?.value && !this.paymentInfoForm.get('useSavedAddress')?.value) {
        this.saveAddressToProfile();
      }
    }

    setTimeout(() => {
      const userInfo = {
        ...this.customerInfoForm.value,
        ...this.addressInfoForm.value,
        paymentMethod: this.paymentInfoForm.get('paymentMethod')?.value
      };

      this.orderService.createOrder(this.cartItems, userInfo);
      this.notificationService.success('Siparişiniz oluşturuldu!');

      this.cartService.clearCart();
      this.isSubmitting = false;
      this.router.navigate(['/orders']);
    }, 600);
  }
}