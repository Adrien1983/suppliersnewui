import { Component, OnInit, OnDestroy } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Product } from '../../../api/product';
import { ProductService } from '../../../service/product.service';
import { Subscription, debounceTime } from 'rxjs';
import { LayoutService } from 'src/app/layout/service/app.layout.service';
import { PaymentsStatistic } from 'src/app/demo/api/Statistic/stat-owner.model';
import { PurchaseOrdersStatistic } from 'src/app/demo/api/Statistic/stat-owner.model';
import { BillsStatistic } from 'src/app/demo/api/Statistic/stat-owner.model';
import { StatisticService } from 'src/app/demo/service/Owner/Statistic/statistic.service';
import { CalendarService } from 'src/app/demo/service/Owner/Calendar/calendar.service';
import { DashboardService } from 'src/app/demo/service/Owner/Dashboard/dashboard.service';
import { AdminDetails } from 'src/app/demo/api/Dashboard/dash-owner.model';
import { LicenseDetails } from 'src/app/demo/api/Dashboard/dash-owner.model';
import { MessageService } from 'primeng/api';
import { DatePipe } from '@angular/common';
import { ErrorService } from '../../../service/error.service';
import { CalendarOptions } from '@fullcalendar/core';
import interactionPlugin from '@fullcalendar/interaction'; // Import interaction plugin
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import { PaymentsForCalendar } from 'src/app/demo/api/Calendar/calendar-owner.model';
import { BillsForCalendar } from 'src/app/demo/api/Calendar/calendar-owner.model';
import { PurchaseOrdersForCalendar } from 'src/app/demo/api/Calendar/calendar-owner.model';
import { Router } from '@angular/router';
//import { co } from '@fullcalendar/core/internal-common';

@Component({
    templateUrl: './dashboard-owner.component.html',
    selector: 'app-owner-dashboard',
    styleUrls: ['./dashboard-owner.component.scss'],
})
export class DashboardOwnerComponent implements OnInit, OnDestroy {

    paymentsStatistic: PaymentsStatistic = {};

    purchaseOrdersStatistic: PurchaseOrdersStatistic = {};

    billsStatistic: BillsStatistic = {};

    paymentsForCalendar: PaymentsForCalendar[] = [];

    billsForCalendar: BillsForCalendar[] = [];

    purchaseOrdersForCalendar: PurchaseOrdersForCalendar[] = [];

    adminDetails: AdminDetails = {};

    licenseDetails: LicenseDetails = {};

    subscription!: Subscription;

    calendarOptions: CalendarOptions;

    chartData: any;

    chartOptions: any;

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown

    constructor(private productService: ProductService,
         private statisticService: StatisticService,
         private calendarService: CalendarService,
         private dashboardService: DashboardService,
         private datePipe: DatePipe,
         private router: Router,
         public layoutService: LayoutService,
         private errorService: ErrorService,
         private messageService: MessageService) {
        this.subscription = this.layoutService.configUpdate$
        .pipe(debounceTime(25))
        .subscribe((config) => {
            this.initChart();
        });
    }

