interface ArticleTagProps {
  _id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date | null;
}

export class ArticleTag {
  constructor(public readonly props: ArticleTagProps) {}

  public static reconstitute(props: ArticleTagProps) {
    return new ArticleTag(props);
  }

  get _id() {
    return this.props._id;
  }

  get name() {
    return this.props.name;
  }

  set name(value: string) {
    this.name = value;
  }

  get slug() {
    return this.props.slug;
  }

  set slug(value: string) {
    this.slug = value;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }
}
