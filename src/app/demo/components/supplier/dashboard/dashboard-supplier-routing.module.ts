import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DashboardSupplierComponent } from './dashboard-supplier.component';

@NgModule({
    imports: [RouterModule.forChild([
        { path: '', component: DashboardSupplierComponent }
    ])],
    exports: [RouterModule]
})
export class DashboardSupplierRoutingModule { }
