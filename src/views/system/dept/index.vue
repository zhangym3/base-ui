<template>
  <div class="app-container">
    <el-form class="query-form" :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch">
      <el-form-item label="部门名称" prop="deptName">
        <el-input
          v-model="queryParams.deptName"
          placeholder="请输入部门名称"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="部门状态" clearable>
          <el-option
            v-for="dict in dict.type.sys_normal_disable"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" size="small" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" size="small" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          size="small"
          @click="handleAdd"
          v-hasPermi="['system:dept:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="info"
          plain
          icon="Sort"
          size="small"
          @click="toggleExpandAll"
        >展开/折叠</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"
              :columns="columns"></right-toolbar>
    </el-row>

    <el-table
      v-if="refreshTable"
      v-loading="loading"
      :data="deptList"
      row-key="deptId"
      :default-expand-all="isExpandAll"
      :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
      border
    >
      <el-table-column v-if="columns.deptName.visible" prop="deptName" label="部门名称" min-width="260" show-overflow-tooltip></el-table-column>
      <el-table-column prop="leader" label="负责人" min-width="140" show-overflow-tooltip></el-table-column>
      <el-table-column prop="phone" label="联系电话" width="130" show-overflow-tooltip></el-table-column>
      <el-table-column v-if="columns.orderNum.visible" prop="orderNum" label="排序" width="90" align="center"></el-table-column>
      <el-table-column v-if="columns.status.visible" prop="status" label="状态" width="100" align="center">
        <template #default="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column v-if="columns.createTime.visible" label="创建时间" align="center" prop="createTime" width="170">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="180" fixed="right" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            size="small"
            link
            icon="Edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['system:dept:edit']"
          >修改</el-button>
          <el-button
            size="small"
            link
            icon="Plus"
            @click="handleAdd(scope.row)"
            v-hasPermi="['system:dept:add']"
          >新增</el-button>
          <el-button
            v-if="scope.row.parentId != 0"
            size="small"
            link
            icon="Delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['system:dept:remove']"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加或修改部门对话框 -->
    <el-dialog :title="title" v-model="open" width="760px" append-to-body class="dept-edit-dialog">
      <el-form ref="form" :model="form" :rules="rules" label-width="92px" class="dept-form">
        <el-row>
          <el-col :span="24" v-if="form.parentId !== 0">
            <el-form-item label="上级部门" prop="parentId">
              <treeselect v-model="form.parentId" :options="deptOptions" :normalizer="normalizer" placeholder="选择上级部门" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="14">
            <el-form-item label="部门名称" prop="deptName">
              <el-input v-model="form.deptName" placeholder="请输入部门名称" />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="显示排序" prop="orderNum">
              <el-input-number v-model="form.orderNum" controls-position="right" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="14">
            <el-form-item label="负责人" prop="leader">
              <el-input v-model="leaderDisplayName" readonly placeholder="请选择负责人">
                <template #append><el-button icon="User" @click="openLeaderSelector">选择</el-button></template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入联系电话" maxlength="11" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="14">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="form.email" placeholder="请输入邮箱" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="部门状态">
              <el-radio-group v-model="form.status">
                <el-radio
                  v-for="dict in dict.type.sys_normal_disable"
                  :key="dict.value"
                  :label="dict.value"
                >{{dict.label}}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer><div class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div></template>
    </el-dialog>

    <el-dialog title="选择部门负责人" v-model="leaderSelectorOpen" width="900px" top="6vh" append-to-body class="leader-select-dialog">
      <el-form class="query-form" ref="leaderQueryForm" :model="leaderQueryParams" size="small" :inline="true">
        <el-form-item label="账号" prop="userName">
          <el-input v-model="leaderQueryParams.userName" clearable placeholder="请输入账号" @keyup.enter="handleLeaderQuery" />
        </el-form-item>
        <el-form-item label="姓名" prop="nickName">
          <el-input v-model="leaderQueryParams.nickName" clearable placeholder="请输入姓名" @keyup.enter="handleLeaderQuery" />
        </el-form-item>
        <el-form-item label="手机号" prop="phonenumber">
          <el-input v-model="leaderQueryParams.phonenumber" clearable placeholder="请输入手机号" @keyup.enter="handleLeaderQuery" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" size="small" @click="handleLeaderQuery">搜索</el-button>
          <el-button icon="Refresh" size="small" @click="resetLeaderQuery">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table
        ref="leaderTable"
        v-loading="leaderLoading"
        :data="leaderUserList"
        height="340px"
        highlight-current-row
        @row-click="selectLeaderRow"
        @current-change="handleLeaderCurrentChange"
      >
        <el-table-column width="50" align="center">
          <template #default="scope">
            <el-radio :label="scope.row.userName" v-model="leaderSelectedUserName">&nbsp;</el-radio>
          </template>
        </el-table-column>
        <el-table-column label="账号" prop="userName" min-width="140" show-overflow-tooltip />
        <el-table-column label="姓名" prop="nickName" min-width="140" show-overflow-tooltip />
        <el-table-column label="部门" prop="dept.deptName" min-width="160" show-overflow-tooltip />
        <el-table-column label="手机号" prop="phonenumber" width="130" show-overflow-tooltip />
        <el-table-column label="状态" prop="status" width="90" align="center">
          <template #default="scope">
            <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status" />
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="leaderTotal > 0"
        :total="leaderTotal"
        v-model:page="leaderQueryParams.pageNum"
        v-model:limit="leaderQueryParams.pageSize"
        @pagination="getLeaderUserList"
      />
      <template #footer><div class="dialog-footer">
        <el-button type="primary" @click="confirmLeader">确 定</el-button>
        <el-button @click="clearLeader">清 空</el-button>
        <el-button @click="leaderSelectorOpen = false">取 消</el-button>
      </div></template>
    </el-dialog>
  </div>
