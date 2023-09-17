export interface AddReviewRequestDto {
  userName: string;
  content: string;
  rating: number;
  userId: string;
  productId: string;
}
