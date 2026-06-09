import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThousandsSeparatorDirective } from '../directives/thousands-separator.directive';

@NgModule({
    imports: [CommonModule],
    declarations: [ThousandsSeparatorDirective],
    exports: [ThousandsSeparatorDirective] // Export the directive so it can be used in other modules
})
export class SharedModule { }