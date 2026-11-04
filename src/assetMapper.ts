import { DomainValidationError } from './modules/blog/article/domain/status';
import { Asset, AssetDoc } from './asset';

export interface AssetDto {
  publicId: string;
  width: number;
  height: number;
  format: string;
  resourceType: string;
  createdAt: string;
  url: string;
  secureUrl: string;
  originalFilename: string;
}

export class AssetMapper {
  public static toDomain(entity: AssetDoc): Asset {
    const asset = Asset.reconstitute({
      publicId: entity.public_id,
      width: entity.width,
      height: entity.height,
      format: entity.format,
      resourceType: entity.resource_type,
      createdAt: entity.created_at,
      url: entity.url,
      secureUrl: entity.secure_url,
      originalFilename: entity.original_filename,
      _id: entity._id,
    });

    return asset;
  }

  public static toDomainList(entities: AssetDoc[]): Asset[] {
    const assets = entities.map((entity) => this.toDomain(entity));
    return assets;
  }

  public static toDto(entity: AssetDoc): AssetDto {
    return {
      publicId: entity.public_id,
      width: entity.width,
      height: entity.height,
      format: entity.format,
      resourceType: entity.resource_type,
      createdAt: entity.created_at,
      url: entity.url,
      secureUrl: entity.secure_url,
      originalFilename: entity.original_filename,
    };
  }

  public static toDtoList(entities: any[]): AssetDto[] {
    return entities.map((entity) => this.toDto(entity));
  }

  public static toPersistence(entity: Asset): AssetDoc {
    return {
      public_id: entity.publicId,
      width: entity.width,
      height: entity.height,
      format: entity.format,
      resource_type: entity.resourceType,
      created_at: entity.createdAt,
      url: entity.url,
      secure_url: entity.secureUrl,
      original_filename: entity.originalFilename,
      _id: entity._id,
    };
  }

  public static toPersistenceList(entities: Asset[]): AssetDoc[] {
    return entities.map((entity) => this.toPersistence(entity));
  }

  public static domainToDto(entity: Asset): AssetDto {
    return {
      publicId: entity.publicId,
      width: entity.width,
      height: entity.height,
      format: entity.format,
      resourceType: entity.resourceType,
      createdAt: entity.createdAt,
      url: entity.url,
      secureUrl: entity.secureUrl,
      originalFilename: entity.originalFilename,
    };
  }
}
