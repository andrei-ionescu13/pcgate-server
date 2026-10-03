interface LineItemDoc {
  _id: string;
  product: any;
  productId: any;
  finalLinePrice: any;
  finalPrice: any;
  originalPrice: any;
  originalLinePrice: any;
  quantity: any;
  couponIsApplied: any;
}

interface LibraryItemDoc {
  product: any;
  createdAt: any;
  key: any;
}

interface CartDoc {
  coupon: string | null;
  currency: string;
  discounts: string[];
  itemCount: number;
  items: LineItemDoc[];
  originalTotalPrice: number;
  totalDiscount: number;
  totalPrice: number;
}

export interface UserDoc {
  _id: string;
  authProvider?: string;
  avatar: any;
  cart: CartDoc;
  library: LibraryItemDoc[];
  email: string;
  password: string;
  createdAt: string;
  status: any;
  previousStatus: any;
  updatedAt: string;
  orders: string[];
  activeOrders: string[];
  ordersCount: number;
  totalSpend: number;
  reviews: string[];
  coupons: string[];
  couponsUsed: string[];
  wishlist: string[];
}

type Type = 'refresh-token' | 'activation-token' | 'password-reset-token';

export interface TokenDoc {
  _id: string;
  user: any;
  value: string;
  expiresAt: Date;
  createdAt: Date;
  type: Type;
}
