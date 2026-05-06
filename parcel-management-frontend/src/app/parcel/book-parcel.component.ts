import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { environment } from '../../environments/environment';

@Component({
 selector: 'app-book-parcel',
 standalone: true,
 imports: [FormsModule, CommonModule],
 template: `<div class="page-wrapper"><div class="navbar"><div class="nav-brand">Book Parcel</div><button class="back-btn" (click)="goBack()">Back</button></div><div class="form-container"><h1>Book a New Parcel</h1><form (ngSubmit)="submitForm()" class="booking-form"><div class="form-main"><div class="form-section"><h3>Pickup Details</h3><div class="form-group"><label>Pickup Address</label><input id="pickupAddress" type="text" [(ngModel)]="form.pickupAddress" name="pickupAddress" placeholder="Enter complete address" maxlength="50" required /></div><div class="form-row"><div class="form-group"><label>Zip Code</label><input id="pickupZipCode" type="text" [(ngModel)]="form.pickupZipCode" name="pickupZipCode" placeholder="Enter zip code" maxlength="6" inputmode="numeric" required /></div><div class="form-group"><label>Contact Number</label><input id="pickupContactInfo" type="tel" [(ngModel)]="form.pickupContactInfo" name="pickupContactInfo" placeholder="10 digit number" maxlength="10" pattern="[6-9][0-9]{9}" inputmode="numeric" required /></div></div></div><div class="form-section"><h3>Package Details</h3><div class="form-row"><div class="form-group"><label>Weight (g)</label><input id="weight" type="number" [(ngModel)]="form.weight" name="weight" min="1" max="9999" (input)="limitWeightDigits()" required /></div><div class="form-group"><label>Pickup Date</label><input id="pickupDate" type="date" [(ngModel)]="form.pickupDate" name="pickupDate" [min]="minPickupDate" required /></div></div><div class="form-row"><div class="form-group"><label>Delivery Type</label><select id="deliveryType" [(ngModel)]="form.deliveryType" name="deliveryType" (change)="calculateCost()" required><option value="STANDARD">Standard Delivery - INR 30</option><option value="EXPRESS">Express Delivery - INR 80</option><option value="SAME_DAY">Same-Day Delivery - INR 150</option></select></div><div class="form-group"><label>Packaging Type</label><select id="packagingType" [(ngModel)]="form.packagingType" name="packagingType" (change)="calculateCost()" required><option value="BASIC">Basic Packing - INR 10</option><option value="PREMIUM">Premium Packing - INR 30</option></select></div></div></div><div class="form-section"><h3>Drop Details</h3><div class="form-group"><label>Drop Location</label><input id="dropLocation" type="text" [(ngModel)]="form.dropLocation" name="dropLocation" placeholder="Enter complete address" maxlength="50" required /></div><div class="form-row"><div class="form-group"><label>Zip Code</label><input id="dropZipCode" type="text" [(ngModel)]="form.dropZipCode" name="dropZipCode" placeholder="Enter zip code" maxlength="6" inputmode="numeric" required /></div><div class="form-group"><label>Contact Number</label><input id="dropContactInfo" type="tel" [(ngModel)]="form.dropContactInfo" name="dropContactInfo" placeholder="10 digit number" maxlength="10" pattern="[6-9][0-9]{9}" inputmode="numeric" required /></div></div></div><button type="submit" class="submit-btn">Proceed to Payment</button></div><aside class="cost-display"><p>Total Cost</p><strong>INR {{ estimatedCost }}</strong><small>Base 50 + weight 0.02/g + delivery + packing + 5% tax</small></aside></form><p *ngIf="message" [ngClass]="messageType" class="message">{{ message }}</p></div></div>`,
 styles: [`
 .page-wrapper {
 min-height: 100vh;
 background: #1f2937;
 }

 .navbar {
 background: rgba(0, 0, 0, 0.3);
 color: white;
 padding: 15px 30px;
 display: flex;
 justify-content: space-between;
 align-items: center;
 }

 .nav-brand {
 font-size: 24px;
 font-weight: bold;
 }

 .back-btn {
 padding: 10px 20px;
 background: rgba(255, 255, 255, 0.3);
 color: white;
 border: none;
 border-radius: 5px;
 cursor: pointer;
 }

 .back-btn:hover {
 background: rgba(255, 255, 255, 0.5);
 }

 .form-container {
 max-width: 980px;
 margin: 30px auto;
 background: white;
 padding: 40px;
 border-radius: 10px;
 box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
 }

 .form-container h1 {
 margin-top: 0;
 color: #333;
 }

 .booking-form {
 display: grid;
 grid-template-columns: minmax(0, 1fr) 240px;
 gap: 24px;
 align-items: start;
 }

 .form-main {
 min-width: 0;
 }

 .form-section {
 margin-bottom: 30px;
 padding-bottom: 20px;
 border-bottom: 1px solid #eee;
 }

 .form-section:last-of-type {
 border-bottom: none;
 }

 .form-section h3 {
 margin-top: 0;
 color: #334155;
 }

 .form-group {
 margin-bottom: 15px;
 }

 .form-row {
 display: grid;
 grid-template-columns: 1fr 1fr;
 gap: 20px;
 }

 .form-group label {
 display: block;
 margin-bottom: 5px;
 font-weight: bold;
 color: #333;
 }

 .form-group input,
 .form-group select {
 width: 100%;
 padding: 10px;
 border: 1px solid #ddd;
 border-radius: 5px;
 box-sizing: border-box;
 }

 .form-group input:focus,
 .form-group select:focus {
 outline: none;
 border-color: #334155;
 }

 .cost-display {
 background: #f8fafc;
 color: #1f2937;
 padding: 24px;
 border: 1px solid #e2e8f0;
 border-radius: 8px;
 text-align: center;
 position: sticky;
 top: 24px;
 }

 .cost-display p {
 margin: 0;
 font-size: 18px;
 font-weight: 700;
 color: #334155;
 }

 .cost-display strong {
 display: block;
 margin-top: 8px;
 font-size: 26px;
 color: #111827;
 }

 .cost-display small {
 display: block;
 margin-top: 8px;
 color: #64748b;
 }

 .submit-btn {
 width: 100%;
 padding: 15px;
 margin-top: 20px;
 background: #1f2937;
 color: white;
 border: none;
 border-radius: 5px;
 font-size: 16px;
 font-weight: bold;
 cursor: pointer;
 }

 .message {
 margin-top: 20px;
 padding: 15px;
 border-radius: 5px;
 text-align: center;
 }

 .message.success {
 background: #ecfdf5;
 color: #166534;
 border: 1px solid #bbf7d0;
 }

 .message.error {
 background: #fef2f2;
 color: #991b1b;
 border: 1px solid #fecaca;
 }

 @media (max-width: 820px) {
 .form-container {
 margin: 20px;
 padding: 24px;
 }

 .booking-form {
 grid-template-columns: 1fr;
 }

 .cost-display {
 position: static;
 order: -1;
 }
 }
 `]
})
export class BookParcelComponent implements OnInit {
 form: any = {
 pickupAddress: '',
 pickupZipCode: '',
 pickupContactInfo: '',
 dropLocation: '',
 dropZipCode: '',
 dropContactInfo: '',
 weight: 0,
 deliveryType: 'STANDARD',
 packagingType: 'BASIC',
 pickupDate: ''
 };
 estimatedCost = 0;
 minPickupDate = '';
 message = '';
 messageType = '';

