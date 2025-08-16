<template>
  <div class="project-manager">
    <div class="header">
      <h2>项目管理</h2>
      <button @click="showAddForm = true" class="btn btn-primary" :disabled="categories.length === 0">
        添加项目
      </button>
    </div>

    <div v-if="categories.length === 0" class="empty-state">
      <p>请先添加分类，然后才能创建项目</p>
    </div>

    <!-- 添加/编辑项目表单 -->
    <div v-if="showAddForm || editingProject" class="form-overlay">
      <div class="form-container">
        <h3>{{ editingProject ? '编辑项目' : '添加项目' }}</h3>
        <form @submit.prevent="submitProject">
          <div class="form-group">
            <label for="projectName">项目名称:</label>
            <input
              id="projectName"
              v-model="formData.name"
              type="text"
              required
              class="form-input"
            />
          </div>
          <div class="form-group">
            <label for="projectCategory">所属分类:</label>
            <select
              id="projectCategory"
              v-model="formData.categoryId"
              required
              class="form-select"
            >
              <option value="">请选择分类</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
          </div>
          <div class="form-group">
            <label for="projectDescription">描述:</label>
            <textarea
              id="projectDescription"
              v-model="formData.description"
              class="form-textarea"
            ></textarea>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">
              {{ editingProject ? '更新' : '添加' }}
            </button>
            <button type="button" @click="cancelForm" class="btn btn-secondary">
              取消
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- 按分类显示项目 -->
    <div class="projects-by-category">
      <div v-for="category in categories" :key="category.id" class="category-section">
        <h3 class="category-title">{{ category.name }}</h3>
        <div class="projects-grid">
          <div
            v-for="project in getProjectsByCategory(category.id)"
            :key="project.id"
            class="project-item"
          >
            <div class="project-info">
              <h4>{{ project.name }}</h4>
              <p v-if="project.description" class="description">{{ project.description }}</p>
              <span class="created-date">
                创建于: {{ formatDate(project.createdAt) }}
              </span>
            </div>
            <div class="project-actions">
              <button @click="editProject(project)" class="btn btn-small btn-outline">
                编辑
              </button>
              <button @click="deleteProject(project.id)" class="btn btn-small btn-danger">
                删除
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
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useTimeTrackerStore, type Project } from '../stores/timeTracker'

const store = useTimeTrackerStore()
const { categories, getProjectsByCategory } = store

const showAddForm = ref(false)
const editingProject = ref<Project | null>(null)

const formData = reactive({
  name: '',
  categoryId: '',
  description: ''
})

function resetForm() {
  formData.name = ''
  formData.categoryId = ''
  formData.description = ''
}

function editProject(project: Project) {
  editingProject.value = project
  formData.name = project.name
  formData.categoryId = project.categoryId
  formData.description = project.description || ''
  showAddForm.value = false
}

function submitProject() {
  if (editingProject.value) {
    store.updateProject(editingProject.value.id, {
      name: formData.name,
      categoryId: formData.categoryId,
      description: formData.description
    })
  } else {
    store.addProject(formData.name, formData.categoryId, formData.description)
  }
  cancelForm()
}

function cancelForm() {
  showAddForm.value = false
  editingProject.value = null
  resetForm()
}

function deleteProject(id: string) {
  if (confirm('确定要删除这个项目吗？这将同时删除该项目的所有时间记录。')) {
    store.deleteProject(id)
  }
}

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.project-manager {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.header h2 {
  margin: 0;
  color: #333;
}

.form-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.form-container {
  background: white;
  padding: 30px;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.form-container h3 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #333;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #555;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

.form-textarea {
  height: 80px;
  resize: vertical;
}

.form-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.category-section {
  margin-bottom: 40px;
}

.category-title {
  color: #333;
  border-bottom: 2px solid #007bff;
  padding-bottom: 10px;
  margin-bottom: 20px;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.project-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  background: #f9f9f9;
  transition: box-shadow 0.2s;
}

.project-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.project-info h4 {
  margin: 0 0 10px 0;
  color: #333;
}

.project-info .description {
  margin: 10px 0;
  color: #666;
  font-size: 14px;
  line-height: 1.4;
}

.created-date {
  font-size: 12px;
  color: #888;
}

.project-actions {
  margin-top: 15px;
  display: flex;
  gap: 10px;
}

.no-projects {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px;
  color: #666;
  font-style: italic;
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

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background: #545b62;
}

.btn-outline {
  background: transparent;
  color: #007bff;
  border: 1px solid #007bff;
}

.btn-outline:hover {
  background: #007bff;
  color: white;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-danger:hover {
  background: #c82333;
}

.btn-small {
  padding: 5px 10px;
  font-size: 12px;
}
</style>