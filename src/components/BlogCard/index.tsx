/*
  The link sits in the heading and is stretched over the card, so the whole card
  is clickable while a screen reader still hears the title alone.
*/
import { Link } from "react-router-dom";
import { BlogPost } from "../../data/types";
import { formatDate } from "../../common/utils/formatDate";
import AuthorInitials from "../AuthorInitials";
import CategoryBadge, { categoryColor } from "../CategoryBadge";
import {
  Card,
  CardImage,
  CardBody,
  CardTitle,
  CardExcerpt,
  CardMeta,
  AuthorInfo,
  AuthorName,
  ReadTime,
  DateText,
  FeaturedBadge,
} from "./styles";

const BlogCard = ({ post }: { post: BlogPost }) => (
  <Card>
    <CardImage $color={categoryColor(post.category)}>
      <img src={`/img/svg/${post.image}`} alt="" width="200" height="160" />
      {post.featured && <FeaturedBadge>Featured</FeaturedBadge>}
    </CardImage>
    <CardBody>
      <CategoryBadge category={post.category} />
      <CardTitle>
        <Link to={`/post/${post.id}/`}>{post.title}</Link>
      </CardTitle>
      <CardExcerpt>{post.excerpt}</CardExcerpt>
      <CardMeta>
        <AuthorInfo>
          <AuthorInitials name={post.author.name} />
          <div>
            <AuthorName>{post.author.name}</AuthorName>
            <DateText dateTime={post.date}>{formatDate(post.date, "short")}</DateText>
          </div>
        </AuthorInfo>
        <ReadTime>{post.readTime}</ReadTime>
      </CardMeta>
    </CardBody>
  </Card>
);

export default BlogCard;
