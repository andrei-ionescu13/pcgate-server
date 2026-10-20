import z from 'zod';
import { Asset } from '../../../asset';
import { Result } from '../../../result';
import { zodDomainValidationError } from '../../../zodErrors';
import { DomainValidationError } from '../../blog/article/domain/status';

interface DeveloperProps {
  name: string;
  logo: Asset;
  createdAt: Date;
  updatedAt: Date | null;
  _id: string;
  slug: string;
}

export class Developer {
  constructor(private props: DeveloperProps) {}

  public static reconstitute(props: DeveloperProps) {
    return new Developer(props);
  }

  public update(props: {
    name: string;
    slug: string;
    logo?: Asset;
  }): Result<undefined, DomainValidationError> {
    const schema = z.object({
      name: z.string().min(3),
      slug: z.string(),
    });

    const result = schema.safeParse(props);

    if (result.error) {
      return Result.fail(zodDomainValidationError(result.error));
    }

    this.props.name = props.name;
    this.props.slug = props.slug;
    this.props.updatedAt = new Date();

    if (props.logo) {
      this.props.logo = props.logo;
    }

    return Result.ok();
  }

  get name() {
    return this.props.name;
  }

  get logo() {
    return this.props.logo;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get _id() {
    return this.props._id;
  }

  get slug() {
    return this.props.slug;
  }
}
