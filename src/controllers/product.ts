//@ts-nocheck

import { Currency } from '../models/currency.m';
import { Product } from '../models/product';

export const listProducts = async (req, res, next) => {
  let { query, skip, limit, os, drm, genres, sortBy, sort } = req.body;
  sortBy = sortBy || 'release';
  sort = sort || -1;
  skip = skip || 0;
  limit = limit || 5;
  query = query || '';
  const match = {};

  match.name = {
    $regex: query,
    $options: 'i',
  };

  if (os && os.length) {
    os.forEach((x) => {
      match[`platforms.${x}`] = true;
    });
  }

  if (drm && drm.length) {
    drm.forEach((x) => {
      match[`drm.${x}`] = true;
    });
  }

  if (genres && genres.length) {
    match.genres = {
      $all: genres,
    };
  }

  try {
    const result = await Product.aggregate([
      {
        $match: match,
      },
      {
        $sort: {
          [sortBy]: Number.parseInt(sort),
        },
      },
      {
        $facet: {
          products: [{ $skip: skip }, { $limit: limit }],
          counts: [
            {
              $group: {
                _id: null,
                totalCount: {
                  $sum: 1,
                },
                drm_steam_count: {
                  $sum: {
                    $cond: ['$drm.steam', 1, 0],
                  },
                },
                drm_uplay_count: {
                  $sum: {
                    $cond: ['$drm.uplay', 1, 0],
                  },
                },
                drm_origin_count: {
                  $sum: {
                    $cond: ['$drm.origin', 1, 0],
                  },
                },
                drm_rockstar_count: {
                  $sum: {
                    $cond: ['$drm.rockstar', 1, 0],
                  },
                },
                drm_epicgames_count: {
                  $sum: {
                    $cond: ['$drm.epicgames', 1, 0],
                  },
                },
                drm_drmfree_count: {
                  $sum: {
                    $cond: ['$drm.drm_free', 1, 0],
                  },
                },
                drm_bethesda_count: {
                  $sum: {
                    $cond: ['$drm.bethesda', 1, 0],
                  },
                },
                drm_gog_count: {
                  $sum: {
                    $cond: ['$drm.gog', 1, 0],
                  },
                },
                platforms_windows_count: {
                  $sum: {
                    $cond: ['$platforms.windows', 1, 0],
                  },
                },
                platforms_linux_count: {
                  $sum: {
                    $cond: ['$platforms.linux', 1, 0],
                  },
                },
                platforms_mac_count: {
                  $sum: {
                    $cond: ['$platforms.mac', 1, 0],
                  },
                },
              },
            },
          ],
        },
      },
    ]);

    res.send({
      products: result[0].products,
      counts: result[0].counts[0],
    });
  } catch (error) {
    next(error);
  }
};

export const getProductBySlug = async (req, res, next) => {
  const { slug } = req.params;
  try {
    const product = await Product.findOne({ slug }).populate('reviews').lean();
    res.send(product);
  } catch (error) {
    next(error);
  }
};

export const listBestSellers = async (req, res, next) => {
  try {
    const products = await Product.find().limit(8).lean();
    res.send(products);
  } catch (error) {
    next(error);
  }
};

export const getHighlightedProduct = async (req, res, next) => {
  try {
    const { tag } = req.params;
    const slug = tag === 'coming-soon' ? 'humankind' : 'f-1-race-stars-complete-edition';
    const product = await Product.findOne({ slug });

    res.send(product);
  } catch (error) {
    next(error);
  }
};
