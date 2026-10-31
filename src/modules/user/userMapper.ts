import { UserDoc } from './model';
import { User } from './domain/user';
import { UserEmail } from './domain/userEmail';
import { UserStatus } from './domain/userStatus';
import { CartMapper } from './cartMappper';
import { LibraryItemMapper } from './libraryItemMapper';
import { AssetDto, AssetMapper } from '../../assetMapper';

export interface UserDto {
  email: string;
  status: 'active' | 'inactive' | 'banned';
  orders: string[];
  activeOrders: string[];
  ordersCount: number;
  totalSpend: number;
  reviews: string[];
  coupons: string[];
  _id: string;
  wishlist: string[];
  avatar: string | AssetDto;
}

export class UserMapper {
  public static toDomain(entity: UserDoc): User {
    const email = UserEmail.reconstitute(entity.email);
    const status = UserStatus.reconstitute(entity.status);
    const cart = CartMapper.toDomain(entity.cart, entity._id);
    const library = LibraryItemMapper.toDomainList(entity.library);
    console.log(entity);
    const avatar = AssetMapper.toDomain(entity.avatar);

    const user = User.reconstitute({
      email,
      status,
      _id: entity._id,
      activeOrders: entity.activeOrders,
      authProvider: entity.authProvider,
      avatar,
      cart: cart,
      coupons: entity.coupons,
      couponsUsed: entity.couponsUsed,
      createdAt: entity.createdAt,
      library: library,
      orders: entity.orders,
      ordersCount: entity.ordersCount,
      passwordHash: entity.passwordHash,
      reviews: entity.reviews,
      totalSpend: entity.totalSpend,
      updatedAt: entity.updatedAt,
      wishlist: entity.wishlist,
    });

    return user;
  }

  public static toDto(entity: UserDoc): UserDto {
    return {
      email: entity.email,
      status: entity.status,
      orders: entity.orders,
      activeOrders: entity.activeOrders,
      ordersCount: entity.ordersCount,
      totalSpend: entity.totalSpend,
      reviews: entity.reviews,
      coupons: entity.coupons,
      _id: entity._id,
      wishlist: entity.wishlist,
      avatar: typeof entity.avatar === 'string' ? entity.avatar : AssetMapper.toDto(entity.avatar),
    };
  }

  public static toDtoList(entities: UserDoc[]): UserDto[] {
    return entities.map((entity) => this.toDto(entity));
  }

  static toPersistence(entity: User): UserDoc {
    return {
      email: entity.email.value,
      passwordHash: entity.passwordHash,
      status: entity.status.value,
      orders: entity.orders,
      activeOrders: entity.activeOrders,
      ordersCount: entity.ordersCount,
      totalSpend: entity.totalSpend,
      reviews: entity.reviews,
      coupons: entity.coupons,
      _id: entity._id,
      authProvider: entity.authProvider,
      avatar: AssetMapper.toPersistence(entity.avatar),
      cart: CartMapper.toPersistence(entity.cart),
      couponsUsed: entity.couponsUsed,
      createdAt: entity.createdAt,
      library: LibraryItemMapper.toPersistenceList(entity.library),
      updatedAt: entity.updatedAt,
      wishlist: entity.wishlist,
    };
  }
}
