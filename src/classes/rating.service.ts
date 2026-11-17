import { SERVER } from "../constants.js";
import type { RatingInsert, Rating } from "../interfaces/rating";
import { Http } from "./http.class.js";
import type { SingleRatingResponse } from "../interfaces/responses";

export class RatingsService {
  #http = new Http();
  async post(rating: RatingInsert): Promise<Rating> {
    const resp = await this.#http.post<SingleRatingResponse, RatingInsert>(
      `${SERVER}/ratings`,
      rating
    );
    return resp.rating;
  }
}
