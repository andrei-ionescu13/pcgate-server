export interface OperatingSystemDto {
  _id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date | null;
}

interface OperatingSystempersistence {
  _id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date | null;
}

export class OperatingSystemMapper {
  static toDto(entity: any): OperatingSystemDto {
    return {
      _id: entity._id,
      name: entity.name,
      slug: entity.slug,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  static toDtoList(entities: any[]): OperatingSystemDto[] {
    return entities.map((entity) => this.toDto(entity));
  }
}
