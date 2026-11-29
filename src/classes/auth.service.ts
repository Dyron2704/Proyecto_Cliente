import { SERVER } from "../constants";
import type { TokenResponse, UserResponse } from "../interfaces/responses";
import type { LoginData, RegisterData } from "../interfaces/user";
import { Http } from "./http";

export class AuthService {
  private http = new Http();

  checkToken(): Promise<void> {
    return this.http.get<void>(`${SERVER}/auth/validate`);
  }

  async login(userLogin: LoginData): Promise<void> {
    const { accessToken } = await this.http.post<TokenResponse, LoginData>(
      `${SERVER}/auth/login`,
      userLogin
    );
    localStorage.setItem("token", accessToken);
  }

  async register(userInfo: RegisterData): Promise<void> {
    await this.http.post<UserResponse, RegisterData>(
      `${SERVER}/auth/register`,
      userInfo
    );
  }
}
