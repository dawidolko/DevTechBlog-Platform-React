import { useParams } from "react-router-dom";
import Container from "../../common/Container";
import AuthorInitials from "../../components/AuthorInitials";
import BlogCard from "../../components/BlogCard";
import CategoryBadge, { categoryColor } from "../../components/CategoryBadge";
import { formatDate } from "../../common/utils/formatDate";
import { ContentBlock, parseContent } from "../../common/utils/parseContent";
import { getPostById, getNextPost, blogPosts } from "../../data/posts";
import NotFound from "../NotFound";
import {
  PostContainer,
  BackLink,
  PostHeader,
  PostTitle,
  PostMeta,
  AuthorSection,
  AuthorDetails,
  AuthorName,
  AuthorRole,
  MetaInfo,
  MetaDot,
  HeroImage,
  PostContent,
  TagsContainer,
  Tag,
  NextArticle,
  RelatedSection,
  RelatedTitle,
  RelatedGrid,
} from "./styles";

const renderInline = (text: string) =>
  text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith("`") ? <code key={i}>{part.slice(1, -1)}</code> : part
  );

const renderBlock = (block: ContentBlock, key: number) => {
  if ("items" in block) {
    const List = block.type;
    return (
      <List key={key}>
        {block.items.map((item) => (
          <li key={item}>{renderInline(item)}</li>
        ))}
      </List>
    );
  }
  const Text = block.type;
  return <Text key={key}>{renderInline(block.text)}</Text>;
};

const Post = () => {
  const { id } = useParams<{ id: string }>();
  const post = getPostById(id);

  if (!post) {
    return <NotFound />;
  }

  const nextPost = getNextPost(post.id);
  const relatedPosts = blogPosts
    .filter((p) => p.id !== post.id && p.category === post.category)
    .slice(0, 2);

  return (
    <Container>
      <PostContainer>
        <BackLink to="/#articles">&#8592; Back to all articles</BackLink>

        <article>
          <PostHeader>
            <CategoryBadge category={post.category} />
            <PostTitle>{post.title}</PostTitle>
            <PostMeta>
              <AuthorSection>
                <AuthorInitials name={post.author.name} size={44} />
                <AuthorDetails>
                  <AuthorName>{post.author.name}</AuthorName>
                  <AuthorRole>{post.author.role}</AuthorRole>
                </AuthorDetails>
              </AuthorSection>
              <MetaInfo>
                <time dateTime={post.date}>{formatDate(post.date, "long")}</time>
                <MetaDot />
                <span>{post.readTime}</span>
              </MetaInfo>
            </PostMeta>
          </PostHeader>

          <HeroImage $color={categoryColor(post.category)}>
            <img src={`/img/svg/${post.image}`} alt="" width="250" height="200" />
          </HeroImage>

          <PostContent>{parseContent(post.content).map(renderBlock)}</PostContent>

          <TagsContainer>
            {post.tags.map((tag) => (
              <Tag key={tag} data-tag>{tag}</Tag>
            ))}
          </TagsContainer>
        </article>

        <NextArticle to={`/post/${nextPost.id}/`}>
          <span>Next article</span>
          <strong>{nextPost.title}</strong>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
            <path d="M4 12h16M14 6l6 6-6 6" />
          </svg>
        </NextArticle>

        {relatedPosts.length > 0 && (
          <RelatedSection>
            <RelatedTitle>Related Articles</RelatedTitle>
            <RelatedGrid>
              {relatedPosts.map((relPost) => (
                <BlogCard key={relPost.id} post={relPost} />
              ))}
            </RelatedGrid>
          </RelatedSection>
        )}
      </PostContainer>
    </Container>
  );
};

export default Post;
