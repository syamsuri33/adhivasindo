<script setup>
import Header from '@/components/Header.vue'

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonContent,
  IonButton,
  IonIcon,
  IonTitle,
  IonButtons,
  IonModal,
  modalController,
} from '@ionic/vue'
import {
  calendarOutline,
  attachOutline,
  checkboxOutline,
  contractOutline,
  closeOutline,
} from 'ionicons/icons'
import { ref, computed } from 'vue'
import draggable from 'vuedraggable'
import { useRouter } from 'vue-router'
import { useTaskStore } from '@/stores/taskStore'
import AddTask from './AddTask.vue'
import ViewTaskModal from './ViewTaskModal.vue'
import { toastController } from '@ionic/vue'

const router = useRouter()
const taskStore = useTaskStore()

const searchQuery = ref('')
const isFilterOpen = ref(false)
const filterAssignee = ref('')
const filterType = ref('')
const filterDate = ref('')
const hoveredCol = ref(null)
const isDragging = ref(false)

const selectedProjectIndex = ref(0)
const isProjectMenuOpen = ref(false)

const columns = taskStore.projects
const currentProject = computed(() => {
  if (taskStore.projects.length > 0) {
    return taskStore.projects[selectedProjectIndex.value]
  }
  return null
})
const filteredColumns = computed(() => {
  if (!currentProject.value) return []
  return currentProject.value.jobs.map((col) => col.tasks.filter(matchesFilter))
})

const matchesFilter = (task) => {
  const q = searchQuery.value?.trim().toLowerCase()
  const matchSearch = !q || task.description.toLowerCase().includes(q)
  const matchType = !filterType.value || task.label === filterType.value
  const matchAssignee = !filterAssignee.value || task.assignee.includes(filterAssignee.value)
  const matchDate = !filterDate.value || task.date === filterDate.value
  return matchSearch && matchType && matchAssignee && matchDate
}

const resetFilters = () => {
  filterType.value = ''
  filterAssignee.value = ''
  filterDate.value = ''
}

const selectProject = (index) => {
  selectedProjectIndex.value = index
  isProjectMenuOpen.value = false
}

const findTaskLocation = (taskId) => {
  const project = currentProject.value
  for (let i = 0; i < project.jobs.length; i++) {
    const idx = project.jobs[i].tasks.findIndex((t) => t.id === taskId)
    if (idx !== -1) return { colIndex: i, taskIndex: idx }
  }
  return null
}

const setHover = (i) => {
  if (isDragging.value) hoveredCol.value = i
}
const clearHover = () => {
  hoveredCol.value = null
}
const onDragStart = () => {
  isDragging.value = true
}
const onDragEnd = () => {
  isDragging.value = false
  hoveredCol.value = null
}

const onDragChange = (evt, toColIndex) => {
  const project = currentProject.value

  if (!project) return

  if (evt.added) {
    const task = evt.added.element
    const origin = findTaskLocation(task.id)

    if (origin) {
      const [removed] = project.jobs[origin.colIndex].tasks.splice(origin.taskIndex, 1)

      const destFilteredBefore = filteredColumns.value[toColIndex]
      const newIndex = evt.added.newIndex

      if (newIndex >= destFilteredBefore.length) {
        project.jobs[toColIndex].tasks.push(removed)
      } else {
        const refId = destFilteredBefore[newIndex].id
        const refIdxOriginal = project.jobs[toColIndex].tasks.findIndex((t) => t.id === refId)
        const insertIdx =
          refIdxOriginal === -1 ? project.jobs[toColIndex].tasks.length : refIdxOriginal
        project.jobs[toColIndex].tasks.splice(insertIdx, 0, removed)
      }
    } else {
      project.jobs[toColIndex].tasks.splice(evt.added.newIndex, 0, task)
    }
  } else if (evt.moved) {
    const task = evt.moved.element
    const col = project.jobs[toColIndex]
    const filteredBefore = filteredColumns.value[toColIndex]
    const newFilteredIndex = evt.moved.newIndex

    const origIdx = col.tasks.findIndex((t) => t.id === task.id)
    if (origIdx !== -1) {
      const [removed] = col.tasks.splice(origIdx, 1)
      if (newFilteredIndex >= filteredBefore.length) {
        col.tasks.push(removed)
      } else {
        const refId = filteredBefore[newFilteredIndex].id
        const refIndexOriginal = col.tasks.findIndex((t) => t.id === refId)
        const insertPos = refIndexOriginal === -1 ? col.tasks.length : refIndexOriginal
        col.tasks.splice(insertPos, 0, removed)
      }
    }
  }
}

