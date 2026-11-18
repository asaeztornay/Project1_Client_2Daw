import { SERVER } from "../constants.js";
import type {
  RatingInsert,
  Rating,
  ReceivedRating,
} from "../interfaces/rating.js";
import { Http } from "./http.class.js";
import type {
  RatingsResponse,
  SingleRatingResponse,
} from "../interfaces/responses.js";

export class RatingsService {
  #http = new Http();
  async post(rating: RatingInsert): Promise<Rating> {
    const resp = await this.#http.post<SingleRatingResponse, RatingInsert>(
      `${SERVER}/ratings`,
      rating
    );
    return resp.rating;
  }

  // Ratings received by the logged user when id is undefined, otherwise by user `id`.
  async getReceived(id?: number): Promise<ReceivedRating[]> {
    const url =
      id === undefined
        ? `${SERVER}/ratings/user/me`
        : `${SERVER}/ratings/user/${id}`;
    const resp = await this.#http.get<RatingsResponse>(url);
    return resp.ratings;
  }
}
