<template>
  <el-tree-select
    v-model="innerValue"
    :data="normalizedOptions"
    :props="treeProps"
    :placeholder="placeholder"
    :check-strictly="true"
    :render-after-expand="false"
    clearable
    filterable
    default-expand-all
    v-bind="$attrs"
  />
</template>

<script>
export default {
  name: 'Treeselect',
  inheritAttrs: false,
  props: {
    modelValue: {
      type: [String, Number, Array],
      default: undefined
    },
    options: {
      type: Array,
      default: () => []
    },
    normalizer: {
      type: Function,
      default: null
    },
    placeholder: {
      type: String,
      default: ''
    }
  },
  emits: ['update:modelValue', 'input'],
  computed: {
    innerValue: {
      get() {
        return this.modelValue
      },
      set(value) {
        this.$emit('update:modelValue', value)
        this.$emit('input', value)
      }
    },
    treeProps() {
      return {
        value: 'id',
        label: 'label',
        children: 'children',
        disabled: 'disabled'
      }
    },
    normalizedOptions() {
      return this.normalizeNodes(this.options)
    }
  },
  methods: {
    normalizeNodes(nodes) {
      return (nodes || []).map(node => {
        const normalized = this.normalizer ? this.normalizer({ ...node }) : {
          id: node.id !== undefined ? node.id : node.value,
          label: node.label,
          children: node.children
        }
        const result = {
          ...node,
          ...normalized
        }
        if (result.children && result.children.length) {
          result.children = this.normalizeNodes(result.children)
        } else {
          delete result.children
        }
        return result
      })
    }
  }
}
</script>
