import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
 selector: 'app-landing',
 standalone: true,
 template: `
  <main class="landing-page">
   <nav class="landing-nav">
    <div class="brand-mark">parcelX</div>
   </nav>

   <section class="hero">
    <div class="hero-copy">
     <p class="eyebrow">Parcel management made simple</p>
     <h1>Welcome to parcelX</h1>
     <p class="hero-text">
      Book parcels, pay securely, track every shipment, and manage delivery history from one clean dashboard.
     </p>
     <div class="hero-actions">
      <button type="button" class="solid-btn large" (click)="goToRegister()">Create Account</button>
      <button type="button" class="ghost-btn large" (click)="goToLogin()">Sign In</button>
     </div>
    </div>

    <div class="hero-panel" aria-label="parcelX shipment overview">
     <div class="panel-header">
      <span>Live Shipment</span>
      <strong>TRK-X2048</strong>
     </div>
     <div class="route-line">
      <div><span class="dot active"></span><p>Booked</p></div>
      <div><span class="dot active"></span><p>In Transit</p></div>
      <div><span class="dot"></span><p>Delivered</p></div>
     </div>
     <div class="metric-grid">
      <div><span>Delivery</span><strong>Express</strong></div>
      <div><span>Packing</span><strong>Premium</strong></div>
      <div><span>Cost</span><strong>INR 210</strong></div>
      <div><span>Status</span><strong>On time</strong></div>
     </div>
    </div>
   </section>

   <section class="feature-strip">
    <article>
     <span>01</span>
     <h3>Book Fast</h3>
     <p>Enter parcel details and get an instant service cost estimate.</p>
    </article>
    <article>
     <span>02</span>
     <h3>Track Clearly</h3>
     <p>Use your tracking ID to follow each parcel through delivery stages.</p>
    </article>
    <article>
     <span>03</span>
     <h3>Manage Orders</h3>
     <p>View invoices, status, feedback, and booking history in one place.</p>
    </article>
   </section>

   <footer class="landing-footer">
    <div>
     <strong>parcelX</strong>
     <p>Parcel booking, payments, tracking, and order management for customers and admins.</p>
    </div>
    <p class="footer-copy">&copy; 2026 parcelX. All rights reserved.</p>
   </footer>
  </main>
 `,
 styles: [`
  .landing-page {
   min-height: 100vh;
   background: #f8fafc;
   color: #111827;
  }

  .landing-nav {
   height: 76px;
   padding: 0 6vw;
   background: #1f2937;
   color: white;
   display: flex;
   align-items: center;
   justify-content: space-between;
  }

  .brand-mark {
   font-size: 28px;
   font-weight: 800;
   letter-spacing: 0;
  }

  .hero-actions {
   display: flex;
   gap: 14px;
   align-items: center;
  }

  button {
   font: inherit;
  }

  .solid-btn,
  .ghost-btn {
   min-height: 44px;
   padding: 0 20px;
   border-radius: 6px;
   font-weight: 700;
   cursor: pointer;
  }

  .solid-btn {
   background: #334155;
   color: white;
   border: 1px solid #334155;
  }

  .ghost-btn {
   background: transparent;
   color: white;
   border: 1px solid rgba(255, 255, 255, 0.6);
  }

  .solid-btn.large,
  .ghost-btn.large {
   min-height: 50px;
   padding: 0 24px;
  }

  .hero .ghost-btn {
   color: #1f2937;
   border-color: #94a3b8;
  }

  .hero {
   min-height: calc(100vh - 220px);
   padding: 72px 6vw 56px;
   display: grid;
   grid-template-columns: minmax(0, 1.05fr) minmax(360px, 0.75fr);
   gap: 56px;
   align-items: center;
  }

  .eyebrow {
   margin: 0 0 18px;
   color: #334155;
   font-size: 15px;
   font-weight: 800;
   text-transform: uppercase;
  }

  h1 {
   margin: 0;
   max-width: 720px;
   color: #111827;
   font-size: 68px;
   line-height: 1.02;
   font-weight: 900;
  }

  .hero-text {
   margin: 24px 0 32px;
   max-width: 620px;
   color: #475569;
   font-size: 20px;
   line-height: 1.6;
  }

  .hero-panel {
   background: white;
   border: 1px solid #e2e8f0;
   border-radius: 8px;
   padding: 28px;
   box-shadow: 0 24px 70px rgba(15, 23, 42, 0.16);
  }

  .panel-header {
   display: flex;
   align-items: center;
   justify-content: space-between;
   padding-bottom: 22px;
   border-bottom: 1px solid #e2e8f0;
  }

  .panel-header span,
  .metric-grid span {
   color: #64748b;
   font-size: 13px;
   font-weight: 700;
  }

  .panel-header strong {
   color: #111827;
   font-size: 18px;
  }

  .route-line {
   display: grid;
   grid-template-columns: repeat(3, 1fr);
   gap: 12px;
   margin: 28px 0;
  }

  .route-line div {
   min-height: 84px;
   background: #f8fafc;
   border: 1px solid #e2e8f0;
   border-radius: 8px;
   padding: 14px;
  }

  .dot {
   display: block;
   width: 16px;
   height: 16px;
   border-radius: 50%;
   background: #cbd5e1;
  }

  .dot.active {
   background: #334155;
  }

  .route-line p {
   margin: 14px 0 0;
   color: #1f2937;
   font-weight: 800;
  }

  .metric-grid {
   display: grid;
   grid-template-columns: repeat(2, 1fr);
   gap: 14px;
  }

  .metric-grid div {
   background: #1f2937;
   border-radius: 8px;
   padding: 16px;
  }

  .metric-grid div span {
   color: #cbd5e1;
  }

  .metric-grid strong {
   display: block;
   margin-top: 8px;
   color: white;
   font-size: 18px;
  }

  .feature-strip {
   display: grid;
   grid-template-columns: repeat(3, 1fr);
   gap: 1px;
   background: #e2e8f0;
   border-top: 1px solid #e2e8f0;
  }

  .feature-strip article {
   background: white;
   padding: 32px 6vw;
  }

  .feature-strip span {
   color: #64748b;
   font-weight: 900;
  }

  .feature-strip h3 {
   margin: 12px 0 8px;
   color: #111827;
  }

  .feature-strip p {
   margin: 0;
   color: #475569;
   line-height: 1.5;
  }

  .landing-footer {
   background: #1f2937;
   color: white;
   padding: 28px 6vw;
   display: flex;
   align-items: center;
   justify-content: space-between;
   gap: 24px;
  }

  .landing-footer strong {
   display: block;
   font-size: 22px;
   margin-bottom: 6px;
  }

  .landing-footer p {
   margin: 0;
   color: #cbd5e1;
   line-height: 1.5;
  }

  .footer-copy {
   white-space: nowrap;
  }

  @media (max-width: 900px) {
   .landing-nav {
    padding: 0 20px;
   }

   .hero {
    grid-template-columns: 1fr;
    padding: 48px 20px;
   }

   h1 {
    font-size: 48px;
   }

   .feature-strip {
    grid-template-columns: 1fr;
   }
  }

  @media (max-width: 520px) {
   .solid-btn,
   .ghost-btn {
    padding: 0 12px;
   }

   .hero-actions,
   .route-line,
   .metric-grid {
    grid-template-columns: 1fr;
   }

   .hero-actions {
    display: grid;
   }

   .landing-footer {
    display: block;
    padding: 24px 20px;
   }

   .footer-copy {
    margin-top: 14px;
    white-space: normal;
   }
  }
 `]
})
export class LandingComponent {
 constructor(private router: Router) {}

 goToLogin() {
  this.router.navigate(['/login']);
 }

 goToRegister() {
  this.router.navigate(['/register']);
 }
}
