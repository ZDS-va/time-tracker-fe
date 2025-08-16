<template>
  <div class="time-tracker">
    <div class="header">
      <h2>时间追踪</h2>
    </div>

    <!-- 当前活跃的计时器 -->
    <div v-if="activeRecord" class="active-timer">
      <div class="timer-info">
        <h3>正在进行</h3>
        <div class="project-details">
          <span class="project-name">{{ getActiveProject()?.name }}</span>
          <span class="category-name">
            ({{ getCategoryById(getActiveProject()?.categoryId || '')?.name }})
          </span>
        </div>
        <div class="timer-display">
          <span class="time">{{ formatElapsedTime(activeRecord.startTime) }}</span>
        </div>
        <div class="start-time">
          开始时间: {{ formatDateTime(activeRecord.startTime) }}
        </div>
      </div>
      <div class="timer-actions">
        <button @click="stopTimer" class="btn btn-danger btn-large">
          停止计时
        </button>
      </div>
    </div>

    <!-- 项目列表 -->
    <div class="projects-section">
      <h3>选择项目开始计时</h3>
      
      <div v-if="categories.length === 0" class="empty-state">
        <p>请先添加分类和项目</p>
      </div>

      <div v-else class="categories-list">
        <div v-for="category in categories" :key="category.id" class="category-group">
          <h4 class="category-header">{{ category.name }}</h4>
          <div class="projects-in-category">
            <div
              v-for="project in getProjectsByCategory(category.id)"
              :key="project.id"
              class="project-card"
              :class="{ disabled: activeRecord && activeRecord.projectId === project.id }"
            >
              <div class="project-info">
                <h5>{{ project.name }}</h5>
                <p v-if="project.description" class="description">{{ project.description }}</p>
              </div>
              <div class="project-actions">
                <button
                  @click="startTimer(project.id)"
                  :disabled="activeRecord !== null"
                  class="btn btn-primary"
                >
                  {{ activeRecord && activeRecord.projectId === project.id ? '进行中' : '开始计时' }}
                </button>
              </div>
            </div>
            <div v-if="getProjectsByCategory(category.id).length === 0" class="no-projects">
              <p>该分类下暂无项目</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 最近的时间记录 -->
    <div class="recent-records">
      <h3>最近记录</h3>
      <div v-if="recentRecords.length === 0" class="empty-state">
        <p>暂无时间记录</p>
      </div>
      <div v-else class="records-list">
        <div v-for="record in recentRecords" :key="record.id" class="record-item">
          <div class="record-info">
            <span class="project-name">{{ getProjectById(record.projectId)?.name }}</span>
            <span class="category-name">
              ({{ getCategoryById(getProjectById(record.projectId)?.categoryId || '')?.name }})
            </span>
            <div class="time-info">
              <span class="start-time">{{ formatDateTime(record.startTime) }}</span>
              <span v-if="record.endTime" class="end-time"> - {{ formatDateTime(record.endTime) }}</span>
              <span v-if="record.endTime" class="duration">
                ({{ formatDuration(record.startTime, record.endTime) }})
              </span>
              <span v-else class="ongoing">进行中...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useTimeTrackerStore } from '../stores/timeTracker'

const store = useTimeTrackerStore()
const { categories, activeRecord, getProjectsByCategory, getCategoryById, getProjectById } = store

const currentTime = ref(new Date())
let timeInterval: ReturnType<typeof setInterval> | null = null

// 计算最近的时间记录（最多显示10条）
const recentRecords = computed(() => {
  return [...store.timeRecords]
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
    .slice(0, 10)
})

function startTimer(projectId: string) {
  store.startTimer(projectId)
}

function stopTimer() {
  store.stopTimer()
}

function getActiveProject() {
  return store.getActiveProject()
}

function formatElapsedTime(startTime: Date) {
  const elapsed = currentTime.value.getTime() - new Date(startTime).getTime()
  const hours = Math.floor(elapsed / (1000 * 60 * 60))
  const minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((elapsed % (1000 * 60)) / 1000)
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

function formatDateTime(date: Date) {
  const d = new Date(date)
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

function formatDuration(startTime: Date, endTime: Date) {
  const duration = new Date(endTime).getTime() - new Date(startTime).getTime()
  const hours = Math.floor(duration / (1000 * 60 * 60))
  const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
  
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  } else {
    return `${minutes}分钟`
  }
}

// 每秒更新当前时间，用于显示计时器
onMounted(() => {
  timeInterval = setInterval(() => {
    currentTime.value = new Date()
  }, 1000)
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
})
</script>

<style scoped>
.time-tracker {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  margin-bottom: 30px;
}

.header h2 {
  margin: 0;
  color: #333;
}

.active-timer {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 30px;
  border-radius: 12px;
  margin-bottom: 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.timer-info h3 {
  margin: 0 0 10px 0;
  font-size: 18px;
  opacity: 0.9;
}

.project-details {
  margin-bottom: 15px;
}

.project-name {
  font-size: 24px;
  font-weight: bold;
  margin-right: 10px;
}

.category-name {
  font-size: 16px;
  opacity: 0.8;
}

.timer-display {
  margin-bottom: 10px;
}

.timer-display .time {
  font-size: 36px;
  font-weight: bold;
  font-family: 'Courier New', monospace;
}

.start-time {
  font-size: 14px;
  opacity: 0.8;
}

.projects-section {
  margin-bottom: 40px;
}

.projects-section h3 {
  color: #333;
  margin-bottom: 20px;
}

.category-group {
  margin-bottom: 30px;
}

.category-header {
  color: #555;
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 10px;
  margin-bottom: 15px;
}

.projects-in-category {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 15px;
}

.project-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  background: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s;
}

.project-card:hover:not(.disabled) {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-color: #007bff;
}

.project-card.disabled {
  opacity: 0.6;
  background: #f8f9fa;
}

.project-info h5 {
  margin: 0 0 5px 0;
  color: #333;
}

.project-info .description {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.no-projects {
  grid-column: 1 / -1;
  text-align: center;
  padding: 20px;
  color: #666;
  font-style: italic;
}

.recent-records h3 {
  color: #333;
  margin-bottom: 20px;
}

.records-list {
  display: grid;
  gap: 10px;
}

.record-item {
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 15px;
  background: #f9f9f9;
}

.record-info .project-name {
  font-weight: 500;
  color: #333;
  margin-right: 10px;
}

.record-info .category-name {
  color: #666;
  font-size: 14px;
}

.time-info {
  margin-top: 5px;
  font-size: 14px;
  color: #666;
}

.duration {
  font-weight: 500;
  color: #007bff;
}

.ongoing {
  color: #28a745;
  font-weight: 500;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}

/* Button Styles */
.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #007bff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #0056b3;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-danger:hover {
  background: #c82333;
}

.btn-large {
  padding: 15px 30px;
  font-size: 16px;
}
</style>