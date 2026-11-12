import { SERVER } from "../constants";
import type { LoginData, RegisterData } from "../interfaces/user";
import type { TokenResponse, UserResponse } from "../interfaces/responses";
import { Http } from "./http.class";

export class AuthService {
    #http = new Http();
    async login(userLogin: LoginData): Promise<void> {
        const resp = await this.#http.post<TokenResponse, LoginData>(`${SERVER}/auth/login`, userLogin);
        if (resp.accessToken) { //reviso que recibimos el token para meterlo en localStorage
            localStorage.setItem("token", resp.accessToken);

        }
    }
    
    async register(userInfo: RegisterData): Promise<UserResponse> {
        return await this.#http.post<UserResponse, RegisterData>(`${SERVER}/auth/register`, userInfo);
    }   

    async checkToken(): Promise<void> {
        return await this.#http.get(`${SERVER}/auth/validate`);
    }

    
    logout(): void {
      localStorage.removeItem("token");  
      location.href = "login.html";
    } 
    
}
