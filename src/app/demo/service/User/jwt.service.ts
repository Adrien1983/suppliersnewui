import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class JwtService {
  private readonly tokenKeyPrefix = "jwtToken_";

  private getTokenKey(email: string): string {
    return `${this.tokenKeyPrefix}${email}`;
  }

  getToken(email: string): string | null {
    //return window.localStorage.getItem(this.getTokenKey(email));
    return sessionStorage.getItem(this.getTokenKey(email));
  }

  saveToken(email: string, token: string): void {
    //window.localStorage.setItem(this.getTokenKey(email), token);
    sessionStorage.setItem(this.getTokenKey(email), token);
  }

  destroyToken(email: string): void {
    //window.localStorage.removeItem(this.getTokenKey(email));
    sessionStorage.removeItem(this.getTokenKey(email));
  }

  // Method to decode the JWT and get the role
  getUserRole(token: string): string | null {
    if (!token) {
      return null;
    }

    try {
      const decodedToken: any = this.decodeToken(token);
      return (
        decodedToken[
          "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
        ] || null
      );
    } catch (e) {
      console.error("Error decoding token:", e);
      return null;
    }
  }

  // Custom function to decode JWT
  private decodeToken(token: string): any {
    const parts = token.split(".");
    if (parts.length !== 3) {
      throw new Error("Invalid JWT token");
    }
    const payload = parts[1];
    const decodedPayload = atob(payload);
    return JSON.parse(decodedPayload);
  }
}
