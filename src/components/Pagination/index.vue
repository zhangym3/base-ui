<template>
  <div :class="{'hidden':hidden}" class="pagination-container">
    <el-pagination
      class="base-pagination"
      :background="background"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :layout="layout"
      :page-sizes="pageSizes"
      :pager-count="pagerCount"
      :total="total"
      v-bind="$attrs"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script>
import { scrollTo } from '@/utils/scroll-to'

export default {
  name: 'Pagination',
  props: {
    total: {
      required: true,
      type: Number
    },
    page: {
      type: Number,
      default: 1
    },
    limit: {
      type: Number,
      default: 20
    },
    pageSizes: {
      type: Array,
      default() {
        return [10, 20, 30, 50]
      }
    },
    // 移动端页码按钮的数量端默认值5
    pagerCount: {
      type: Number,
      default: document.body.clientWidth < 992 ? 5 : 7
    },
    layout: {
      type: String,
      default: 'total, sizes, prev, pager, next, jumper'
    },
    background: {
      type: Boolean,
      default: true
    },
    autoScroll: {
      type: Boolean,
      default: true
    },
    hidden: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
    }
  },
  computed: {
    currentPage: {
      get() {
        return this.page
      },
      set(val) {
        this.$emit('update:page', val)
      }
    },
    pageSize: {
      get() {
        return this.limit
      },
      set(val) {
        this.$emit('update:limit', val)
      }
    }
  },
  methods: {
    handleSizeChange(val) {
      if (this.currentPage * val > this.total) {
        this.currentPage = 1
      }
      this.$emit('pagination', { page: this.currentPage, limit: val })
      if (this.autoScroll) {
        scrollTo(0, 800)
      }
    },
    handleCurrentChange(val) {
      this.$emit('pagination', { page: val, limit: this.pageSize })
      if (this.autoScroll) {
        scrollTo(0, 800)
      }
    }
  }
}
</script>

<style>
.pagination-container {
  background: #fff;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.pagination-container .base-pagination {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0;
  color: #5f6b68;
  font-weight: 500;
  white-space: normal;
}

.pagination-container .base-pagination > * {
  float: none !important;
  margin: 0 !important;
  vertical-align: middle !important;
}

.pagination-container .base-pagination .el-pagination__total,
.pagination-container .base-pagination .el-pagination__sizes,
.pagination-container .base-pagination .el-pagination__jump,
.pagination-container .base-pagination .btn-prev,
.pagination-container .base-pagination .btn-next,
.pagination-container .base-pagination .el-pager {
  display: inline-flex !important;
  align-items: center !important;
  height: 32px;
  line-height: 32px;
}

.pagination-container .base-pagination .el-pagination__sizes .el-select,
.pagination-container .base-pagination .el-pagination__sizes .el-input,
.pagination-container .base-pagination .el-pagination__jump .el-input,
.pagination-container .base-pagination .el-pagination__jump .el-pagination__editor {
  display: inline-flex !important;
  align-items: center !important;
  height: 32px;
  margin: 0 !important;
}

.pagination-container .base-pagination .el-pagination__sizes .el-input {
  width: 112px;
}

.pagination-container .base-pagination .el-pagination__jump {
  gap: 8px;
}

.pagination-container .base-pagination .el-pagination__jump .el-input {
  width: 54px;
}

.pagination-container .base-pagination .el-input__inner,
.pagination-container .base-pagination .btn-prev,
.pagination-container .base-pagination .btn-next,
.pagination-container .base-pagination .el-pager li {
  height: 32px !important;
  line-height: 32px !important;
  box-sizing: border-box;
}

.pagination-container .base-pagination .el-pagination__sizes .el-input__inner,
.pagination-container .base-pagination .el-pagination__jump .el-input__inner {
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  border-radius: 4px;
}

.pagination-container .base-pagination .el-pagination__sizes .el-input__inner {
  padding-left: 14px !important;
  padding-right: 30px !important;
}

.pagination-container .base-pagination .el-pagination__jump .el-input__inner {
  padding-left: 0 !important;
  padding-right: 0 !important;
  text-align: center;
}

.pagination-container .base-pagination .el-input__suffix,
.pagination-container .base-pagination .el-input__suffix-inner {
  display: inline-flex !important;
  align-items: center !important;
  height: 100%;
}

.pagination-container .base-pagination .el-input__icon {
  line-height: 32px !important;
}

.pagination-container .base-pagination .btn-prev,
.pagination-container .base-pagination .btn-next {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 0 !important;
}

.pagination-container .base-pagination .btn-prev .el-icon,
.pagination-container .base-pagination .btn-next .el-icon {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 100%;
  height: 100%;
  margin: 0;
  line-height: 1 !important;
}

.pagination-container .base-pagination .el-pager {
  gap: 4px;
}

.pagination-container .base-pagination .el-pager li {
  min-width: 32px;
}

.pagination-container .base-pagination .el-pager li.active {
  box-shadow: none;
}

.pagination-container .base-pagination .btn-prev:hover,
.pagination-container .base-pagination .btn-next:hover,
.pagination-container .base-pagination .el-pager li:hover {
  box-shadow: none;
}

.pagination-container.hidden {
  display: none;
}
</style>
