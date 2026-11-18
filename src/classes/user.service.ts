import { SERVER } from "../constants.js";
import { Http } from "./http.class.js";
import type { UserResponse, PhotoResponse } from "../interfaces/responses.js";
import type {
  UserProfileEdit,
  UserPasswordEdit,
  UserPhotoEdit,
} from "../interfaces/user.js";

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

  async saveProfile(name: string, email: string): Promise<void> {
    await this.#http.put<void, UserProfileEdit>(`${SERVER}/users/me`, {
      name,
      email,
    });
  }

  async savePassword(password: string): Promise<void> {
    await this.#http.put<void, UserPasswordEdit>(
      `${SERVER}/users/me/password`,
      { password }
    );
  }

  async savePhoto(photo: string): Promise<string> {
    const resp = await this.#http.put<PhotoResponse, UserPhotoEdit>(
      `${SERVER}/users/me/photo`,
      { photo }
    );
    return resp.photo;
  }
}
