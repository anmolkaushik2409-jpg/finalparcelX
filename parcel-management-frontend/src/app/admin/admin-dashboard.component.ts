import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../environments/environment';
import { FilterPipe } from '../core/filter.pipe';
import { CountByStatusPipe } from '../core/count-by-status.pipe';

@Component({
 selector: 'app-admin-dashboard',
 standalone: true,
 imports: [CommonModule, FormsModule, FilterPipe, CountByStatusPipe],
 template: `<div class="dashboard-container"><nav class="navbar"><div class="nav-brand">parcelX</div><div class="nav-right"><span class="username">{{ username }}</span><button class="logout-btn" (click)="logout()">Logout</button></div></nav><div class="dashboard-wrapper"><aside class="sidebar"><ul class="nav-menu"><li><a href="javascript:void(0)" [ngClass]="{'active': activeTab === 'home'}" (click)="switchTab('home')">Dashboard</a></li><li><a href="javascript:void(0)" [ngClass]="{'active': activeTab === 'orders'}" (click)="switchTab('orders')">All Orders</a></li><li><a href="javascript:void(0)" [ngClass]="{'active': activeTab === 'book'}" (click)="switchTab('book')">Book for User</a></li></ul></aside><main class="main-content"><div *ngIf="activeTab === 'home'" class="tab-content"><h1>Admin Dashboard</h1><p>Manage all parcels and users</p><div class="stats-grid"><div class="stat-card"><h3>Total Parcels</h3><p class="stat-number">{{ parcels.length }}</p></div><div class="stat-card"><h3>Delivered</h3><p class="stat-number">{{ (parcels | countByStatus: 'DELIVERED') }}</p></div><div class="stat-card"><h3>In Transit</h3><p class="stat-number">{{ (parcels | countByStatus: 'IN_TRANSIT') }}</p></div><div class="stat-card"><h3>Pending</h3><p class="stat-number">{{ (parcels | countByStatus: 'PENDING') }}</p></div></div></div><div *ngIf="activeTab === 'orders'" class="tab-content"><h2>All Orders</h2><div class="table-controls"><input type="text" placeholder="Search by tracking ID, status, or drop location..." [(ngModel)]="searchTerm" class="search-input" /><select [(ngModel)]="weightSort" class="search-input sort-select"><option value="">Weight Sort</option><option value="asc">Weight: Low to High</option><option value="desc">Weight: High to Low</option></select><button class="refresh-btn" (click)="loadParcels()">Refresh</button></div><div class="table-responsive"><table class="parcels-table" *ngIf="filteredAdminParcels.length >0; else noData"><thead><tr><th>Tracking ID</th><th>Sender</th><th>Drop Location</th><th>Weight (g)</th><th>Cost</th><th>Status</th><th>Action</th></tr></thead><tbody><tr *ngFor="let parcel of filteredAdminParcels"><td>{{ parcel.trackingId }}</td><td>{{ parcel.sender }}</td><td>{{ parcel.dropLocation }}</td><td>{{ parcel.weight }}</td><td>INR {{ parcel.cost }}</td><td><select [(ngModel)]="parcel.status" (change)="updateStatus(parcel)" class="status-select" [ngClass]="'status-' + parcel.status.toLowerCase()"><option value="CREATED">Created</option><option value="PENDING">Pending</option><option value="IN_TRANSIT">In Transit</option><option value="OUT_FOR_DELIVERY">Out for Delivery</option><option value="DELIVERED">Delivered</option><option value="CANCELLED">Cancelled</option></select></td><td><button class="action-btn" (click)="viewDetails(parcel)">View</button></td></tr></tbody></table><ng-template #noData><p class="no-data">No parcels found</p></ng-template></div></div><div *ngIf="activeTab === 'book'" class="tab-content"><h2>Book Parcel for User</h2><form (ngSubmit)="bookParcelForUser()" class="booking-form admin-booking-form"><div class="form-main"><div class="form-section"><h3>Pickup Details</h3><div class="form-group"><label>Pickup Address</label><input id="adminPickupAddress" type="text" [(ngModel)]="bookForm.pickupAddress" name="pickupAddress" placeholder="Enter complete address" maxlength="50" required /></div><div class="form-row"><div class="form-group"><label>Pickup City / Zip</label><input id="adminPickupCity" type="text" [(ngModel)]="bookForm.pickupCity" name="pickupCity" placeholder="Enter city or zip" maxlength="50" required /></div><div class="form-group"><label>Pickup Contact</label><input id="adminPickupContact" type="tel" [(ngModel)]="bookForm.pickupContactInfo" name="pickupContactInfo" placeholder="10 digit number" maxlength="10" inputmode="numeric" required /></div></div></div><div class="form-section"><h3>Package Details</h3><div class="form-row"><div class="form-group"><label>Weight (g)</label><input id="adminWeight" type="number" [(ngModel)]="bookForm.weight" name="weight" min="1" max="9999" (input)="limitBookWeightDigits()" required /></div><div class="form-group"><label>Pickup Date</label><input id="adminPickupDate" type="date" [(ngModel)]="bookForm.pickupDate" name="pickupDate" [min]="minPickupDate" required /></div></div><div class="form-row"><div class="form-group"><label>Delivery Type</label><select id="adminDeliveryType" [(ngModel)]="bookForm.deliveryType" name="deliveryType" (change)="calculateBookCost()" required><option value="STANDARD">Standard Delivery - INR 30</option><option value="EXPRESS">Express Delivery - INR 80</option><option value="SAME_DAY">Same-Day Delivery - INR 150</option></select></div><div class="form-group"><label>Packaging Type</label><select id="adminPackagingType" [(ngModel)]="bookForm.packagingType" name="packagingType" (change)="calculateBookCost()" required><option value="BASIC">Basic Packing - INR 10</option><option value="PREMIUM">Premium Packing - INR 30</option></select></div></div></div><div class="form-section"><h3>Drop Details</h3><div class="form-group"><label>Drop Location</label><input id="adminDropLocation" type="text" [(ngModel)]="bookForm.dropLocation" name="dropLocation" placeholder="Enter complete address" maxlength="50" required /></div><div class="form-row"><div class="form-group"><label>Drop City / Zip</label><input id="adminDropCity" type="text" [(ngModel)]="bookForm.dropCity" name="dropCity" placeholder="Enter city or zip" maxlength="50" required /></div><div class="form-group"><label>Drop Contact</label><input id="adminDropContact" type="tel" [(ngModel)]="bookForm.dropContactInfo" name="dropContactInfo" placeholder="10 digit number" maxlength="10" inputmode="numeric" required /></div></div></div><button type="submit" class="submit-btn">Book Parcel</button></div><aside class="cost-display"><p>Total Cost</p><strong>INR {{ bookEstimatedCost }}</strong><small>Base 50 + weight 0.02/g + delivery + packing + 5% tax</small></aside></form><p *ngIf="bookMessage" [ngClass]="bookMessageType" class="message">{{ bookMessage }}</p></div></main></div><footer class="footer"><p>&copy; 2026 parcelX. All rights reserved.</p></footer></div>`,
 styles: [`
 .dashboard-container {
 min-height: 100vh;
 display: flex;
 flex-direction: column;
 background: #f5f5f5;
 }

 .navbar {
 background: #1f2937;
 color: white;
 padding: 15px 30px;
 display: flex;
 justify-content: space-between;
 align-items: center;
 box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
 }

 .nav-brand {
 font-size: 24px;
 font-weight: bold;
 }

 .nav-right {
 display: flex;
 align-items: center;
 gap: 20px;
 }

 .logout-btn {
 padding: 8px 16px;
 background: rgba(255, 255, 255, 0.3);
 color: white;
 border: none;
 border-radius: 5px;
 cursor: pointer;
 }

 .logout-btn:hover {
 background: rgba(255, 255, 255, 0.5);
 }

 .dashboard-wrapper {
 flex: 1;
 display: flex;
 }

 .sidebar {
 width: 250px;
 background: white;
 box-shadow: 2px 0 10px rgba(0, 0, 0, 0.05);
 padding: 20px 0;
 }

 .nav-menu {
 list-style: none;
 padding: 0;
 margin: 0;
 }

 .nav-menu a {
 display: block;
 padding: 15px 20px;
 color: #333;
 text-decoration: none;
 border-left: 4px solid transparent;
 cursor: pointer;
 }

 .nav-menu a:hover,
 .nav-menu a.active {
 background: #f0f0f0;
 border-left-color: #334155;
 color: #334155;
 }

 .main-content {
 flex: 1;
 padding: 30px;
 overflow-y: auto;
 }

 .tab-content {
 background: white;
 color: #445670;
 padding: 30px;
 border-radius: 10px;
 box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
 }

 .tab-content h1,
 .tab-content h2,
 .tab-content h3 {
 color: #111827;
 }

 .tab-content p {
 color: #334155;
 }

 .stats-grid {
 display: grid;
 grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
 gap: 20px;
 margin-top: 20px;
 }

 .stat-card {
 background: #f8fafc;
 color: #111827;
 border: 1px solid #e2e8f0;
 padding: 20px;
 border-radius: 10px;
 text-align: center;
 }

 .stat-number {
 font-size: 36px;
 font-weight: bold;
 color: #334155;
 margin: 10px 0 0 0;
 }

 .table-responsive {
 margin-top: 20px;
 overflow-x: auto;
 }

 .parcels-table {
 width: 100%;
 border-collapse: collapse;
 }

 .parcels-table th,
 .parcels-table td {
 padding: 12px;
 text-align: left;
 border-bottom: 1px solid #ddd;
 color: #1f2937;
 }

 .parcels-table th {
 background: #f5f5f5;
 font-weight: bold;
 color: #333;
 }

 .status-select {
 padding: 5px 10px;
 border: 1px solid #ddd;
 border-radius: 5px;
 cursor: pointer;
 background: white;
 color: #111827;
 }

 .status-select.status-delivered {
 color: #166534;
 }

 .status-select.status-in_transit {
 color: #92400e;
 }

 .status-select.status-pending {
 color: #1e3a8a;
 }

 .action-btn {
 padding: 5px 10px;
 background: #334155;
 color: white;
 border: none;
 border-radius: 5px;
 cursor: pointer;
 }

 .booking-form {
 margin-top: 20px;
 }

 .admin-booking-form {
 display: grid;
 grid-template-columns: minmax(0, 1fr) 240px;
 gap: 24px;
 align-items: start;
 }

 .form-main {
 min-width: 0;
 }

 .form-section {
 margin-bottom: 24px;
 padding-bottom: 16px;
 border-bottom: 1px solid #e5e7eb;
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
 color: #111827;
 background: white;
 }

 .form-group input::placeholder,
 .search-input::placeholder {
 color: #64748b;
 opacity: 1;
 }

 .submit-btn {
 padding: 12px 30px;
 background: #1f2937;
 color: white;
 border: none;
 border-radius: 5px;
 cursor: pointer;
 font-weight: bold;
 }

 .cost-display { background: #f8fafc; color: #1f2937; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center; position: sticky; top: 24px; }

 .cost-display p { margin: 0; font-size: 18px; font-weight: 700; color: #334155; }

 .cost-display strong { display: block; margin-top: 8px; font-size: 26px; color: #111827; }

 .cost-display small { display: block; margin-top: 8px; color: #64748b; }

 .message {
 margin-top: 15px;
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

 .footer {
 background: #333;
 color: white;
 text-align: center;
 padding: 20px;
 margin-top: auto;
 }

 .table-controls {
 display: flex;
 gap: 10px;
 margin-bottom: 20px;
 }

 .search-input {
 flex: 1;
 padding: 10px;
 border: 1px solid #ddd;
 border-radius: 5px;
 color: #111827;
 background: white;
 }

 .sort-select {
 min-width: 170px;
 flex: 0 0 190px;
 }

 .refresh-btn {
 padding: 10px 20px;
 background: #334155;
 color: white;
 border: none;
 border-radius: 5px;
 cursor: pointer;
 }

 .refresh-btn:hover {
 background: #1f2937;
 }

 .no-data {
 text-align: center;
 color: #334155;
 padding: 20px;
 }

 @media (max-width: 900px) {
 .admin-booking-form {
 grid-template-columns: 1fr;
 }

 .cost-display {
 position: static;
 order: -1;
 }
 }
 `]
})
export class AdminDashboardComponent implements OnInit {
 username = '';
 activeTab = 'home';
 parcels: any[] = [];
 searchTerm = '';
 weightSort: '' | 'asc' | 'desc' = '';
 minPickupDate = '';
 bookEstimatedCost = 94.5;
 bookForm: any = {
 pickupAddress: '',
 pickupCity: '',
 pickupContactInfo: '',
 dropLocation: '',
 dropCity: '',
 dropContactInfo: '',
 weight: 0,
 deliveryType: 'STANDARD',
 packagingType: 'BASIC',
 pickupDate: ''
 };
 bookMessage = '';
 bookMessageType = '';