 constructor(private router: Router, private http: HttpClient) {}

 ngOnInit() {
 if (!localStorage.getItem('basicAuth')) {
 this.router.navigate(['/login']);
 }
 this.minPickupDate = new Date().toISOString().split('T')[0];
 }

 calculateCost() {
 const weight = Number(this.form.weight) || 0;
 const deliveryCharge = this.form.deliveryType === 'SAME_DAY' ? 150 : this.form.deliveryType === 'EXPRESS' ? 80 : 30;
 const packagingCharge = this.form.packagingType === 'PREMIUM' ? 30 : 10;
 const subtotal = 50 + (0.02 * weight) + deliveryCharge + packagingCharge;
 this.estimatedCost = Math.round(subtotal * 1.05 * 100) / 100;
 }

 limitWeightDigits() {
 const digits = String(this.form.weight ?? '').replace(/\D/g, '').slice(0, 4);
 this.form.weight = digits ? Number(digits) : '';
 this.calculateCost();
 }

 validateForm(): boolean {
 const focusIfError = (id: string, isValid: boolean): boolean =>{
 if (!isValid) {
 const el = document.getElementById(id);
 if (el) el.focus();
 }
 return isValid;
 };

 if (!focusIfError('pickupAddress', this.form.pickupAddress?.length >0 && this.form.pickupAddress.length<= 50)) {
 this.message = 'Pickup Address is required and max 50 chars';
 this.messageType = 'error';
 return false;
 }
 if (!focusIfError('pickupZipCode', /^\d{1,6}$/.test(this.form.pickupZipCode))) {
 this.message = 'Pickup Zip Code must be up to 6 digits';
 this.messageType = 'error';
 return false;
 }
 if (!focusIfError('pickupContactInfo', /^[6-9]\d{9}$/.test(this.form.pickupContactInfo))) {
 this.message = 'Pickup phone must be 10 digits and start with 6, 7, 8, or 9';
 this.messageType = 'error';
 return false;
 }
 if (!focusIfError('weight', Number(this.form.weight) > 0 && Number(this.form.weight) <= 9999)) {
 this.message = 'Weight must be greater than 0 and max 4 digits';
 this.messageType = 'error';
 return false;
 }
 if (!focusIfError('pickupDate', !!this.form.pickupDate && this.form.pickupDate >= this.minPickupDate)) {
 this.message = 'Pickup Date must be today or a future date';
 this.messageType = 'error';
 return false;
 }
 if (!focusIfError('dropLocation', this.form.dropLocation?.length >0 && this.form.dropLocation.length<= 50)) {
 this.message = 'Drop Location is required and max 50 chars';
 this.messageType = 'error';
 return false;
 }
 if (!focusIfError('dropZipCode', /^\d{1,6}$/.test(this.form.dropZipCode))) {
 this.message = 'Drop Zip Code must be up to 6 digits';
 this.messageType = 'error';
 return false;
 }
 if (!focusIfError('dropContactInfo', /^[6-9]\d{9}$/.test(this.form.dropContactInfo))) {
 this.message = 'Drop Contact Phone must be 10 digits and start with 6, 7, 8, or 9';
 this.messageType = 'error';
 return false;
 }
 return true;
 }

 submitForm() {
 if (!this.validateForm()) return;
 
 // Redirect to payment page instead of submitting
 // We pass form data in state
 const parcelData = {
 ...this.form,
 pickupCity: this.form.pickupZipCode,
 dropCity: this.form.dropZipCode
 };
 this.router.navigate(['/payment/new'], { state: { parcelData } });
 }

 goBack() {
 this.router.navigate(['/user-dashboard']);
 }
}
