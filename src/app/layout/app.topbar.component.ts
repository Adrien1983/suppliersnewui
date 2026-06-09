import { Component, ElementRef, ViewChild, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { LayoutService } from "./service/app.layout.service";
import { UserService } from '../demo/service/User/user.service';
import { User } from '../demo/api/User/user.model'; // Adjust the import path as necessary

@Component({
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html'
})
export class AppTopBarComponent implements OnInit {

    user: User | null = null;
    userName: string = '';
    userRole: string = '';
    
    items!: MenuItem[];

    @ViewChild('menubutton') menuButton!: ElementRef;
    @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;
    @ViewChild('topbarmenu') menu!: ElementRef;

    constructor(public layoutService: LayoutService, private userService: UserService) { }

    ngOnInit(): void {
        //const user: User | null = this.userService.getCurrentUser();
        this.userService.currentUser.subscribe(user => {
            this.user = user;
        });
        //console.log('User:', this.user);
        if (this.user) {
            this.userName = this.user.username;
            this.userRole = this.user.roles.join(', ');
        }
      }
    
    getRoleColor(): string {
        if (this.userRole.includes('Admin')) {
            return 'red';
        } else if (this.userRole.includes('Owner')) {
            return 'green';
        } else if (this.userRole.includes('Supplier')) {
            return 'blue';
        } else {
            return 'gray'; // Default color if no role matches
        }
    }

    getProfileRoute(): string {
        if (this.userRole.includes('Admin')) {
            return 'admin/profile';
        } else if (this.userRole.includes('Owner')) {
            return 'owner/profile';
        } else if (this.userRole.includes('Supplier')) {
            return 'supplier/profile';
        } else {
            return ''; // Default route if no role matches
        }
    }

    getChangePasswordRoute(): string {
        if (this.userRole.includes('Admin')) {
            return 'admin/change-password';
        } else if (this.userRole.includes('Owner')) {
            return 'owner/change-password';
        } else if (this.userRole.includes('Supplier')) {
            return 'supplier/change-password';
        } else {
            return ''; // Default route if no role matches
        }
    }
    
    logout(): void {
        //this.userService.logout();
        const email = this.userService.getCurrentUserEmail();
        if (email) {
            this.userService.logout(email);
        } else {
            console.error('No user email found for logout');
        }
    }
}
