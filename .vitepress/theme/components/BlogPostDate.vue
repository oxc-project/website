<script setup lang="ts">
import { useData } from "vitepress";
import { computed } from "vue";

const props = defineProps<{ date: string }>();
const { lang } = useData();
const formatted = computed(() =>
  new Date(props.date).toLocaleDateString(lang.value, { dateStyle: "long", timeZone: "UTC" }),
);
</script>

<template>
  <time :datetime="date">{{ formatted }}</time>
</template>
