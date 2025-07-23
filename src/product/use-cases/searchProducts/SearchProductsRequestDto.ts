export interface SearchProductsRequestDto {
  keyword?: string;
  limit?: number;
  os?: string[];
  genres?: string[];
  sortBy?: string;
  platforms?: string[];
  features?: string[];
  developers?: string[];
  price_min?: number;
  price_max?: number;
  page?: number;
  currency?: string;
}
