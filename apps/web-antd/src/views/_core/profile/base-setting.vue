<script setup lang="ts">
import type { VbenFormSchema } from '#/adapter/form';

import { computed, markRaw, onMounted, ref } from 'vue';

import { ProfileBaseSetting } from '@vben/common-ui';
import { useUserStore } from '@vben/stores';

import { message } from 'ant-design-vue';

import { getUserInfoApi, updateUserInfoApi } from '#/api';

import AvatarPicker from './avatar-picker.vue';

const profileBaseSettingRef = ref();
const AvatarPickerComponent = markRaw(AvatarPicker);
const roleOptions = ref<Array<{ label: string; value: string }>>([]);
const avatarOptions = ref<string[]>([]);
const userStore = useUserStore();

const presetAvatarUrls = [
  '/avatars/avatar.png',
  ...Array.from({ length: 16 }, (_, index) => {
    const num = `${index + 1}`.padStart(2, '0');
    return `/avatars/avatar_${num}.webp`;
  }),
];

function normalizeAvatarUrl(url?: string) {
  if (!url) return '';
  return url.replace(/^\/public\//, '/');
}

const formSchema = computed((): VbenFormSchema[] => {
  return [
    {
      fieldName: 'avatar',
      component: AvatarPickerComponent,
      componentProps: {
        options: avatarOptions.value,
      },
      label: '头像',
      rules: 'required',
    },
    {
      fieldName: 'nickname',
      component: 'Input',
      label: '昵称',
    },
    {
      fieldName: 'username',
      component: 'Input',
      label: '账号',
      disabled: true,
    },
    {
      fieldName: 'roles',
      component: 'Select',
      componentProps: {
        mode: 'multiple',
        disabled: true,
        options: roleOptions.value,
      },
      label: '角色',
    },
    {
      fieldName: 'phone',
      component: 'Input',
      label: '手机',
    },
    {
      fieldName: 'email',
      component: 'Input',
      label: '邮箱',
    },
    {
      fieldName: 'desc',
      component: 'Textarea',
      label: '个人简介',
    },
  ];
});

onMounted(async () => {
  avatarOptions.value = presetAvatarUrls.map((url) => normalizeAvatarUrl(url));

  const data = await getUserInfoApi();
  const roles = Array.isArray(data?.roles) ? data.roles : [];
  roleOptions.value = roles.map((role: string) => ({
    label: role,
    value: role,
  }));
  const selectedAvatar = normalizeAvatarUrl(
    data?.avatar || userStore.userInfo?.avatar || avatarOptions.value[0] || '',
  );
  if (
    selectedAvatar &&
    !avatarOptions.value.includes(selectedAvatar) &&
    avatarOptions.value.length > 0
  ) {
    profileBaseSettingRef.value.getFormApi().setValues({
      avatar: avatarOptions.value[0] || '',
    });
  }
  profileBaseSettingRef.value.getFormApi().setValues({
    ...data,
    avatar:
      avatarOptions.value.includes(selectedAvatar) ||
      avatarOptions.value.length === 0
        ? selectedAvatar
        : (avatarOptions.value[0] ?? ''),
    roles,
  });
});

async function handleSubmit(values: Record<string, any>) {
  const payload = {
    avatar: values.avatar,
    desc: values.desc,
    email: values.email,
    nickname: values.nickname,
    phone: values.phone,
  };
  await updateUserInfoApi(payload);
  const latest = await getUserInfoApi();
  userStore.setUserInfo({
    ...(latest as any),
    avatar: normalizeAvatarUrl((latest as any)?.avatar || values.avatar),
  });
  message.success('基本信息更新成功');
}
</script>
<template>
  <ProfileBaseSetting
    ref="profileBaseSettingRef"
    :form-schema="formSchema"
    @submit="handleSubmit"
  />
</template>
