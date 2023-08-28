export interface AddReviewRequestDto {
  userName: string;
  content: string;
  rating: number;
  userId: string;
  //change to productId lol
  product: string;
}
