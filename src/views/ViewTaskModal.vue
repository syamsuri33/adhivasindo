<script setup>
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  modalController,
} from '@ionic/vue';
import { closeOutline } from 'ionicons/icons';

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
});

const closeModal = () => {
  modalController.dismiss();
};
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>{{ task.description }}</IonTitle>
        <IonButtons slot="end">
          <IonButton @click="closeModal">
            <IonIcon :icon="closeOutline" />
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>

    <IonContent class="ion-padding">
      <div class="task-detail">
        <div v-if="task.coverImage" class="detail-section">
          <img :src="task.coverImage" alt="Cover Image" class="cover-image" />
        </div>

        <div class="detail-section">
          <h2>{{ task.description }}</h2>
          <p>{{ task.date }}</p>
          <span class="task-tag" :class="task.label">{{ task.label }}</span>
        </div>

        <div v-if="task.attachment" class="detail-section">
          <h3>Attachments</h3>
          <p>{{ task.attachment }} file(s) attached.</p>
        </div>

        <div v-if="task.checklist && task.checklist.length" class="detail-section">
          <h3>Checklist</h3>
          <ul class="checklist-list">
            <li v-for="(item, index) in task.checklist" :key="index">
              <span :class="{ 'done-text': item.done }">{{ item.text }}</span>
            </li>
          </ul>
        </div>
      </div>
    </IonContent>
  </IonPage>
</template>
