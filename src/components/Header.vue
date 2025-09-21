<script setup>
import {
  IonIcon,
  IonButton,
  IonPopover,
  IonSearchbar,
} from '@ionic/vue'
import {
  lockClosedOutline,
  chevronDownOutline,
  personAddOutline,
  funnelOutline,
  cloudUploadOutline,
  checkmarkOutline,
} from 'ionicons/icons'

const props = defineProps({
  currentProject: Object,
  columns: Array,
  selectedProjectIndex: Number,
  isProjectMenuOpen: Boolean,
  searchQuery: String,
})

const emits = defineEmits([
  'update:searchQuery',
  'update:isProjectMenuOpen',
  'select-project',
  'open-filter',
])

const selectProject = (index) => {
  emits('select-project', index)
  emits('update:isProjectMenuOpen', false)
}
</script>

<template>
  <div class="header-main">
    <!-- Left: Project -->
    <div class="header-left">
      <IonIcon :icon="lockClosedOutline" />
      <span class="project-name">{{ currentProject.proyek }}</span>

      <!-- Dropdown Trigger -->
      <IonIcon
        :icon="chevronDownOutline"
        class="cursor-pointer"
        id="project-selector"
        @click="emits('update:isProjectMenuOpen', true)"
      />

      <!-- Popover -->
      <IonPopover
        :is-open="isProjectMenuOpen"
        trigger="project-selector"
        @didDismiss="emits('update:isProjectMenuOpen', false)"
      >
        <div class="p-2">
          <div
            v-for="(proj, index) in columns"
            :key="proj.proyek"
            class="p-2 cursor-pointer hover:bg-gray-100 rounded flex items-center justify-between"
            @click="selectProject(index)"
          >
            <span>{{ proj.proyek }}</span>
            <IonIcon v-if="index === selectedProjectIndex" :icon="checkmarkOutline" />
          </div>
        </div>
      </IonPopover>

      <!-- Avatars -->
      <div class="avatar-group">
        <img
          v-for="(avatar, idx) in currentProject.avatars"
          :key="idx"
          :src="avatar.image"
          class="avatar"
          :alt="avatar.name"
        />
        <div class="avatar extra">+2</div>
      </div>

      <!-- Invite -->
      <IonButton size="small" fill="clear" class="btn-invite">
        <IonIcon :icon="personAddOutline" slot="start" />
        Invite
      </IonButton>
    </div>

    <!-- Right: Actions -->
    <div class="header-right">
      <IonButton fill="clear" size="small" @click="emits('open-filter')" style="--color: black">
        <IonIcon :icon="funnelOutline" slot="start" />
        Filter
      </IonButton>

      <IonButton fill="clear" size="small" style="--color: black">
        <IonIcon :icon="cloudUploadOutline" slot="start" />
        Export / Import
      </IonButton>

      <IonSearchbar
        placeholder="Search Tasks"
        :value="searchQuery"
        @ionInput="emits('update:searchQuery', $event.target.value)"
        debounce="100"
        class="searchbar"
      />
    </div>
  </div>
</template>

<style scoped>
.btn-invite {
  --color: black;
  background-color: #ecf2f5;
  border-radius: 5px;
}
</style>
