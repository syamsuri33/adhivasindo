<script setup>
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonContent,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonCheckbox,
  modalController,
} from '@ionic/vue'

import { checkmarkOutline, closeOutline, imageOutline, addOutline } from 'ionicons/icons'
import { ref, computed, onMounted } from 'vue'
import { useTaskStore } from '@/stores/taskStore'
import { toastController } from '@ionic/vue'

const taskStore = useTaskStore()

const taskTitle = ref('')
const dueDate = ref('')
const selectedBoard = ref(null)
const selectedColumn = ref(null)
const selectedLabel = ref(null)
const selectedPriority = ref(null)
const description = ref('')
const checklist = ref([{ text: '', done: false }])
const coverImage = ref(null)
const fileInput = ref(null)
const attachments = ref([])
const attachmentInput = ref(null)
const dummyAssignees = [
  { id: 1, name: 'asep', image: 'https://i.pravatar.cc/40?img=1' },
  { id: 2, name: 'budi', image: 'https://i.pravatar.cc/40?img=2' },
  { id: 3, name: 'cici', image: 'https://i.pravatar.cc/40?img=3' },
  { id: 4, name: 'dodi', image: 'https://i.pravatar.cc/40?img=4' },
  { id: 5, name: 'eni', image: 'https://i.pravatar.cc/40?img=5' },
]

const selectedJobs = computed(() => {
  const board = taskStore.projects.find((col) => col.proyek === selectedBoard.value)
  return board ? board.jobs : []
})

function addSubtask() {
  checklist.value.push({ text: '', done: false })
}

function openFilePicker() {
  fileInput.value.click()
}

