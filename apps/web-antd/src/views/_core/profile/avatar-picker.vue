<script setup lang="ts">
interface Props {
  modelValue?: string;
  options?: string[];
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  options: () => [],
});

const emit = defineEmits<{
  'update:modelValue': [string];
}>();

function onSelect(avatar: string) {
  emit('update:modelValue', avatar);
}
</script>

<template>
  <div class="avatar-grid">
    <button
      v-for="avatar in props.options"
      :key="avatar"
      type="button"
      class="avatar-item"
      :class="{ active: props.modelValue === avatar }"
      @click="onSelect(avatar)"
    >
      <img :src="avatar" alt="avatar" />
    </button>
  </div>
</template>

<style scoped>
.avatar-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  max-height: 184px;
  overflow-y: auto;
  padding: 2px 0;
}

.avatar-item {
  width: 72px;
  height: 72px;
  border: 2px solid transparent;
  border-radius: 999px;
  overflow: hidden;
  cursor: pointer;
  padding: 0;
  background: transparent;
}

.avatar-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-item.active {
  border-color: #1677ff;
  box-shadow: 0 0 0 1px rgb(22 119 255 / 25%);
}
</style>