const goToAdd = () => {
  router.push({ name: 'AddTask' })
}

const openAddTaskModal = async (projectName, columnTitle) => {
  const modal = await modalController.create({
    component: AddTask,
    componentProps: {
      initialProject: projectName,
      initialColumn: columnTitle,
    },
  });
  await modal.present();
};

const viewTask = async (task) => {
  const modal = await modalController.create({
    component: ViewTaskModal,
    componentProps: {
      task: task,
    },
  })
  modal.present()
}

async function deleteTask(colIndex, taskIndex) {
  if (confirm('Are you sure you want to delete this task?')) {
    const filteredList = filteredColumns.value[colIndex]
    if (filteredList && filteredList[taskIndex]) {
      const taskToDelete = filteredList[taskIndex]
      const originalCol = currentProject.value.jobs[colIndex]
      const originalTaskIndex = originalCol.tasks.findIndex((t) => t.id === taskToDelete.id)

      if (originalTaskIndex !== -1) {
        originalCol.tasks.splice(originalTaskIndex, 1)

        const toast = await toastController.create({
          message: 'Task successfully deleted!',
          duration: 3000,
          position: 'bottom',
          color: 'danger',
        })
        await toast.present()
      }
    }
  }
}
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <Header
          :current-project="currentProject"
          :columns="columns"
          :selected-project-index="selectedProjectIndex"
          :is-project-menu-open="isProjectMenuOpen"
          :search-query="searchQuery"
          @update:searchQuery="searchQuery = $event"
          @update:isProjectMenuOpen="isProjectMenuOpen = $event"
          @select-project="selectProject"
          @open-filter="isFilterOpen = true"
        />
      </IonToolbar>
    </IonHeader>

    <IonContent>
      <div class="board-container">
        <!-- Column -->
        <div
          v-for="(column, colIndex) in currentProject.jobs"
          :key="colIndex"
          class="board-column"
          :class="{ 'column-hover': hoveredCol === colIndex }"
          @dragover.prevent="setHover(colIndex)"
          @dragleave="clearHover"
        >
          <div class="column-header">
            <div
              class="flex items-center justify-between w-full"
              style="width: 100%; font-weight: bold; font-size: 14px"
            >
              <ion-grid>
                <ion-row>
                  <ion-col>
                    {{ column.title }}
                    <IonButton
                      fill="clear"
                      size="small"
                      @click="openAddTaskModal(currentProject.proyek, column.title)"
                      style="
                        margin-top: -5px;
                        background-color: #d8f1ff;
                        height: 20px;
                        min-height: 10px;
                        border-radius: 5px;
                      "
                      >+</IonButton
                    >
                    <span class="text-xl cursor-pointer">⋮</span>
                  </ion-col>

                  <ion-col style="display: flex; justify-content: end">
                    <IonButton
                      size="small"
                      fill="clear"
                      style="margin-top: -5px; height: 20px; min-height: 10px; border-radius: 5px"
                    >
                      <IonIcon :icon="contractOutline" slot="end" />
                    </IonButton>
                  </ion-col>
                </ion-row>
              </ion-grid>
            </div>
          </div>

          <draggable
            :list="filteredColumns[colIndex]"
            group="tasks"
            item-key="id"
            class="column-tasks"
            ghost-class="drag-ghost"
            @change="(evt) => onDragChange(evt, colIndex)"
            @start="onDragStart"
            @end="onDragEnd"
          >
            <template #item="{ element: task, index }">
              <div class="task-card" @click="viewTask(task)">
                <div v-if="task.coverImage" style="margin-bottom: 10px">
                  <img :src="task.coverImage" alt="Dummy Image" style="border-radius: 5px" />
                </div>

                <div class="task-header">
                  <span class="task-tag" :class="task.label">{{ task.label }}</span>
                  <IonButton
                    fill="clear"
                    size="small"
                    @click.stop="deleteTask(colIndex, index)"
                    class="delete-button"
                  >
                    <IonIcon :icon="closeOutline" />
                  </IonButton>
                </div>

                <div v-if="task.progress" class="progress-container">
                  <div
                    class="progress-bar"
                    :class="{ 'progress-bar-complete': task.progress === 100 }"
                    :style="{ width: task.progress + '%' }"
                  ></div>
                </div>
                complete

                <p class="task-title">{{ task.description }}</p>

                <div class="task-footer">
                  <div class="task-meta">
                    <div v-if="task.date">
                      <IonIcon :icon="calendarOutline" />
                      <span class="aa">{{ task.date }}</span>
                    </div>
                    <div v-if="task.progresstask">
                      <IonIcon :icon="checkboxOutline" />
                      <span>{{ task.progresstask }}</span>
                    </div>
                    <div v-if="task.attachment">
                      <IonIcon :icon="attachOutline" />
                      <span>{{ task.attachment }}</span>
                    </div>
                  </div>
                  <div class="task-avatars">
                    <img
                      v-for="(assign, i) in task.assignee"
                      :key="i"
                      :src="assign"
                      class="avatar-small"
                      alt="user"
                    />
                  </div>
                </div>
              </div>
            </template>
          </draggable>
        </div>
      </div>
    </IonContent>

    <!-- Filter Modal -->
    <IonModal
      :is-open="isFilterOpen"
      @didDismiss="isFilterOpen = false"
      class="filter-modal"
      :initial-breakpoint="0.5"
      :breakpoints="[0, 0.5]"
    >
      <div class="modal-content">
        <IonHeader>
          <IonToolbar>
            <IonTitle><h2>Filter Tasks</h2></IonTitle>
            <IonButtons slot="end">
              <IonButton fill="clear" size="small" @click="isFilterOpen = false">✕</IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>

        <!-- Filter Type -->
        <div style="margin: 10px">
          <div class="filter-item" style="margin-top: 10px">
            <label>Type</label>
            <div class="filter-options">
              <IonButton
                v-for="label in ['Feature', 'Bug', 'Issue', 'Undefined']"
                :key="label"
                :fill="filterType === label ? 'solid' : 'outline'"
                size="small"
                @click="filterType = filterType === label ? '' : label"
              >
                {{ label }}
              </IonButton>
            </div>
          </div>

          <!-- Filter Assignee -->
          <div class="filter-item">
            <label>Assignee</label>
            <div class="filter-options" style="margin-left: 10px">
              <img
                v-for="(avatar, idx) in currentProject.avatars"
                :key="idx"
                :src="avatar.image"
                class="avatar"
                :class="{ active: filterAssignee === avatar.image }"
                @click="filterAssignee = filterAssignee === avatar.image ? '' : avatar.image"
              />
            </div>
          </div>

          <!-- Filter Date -->
          <div class="filter-item">
            <label>Due Date</label>
            <div class="filter-options">
              <input type="date" v-model="filterDate" />
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="mt-4 flex gap-2">
          <IonButton expand="block" @click="resetFilters">Reset</IonButton>
          <IonButton expand="block" @click="isFilterOpen = false">Apply</IonButton>
        </div>
      </div>
    </IonModal>
  </IonPage>
</template>
