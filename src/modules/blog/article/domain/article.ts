import { Asset } from '../../../../asset';
import { Entity } from '../../../../entity';
import { Meta } from '../../../../meta';
import { Markdown } from './markdown';
import { Title } from './title';
import { Status } from './status';
import { Description } from './description';

interface ArticleProps {
  _id: string;
  title: Title;
  createdAt: Date;
  description: Description;
  slug: string;
  markdown: Markdown;
  updatedAt: Date | null;
  status: Status;
  category: string;
  meta: Meta;
  tags: string[];
  cover: Asset;
}

export interface CreateArticleProps extends Omit<ArticleProps, 'createdAt' | '_id' | 'updatedAt'> {}

export class Article extends Entity<ArticleProps> {
  private constructor(props: ArticleProps) {
    super(props);
  }

  public static reconstitute(props: ArticleProps) {
    return new Article(props);
  }

  get _id() {
    return this.props._id;
  }

  get title() {
    return this.props.title;
  }

  get slug() {
    return this.props.slug;
  }

  get cover() {
    return this.props.cover;
  }

  get category() {
    return this.props.category;
  }

  get meta() {
    return this.props.meta;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get status() {
    return this.props.status;
  }

  get tags() {
    return this.props.tags;
  }

  get markdown() {
    return this.props.markdown;
  }

  get description() {
    return this.props.description;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  isDraft() {
    return this.props.status.value === 'draft';
  }

  isPublished() {
    return this.props.status.value === 'published';
  }

  isArchived() {
    return this.props.status.value === 'archived';
  }
}
