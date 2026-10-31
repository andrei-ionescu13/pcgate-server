import { AssetDoc } from '../../asset';
import { KeyDoc } from '../key/model';
import { ProductDoc, ProductPopulatedDoc } from '../product/model';

export interface LibraryItemDoc {
  product: string;
  createdAt: Date;
  key: string;
  _id: string;
}

export interface LibraryPupulatedFullDoc {
  product: ProductPopulatedDoc;
  createdAt: Date;
  key: KeyDoc;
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

export interface CartLineItemPopulatedDoc extends Omit<CartLineItemDoc, 'product'> {
  product: ProductPopulatedDoc;
}

export interface CartDoc {
  coupon: string | null;
  discounts: string[];
  itemCount: number;
  items: CartLineItemDoc[];
  originalTotalPrice: number;
  totalDiscount: number;
  totalPrice: number;
}

export interface CartPopulatedDoc extends Omit<CartDoc, 'items'> {
  items: CartLineItemPopulatedDoc[];
}

type AuthProvider = 'credentials' | 'google';

export interface UserDoc {
  _id: string;
  authProvider: AuthProvider;
  avatar: AssetDoc;
  cart: CartDoc;
  library: LibraryItemDoc[];
  email: string;
  passwordHash: string;
  createdAt: Date;
  status: any;
  updatedAt: Date;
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
