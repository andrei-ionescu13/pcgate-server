interface ArticleCategoryProps {
  _id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date | null;
}

export class ArticleCategory {
  private constructor(private readonly props: ArticleCategoryProps) {}

  public static reconstitute(props: ArticleCategoryProps) {
    return new ArticleCategory(props);
  }

  get _id() {
    return this.props._id;
  }

  get name() {
    return this.props.name;
  }

  get slug() {
    return this.props.slug;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }
}
