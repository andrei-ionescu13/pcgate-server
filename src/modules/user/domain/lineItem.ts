// import { Entity } from '../../entity';
// import { Product } from '../../modules/product/domain/product';
// import * as z from 'zod';
// import { zodDomainValidationError } from '../../zodErrors';
// import { Result } from '../../Result';
// import { v7 as uuid7 } from 'uuid';

// interface LineItemProps {
//   _id: string;
//   product: Product;
//   productId: string;
//   finalLinePrice: number;
//   finalPrice: number;
//   originalPrice: number;
//   originalLinePrice: number;
//   quantity: number;
//   couponIsApplied: string | null;
// }

// interface CreateLineItemProps extends Omit<LineItemProps, '_id'> {}

// export class LineItem extends Entity<LineItemProps> {
//   constructor(props: LineItemProps) {
//     super(props);
//   }

//   public static create(props: CreateLineItemProps) {
//     const schema = z.object({
//       productId: z.uuidv7(),
//       finalLinePrice: z.number().positive(),
//       finalPrice: z.number().positive(),
//       originalPrice: z.number().positive(),
//       originalLinePrice: z.number().positive(),
//       quantity: z.number().positive(),
//       couponIsApplied: z.uuidv7().nullable(),
//     });

//     const validation = schema.safeParse(props);
//     if (validation.error) {
//       return Result.fail(zodDomainValidationError(validation.error));
//     }

//     return Result.ok(new LineItem({ ...props, _id: uuid7() }));
//   }
// }