    ngOnInit() {
        this.initChart();

        this.calendarOptions = {
          plugins: [interactionPlugin, dayGridPlugin, timeGridPlugin], // Add timeGridPlugin here
          initialView: 'dayGridMonth', // Default view (month view)
          headerToolbar: {
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay' // Enable week and day views
          },
          editable: true, // Allow event editing
          selectable: true, // Allow selecting dates
          events: [], // Initialize with an empty array
          /*events: [
            { title: `Payments(Open)\nQuantity: ${1}`, date: '2025-05-31', color: 'green', icon: 'pi pi-shopping-cart' },
            { title: `Bills(Open)\nQuantity: ${1}`, date: '2025-05-31', color: 'green', icon: 'pi pi-file' },
            { title: `Purch Orders(Open)\nQuantity: ${1}`, date: '2025-05-31', color: 'green', icon: 'pi pi-money-bill' }

          ],*/
          eventContent: this.renderEventContent.bind(this),
          //dateClick: this.handleDateClick.bind(this), // Bind the date click handler
          eventClick: this.handleEventClick.bind(this) // Bind the event click handler
        };

        // Fetch payments for the calendar
        this.calendarService.getPaymentsForCalendar().subscribe(
        data => {
                this.paymentsForCalendar = data;

                // Filter and map payments with status "Open"
                const paymentEvents = this.paymentsForCalendar
                  .filter(payment => payment.status === 'Open' && payment.date)
                  .map(payment => {
                      //const paymentDate = new Date(payment.date!);
                      //const formattedDate = paymentDate.toISOString().split('T')[0];

                      const formattedDate = payment.date!.split('T')[0]; // Extract date part (YYYY-MM-DD)
                      const [year, month, day] = payment.date!.split('T')[0].split('-'); // Extract date parts
                      const paymentDate = new Date(Number(year), Number(month) - 1, Number(day)); // Create a Date object

                      const currentDate = new Date();
                      currentDate.setHours(0, 0, 0, 0);

                      return {
                          //title: `Payments(Open) - Quantity: ${payment.quantity}`,
                          title: `Payments (Open)\nQuantity: ${payment.quantity}`,
                          date: formattedDate,
                          color: paymentDate < currentDate ? 'red' : 'green',
                          icon: 'pi pi-money-bill'
                      };
              });

            // Update calendarOptions with payment events
            this.updateCalendarEvents(paymentEvents);
            },
            error => {
                this.handleError(error, 'Error loading payments for calendar');
            }
        );

         // Fetch bills for the calendar
        this.calendarService.getBillsForCalendar().subscribe(
          data => {
                  this.billsForCalendar = data;
  
                  // Filter and map payments with status "Open"
                  const billEvents = this.billsForCalendar
                    .filter(bill => bill.status === 'Open' && bill.date)
                    .map(bill => {
                        //const billDate = new Date(bill.date!);
                        //const formattedDate = billDate.toISOString().split('T')[0];
  
                        const formattedDate = bill.date!.split('T')[0]; // Extract date part (YYYY-MM-DD)
                        const [year, month, day] = bill.date!.split('T')[0].split('-'); // Extract date parts
                        const billDate = new Date(Number(year), Number(month) - 1, Number(day)); // Create a Date object
                        
                        const currentDate = new Date();
                        currentDate.setHours(0, 0, 0, 0);
  
                        return {
                            //title: `Payments(Open) - Quantity: ${payment.quantity}`,
                            title: `Bills (Open)\nQuantity: ${bill.quantity}`,
                            date: formattedDate,
                            color: billDate < currentDate ? 'red' : 'green',
                            icon: 'pi pi-file'
                        };
                });
  
              // Update calendarOptions with bill events
              this.updateCalendarEvents(billEvents);
              },
              error => {
                  this.handleError(error, 'Error loading bills for calendar');
              }
          );

        // Fetch purchase orders for the calendar
        this.calendarService.getPurchaseOrdersForCalendar().subscribe(
          data => {
                  this.purchaseOrdersForCalendar = data;
  
                  // Filter and map purchase orders with status "Open"
                  const poEvents = this.purchaseOrdersForCalendar
                    .filter(po => po.status === 'Open' && po.date)
                    .map(po => {
                        //const poDate = new Date(po.date!);
                        //const formattedDate = poDate.toISOString().split('T')[0];
  
                        const formattedDate = po.date!.split('T')[0]; // Extract date part (YYYY-MM-DD)
                        const [year, month, day] = po.date!.split('T')[0].split('-'); // Extract date parts
                        const poDate = new Date(Number(year), Number(month) - 1, Number(day)); // Create a Date object
                        
                        const currentDate = new Date();
                        currentDate.setHours(0, 0, 0, 0);
  
                        return {
                            //title: `Payments(Open) - Quantity: ${payment.quantity}`,
                            title: `Purch Orders (Open)\nQuantity: ${po.quantity}`,
                            date: formattedDate,
                            color: poDate < currentDate ? 'red' : 'green',
                            icon: 'pi pi-file'
                        };
                });
  
              // Update calendarOptions with purchase orders events
              this.updateCalendarEvents(poEvents);
              },
              error => {
                  this.handleError(error, 'Error loading purchase orders for calendar');
              }
          );

        this.statisticService.getPaymentsStatistic().subscribe(
            data => {
              this.paymentsStatistic = data;
            },
            error => {
              this.handleError(error, 'Error loading payments statistic');
            }
          );

          this.statisticService.getPurchaseOrdersStatistic().subscribe(
            data => {
              this.purchaseOrdersStatistic = data;
            },
            error => {
              this.handleError(error, 'Error loading purchase order statistic');
            }
          );

          this.statisticService.getBillsStatistic().subscribe(
            data => {
              this.billsStatistic = data;
            },
            error => {
              this.handleError(error, 'Error loading bills statistic');
            }
          );

          this.dashboardService.getAdmin().subscribe(
            data => {
              this.adminDetails = data;
            },
            error => {
              this.handleError(error, 'Error loading admin details');             
            }
          );

          this.dashboardService.getOwnerLicense().subscribe(
            data => {
                this.licenseDetails = {
                  ...data,
                  validFrom: new Date(data.validFrom),
                  validUntil: new Date(data.validUntil)
                };
            },
            error => {
              this.handleError(error, 'Error loading owner license details');
            }
          );
    }

