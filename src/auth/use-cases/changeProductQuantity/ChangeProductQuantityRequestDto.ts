export interface ChangeProductQuantityRequestDto {
  userId: string;
  currency?: string;
  productId: string;
  quantity: number;
}
