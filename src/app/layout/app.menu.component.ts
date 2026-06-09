import { OnInit } from '@angular/core';
import { Component } from '@angular/core';
import { LayoutService } from './service/app.layout.service';

import { UserService } from '../demo/service/User/user.service';
import { User } from '../demo/api/User/user.model';

@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html'
})
export class AppMenuComponent implements OnInit {

    model: any[] = [];

    user: User | null = null; 

    constructor(public layoutService: LayoutService, private userService: UserService) { }
    
    ngOnInit() {
        this.user = this.userService.getCurrentUser();
        /*this.userService.currentUser.subscribe(user => {
            this.user = user;
        });*/
        console.log("User:", this.user);
        if (this.user && this.user.roles.includes('Admin'))
        {
            this.model = 
            [
                /*{
                    label: 'Home',
                    items: [
                        { label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['admin/dashboard'] }
                    ]
                },*/
                {
                    label: 'Features',
                    items: [
                      //{ label: 'Register', icon: 'pi pi-fw pi-user-plus', routerLink: ['admin/register'] },
                      { label: 'Manage Owner', icon: 'pi pi-fw pi-user-plus', routerLink: ['admin/owner'] },
                      { label: 'License', icon: 'pi pi-fw pi-id-card', routerLink: ['admin/license'] },
                      { label: 'Acumatica Settings', icon: 'pi pi-fw pi-wrench', routerLink: ['admin/acsettings'] },
                      { label: 'Global Settings', icon: 'pi pi-fw pi-cog', routerLink: ['admin/globalsettings'] }
                    ]
                }   
            ];
        }
        else if (this.user && this.user.roles.includes('Supplier'))
        {
            this.model = 
            [
                {
                    label: 'Home',
                    items: [
                        { label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['supplier/dashboard'] }
                    ]
                },
                {
                    label: 'Features',
                    items: [
                        { label: 'Details', icon: 'pi pi-fw pi-user', routerLink: ['supplier/detail'] },
                        { label: 'Purchase Orders', icon: 'pi pi-fw pi-shopping-cart', routerLink: ['supplier/purchaseorder'] },
                        { label: 'Bills', icon: 'pi pi-fw pi-file', routerLink: ['supplier/bill'] },
                        { label: 'Payments', icon: 'pi pi-fw pi-money-bill', routerLink: ['supplier/payment'] },
                        { label: 'Receptions', icon: 'pi pi-fw pi-upload', routerLink: ['supplier/reception'] }
                    ]
                }   
            ];
        }
        else if (this.user && this.user.roles.includes('Owner'))
        {
            this.model = 
            [
                {
                    label: 'Home',
                    items: [
                        { label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: ['owner/dashboard'] }
                    ]
                },
                {
                    label: 'Features',
                    items: [
                        { label: 'Vendors', icon: 'pi pi-fw pi-user', routerLink: ['owner/vendor'] },
                        { label: 'Purchase Orders', icon: 'pi pi-fw pi-shopping-cart', routerLink: ['owner/purchaseorder'] },
                        { label: 'Bills', icon: 'pi pi-fw pi-file', routerLink: ['owner/bill'] },
                        { label: 'Payments', icon: 'pi pi-fw pi-money-bill', routerLink: ['owner/payment'] },
                        { label: 'Receptions', icon: 'pi pi-fw pi-upload', routerLink: ['owner/reception'] }
                    ]
                }   
            ];
        }
        else
        {
            this.model = [];
        }
    }
}
