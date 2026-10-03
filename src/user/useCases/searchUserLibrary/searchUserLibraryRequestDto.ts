export interface SearchUserLibraryRequestDto {
  keyword?: string;
  page?: number;
  sortBy?: string;
  userId: string;
}
