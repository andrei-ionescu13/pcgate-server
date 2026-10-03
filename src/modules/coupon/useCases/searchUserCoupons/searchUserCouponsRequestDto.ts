export interface SearchUsercouponsRequestDto {
  keyword?: string;
  page?: number;
  limit?: number;
  userId: string;
}