    initChart() {
        const documentStyle = getComputedStyle(document.documentElement);
        const textColor = documentStyle.getPropertyValue('--text-color');
        const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary');
        const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

        this.chartData = {
          labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
          datasets: [
              {
                  label: 'First Dataset',
                  data: [65, 59, 80, 81, 56, 55, 40],
                  fill: false,
                  backgroundColor: documentStyle.getPropertyValue('--bluegray-700'),
                  borderColor: documentStyle.getPropertyValue('--bluegray-700'),
                  tension: .4
              },
              {
                  label: 'Second Dataset',
                  data: [28, 48, 40, 19, 86, 27, 90],
                  fill: false,
                  backgroundColor: documentStyle.getPropertyValue('--green-600'),
                  borderColor: documentStyle.getPropertyValue('--green-600'),
                  tension: .4
              }
          ]
        };

        this.chartOptions = {
          plugins: {
              legend: {
                  labels: {
                      color: textColor
                  }
              }
          },
          scales: {
              x: {
                  ticks: {
                      color: textColorSecondary
                  },
                  grid: {
                      color: surfaceBorder,
                      drawBorder: false
                  }
              },
              y: {
                  ticks: {
                      color: textColorSecondary
                  },
                  grid: {
                      color: surfaceBorder,
                      drawBorder: false
                  }
              }
          }
        };
    }

    renderEventContent(eventInfo: any): { html: string } {
      const icon = eventInfo.event.extendedProps.icon;
      const title = eventInfo.event.title.split('\n'); // Split the title into lines
      return {
          html: `
              <i class="${icon}" style="margin-right: 5px;"></i>
              <div>${title[0]}</div>
              <div>${title[1]}</div>
          `
      };
      /*const icon = eventInfo.event.extendedProps.icon;
      const title = eventInfo.event.title;
      return {
          html: `<i class="${icon}" style="margin-right: 5px;"></i>${title}`
      };*/
      
    }

    /*handleDateClick(arg: any): void {
      alert(`Date clicked: ${arg.dateStr}`);
    }*/

    handleEventClick(arg: any): void {
      //alert(`Event clicked: ${arg.event.title}`);
      const eventTitle = arg.event.title; // Full event title
      const eventDate = arg.event.startStr; // ISO date string

      // Extract the type (e.g., "Payments", "Bills", "Purch Orders")
      const eventTypeMatch = eventTitle.match(/^(.*?)\(/); // Match text before "("
      const eventType = eventTypeMatch ? eventTypeMatch[1].trim() : null;

      // Extract the status (e.g., "Open")
      const statusMatch = eventTitle.match(/\((.*?)\)/); // Match text inside "()"
      const status = statusMatch ? statusMatch[1] : null;

      // Extract the quantity (e.g., "1")
      const quantityMatch = eventTitle.match(/Quantity: (\d+)/); // Match "Quantity: X"
      const quantity = quantityMatch ? parseInt(quantityMatch[1], 10) : null;

      // Determine the route based on the event type
      let route = '';
      switch (eventType) {
          case 'Payments':
              route = '/owner/payment';
              break;
          case 'Bills':
              route = '/owner/bill';
              break;
          case 'Purch Orders':
              route = '/owner/purchaseorder';
              break;
          default:
              console.error('Unknown event type:', eventType);
              return;
      }

      // Navigate to the corresponding route with query parameters
      this.router.navigate([route], {
          queryParams: {
              date: eventDate,
              type: eventType,
              status: status,
              quantity: quantity
          }
      });

    }

    ngOnDestroy() {
        if (this.subscription) {
            this.subscription.unsubscribe();
        }
    }

    formatDate(date: Date | string): string {
        if (date instanceof Date) {
            return this.datePipe.transform(date, 'dd-MM-yyyy') || '';
        }
        return date;
    }

    // Method to update calendar events
    updateCalendarEvents(newEvents: any[]): void 
    {
      const existingEvents = this.calendarOptions.events as any[]; // Get existing events
      this.calendarOptions = {
        ...this.calendarOptions,
        events: [...existingEvents, ...newEvents] // Merge existing and new events
      };
    }

    // Method to handle errors
    handleError(error: any, defaultMessage: string): void 
    {
      if (error.status === 401) {
        if (!this.sessionExpiredMessageShown) {
            this.messageService.add({
                key: 'dashboard-owner',
                severity: 'warn',
                summary: 'Session Expired',
                detail: 'Your session has expired. Please log in again.',
                life: 3000
            });
            this.errorService.handleUnauthorizedError();
            this.sessionExpiredMessageShown = true; // Set the flag to true
        }
      } else {
          this.messageService.add({
              key: 'dashboard-owner',
              severity: 'error',
              summary: 'Error',
              detail: error.detail || defaultMessage,
              life: 3000
          });
      }
    }
}
