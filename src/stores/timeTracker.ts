import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { API_BASE_URL } from '../api/config'

export interface Category {
  id: string
  name: string
  description?: string
  createdAt: Date
}

export interface Project {
  id: string
  name: string
  description?: string
  categoryId: string
  createdAt: Date
}

export interface TimeRecord {
  id: string
  projectId: string
  startTime: Date
  endTime?: Date
  isActive: boolean
}

export const useTimeTrackerStore = defineStore('timeTracker', () => {
  // State
  const categories = ref<Category[]>([])
  const projects = ref<Project[]>([])
  const timeRecords = ref<TimeRecord[]>([])
  const activeRecord = ref<TimeRecord | null>(null)

  // Getters
  const getProjectsByCategory = computed(() => {
    return (categoryId: string) => projects.value.filter(p => p.categoryId === categoryId)
  })

  const getCategoryById = computed(() => {
    return (id: string) => categories.value.find(c => c.id === id)
  })

  const getProjectById = computed(() => {
    return (id: string) => projects.value.find(p => p.id === id)
  })

  // Category Actions
  async function addCategory(name: string, description?: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, description })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      const category: Category = {
        id: data.id || Date.now().toString(),
        name: data.name,
        description: data.description,
        createdAt: data.created_at ? new Date(data.created_at) : new Date()
      }
      
      categories.value.push(category)
      console.log('Category added successfully:', category)
      return category
    } catch (error) {
      console.error('Failed to add category:', error)
      throw error
    }
  }

  function updateCategory(id: string, updates: Partial<Omit<Category, 'id' | 'createdAt'>>) {
    const index = categories.value.findIndex(c => c.id === id)
    if (index !== -1) {
      categories.value[index] = { ...categories.value[index], ...updates }
    }
  }

  function deleteCategory(id: string) {
    // 删除category时，也删除相关的projects和time records
    const projectsToDelete = projects.value.filter(p => p.categoryId === id)
    projectsToDelete.forEach(project => {
      deleteProject(project.id)
    })
    categories.value = categories.value.filter(c => c.id !== id)
  }

  // Project Actions
  function addProject(name: string, categoryId: string, description?: string) {
    const project: Project = {
      id: Date.now().toString(),
      name,
      description,
      categoryId,
      createdAt: new Date()
    }
    projects.value.push(project)
    return project
  }

  function updateProject(id: string, updates: Partial<Omit<Project, 'id' | 'createdAt'>>) {
    const index = projects.value.findIndex(p => p.id === id)
    if (index !== -1) {
      projects.value[index] = { ...projects.value[index], ...updates }
    }
  }

  function deleteProject(id: string) {
    // 删除project时，也删除相关的time records
    timeRecords.value = timeRecords.value.filter(r => r.projectId !== id)
    if (activeRecord.value?.projectId === id) {
      activeRecord.value = null
    }
    projects.value = projects.value.filter(p => p.id !== id)
  }

  // Time Tracking Actions
  function startTimer(projectId: string) {
    // 如果有活跃的计时器，先停止它
    if (activeRecord.value) {
      stopTimer()
    }

    const record: TimeRecord = {
      id: Date.now().toString(),
      projectId,
      startTime: new Date(),
      isActive: true
    }
    
    timeRecords.value.push(record)
    activeRecord.value = record
    
    // 这里可以发送到后端
    console.log('Timer started for project:', projectId, 'at:', record.startTime)
    
    return record
  }

  function stopTimer() {
    if (activeRecord.value) {
      const endTime = new Date()
      activeRecord.value.endTime = endTime
      activeRecord.value.isActive = false
      
      // 这里可以发送到后端
      console.log('Timer stopped for project:', activeRecord.value.projectId, 'at:', endTime)
      
      activeRecord.value = null
    }
  }

  function getActiveProject() {
    if (activeRecord.value) {
      return getProjectById.value(activeRecord.value.projectId)
    }
    return null
  }

  return {
    // State
    categories,
    projects,
    timeRecords,
    activeRecord,
    
    // Getters
    getProjectsByCategory,
    getCategoryById,
    getProjectById,
    
    // Actions
    addCategory,
    updateCategory,
    deleteCategory,
    addProject,
    updateProject,
    deleteProject,
    startTimer,
    stopTimer,
    getActiveProject
  }
})