 constructor(private router: Router, private http: HttpClient) {}

 ngOnInit() {
 this.username = localStorage.getItem('username') || 'Admin';
 this.minPickupDate = new Date().toISOString().split('T')[0];
 this.calculateBookCost();
 this.loadParcels();
 }

 switchTab(tab: string) {
 this.activeTab = tab;
 if (tab === 'orders') {
 this.loadParcels();
 }
 }

 loadParcels() {
 this.http.get(`${environment.apiUrl}/parcels/admin/all`).subscribe({
 next: (data: any) =>{
 this.parcels = data;
 },
 error: () =>alert('Failed to load parcels')
 });
 }

 updateStatus(parcel: any) {
 this.http.put(`${environment.apiUrl}/parcels/admin/${parcel.id}/status`, { status: parcel.status }).subscribe({
 next: () =>alert('Status updated successfully'),
 error: () =>alert('Failed to update status')
 });
 }

 get filteredAdminParcels() {
 const search = this.searchTerm.trim().toLowerCase();
 const filtered = this.parcels.filter(parcel =>{
 if (!search) return true;
 const tracking = String(parcel.trackingId || '').toLowerCase();
 const status = String(parcel.status || '').toLowerCase();
 const dropLocation = String(parcel.dropLocation || '').toLowerCase();
 return tracking.includes(search) || status.includes(search) || dropLocation.includes(search);
 });

 if (!this.weightSort) return filtered;
 return [...filtered].sort((a, b) =>{
 const first = Number(a.weight) || 0;
 const second = Number(b.weight) || 0;
 return this.weightSort === 'asc' ? first - second : second - first;
 });
 }

