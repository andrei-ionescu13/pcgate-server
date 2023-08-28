export interface SearchProductsRequestDto {
  keyword?: string;
  limit?: number;
  os?: string[];
  genres?: string[];
  sortBy?: 'title' | 'price' | 'price' | 'discount' | 'release_date';
  platforms?: string[];
  price_min?: number;
  price_max?: number;
  page?: number;
}
