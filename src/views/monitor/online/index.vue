<template>
  <div class="app-container">
    <el-form
      v-show="showSearch"
      ref="queryForm"
      class="query-form"
      :model="queryParams"
      size="small"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="登录地址" prop="ipaddr">
        <el-input
          v-model="queryParams.ipaddr"
          placeholder="请输入 IP 地址"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="用户名称" prop="userName">
        <el-input
          v-model="queryParams.userName"
          placeholder="请输入用户名称"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" size="small" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" size="small" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="CircleClose"
          size="small"
          :disabled="selectedUsers.length === 0"
          v-hasPermi="['monitor:online:batchLogout']"
          @click="handleBatchForceLogout"
        >批量强退</el-button>
      </el-col>
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      />
    </el-row>

    <el-table
      v-loading="loading"
      :data="pagedOnlineUsers"
      row-key="tokenId"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" type="index" width="70" align="center" :index="resolveRowIndex" />
      <el-table-column v-if="columns.userName.visible" label="用户名称" prop="userName" min-width="130" show-overflow-tooltip />
      <el-table-column v-if="columns.ipaddr.visible" label="登录地址" prop="ipaddr" min-width="140" show-overflow-tooltip />
      <el-table-column v-if="columns.loginTime.visible" label="登录时间" prop="loginTime" width="180" align="center">
        <template #default="scope">
          <span>{{ parseTime(scope.row.loginTime) || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column v-if="columns.tokenId.visible" label="会话编号" prop="tokenId" min-width="240" show-overflow-tooltip />
      <el-table-column label="操作" align="center" width="100" fixed="right" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            size="small"
            link
            type="danger"
            icon="CircleClose"
            v-hasPermi="['monitor:online:forceLogout']"
            @click="handleForceLogout(scope.row)"
          >强退</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="pageNum"
      v-model:limit="pageSize"
    />
  </div>
</template>

<script>
import { forceLogout, listOnlineUsers } from '@/api/monitor/online'

export default {
  name: 'Online',
  data() {
    return {
      loading: false,
      showSearch: true,
      onlineUsers: [],
      selectedUsers: [],
      pageNum: 1,
      pageSize: 10,
      queryParams: {
        ipaddr: undefined,
        userName: undefined
      },
      columns: {
        userName: { label: '用户名称', visible: true },
        ipaddr: { label: '登录地址', visible: true },
        loginTime: { label: '登录时间', visible: true },
        tokenId: { label: '会话编号', visible: true }
      }
    }
  },
  computed: {
    total() {
      return this.onlineUsers.length
    },
    pagedOnlineUsers() {
      const start = (this.pageNum - 1) * this.pageSize
      return this.onlineUsers.slice(start, start + this.pageSize)
    }
  },
  created() {
    this.getList()
  },
  methods: {
    getList() {
      this.loading = true
      return listOnlineUsers(this.queryParams).then(response => {
        this.onlineUsers = Array.isArray(response.rows) ? response.rows : []
        const maxPage = Math.max(1, Math.ceil(this.onlineUsers.length / this.pageSize))
        this.pageNum = Math.min(this.pageNum, maxPage)
        this.selectedUsers = []
      }).finally(() => {
        this.loading = false
      })
    },
    handleQuery() {
      this.pageNum = 1
      this.getList()
    },
    resetQuery() {
      this.resetForm('queryForm')
      this.handleQuery()
    },
    handleSelectionChange(selection) {
      this.selectedUsers = selection
    },
    resolveRowIndex(index) {
      return (this.pageNum - 1) * this.pageSize + index + 1
    },
    handleForceLogout(row) {
      this.$modal.confirm(`是否确认强退用户“${row.userName}”？`).then(() => {
        return forceLogout(row.tokenId)
      }).then(() => {
        this.$modal.msgSuccess('强退成功')
        this.getList()
      }).catch(() => {})
    },
    handleBatchForceLogout() {
      const users = [...this.selectedUsers]
      this.$modal.confirm(`是否确认强退选中的 ${users.length} 个在线会话？`).then(() => {
        return Promise.all(users.map(user => forceLogout(user.tokenId)))
      }).then(() => {
        this.$modal.msgSuccess('批量强退成功')
        this.getList()
      }).catch(() => {})
    }
  }
}
</script>
