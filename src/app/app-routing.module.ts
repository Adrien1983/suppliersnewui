import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NotfoundComponent } from './demo/components/notfound/notfound.component';
import { AppLayoutComponent } from './layout/app.layout.component';
import { AuthGuard } from './demo/guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'landing', pathMatch: 'full' },
  {
    path: '', component: AppLayoutComponent,
    children: [      
      //admin
      //{ path: 'admin/dashboard', loadChildren: () => import('./demo/components/admin/dashboard/dashboard-admin.module').then(m => m.DashboardAdminModule), canActivate: [AuthGuard], data: { expectedRole: 'Admin' } },
      { path: 'admin/license', loadChildren: () => import('./demo/components/admin/license/license.module').then(m => m.LicenseModule), canActivate: [AuthGuard], data: { expectedRole: 'Admin' } },
      //{ path: 'admin/register', loadChildren: () => import('./demo/components/admin/register/register.module').then(m => m.RegisterModule), canActivate: [AuthGuard], data: { expectedRole: 'Admin' } },
      { path: 'admin/owner', loadChildren: () => import('./demo/components/admin/owner/owner.module').then(m => m.OwnerModule), canActivate: [AuthGuard], data: { expectedRole: 'Admin' } },
      { path: 'admin/acsettings', loadChildren: () => import('./demo/components/admin/acsettings/acsettings.module').then(m => m.AcsettingsModule), canActivate: [AuthGuard], data: { expectedRole: 'Admin' } },
      { path: 'admin/globalsettings', loadChildren: () => import('./demo/components/admin/globalsettings/globalsettings.module').then(m => m.GlobalsettingsModule), canActivate: [AuthGuard], data: { expectedRole: 'Admin' } },
      { path: 'admin/profile', loadChildren: () => import('./demo/components/admin/profile/profile.module').then(m => m.ProfileModule), canActivate: [AuthGuard], data: { expectedRole: 'Admin' } },
      
      //supplier
      { path: 'supplier/dashboard', loadChildren: () => import('./demo/components/supplier/dashboard/dashboard-supplier.module').then(m => m.DashboardSupplierModule), canActivate: [AuthGuard], data: { expectedRole: 'Supplier' } },
      { path: 'supplier/purchaseorder', loadChildren: () => import('./demo/components/supplier/purchaseorder/purchaseorder.module').then(m => m.PurchaseorderModule), canActivate: [AuthGuard], data: { expectedRole: 'Supplier' } },
      { path: 'supplier/purchaseorder/:id', loadChildren: () => import('./demo/components/supplier/purchaseorderdetails/purchaseorderdetails.module').then(m => m.PurchaseorderdetailsModule), canActivate: [AuthGuard], data: { expectedRole: 'Supplier' } },
      { path: 'supplier/bill', loadChildren: () => import('./demo/components/supplier/bill/bill.module').then(m => m.BillModule), canActivate: [AuthGuard], data: { expectedRole: 'Supplier' } },
      { path: 'supplier/bill/:id', loadChildren: () => import('./demo/components/supplier/billdetails/billdetails.module').then(m => m.BilldetailsModule), canActivate: [AuthGuard], data: { expectedRole: 'Supplier' } },
      { path: 'supplier/payment', loadChildren: () => import('./demo/components/supplier/payment/payment.module').then(m => m.PaymentModule), canActivate: [AuthGuard], data: { expectedRole: 'Supplier' } },
      { path: 'supplier/detail', loadChildren: () => import('./demo/components/supplier/detail/detail.module').then(m => m.DetailModule), canActivate: [AuthGuard], data: { expectedRole: 'Supplier' } },
      { path: 'supplier/profile', loadChildren: () => import('./demo/components/supplier/profile/profile.module').then(m => m.ProfileModule), canActivate: [AuthGuard], data: { expectedRole: 'Supplier' } },
      { path: 'supplier/reception', loadChildren: () => import('./demo/components/supplier/reception/reception.module').then(m => m.ReceptionModule), canActivate: [AuthGuard], data: { expectedRole: 'Supplier' } },
      
      //owner
      { path: 'owner/dashboard', loadChildren: () => import('./demo/components/owner/dashboard/dashboard-owner.module').then(m => m.DashboardOwnerModule), canActivate: [AuthGuard], data: { expectedRole: 'Owner' } },
      { path: 'owner/purchaseorder', loadChildren: () => import('./demo/components/owner/purchaseorder/purchaseorder.module').then(m => m.PurchaseorderModule), canActivate: [AuthGuard], data: { expectedRole: 'Owner' } },
      { path: 'owner/purchaseorder/:id', loadChildren: () => import('./demo/components/owner/purchaseorderdetails/purchaseorderdetails.module').then(m => m.PurchaseorderdetailsModule), canActivate: [AuthGuard], data: { expectedRole: 'Owner' } },
      { path: 'owner/bill', loadChildren: () => import('./demo/components/owner/bill/bill.module').then(m => m.BillModule), canActivate: [AuthGuard], data: { expectedRole: 'Owner' } },
      { path: 'owner/bill/:id', loadChildren: () => import('./demo/components/owner/billdetails/billdetails.module').then(m => m.BilldetailsModule), canActivate: [AuthGuard], data: { expectedRole: 'Owner' } },
      { path: 'owner/payment', loadChildren: () => import('./demo/components/owner/payment/payment.module').then(m => m.PaymentModule), canActivate: [AuthGuard], data: { expectedRole: 'Owner' } },
      { path: 'owner/vendor', loadChildren: () => import('./demo/components/owner/vendor/vendor.module').then(m => m.VendorModule), canActivate: [AuthGuard], data: { expectedRole: 'Owner' } },
      { path: 'owner/profile', loadChildren: () => import('./demo/components/owner/profile/profile.module').then(m => m.ProfileModule), canActivate: [AuthGuard], data: { expectedRole: 'Owner' } },
      { path: 'owner/reception', loadChildren: () => import('./demo/components/owner/reception/reception.module').then(m => m.ReceptionModule), canActivate: [AuthGuard], data: { expectedRole: 'Owner' } },
      

      //common
      { path: 'admin/change-password', loadChildren: () => import('./demo/components/password/password_.module').then(m => m.Password_Module), canActivate: [AuthGuard], data: { expectedRole: 'Admin' } },
      { path: 'supplier/change-password', loadChildren: () => import('./demo/components/password/password_.module').then(m => m.Password_Module), canActivate: [AuthGuard], data: { expectedRole: 'Supplier' } },
      { path: 'owner/change-password', loadChildren: () => import('./demo/components/password/password_.module').then(m => m.Password_Module), canActivate: [AuthGuard], data: { expectedRole: 'Owner' } },

    ]
  },
  { path: 'auth', loadChildren: () => import('./demo/components/auth/auth.module').then(m => m.AuthModule) },
  { path: 'landing', loadChildren: () => import('./demo/components/landing/landing.module').then(m => m.LandingModule) },
  { path: 'notfound', component: NotfoundComponent },
  { path: '**', redirectTo: '/notfound' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled', onSameUrlNavigation: 'reload' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
