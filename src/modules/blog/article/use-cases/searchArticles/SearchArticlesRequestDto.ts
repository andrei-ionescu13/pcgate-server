export interface SearchArticlesRequestDto {
  keyword?: string;
  category?: string;
  page?: number;
  limit?: number;
  tag?: string;
}
