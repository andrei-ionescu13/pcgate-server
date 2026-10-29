export interface AddProductToCartRequestDto {
  userId: string;
  productId: string;
  currency?: string;
}
