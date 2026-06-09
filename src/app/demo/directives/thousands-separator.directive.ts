import { Directive, HostListener, ElementRef } from '@angular/core';

@Directive({
    selector: '[appThousandsSeparator]'
})
export class ThousandsSeparatorDirective {
    constructor(private el: ElementRef) {}

    @HostListener('input', ['$event'])
    onInput(event: Event): void {
        const input = this.el.nativeElement;
        let value = input.value.replace(/[^0-9.-]/g, ''); // Allow numbers, negative sign, and decimal point

        // Ensure the negative sign is only at the beginning
        if (value.includes('-')) {
            value = '-' + value.replace(/-/g, ''); // Keep the first negative sign and remove others
        }

        // Format the value with thousands separators
        const formattedValue = this.formatNumber(value);

        // Update the input value and the model
        input.value = formattedValue;
        input.dispatchEvent(new Event('input')); // Trigger Angular's change detection
    }

    private formatNumber(value: string): string {
        // Handle negative numbers and decimals
        const parts = value.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); // Add commas to the integer part
        return parts.length > 1 ? `${parts[0]}.${parts[1].substring(0, 2)}` : parts[0]; // Limit to two decimal places
    }
}