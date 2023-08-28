export interface SearchUserReviewsRequestDto {
  keyword?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  userId: string;
}
