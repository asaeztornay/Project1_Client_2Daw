import { SERVER } from "../constants.js";
import { Http } from "./http.class.js";
import type { UserResponse } from "../interfaces/responses.js";

export class UserService {
  #http = new Http();
  async getProfile(id?: number): Promise<UserResponse> {
    const resp = await this.#http.get<UserResponse>(`${SERVER}/users/${id}`);
    return resp;
  }

  async getProfileId(): Promise<number> {
    const resp = await this.#http.get<UserResponse>(`${SERVER}/users/me`);
    return resp.user.id;
  }
  /*
    async saveProfile(name: string, email: string): Promise<void> {... }
    async savePhoto(photo: string): Promise<string> {...}
    async savePassword(password: string): Promise<void> {...}
*/
}
