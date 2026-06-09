import { Component, OnInit, OnDestroy } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Product } from '../../../api/product';
import { ProductService } from '../../../service/product.service';
import { Subscription, debounceTime } from 'rxjs';
import { LayoutService } from 'src/app/layout/service/app.layout.service';
import { PaymentsStatistic } from 'src/app/demo/api/Statistic/stat-supplier.model';
import { PurchaseOrdersStatistic } from 'src/app/demo/api/Statistic/stat-supplier.model';
import { BillsStatistic } from 'src/app/demo/api/Statistic/stat-supplier.model';
import { StatisticService } from 'src/app/demo/service/Supplier/Statistic/statistic.service';
import { DashboardService } from 'src/app/demo/service/Supplier/Dashboard/dashboard.service';
import { OwnerDetails } from 'src/app/demo/api/Dashboard/dash-supplier.model';
import { LicenseDetails } from 'src/app/demo/api/Dashboard/dash-supplier.model';
import { MessageService } from 'primeng/api';
import { DatePipe } from '@angular/common';
import { ErrorService } from '../../../service/error.service';

@Component({
    templateUrl: './dashboard-supplier.component.html',
    selector: 'app-supplier-dashboard',
    styleUrls: ['./dashboard-supplier.component.scss'],
})
export class DashboardSupplierComponent implements OnInit, OnDestroy {

    paymentsStatistic: PaymentsStatistic = {};

    purchaseOrdersStatistic: PurchaseOrdersStatistic = {};

    billsStatistic: BillsStatistic = {};

    ownerDetails: OwnerDetails = {};

    licenseDetails: LicenseDetails = {};

    subscription!: Subscription;

    chartData: any;

    chartOptions: any;

    sessionExpiredMessageShown: boolean = false; // Flag to track if the message has been shown

    constructor(private productService: ProductService,
         private statisticService: StatisticService,
         private dashboardService: DashboardService,
         private datePipe: DatePipe,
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
              this.handleError(error, 'Error loading purchase orders statistic');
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

          this.dashboardService.getOwnerProfileBySupplier().subscribe(
            data => {
              this.ownerDetails = data;
            },
            error => {
              this.handleError(error, 'Error loading owner details');            
            }
          );

          this.dashboardService.getOwnerLicenseBySupplier().subscribe(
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

    // Method to handle errors
    handleError(error: any, defaultMessage: string): void 
    {
      if (error.status === 401) {
        if (!this.sessionExpiredMessageShown) {
            this.messageService.add({
                key: 'dashboard',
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
              key: 'dashboard',
              severity: 'error',
              summary: 'Error',
              detail: error.detail || defaultMessage,
              life: 3000
          });
      }
    }
}
