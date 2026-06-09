import { Component } from '@angular/core';
import { LayoutService } from 'src/app/layout/service/app.layout.service';
import { UserService } from "../../../service/User/user.service";
import { Router } from "@angular/router";
import { MessageService } from 'primeng/api';
import { User } from '../../../api/User/user.model';
import { ErrorService } from '../../../service/error.service';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styles: [`
        :host ::ng-deep .pi-eye,
        :host ::ng-deep .pi-eye-slash {
            transform:scale(1.6);
            margin-right: 1rem;
            color: var(--primary-color) !important;
        }
    `],
    providers: [MessageService]
})
export class LoginComponent {

    //valCheck: string[] = ['remember'];
    password: string = '';
    email: string = '';

    constructor(public layoutService: LayoutService, private userService: UserService,
         private router: Router, private messageService: MessageService, private errorService: ErrorService) {}

    onLogin(): void {
        this.userService.login({ email: this.email, password: this.password }).subscribe(
            response => 
            {
                if (response.success) 
                {
                    const user: User = 
                    {
                        email: response.data.email,
                        token: response.data.token,
                        username: response.data.username,
                        roles: [], // Will be updated in setAuth method
                    };

                    //this.userService.setCurrentUserEmail(response.data.email); // Save the email
                    
                    this.userService.setAuth(user);                  
                    this.redirectUser();
                } 
                else 
                {
                    //console.error("Login error:", response);
                    const errorDetails = this.errorService.formatErrors(response.errors);
                    this.messageService.add({ key: 'login', severity: 'error', summary: 'Error', detail: errorDetails || 'Login failed', life: 3000 });
                }
            },
            error => 
            {
                //console.error("Login error 1:", error);
                const errorDetails = this.errorService.formatErrors(error.Errors || error.errors);
                this.messageService.add({ key: 'login', severity: 'error', summary: 'Error', detail: errorDetails || 'Login failed', life: 3000 });
            }
        );
    }

    private redirectUser(): void {
        const roles = ['Admin', 'Supplier', 'Owner'];
        for (const role of roles) {
            if (this.userService.hasRole(role)) {
                switch (role) {
                    case 'Admin':
                        //this.router.navigate(['/admin/dashboard']);
                        this.router.navigate(['/admin/owner']);
                        return;
                    case 'Supplier':
                        this.router.navigate(['/supplier/dashboard']);
                        return;
                    case 'Owner':
                        this.router.navigate(['/owner/dashboard']);
                        //this.router.navigate(['/']);
                        return;
                }
            }
        }
        this.router.navigate(['/']);
    }
}
