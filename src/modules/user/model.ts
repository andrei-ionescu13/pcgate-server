export interface LibraryItemDoc {
  product: string;
  createdAt: string;
  key: string;
  _id: string;
}

export interface CartLineItemDoc {
  _id: string;
  product: string;
  finalLinePrice: number;
  finalPrice: number;
  originalPrice: number;
  originalLinePrice: number;
  quantity: number;
  discount: string;
  coupon: string;
}

export interface CartDoc {
  coupon: string | null;
  currency: string;
  discounts: string[];
  itemCount: number;
  items: CartLineItemDoc[];
  originalTotalPrice: number;
  totalDiscount: number;
  totalPrice: number;
}

type AuthProvider = 'credentials' | 'google';

export interface UserDoc {
  _id: string;
  authProvider: AuthProvider;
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