 calculateBookCost() {
 const weight = Number(this.bookForm.weight) || 0;
 const deliveryCharge = this.bookForm.deliveryType === 'SAME_DAY' ? 150 : this.bookForm.deliveryType === 'EXPRESS' ? 80 : 30;
 const packagingCharge = this.bookForm.packagingType === 'PREMIUM' ? 30 : 10;
 const subtotal = 50 + (0.02 * weight) + deliveryCharge + packagingCharge;
 this.bookEstimatedCost = Math.round(subtotal * 1.05 * 100) / 100;
 }

 limitBookWeightDigits() {
 const digits = String(this.bookForm.weight ?? '').replace(/\D/g, '').slice(0, 4);
 this.bookForm.weight = digits ? Number(digits) : '';
 this.calculateBookCost();
 }

 validateBookForm(): boolean {
 if (!this.bookForm.pickupAddress?.trim() || this.bookForm.pickupAddress.length > 50) {
 this.setBookError('Pickup Address is required and max 50 chars');
 return false;
 }
 if (!this.bookForm.pickupCity?.trim()) {
 this.setBookError('Pickup City / Zip is required');
 return false;
 }
 if (!/^[6-9]\d{9}$/.test(this.bookForm.pickupContactInfo)) {
 this.setBookError('Pickup phone must be 10 digits and start with 6, 7, 8, or 9');
 return false;
 }
 if (Number(this.bookForm.weight) <= 0 || Number(this.bookForm.weight) > 9999) {
 this.setBookError('Weight must be greater than 0 and max 4 digits');
 return false;
 }
 if (!this.bookForm.pickupDate || this.bookForm.pickupDate < this.minPickupDate) {
 this.setBookError('Pickup Date must be today or a future date');
 return false;
 }
 if (!this.bookForm.dropLocation?.trim() || this.bookForm.dropLocation.length > 50) {
 this.setBookError('Drop Location is required and max 50 chars');
 return false;
 }
 if (!this.bookForm.dropCity?.trim()) {
 this.setBookError('Drop City / Zip is required');
 return false;
 }
 if (!/^[6-9]\d{9}$/.test(this.bookForm.dropContactInfo)) {
 this.setBookError('Drop phone must be 10 digits and start with 6, 7, 8, or 9');
 return false;
 }
 return true;
 }

 setBookError(message: string) {
 this.bookMessage = message;
 this.bookMessageType = 'error';
 }

 bookParcelForUser() {
 if (!this.validateBookForm()) return;
 this.http.post(`${environment.apiUrl}/parcels`, this.bookForm).subscribe({
 next: () =>{
 this.bookMessage = 'Parcel booked successfully!';
 this.bookMessageType = 'success';
 this.bookForm = { pickupAddress: '', pickupCity: '', pickupContactInfo: '', dropLocation: '', dropCity: '', dropContactInfo: '', weight: 0, deliveryType: 'STANDARD', packagingType: 'BASIC', pickupDate: '' };
 this.calculateBookCost();
 this.loadParcels();
 setTimeout(() =>this.bookMessage = '', 3000);
 },
 error: () =>{
 this.bookMessage = 'Failed to book parcel';
 this.bookMessageType = 'error';
 }
 });
 }

 viewDetails(parcel: any) {
 alert(`Tracking ID: ${parcel.trackingId}\nStatus: ${parcel.status}\nCost: INR ${parcel.cost}`);
 }

 logout() {
 localStorage.clear();
 this.router.navigate(['/login']);
 }
}


