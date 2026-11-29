import { SERVER } from "../constants";
import type { PhotoResponse, UserResponse } from "../interfaces/responses";
import type {
  User,
  UserPasswordEdit,
  UserPhotoEdit,
  UserProfileEdit,
} from "../interfaces/user";
import { Http } from "./http";

export class UserService {
  private http = new Http();

  async getProfile(id?: number): Promise<User> {
    const { user } = await this.http.get<UserResponse>(
      `${SERVER}/users/${id ?? "me"}`
    );
    return user;
  }

  updateProfile(data: UserProfileEdit): Promise<void> {
    return this.http.put<void, UserProfileEdit>(`${SERVER}/users/me`, data);
  }

  updatePassword(data: UserPasswordEdit): Promise<void> {
    return this.http.put<void, UserPasswordEdit>(
      `${SERVER}/users/me/password`,
      data
    );
  }

  async updatePhoto(data: UserPhotoEdit): Promise<string> {
    const { photo } = await this.http.put<PhotoResponse, UserPhotoEdit>(
      `${SERVER}/users/me/photo`,
      data
    );
    return photo;
  }
}