function handleFileChange(event) {
  const file = event.target.files[0]
  if (file && file.type.startsWith('image/')) {
    const reader = new FileReader()
    reader.onload = (e) => {
      coverImage.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

function handleDrop(event) {
  event.preventDefault()
  const file = event.dataTransfer.files[0]
  if (file && file.type.startsWith('image/')) {
    const reader = new FileReader()
    reader.onload = (e) => {
      coverImage.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

function openAttachmentPicker() {
  attachmentInput.value.click()
}

function handleAttachmentChange(event) {
  attachments.value = attachments.value.concat(Array.from(event.target.files))
}

function handleAttachmentDrop(event) {
  event.preventDefault()
  attachments.value = attachments.value.concat(Array.from(event.dataTransfer.files))
}

async function saveTask() {
  if (!selectedBoard.value || !selectedColumn.value) {
    alert('Please select board and column!')
    return
  }

  const newId = Date.now()
  const newTask = {
    id: newId,
    label: selectedLabel.value,
    description: description.value,
    date: dueDate.value,
    progress: 0,
    assignee: dummyAssignees.map((user) => user.image),
    checklist: checklist.value,
    priority: selectedPriority.value,
    coverImage: coverImage.value,
    attachment: attachments.value.length,
  }

  const boardIndex = taskStore.projects.findIndex((c) => c.proyek === selectedBoard.value)
  const columnIndex = taskStore.projects[boardIndex].jobs.findIndex(
    (j) => j.title === selectedColumn.value,
  )

  taskStore.addTask(boardIndex, columnIndex, newTask)

  const toast = await toastController.create({
    message: 'Task successfully added!',
    duration: 3000,
    position: 'bottom',
    color: 'success',
  })
  
  await toast.present()

  modalController.dismiss()
}

function closeModal() {
  modalController.dismiss()
}

const props = defineProps({
  initialProject: {
    type: String,
    default: null,
  },
  initialColumn: {
    type: String,
    default: null,
  },
})

onMounted(() => {
  if (props.initialProject) {
    selectedBoard.value = props.initialProject
  }

  if (props.initialColumn) {
    selectedColumn.value = props.initialColumn
  }
})
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonButtons slot="start">
          <IonButton color="success" @click="saveTask">
            <IonIcon :icon="checkmarkOutline" slot="start" />
            Mark Complete
          </IonButton>
        </IonButtons>
        <IonButtons slot="end">
          <IonButton color="medium" @click="closeModal">
            <IonIcon :icon="closeOutline" />
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>

    <IonContent class="ion-padding">
      <div
        class="cover-box"
        @dragover.prevent
        @dragleave.prevent
        @drop="handleDrop"
        @click="openFilePicker"
      >
        <div v-if="!coverImage" class="cover-placeholder">
          <IonIcon :icon="imageOutline" size="large" />
          <p>Drag & Drop an image or click to select a file</p>
        </div>
        <img v-else :src="coverImage" alt="Cover Image" class="cover-image-preview" />
      </div>

      <input
        ref="fileInput"
        type="file"
        @change="handleFileChange"
        style="display: none"
        accept="image/*"
      />

      <h2>
        <IonInput v-model="taskTitle" placeholder="Task Title" class="task-title" />
      </h2>

      <div class="form-row">
        <label>Assignee</label>
        <div class="avatar-group">
          <img
            v-for="(user, index) in dummyAssignees"
            :key="index"
            :src="user.image"
            class="avatar"
          />
          <IonButton fill="clear" size="small">
            <IonIcon :icon="addOutline" />
          </IonButton>
        </div>
      </div>

      <div class="form-row">
        <label>Due Date</label>
        <IonInput type="date" v-model="dueDate" />
      </div>

      <div class="form-row">
        <label>Column</label>
        <IonSelect v-model="selectedColumn" placeholder="Select Column">
          <IonSelectOption v-for="(job, idx) in selectedJobs" :key="idx" :value="job.title">
            {{ job.title }}
          </IonSelectOption>
        </IonSelect>
      </div>

      <div class="form-row">
        <label>Label</label>
        <IonSelect v-model="selectedLabel" placeholder="Select Label">
          <IonSelectOption value="Feature">Feature</IonSelectOption>
          <IonSelectOption value="Bug">Bug</IonSelectOption>
          <IonSelectOption value="Issue">Issue</IonSelectOption>
          <IonSelectOption value="Undefined">Undefined</IonSelectOption>
        </IonSelect>
      </div>

      <div class="form-row">
        <label>Priority</label>
        <IonSelect v-model="selectedPriority" placeholder="Select Priority">
          <IonSelectOption value="High">High</IonSelectOption>
          <IonSelectOption value="Medium">Medium</IonSelectOption>
          <IonSelectOption value="Low">Low</IonSelectOption>
        </IonSelect>
      </div>

      <div class="form-row">
        <label>Description</label>
        <IonTextarea v-model="description" placeholder="Add a description..." />
      </div>

      <div class="form-row">
        <label>Attachments</label>
        <div
          class="attachment-box"
          @dragover.prevent
          @dragleave.prevent
          @drop="handleAttachmentDrop"
          @click="openAttachmentPicker"
        >
          <p>
            Drag & Drop files here or
            <a href="#">browse from device</a>
          </p>
          <p v-if="attachments.length > 0" class="attachment-count">
            {{ attachments.length }} file(s) attached.
          </p>
        </div>
        <input
          ref="attachmentInput"
          type="file"
          @change="handleAttachmentChange"
          style="display: none"
          multiple
        />
      </div>

      <div class="form-row">
        <label>Checklist</label>
        <div v-for="(item, idx) in checklist" :key="idx" class="checklist-item">
          <IonCheckbox v-model="item.done" />
          <IonInput v-model="item.text" placeholder="Subtask..." />
        </div>
        <IonButton fill="clear" @click="addSubtask"> + Add subtask </IonButton>
      </div>

      <div class="form-row">
        <label>Activity</label>
        <p class="activity-placeholder">No recent activity</p>
      </div>

      <div class="form-actions">
        <IonButton color="medium" @click="closeModal">Discard</IonButton>
        <IonButton color="primary" @click="saveTask">Save</IonButton>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.cover-box {
  margin: 20px 0;
  border: 2px dashed #ddd;
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: #fafafa;
  cursor: pointer;
  overflow: hidden;
}
.cover-placeholder {
  text-align: center;
  color: #888;
}
.cover-image-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.task-title {
  font-size: 20px;
  font-weight: bold;
}
.form-row {
  margin: 16px 0;
}
.form-row label {
  display: block;
  font-weight: 600;
  margin-bottom: 6px;
}
.attachment-box {
  padding: 20px;
  border: 2px dashed #ccc;
  text-align: center;
  border-radius: 8px;
  color: #666;
  cursor: pointer;
}
.attachment-count {
  margin-top: 10px;
  font-size: 14px;
  color: #333;
}
.checklist-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}
.activity-placeholder {
  color: #999;
  font-size: 14px;
}
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 30px;
}
.avatar-group {
  display: flex;
  align-items: center;
}
.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  margin-right: 6px;
}
</style>
