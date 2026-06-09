import { DatePipe } from '@angular/common';

export class Utils {
    constructor(private datePipe: DatePipe) {}

    // Format date to 'dd-MM-yyyy'
    formatDate_dd_mm_yyyy(date: any): string {
        return this.datePipe.transform(date, 'dd-MM-yyyy');
    }

    // Format date to 'yyyy-MM-dd'
    formatDate_yyyy_mm_dd(date: any): string {
        return this.datePipe.transform(date, 'yyyy-MM-dd');
    }

    // Format date to 'dd-MM-yyyy HH:mm'
    formatDate_dd_mm_yyyy_hh_mm(date: any): string
    {
      return this.datePipe.transform(date, 'dd-MM-yyyy HH:mm');
    }

    isSameOrBetweenDates(date: string, from: string | null, to: string | null): boolean {
        if (!date) {
            return false; // Return false if `date` is null
        }
    
        const from_ = from ? this.formatDate_yyyy_mm_dd(from) : null;
        const to_ = to ? this.formatDate_yyyy_mm_dd(to) : null;
    
        const parseDate = (input: string): string => input.includes('T') ? input.split('T')[0] : input;
    
        const dateOnly = new Date(
            parseInt(parseDate(date).split('-')[0], 10),
            parseInt(parseDate(date).split('-')[1], 10) - 1,
            parseInt(parseDate(date).split('-')[2], 10)
        ).getTime();
    
        const fromOnly = from_ ? new Date(
            parseInt(parseDate(from_).split('-')[0], 10),
            parseInt(parseDate(from_).split('-')[1], 10) - 1,
            parseInt(parseDate(from_).split('-')[2], 10)
        ).getTime() : null;
    
        const toOnly = to_ ? new Date(
            parseInt(parseDate(to_).split('-')[0], 10),
            parseInt(parseDate(to_).split('-')[1], 10) - 1,
            parseInt(parseDate(to_).split('-')[2], 10)
        ).getTime() : null;
    
        if (fromOnly !== null && toOnly !== null) {
            return dateOnly >= fromOnly && dateOnly <= toOnly;
        } else if (fromOnly !== null) {
            return dateOnly >= fromOnly;
        } else if (toOnly !== null) {
            return dateOnly <= toOnly;
        }
    
        return true; // Default case: No `from` or `to` provided, include all dates
    }

    // Check if a date is between two other dates
    /*isSameOrBetweenDates(date: string, from: string | null, to: string | null): boolean {
        if (!date) {
            return false; // Return false if `date` is null
        }

        const from_ = from ? this.formatDate_yyyy_mm_dd(from) : null;
        const to_ = to ? this.formatDate_yyyy_mm_dd(to) : null;

        const parseDate = (input: string): string => input.includes('T') ? input.split('T')[0] : input;

        const dateOnly = Date.UTC(
            parseInt(parseDate(date).split('-')[0], 10),
            parseInt(parseDate(date).split('-')[1], 10) - 1,
            parseInt(parseDate(date).split('-')[2], 10)
        );

        const fromOnly = from_ ? Date.UTC(
            parseInt(parseDate(from_).split('-')[0], 10),
            parseInt(parseDate(from_).split('-')[1], 10) - 1,
            parseInt(parseDate(from_).split('-')[2], 10)
        ) : null;

        const toOnly = to_ ? Date.UTC(
            parseInt(parseDate(to_).split('-')[0], 10),
            parseInt(parseDate(to_).split('-')[1], 10) - 1,
            parseInt(parseDate(to_).split('-')[2], 10)
        ) : null;

        if (fromOnly !== null && toOnly !== null) {
            return dateOnly >= fromOnly && dateOnly <= toOnly;
        } else if (fromOnly !== null) {
            return dateOnly >= fromOnly;
        } else if (toOnly !== null) {
            return dateOnly <= toOnly;
        }

        return true; // Default case: No `from` or `to` provided, include all dates
    }*/

    formatNumber(value: number): string 
    {
      if (value === null || value === undefined) return '';
      return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
    }
}