// import { productServices } from './index';

// export const productController = {
//   getProductBySlug: async (req, res, next) => {
//     const currency = req.cookies.preferredCurrency || 'USD';
//     try {
//       const { slug } = req.params;
//       const product = await productServices.getProductBySlug(slug, currency);
//       res.json(product);
//     } catch (error) {
//       next(error);
//     }
//   },

//   listProductReviews: async (req, res, next) => {
//     try {
//       const { slug } = req.params;
//       const user = req.user;

//       let reviews = await productServices.listProductReviews(slug);

//       if (user) {
//         reviews = reviews.map((review) => {
//           return ({
//             ...review,
//             hasDelete: review.user.equals(user)
//           });
//         });
//       }
//       res.json(reviews);
//     } catch (error) {
//       next(error);
//     }
//   },
//   searchProducts: async (req, res, next) => {
//     const currency = req.cookies.preferredCurrency || 'USD';
//     try {
//       const result = await productServices.searchProducts(req.query, currency);
//       res.json(result);
//     } catch (error) {
//       next(error);
//     }
//   },

//   listNewReleases: async (req, res, next) => {
//     const currency = req.cookies.preferredCurrency || 'USD';

//     try {
//       const result = await productServices.listNewReleases(currency);
//       res.json(result);
//     } catch (error) {
//       next(error);
//     }
//   },

//   searchProductReviews: async (req, res) => {
//     const { id } = req.params;
//     const result = await productServices.searchProductReviews(id, req.query);
//     res.json(result);
//   }
// };
