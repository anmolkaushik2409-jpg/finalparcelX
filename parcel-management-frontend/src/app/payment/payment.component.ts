import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-section">
      <div class="page-header">
        <p class="eyebrow">Payments</p>
        <h2>{{ isNewParcel ? 'Complete Parcel Booking' : 'Update Payment' }}</h2>
        <p *ngIf="isNewParcel">Review the parcel details, choose a payment method, and confirm the booking.</p>
        <p *ngIf="!isNewParcel">Record payment status for an existing parcel.</p>
      </div>

      <div class="split-layout">
        <section class="form-card">
          <h3>Payment Details</h3>

          <div *ngIf="isNewParcel && parcelData" class="summary-box">
            <p><strong>From:</strong> {{ parcelData.pickupAddress }}, {{ parcelData.pickupCity }}</p>
            <p><strong>To:</strong> {{ parcelData.dropLocation }}, {{ parcelData.dropCity }}</p>
            <p><strong>Weight:</strong> {{ parcelData.weight }} g</p>
            <p><strong>Delivery Type:</strong> {{ getDeliveryTypeLabel(parcelData.deliveryType) }}</p>
            <p><strong>Packaging Type:</strong> {{ getPackagingTypeLabel(parcelData.packagingType) }}</p>
            <p><strong>Estimated cost:</strong> Rs. {{ estimatedAmount }}</p>
          </div>

          <label class="field-label" for="parcelId" *ngIf="!isNewParcel">Parcel ID</label>
          <input
            *ngIf="!isNewParcel"
            id="parcelId"
            class="form-input"
            type="number"
            [(ngModel)]="parcelId"
            min="1"
          />

          <label class="field-label" for="method">Payment Method</label>
          <select id="method" class="form-input" [(ngModel)]="method">
            <option value="UPI">UPI</option>
            <option value="CREDIT_CARD">Credit Card</option>
            <option value="DEBIT_CARD">Debit Card</option>
          </select>

          <ng-container *ngIf="method === 'UPI'; else cardFields">
            <label class="field-label" for="upiId">UPI ID</label>
            <input id="upiId" class="form-input" type="text" [(ngModel)]="upiId" placeholder="name@bank" />
          </ng-container>

          <ng-template #cardFields>
            <label class="field-label" for="cardholderName">Cardholder Name</label>
            <input id="cardholderName" class="form-input" type="text" [(ngModel)]="cardholderName" />

            <label class="field-label" for="cardNumber">Card Number</label>
            <input id="cardNumber" class="form-input" type="text" [(ngModel)]="cardNumber" (input)="limitCardNumber()" maxlength="16" inputmode="numeric" placeholder="16 digit card number" />

            <label class="field-label" for="expiryDate">Expiry Date</label>
            <input id="expiryDate" class="form-input" type="text" [(ngModel)]="expiryDate" (input)="formatExpiryDate()" placeholder="MM/YY" maxlength="5" inputmode="numeric" />

            <label class="field-label" for="cvv">CVV</label>
            <div class="cvv-wrapper">
              <input id="cvv" class="form-input" [type]="showCvv ? 'text' : 'password'" [(ngModel)]="cvv" (input)="limitCvv()" maxlength="3" inputmode="numeric" />
              <button class="cvv-toggle" type="button" (click)="showCvv = !showCvv">{{ showCvv ? 'Hide' : 'Show' }}</button>
            </div>
          </ng-template>

          <div class="button-row">
            <button class="primary-button" type="button" [disabled]="isProcessing" (click)="submitPayment()">
              {{ isProcessing ? 'Processing...' : 'Pay and Confirm' }}
            </button>
            <button class="secondary-button" type="button" [disabled]="isProcessing" (click)="goBack()">Back</button>
          </div>
        </section>

        <section class="result-card">
          <h3>Latest Result</h3>
          <p class="empty-state" *ngIf="!message">No payment action yet.</p>
          <div *ngIf="message" class="result-box">
            <span class="mini-badge">{{ resultLabel }}</span>
            <p>{{ message }}</p>
            <button *ngIf="success" class="secondary-button" type="button" (click)="goToOrders()">View Orders</button>
          </div>
        </section>
      </div>
    </div>
  `
})
export class PaymentComponent implements OnInit {
  isNewParcel = false;
  parcelData: any = null;
  parcelId = 0;
  estimatedAmount = 0;
  method: 'UPI' | 'CREDIT_CARD' | 'DEBIT_CARD' = 'UPI';
  upiId = 'user@upi';
  cardholderName = '';
  cardNumber = '';
  expiryDate = '';
  cvv = '';
  showCvv = false;
  isProcessing = false;
  success = false;
  message = '';
  resultLabel = 'READY';
  createdParcel: any = null;

  constructor(private http: HttpClient, private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    this.isNewParcel = this.router.url.includes('/payment/new');
    this.parcelData = this.normalizeParcelData(history.state?.parcelData || null);

    if (this.isNewParcel) {
      if (!this.parcelData) {
        this.resultLabel = 'MISSING DETAILS';
        this.message = 'Start from Book Parcel so payment has parcel details to confirm.';
        return;
      }
      this.estimatedAmount = this.calculateServiceCost(this.parcelData);
      return;
    }

    this.parcelId = Number(id || 0);
  }

  get canSubmit(): boolean {
    if (this.isNewParcel && !this.parcelData) return false;
    if (!this.isNewParcel && this.parcelId < 1) return false;
    if (this.method === 'UPI') return this.upiId.trim().length > 0;
    return this.cardholderName.trim().length > 0 && this.isValidCardNumber() && this.isFutureExpiryDate() && /^\d{3}$/.test(this.cvv);
  }

  get normalizedCardNumber(): string {
    return this.cardNumber.replace(/\D/g, '');
  }

  submitPayment() {
    const validationMessage = this.getPaymentValidationMessage();
    if (validationMessage) {
      this.resultLabel = 'CHECK DETAILS';
      this.message = validationMessage;
      return;
    }

    this.isProcessing = true;
    this.success = false;
    this.message = '';

    if (this.createdParcel) {
      this.processPayment(this.createdParcel);
      return;
    }

    const parcelRequest = this.isNewParcel
      ? this.http.post<any>(`${environment.apiUrl}/parcels`, this.parcelData)
      : this.http.get<any>(`${environment.apiUrl}/parcels/${this.parcelId}`);

    parcelRequest.subscribe({
      next: parcel => this.processPayment(parcel),
      error: error => this.showError(error, 'Unable to save parcel before payment.')
    });
  }

  private processPayment(parcel: any) {
    this.createdParcel = parcel;
    const paymentRequest = {
      parcelId: parcel.id,
      method: this.method,
      cardNumber: this.normalizedCardNumber,
      cardholderName: this.cardholderName,
      expiryDate: this.expiryDate,
      cvv: this.cvv,
      upiId: this.upiId
    };

    this.http.post<any>(`${environment.apiUrl}/payments/validate`, paymentRequest).subscribe({
      next: () => this.confirmPayment(parcel),
      error: () => this.goToOrders()
    });
  }

  limitCardNumber() {
    this.cardNumber = this.normalizedCardNumber.slice(0, 16);
  }

  formatExpiryDate() {
    const digits = this.expiryDate.replace(/\D/g, '').slice(0, 4);
    this.expiryDate = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  }

  limitCvv() {
    this.cvv = this.cvv.replace(/\D/g, '').slice(0, 3);
  }

  private getPaymentValidationMessage(): string {
    if (this.isNewParcel && !this.parcelData) return 'Start from Book Parcel so payment has parcel details to confirm.';
    if (!this.isNewParcel && this.parcelId < 1) return 'Enter a valid parcel ID.';
    if (this.method === 'UPI') return this.upiId.trim() ? '' : 'Enter a valid UPI ID.';
    if (!this.cardholderName.trim()) return 'Enter cardholder name.';
    if (this.normalizedCardNumber.length !== 16) return 'Card number must be exactly 16 digits.';
    if (!this.isValidCardNumber()) return 'Card number is invalid.';
    if (!this.isFutureExpiryDate()) return 'Expiry date must be greater than the current MM/YY.';
    if (!/^\d{3}$/.test(this.cvv)) return 'CVV must be exactly 3 digits.';
    return '';
  }

  private isValidCardNumber(): boolean {
    const cardNumber = this.normalizedCardNumber;
    if (!/^\d{16}$/.test(cardNumber)) return false;

    let sum = 0;
    let shouldDouble = false;
    for (let i = cardNumber.length - 1; i >= 0; i--) {
      let digit = Number(cardNumber.charAt(i));
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
  }

  private isFutureExpiryDate(): boolean {
    const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(this.expiryDate);
    if (!match) return false;

    const expiryMonth = Number(match[1]);
    const expiryYear = 2000 + Number(match[2]);
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    return expiryYear > currentYear || (expiryYear === currentYear && expiryMonth > currentMonth);
  }

  private normalizeParcelData(parcelData: any) {
    if (!parcelData) return null;
    return {
      ...parcelData,
      pickupCity: parcelData.pickupCity || parcelData.pickupZipCode,
      dropCity: parcelData.dropCity || parcelData.dropZipCode,
      deliveryType: parcelData.deliveryType || 'STANDARD',
      packagingType: parcelData.packagingType || 'BASIC'
    };
  }

  calculateServiceCost(parcelData: any): number {
    const weight = Number(parcelData?.weight || 0);
    const deliveryCharge = parcelData?.deliveryType === 'SAME_DAY' ? 150 : parcelData?.deliveryType === 'EXPRESS' ? 80 : 30;
    const packagingCharge = parcelData?.packagingType === 'PREMIUM' ? 30 : 10;
    const subtotal = 50 + (0.02 * weight) + deliveryCharge + packagingCharge;
    return Math.round(subtotal * 1.05 * 100) / 100;
  }

  getDeliveryTypeLabel(deliveryType: string): string {
    if (deliveryType === 'SAME_DAY') return 'Same-Day Delivery';
    if (deliveryType === 'EXPRESS') return 'Express Delivery';
    return 'Standard Delivery';
  }

  getPackagingTypeLabel(packagingType: string): string {
    return packagingType === 'PREMIUM' ? 'Premium Packing' : 'Basic Packing';
  }

  private confirmPayment(parcel: any) {
    const body = {
      parcelId: parcel.id,
      amount: parcel.cost,
      status: 'SUCCESS',
      transactionId: 'TXN-' + Math.random().toString(36).substring(2, 10).toUpperCase()
    };

    this.http.post(`${environment.apiUrl}/payments/update-status`, body).subscribe({
      next: () => {
        this.success = true;
        this.resultLabel = 'SUCCESS';
        this.message = `Payment confirmed for parcel ${parcel.trackingId}.`;
        this.isProcessing = false;
      },
      error: error => this.showError(error, 'Payment was validated, but confirmation failed.')
    });
  }

  private showError(error: any, fallback: string) {
    this.resultLabel = 'FAILED';
    this.message = error?.error?.message || error?.error?.error || fallback;
    if (this.createdParcel?.trackingId) {
      this.message += ` Tracking ID: ${this.createdParcel.trackingId}.`;
    }
    this.isProcessing = false;
  }

  goBack() {
    this.router.navigate([this.isNewParcel ? '/user/book-parcel' : '/user/manage-orders']);
  }

  goToOrders() {
    this.router.navigate(['/user/manage-orders']);
  }
}
