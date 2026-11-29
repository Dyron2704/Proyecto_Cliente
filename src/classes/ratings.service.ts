import { SERVER } from "../constants";
import type { RatingInsert } from "../interfaces/rating";
import type { RatingsResponse } from "../interfaces/responses";
import { Http } from "./http";

export class RatingsService {
  private http = new Http();

  getReceived(id?: number): Promise<RatingsResponse> {
    return this.http.get<RatingsResponse>(
      `${SERVER}/ratings/user/${id ?? "me"}`
    );
  }

  async post(data: RatingInsert): Promise<void> {
    await this.http.post<unknown, RatingInsert>(`${SERVER}/ratings`, data);
  }
}
