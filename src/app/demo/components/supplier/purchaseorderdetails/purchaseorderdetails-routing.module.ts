import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PurchaseorderdetailsComponent } from './purchaseorderdetails.component';

const routes: Routes = [{ path: '', component: PurchaseorderdetailsComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PurchaseorderdetailsRoutingModule { }
