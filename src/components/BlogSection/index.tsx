/*
  The grid is on the page at once and stays still while it is scrolled. Only a
  change of the topic moves it, once and by a few pixels, without fading.
*/
import { useState } from "react";
import BlogCard from "../BlogCard";
import { CategoryIcon, categoryColor } from "../CategoryBadge";
import { getLatestPosts } from "../../data/posts";
import { categories } from "../../data/categories";
import { Category } from "../../data/types";
import {
  BlogSectionWrapper,
  SectionHeader,
  SectionTitle,
  SectionSubtitle,
  PostsGrid,
  CategoriesRow,
  CategoryChip,
} from "./styles";

const BlogSection = () => {
  const [activeCategory, setActiveCategory] = useState<Category | "All" | null>(null);
  const allPosts = getLatestPosts(9);
  const showAll = activeCategory === null || activeCategory === "All";

  const filteredPosts = showAll
    ? allPosts
    : allPosts.filter((post) => post.category === activeCategory);

  return (
    <BlogSectionWrapper id="articles">
      <SectionHeader>
        <SectionTitle>Latest Posts</SectionTitle>
        <SectionSubtitle>
          Fresh insights and tutorials from our engineering team
        </SectionSubtitle>
      </SectionHeader>

      <CategoriesRow id="topics" role="group" aria-label="Filter articles by topic">
        <CategoryChip
          type="button"
          aria-pressed={showAll}
          onClick={() => setActiveCategory("All")}
        >
          All
        </CategoryChip>
        {categories
          .filter((cat) => allPosts.some((p) => p.category === cat.name))
          .map((cat) => (
            <CategoryChip
              key={cat.name}
              type="button"
              aria-pressed={activeCategory === cat.name}
              $color={categoryColor(cat.name)}
              onClick={() => setActiveCategory(cat.name)}
            >
              <CategoryIcon category={cat.name} />
              {cat.name}
            </CategoryChip>
          ))}
      </CategoriesRow>

      <PostsGrid key={activeCategory} $moves={activeCategory !== null}>
        {filteredPosts.map((post) => (
          <BlogCard key={post.id} post={post} />
        ))}
      </PostsGrid>
    </BlogSectionWrapper>
  );
};

export default BlogSection;
