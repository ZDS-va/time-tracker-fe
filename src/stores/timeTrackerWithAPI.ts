// 这是一个示例文件，展示如何将store与后端API集成
// 你可以参考这个文件来修改 timeTracker.ts

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { timeTrackerAPI } from '../api/timeTracker'
import type { CreateCategoryRequest, CreateProjectRequest } from '../api/timeTracker'

// 数据模型接口（与原文件相同）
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

export const useTimeTrackerStoreWithAPI = defineStore('timeTrackerWithAPI', () => {
  // 状态
  const categories = ref<Category[]>([])
  const projects = ref<Project[]>([])
  const timeRecords = ref<TimeRecord[]>([])
  const activeRecord = ref<TimeRecord | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 计算属性
  const getProjectsByCategory = computed(() => {
    return (categoryId: string) => {
      return projects.value.filter(project => project.categoryId === categoryId)
    }
  })

  const getCategoryById = computed(() => {
    return (id: string) => {
      return categories.value.find(category => category.id === id)
    }
  })

  const getProjectById = computed(() => {
    return (id: string) => {
      return projects.value.find(project => project.id === id)
    }
  })

  // 错误处理辅助函数
  const handleError = (err: Error | unknown, defaultMessage: string) => {
    console.error(err)
    error.value = err instanceof Error ? err.message : defaultMessage
    loading.value = false
  }

  // ==================== 初始化数据 ====================
  
  const loadInitialData = async () => {
    loading.value = true
    error.value = null
    
    try {
      // 并行加载所有数据
      const [categoriesData, projectsData, timeRecordsData] = await Promise.all([
        timeTrackerAPI.getCategories(),
        timeTrackerAPI.getProjects(),
        timeTrackerAPI.getTimeRecords()
      ])
      
      categories.value = categoriesData.map(cat => ({
        ...cat,
        createdAt: new Date(cat.createdAt)
      }))
      
      projects.value = projectsData.map(proj => ({
        ...proj,
        createdAt: new Date(proj.createdAt)
      }))
      
      timeRecords.value = timeRecordsData.map(record => ({
        ...record,
        startTime: new Date(record.startTime),
        endTime: record.endTime ? new Date(record.endTime) : undefined
      }))
      
      // 查找活跃的记录
      activeRecord.value = timeRecords.value.find(record => record.isActive) || null
      
    } catch (err) {
      handleError(err, '加载数据失败')
    } finally {
      loading.value = false
    }
  }

  // ==================== 分类管理 ====================
  
  const addCategory = async (name: string, description?: string) => {
    loading.value = true
    error.value = null
    
    try {
      const data: CreateCategoryRequest = { name, description }
      const newCategory = await timeTrackerAPI.createCategory(data)
      
      const category: Category = {
        ...newCategory,
        createdAt: new Date(newCategory.createdAt)
      }
      
      categories.value.push(category)
      return category
    } catch (err) {
      handleError(err, '添加分类失败')
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateCategory = async (id: string, updates: Partial<Omit<Category, 'id' | 'createdAt'>>) => {
    loading.value = true
    error.value = null
    
    try {
      const updatedCategory = await timeTrackerAPI.updateCategory(id, updates)
      
      const index = categories.value.findIndex(c => c.id === id)
      if (index !== -1) {
        categories.value[index] = {
          ...updatedCategory,
          createdAt: new Date(updatedCategory.createdAt)
        }
      }
    } catch (err) {
      handleError(err, '更新分类失败')
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteCategory = async (id: string) => {
    loading.value = true
    error.value = null
    
    try {
      await timeTrackerAPI.deleteCategory(id)
      
      // 删除相关项目
      const projectsToDelete = projects.value.filter(p => p.categoryId === id)
      for (const project of projectsToDelete) {
        await deleteProject(project.id)
      }
      
      // 删除分类
      categories.value = categories.value.filter(c => c.id !== id)
    } catch (err) {
      handleError(err, '删除分类失败')
      throw err
    } finally {
      loading.value = false
    }
  }

  // ==================== 项目管理 ====================
  
  const addProject = async (name: string, categoryId: string, description?: string) => {
    loading.value = true
    error.value = null
    
    try {
      const data: CreateProjectRequest = { name, categoryId, description }
      const newProject = await timeTrackerAPI.createProject(data)
      
      const project: Project = {
        ...newProject,
        createdAt: new Date(newProject.createdAt)
      }
      
      projects.value.push(project)
      return project
    } catch (err) {
      handleError(err, '添加项目失败')
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateProject = async (id: string, updates: Partial<Omit<Project, 'id' | 'createdAt'>>) => {
    loading.value = true
    error.value = null
    
    try {
      const updatedProject = await timeTrackerAPI.updateProject(id, updates)
      
      const index = projects.value.findIndex(p => p.id === id)
      if (index !== -1) {
        projects.value[index] = {
          ...updatedProject,
          createdAt: new Date(updatedProject.createdAt)
        }
      }
    } catch (err) {
      handleError(err, '更新项目失败')
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteProject = async (id: string) => {
    loading.value = true
    error.value = null
    
    try {
      await timeTrackerAPI.deleteProject(id)
      
      // 删除相关时间记录（如果需要的话）
      timeRecords.value = timeRecords.value.filter(r => r.projectId !== id)
      
      // 删除项目
      projects.value = projects.value.filter(p => p.id !== id)
    } catch (err) {
      handleError(err, '删除项目失败')
      throw err
    } finally {
      loading.value = false
    }
  }

  // ==================== 时间追踪 ====================
  
  const startTimer = async (projectId: string) => {
    loading.value = true
    error.value = null
    
    try {
      // 如果有活跃的计时器，先停止它
      if (activeRecord.value) {
        await stopTimer()
      }

      const startTime = new Date()
      const response = await timeTrackerAPI.startTimer({
        projectId,
        startTime: startTime.toISOString()
      })
      
      const record: TimeRecord = {
        ...response,
        startTime: new Date(response.startTime),
        endTime: response.endTime ? new Date(response.endTime) : undefined
      }
      
      timeRecords.value.push(record)
      activeRecord.value = record
      
      return record
    } catch (err) {
      handleError(err, '开始计时失败')
      throw err
    } finally {
      loading.value = false
    }
  }

  const stopTimer = async () => {
    if (!activeRecord.value) return
    
    loading.value = true
    error.value = null
    
    try {
      const endTime = new Date()
      const recordToStop = activeRecord.value
      
      await timeTrackerAPI.stopTimer(recordToStop.id, {
        endTime: endTime.toISOString()
      })
      
      // 更新本地记录
      recordToStop.endTime = endTime
      recordToStop.isActive = false
      activeRecord.value = null
      
    } catch (err) {
      handleError(err, '停止计时失败')
      throw err
    } finally {
      loading.value = false
    }
  }

  // 清除错误
  const clearError = () => {
    error.value = null
  }

  return {
    // 状态
    categories,
    projects,
    timeRecords,
    activeRecord,
    loading,
    error,
    
    // 计算属性
    getProjectsByCategory,
    getCategoryById,
    getProjectById,
    
    // 方法
    loadInitialData,
    addCategory,
    updateCategory,
    deleteCategory,
    addProject,
    updateProject,
    deleteProject,
    startTimer,
    stopTimer,
    clearError
  }
})