</template>

<script>
import { listDept, getDept, delDept, addDept, updateDept, listDeptExcludeChild } from "@/api/system/dept"
import { listUser } from "@/api/system/user"
import Treeselect from "@/components/Treeselect"

export default {
  name: "Dept",
  dicts: ['sys_normal_disable'],
  components: { Treeselect },
  data() {
    return {
      columns: {
        deptName: { label: '部门名称', visible: true },
        orderNum: { label: '排序', visible: true },
        status: { label: '状态', visible: true },
        createTime: { label: '创建时间', visible: true }
      },

      // 遮罩层
      loading: true,
      // 显示搜索条件
      showSearch: true,
      // 表格树数据
      deptList: [],
      // 部门树选项
      deptOptions: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 是否展开，默认全部展开
      isExpandAll: true,
      // 重新渲染表格状态
      refreshTable: true,
      // 负责人选择
      leaderSelectorOpen: false,
      leaderLoading: false,
      leaderUserList: [],
      leaderTotal: 0,
      leaderSelectedUser: undefined,
      leaderSelectedUserName: undefined,
      leaderDisplayName: "",
      leaderQueryParams: {
        pageNum: 1,
        pageSize: 10,
        userName: undefined,
        nickName: undefined,
        phonenumber: undefined,
        status: "0"
      },
      // 查询参数
      queryParams: {
        deptName: undefined,
        status: undefined
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        parentId: [
          { required: true, message: "上级部门不能为空", trigger: "blur" }
        ],
        deptName: [
          { required: true, message: "部门名称不能为空", trigger: "blur" }
        ],
        orderNum: [
          { required: true, message: "显示排序不能为空", trigger: "blur" }
        ],
        email: [
          {
            type: "email",
            message: "请输入正确的邮箱地址",
            trigger: ["blur", "change"]
          }
        ],
        phone: [
          {
            pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
            message: "请输入正确的手机号码",
            trigger: "blur"
          }
        ]
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
    /** 查询部门列表 */
    getList() {
      this.loading = true
      listDept(this.queryParams).then(response => {
        this.deptList = this.handleTree(response.data, "deptId")
        this.loading = false
      })
    },
    /** 转换部门数据结构 */
    normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children
      }
      return {
        id: node.deptId,
        label: node.deptName,
        children: node.children
      }
    },
    formatLeaderOption(user) {
      if (!user) {
        return ""
      }
      const name = user.nickName || user.userName
      return name + "（" + user.userName + "）"
    },
    refreshLeaderDisplay() {
      if (!this.form || !this.form.leader) {
        this.leaderDisplayName = ""
        return
      }
      if (this.leaderSelectedUser && this.leaderSelectedUser.userName === this.form.leader) {
        this.leaderDisplayName = this.formatLeaderOption(this.leaderSelectedUser)
      } else {
        this.leaderDisplayName = this.form.leader
      }
    },
    openLeaderSelector() {
      this.leaderSelectorOpen = true
      this.leaderSelectedUserName = this.form.leader
      this.leaderSelectedUser = undefined
      this.getLeaderUserList()
    },
    getLeaderUserList() {
      this.leaderLoading = true
      listUser(this.leaderQueryParams).then(response => {
        this.leaderUserList = response.rows || []
        this.leaderTotal = response.total || 0
        const current = this.leaderUserList.find(item => item.userName === this.leaderSelectedUserName)
        if (current) {
          this.leaderSelectedUser = current
          this.$nextTick(() => {
            this.$refs.leaderTable && this.$refs.leaderTable.setCurrentRow(current)
          })
        }
      }).finally(() => {
        this.leaderLoading = false
      })
    },
    handleLeaderQuery() {
      this.leaderQueryParams.pageNum = 1
      this.getLeaderUserList()
    },
    resetLeaderQuery() {
      this.resetForm("leaderQueryForm")
      this.leaderQueryParams.status = "0"
      this.handleLeaderQuery()
    },
    selectLeaderRow(row) {
      this.leaderSelectedUser = row
      this.leaderSelectedUserName = row ? row.userName : undefined
      this.$refs.leaderTable && this.$refs.leaderTable.setCurrentRow(row)
    },
    handleLeaderCurrentChange(row) {
      if (!row) {
        return
      }
      this.leaderSelectedUser = row
      this.leaderSelectedUserName = row.userName
    },
    confirmLeader() {
      if (!this.leaderSelectedUser) {
        this.$modal.msgError("请选择负责人")
        return
      }
      this.form.leader = this.leaderSelectedUser.userName
      this.leaderDisplayName = this.formatLeaderOption(this.leaderSelectedUser)
      this.leaderSelectorOpen = false
    },
    clearLeader() {
      this.form.leader = undefined
      this.leaderSelectedUser = undefined
      this.leaderSelectedUserName = undefined
      this.leaderDisplayName = ""
      this.leaderSelectorOpen = false
    },
    // 取消按钮
    cancel() {
      this.open = false
      this.reset()
    },
    // 表单重置
    reset() {
      this.form = {
        deptId: undefined,
        parentId: undefined,
        deptName: undefined,
        orderNum: undefined,
        leader: undefined,
        phone: undefined,
        email: undefined,
        status: "0"
      }
      this.leaderSelectedUser = undefined
      this.leaderSelectedUserName = undefined
      this.leaderDisplayName = ""
      this.resetForm("form")
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.getList()
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm")
      this.handleQuery()
    },
    /** 新增按钮操作 */
    handleAdd(row) {
      this.reset()
      if (row != undefined) {
        this.form.parentId = row.deptId
      }
      this.open = true
      this.title = "添加部门"
      listDept().then(response => {
        this.deptOptions = this.handleTree(response.data, "deptId")
      })
    },
    /** 展开/折叠操作 */
    toggleExpandAll() {
      this.refreshTable = false
      this.isExpandAll = !this.isExpandAll
      this.$nextTick(() => {
        this.refreshTable = true
      })
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset()
      getDept(row.deptId).then(response => {
        this.form = response.data
        this.leaderSelectedUser = undefined
        this.leaderSelectedUserName = this.form.leader
        this.refreshLeaderDisplay()
        this.open = true
        this.title = "修改部门"
        listDeptExcludeChild(row.deptId).then(response => {
          this.deptOptions = this.handleTree(response.data, "deptId")
          if (this.deptOptions.length == 0) {
            const noResultsOptions = { deptId: this.form.parentId, deptName: this.form.parentName, children: [] }
            this.deptOptions.push(noResultsOptions)
          }
        })
      })
    },
    /** 提交按钮 */
    submitForm: function() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.deptId != undefined) {
            updateDept(this.form).then(response => {
              this.$modal.msgSuccess("修改成功")
              this.open = false
              this.getList()
            })
          } else {
            addDept(this.form).then(response => {
              this.$modal.msgSuccess("新增成功")
              this.open = false
              this.getList()
            })
          }
        }
      })
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      this.$modal.confirm('是否确认删除名称为"' + row.deptName + '"的数据项？').then(function() {
        return delDept(row.deptId)
      }).then(() => {
        this.getList()
        this.$modal.msgSuccess("删除成功")
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.dept-edit-dialog :deep(.el-dialog__body),
.leader-select-dialog :deep(.el-dialog__body) {
  padding: 16px 20px 10px;
}

.dept-edit-dialog :deep(.el-dialog__footer),
.leader-select-dialog :deep(.el-dialog__footer) {
  padding: 10px 20px 16px;
  border-top: 1px solid #ebeef5;
}

.dept-form :deep(.el-form-item) {
  margin-bottom: 18px;
}

.dept-form :deep(.el-input-group__append) {
  padding: 0 12px;
}

.leader-select-dialog :deep(.pagination-container) {
  margin-top: 10px;
  padding: 0;
}

.leader-select-dialog :deep(.el-table) {
  margin-top: 4px;
}
</style>
