import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BilldetailsComponent } from './billdetails.component';

const routes: Routes = [{ path: '', component: BilldetailsComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BilldetailsRoutingModule { }
