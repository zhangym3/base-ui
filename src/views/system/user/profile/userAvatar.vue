<template>
  <div>
    <div class="user-info-head" @click="editAvatar">
      <img :src="options.img" title="点击上传头像" class="img-circle img-lg" />
    </div>
    <el-dialog :title="title" v-model="open" width="520px" append-to-body @close="closeDialog">
      <div class="avatar-uploader">
        <div class="avatar-preview">
          <img :src="options.img" alt="头像预览" />
        </div>
        <el-upload action="#" :http-request="requestUpload" :show-file-list="false" :before-upload="beforeUpload">
          <el-button type="primary">选择图片</el-button>
        </el-upload>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :disabled="!selectedFile" @click="uploadImg">提 交</el-button>
          <el-button @click="open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import store from '@/store'
import { uploadAvatar } from '@/api/system/user'

export default {
  data() {
    return {
      open: false,
      title: '修改头像',
      selectedFile: null,
      options: {
        img: store.getters.avatar,
        filename: 'avatar'
      }
    }
  },
  methods: {
    editAvatar() {
      this.open = true
    },
    requestUpload() {},
    beforeUpload(file) {
      if (file.type.indexOf('image/') === -1) {
        this.$modal.msgError('文件格式错误，请上传图片类型,如：JPG，PNG后缀的文件。')
        return false
      }
      this.selectedFile = file
      this.options.filename = file.name
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        this.options.img = reader.result
      }
      return false
    },
    uploadImg() {
      if (!this.selectedFile) {
        this.$modal.msgError('请选择头像图片')
        return
      }
      const formData = new FormData()
      formData.append('avatarfile', this.selectedFile, this.options.filename)
      uploadAvatar(formData).then(response => {
        this.open = false
        this.options.img = response.imgUrl
        store.commit('SET_AVATAR', this.options.img)
        this.$modal.msgSuccess('修改成功')
        this.selectedFile = null
      })
    },
    closeDialog() {
      this.options.img = store.getters.avatar
      this.selectedFile = null
    }
  }
}
</script>

<style scoped lang="scss">
.user-info-head {
  position: relative;
  display: inline-block;
  height: 120px;
}

.user-info-head:hover:after {
  content: '+';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  color: #eee;
  background: rgba(0, 0, 0, 0.5);
  font-size: 24px;
  font-style: normal;
  cursor: pointer;
  line-height: 110px;
  border-radius: 50%;
}

.avatar-uploader {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}

.avatar-preview {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid #dcdfe6;
  background: #f5f7fa;
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
