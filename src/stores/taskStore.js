import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useTaskStore = defineStore('task', () => {
  const projects = ref([
    {
      proyek: 'Adhivasindo',
      avatars: [
        { id: 1, name: 'asep', image: 'https://i.pravatar.cc/40?img=1' },
        { id: 2, name: 'budi', image: 'https://i.pravatar.cc/40?img=2' },
        { id: 3, name: 'cici', image: 'https://i.pravatar.cc/40?img=3' },
      ],
      jobs: [
        {
          title: 'To do',
          tasks: [
            {
              id: 1,
              label: 'Feature',
              description: 'Research for a podcast and video website',
              date: '8 Aug',
              progress: 100,
              assignee: [
                'https://i.pravatar.cc/40?img=1',
                'https://i.pravatar.cc/40?img=3',
                'https://i.pravatar.cc/40?img=2',
              ],
            },
            {
              id: 2,
              label: 'Bug',
              description: 'Debug checkout process for the e-commerce website',
              date: '13 Aug',
              progress: 70,
              assignee: ['https://i.pravatar.cc/40?img=2'],
            },
          ],
        },
        {
          title: 'Doing',
          tasks: [
            {
              id: 3,
              coverImage: 'https://picsum.photos/400/300',
              label: 'Feature',
              description: 'Design wireframes for the landing page revamp',
              date: '12 Aug',
              attachment: 3,
              progresstask: '1/10',
              progress: 20,
              assignee: ['https://i.pravatar.cc/40?img=1'],
            },
            {
              id: 4,
              coverImage: 'https://picsum.photos/400/300',
              label: 'Undefined',
              description: 'Install and set up a marketing tool for team operations',
              date: '14 Aug',
              progress: 50,
              assignee: ['https://i.pravatar.cc/40?img=3'],
            },
          ],
        },
        {
          title: 'Review',
          tasks: [
            {
              id: 5,
              label: 'Issue',
              description: 'Create and refine logo designs for the UI brand',
              date: '15 Aug',
              progress: 80,
              assignee: ['https://i.pravatar.cc/40?img=2'],
            },
          ],
        },
        {
          title: 'Done',
          tasks: [
            {
              id: 6,
              label: 'Feature',
              description: 'Create the Email Page layout necessary components',
              date: '9 Aug',
              progress: 100,
              assignee: ['https://i.pravatar.cc/40?img=1'],
            },
          ],
        },
      ],
    },

    {
      proyek: 'tes',
      avatars: [{ name: 'asep', image: 'https://i.pravatar.cc/40?img=1' }],
      jobs: [
        {
          title: 'To do',
          tasks: [
            {
              id: 1,
              label: 'Feature',
              description: 'Research for a podcast and video website',
              date: '8 Aug',
              progress: 40,
              assignee: ['https://i.pravatar.cc/40?img=1'],
            },
          ],
        },
        {
          title: 'Doing',
          tasks: [
            {
              id: 3,
              label: 'Feature',
              description: 'Design wireframes for the landing page revamp',
              date: '12 Aug',
              progress: 20,
              assignee: ['https://i.pravatar.cc/40?img=1'],
            },
            {
              id: 4,
              label: 'Undefined',
              description: 'Install and set up a marketing tool for team operations',
              date: '14 Aug',
              progress: 50,
              assignee: ['https://i.pravatar.cc/40?img=3'],
            },
          ],
        },
        {
          title: 'Review',
          tasks: [],
        },
        {
          title: 'Done',
          tasks: [],
        },
      ],
    },
  ])

  const selectedProjectIndex = ref(0)

  const currentProject = computed(() => {
    if (projects.value.length > 0) {
      return projects.value[selectedProjectIndex.value]
    }
    return null
  })

  const selectProject = (index) => {
    selectedProjectIndex.value = index
  }

  const addTask = (projectIndex, colIndex, task) => {
    task.id = Date.now()
    projects.value[projectIndex].jobs[colIndex].tasks.push(task)
  }

  const moveTask = (
    fromProjectIndex,
    fromColIndex,
    fromTaskIndex,
    toProjectIndex,
    toColIndex,
    toTask,
  ) => {
    const [removed] = projects.value[fromProjectIndex].jobs[fromColIndex].tasks.splice(
      fromTaskIndex,
      1,
    )
    projects.value[toProjectIndex].jobs[toColIndex].tasks.splice(0, 0, removed)
  }

  return {
    projects,
    currentProject,
    selectProject,
    addTask,
    moveTask,
  }
})
