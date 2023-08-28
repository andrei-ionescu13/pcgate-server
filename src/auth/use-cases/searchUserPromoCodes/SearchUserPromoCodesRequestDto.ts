export interface SearchUserPromoCodesRequestDto {
  keyword?: string;
  page?: number;
  limit?: number;
  userId: string;
}
