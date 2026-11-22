export interface DiscountDoc {
  title: string;
  product: string;
  type: 'amount' | 'percentage';
  value: number;
  startDate: Date;
  endDate: Date | null;
  _id: string;
  createdAt: Date;
  updatedAt: Date | null;
}
