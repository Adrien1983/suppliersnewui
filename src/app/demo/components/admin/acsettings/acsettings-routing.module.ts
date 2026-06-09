import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AcsettingsComponent } from './acsettings.component';

const routes: Routes = [{ path: '', component: AcsettingsComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AcsettingsRoutingModule { }
