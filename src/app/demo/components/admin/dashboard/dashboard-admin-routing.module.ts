import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DashboardAdminComponent } from './dashboard-admin.component';

@NgModule({
    imports: [RouterModule.forChild([
        { path: '', component: DashboardAdminComponent }
    ])],
    exports: [RouterModule]
})
export class DashboardAdminRoutingModule { }
