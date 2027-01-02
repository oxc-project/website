<script setup lang="ts">
import { TEAM_MEMBERS_MAP } from "@constants/team";
import type { TeamMember } from "@constants/team";
import { useData } from "vitepress";
import { computed } from "vue";
import BlogPostDate from "./BlogPostDate.vue";

const vitePressData = useData();
const title = computed<string>(() => vitePressData.frontmatter.value.title);
const date = computed<string>(() => vitePressData.frontmatter.value.date);
const authors = computed(() =>
  (vitePressData.frontmatter.value.authors as TeamMember["id"][]).flatMap((id) => {
    const member = TEAM_MEMBERS_MAP[id];

    if (member) {
      const { avatar, links, name, title } = member;
      const { link = "" } =
        links?.find((link) => link.link.startsWith("https://github.com/")) ?? {};

      return [{ avatar, link, name, title }];
    }

    return [];
  }),
);
</script>

<template>
  <header class="AppBlogPostHeader">
    <h1>{{ title }}</h1>
    <p>
      <BlogPostDate :date="date" />
    </p>
    <ul class="authors">
      <li v-for="{ avatar, link, name, title } in authors" :key="name" class="author">
        <img :src="avatar" :alt="name" class="author-avatar" />
        <p class="author-text">
          <a v-if="link" :href="link" target="_blank" class="author-name">{{ name }}</a>
          <span v-else class="author-name">{{ name }}</span>
          <span class="author-title">{{ title }}</span>
        </p>
      </li>
    </ul>
  </header>
</template>

<style scoped>
.authors {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 10px;
  list-style: none;
  padding: 0;
  margin: 0;
}

.author {
  display: flex;
  gap: 10px;
  margin: 0;
}

.author-text {
  display: flex;
  flex-direction: column;
  margin: 0;
}

.author-name {
  line-height: 1.25;
}

.author-title {
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.author-avatar {
  width: 48px;
  height: 48px;
}
</style>
