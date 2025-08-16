<script setup lang="ts">
import { ref } from 'vue'
import CategoryManager from './components/CategoryManager.vue'
import ProjectManager from './components/ProjectManager.vue'
import TimeTracker from './components/TimeTracker.vue'

const activeTab = ref('tracker')

function setActiveTab(tab: string) {
  activeTab.value = tab
}
</script>

<template>
  <div id="app">
    <header class="app-header">
      <h1>时间追踪器</h1>
      <nav class="nav-tabs">
        <button 
          @click="setActiveTab('tracker')" 
          :class="{ active: activeTab === 'tracker' }"
          class="nav-tab"
        >
          时间追踪
        </button>
        <button 
          @click="setActiveTab('categories')" 
          :class="{ active: activeTab === 'categories' }"
          class="nav-tab"
        >
          分类管理
        </button>
        <button 
          @click="setActiveTab('projects')" 
          :class="{ active: activeTab === 'projects' }"
          class="nav-tab"
        >
          项目管理
        </button>
      </nav>
    </header>

    <main class="app-main">
      <TimeTracker v-if="activeTab === 'tracker'" />
      <CategoryManager v-if="activeTab === 'categories'" />
      <ProjectManager v-if="activeTab === 'projects'" />
    </main>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background-color: #f5f5f5;
  color: #333;
}

#app {
  min-height: 100vh;
}

.app-header {
  background: white;
  border-bottom: 1px solid #e0e0e0;
  padding: 0 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.app-header h1 {
  padding: 20px 0 10px 0;
  color: #333;
  font-size: 28px;
  font-weight: 600;
}

.nav-tabs {
  display: flex;
  gap: 0;
}

.nav-tab {
  padding: 15px 25px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  color: #666;
  border-bottom: 3px solid transparent;
  transition: all 0.2s;
}

.nav-tab:hover {
  color: #007bff;
  background: #f8f9fa;
}

.nav-tab.active {
  color: #007bff;
  border-bottom-color: #007bff;
  background: #f8f9fa;
}

.app-main {
  padding: 20px;
  min-height: calc(100vh - 120px);
}
</style>
