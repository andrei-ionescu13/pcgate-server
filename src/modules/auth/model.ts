export type Type = 'refresh-token' | 'activation-token' | 'password-reset-token';

export interface TokenDoc {
  _id: string;
  user: any;
  value: string;
  expiresAt: Date;
  createdAt: Date;
  type: Type;
}
