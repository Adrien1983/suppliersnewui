import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DashboardOwnerComponent } from './dashboard-owner.component';

@NgModule({
    imports: [RouterModule.forChild([
        { path: '', component: DashboardOwnerComponent }
    ])],
    exports: [RouterModule]
})
export class DashboardOwnerRoutingModule { }
