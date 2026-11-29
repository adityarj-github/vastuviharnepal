import { getHomeBlogPosts } from "@/lib/data-fetchers";
import { BlogSectionClient } from "./BlogSectionClient";

export async function BlogSection() {
  const posts = await getHomeBlogPosts();
  return <BlogSectionClient posts={posts} />;
}
