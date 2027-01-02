import { createContentLoader } from "vitepress";
import blogSidebar from "../sidebar.blog.json" with { type: "json" };

export declare const data: { text: string; link: string; date: string }[];

export default createContentLoader(["blog/*.md", "!blog/index.md"], {
  transform(posts) {
    const dates = new Map(
      posts.map(({ url, frontmatter }) => [
        url.replace(/\.html$/, ""),
        new Date(frontmatter.date).toISOString(),
      ]),
    );
    return blogSidebar.map((post) => ({ ...post, date: dates.get(post.link)! }));
  },
});
