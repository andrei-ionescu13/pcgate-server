export interface ResetPasswordRequestDto {
  userId: string;
  token: string;
  password: string;
}
