<template>
  <view class="u-upload-video">
    <!-- 上传按钮 -->
    <view class="u-upload-video__btn" v-if="!isUploading && files.length < limit" @tap="chooseVideo">
      <u-icon name="plus" class="u-upload-video__icon" size="40"></u-icon>
      <text class="u-upload-video__text">{{ buttonText }}</text>
    </view>

    <!-- 视频列表 -->
    <view class="u-upload-video__list" v-if="files.length > 0">
      <view class="u-upload-video__item" v-for="(file, index) in files" :key="index">
        <!-- 视频预览 -->
        <view class="u-upload-video__preview">
          <video
              :src="file.url"
              mode="aspectFill"
              controls
              show-center-play-btn
              :show-fullscreen-btn="true"
              :initial-time="0"
              :loop="false"
          ></video>
          <!-- 视频封面 -->
          <view class="u-upload-video__cover" v-if="file.coverPath">
            <image :src="file.coverPath" mode="aspectFill"></image>
            <u-icon name="play" size="30" color="#fff"></u-icon>
          </view>
        </view>

        <!-- 删除按钮 -->
        <view class="u-upload-video__delete" @tap.stop="removeVideo(index)">
          <u-icon name="close" size="20" color="#fff"></u-icon>
        </view>

        <!-- 上传进度 -->
        <view class="u-upload-video__progress" v-if="file.status === 'uploading'">
          <u-loading :show="file.status === 'uploading'" size="20" color="#2979ff"></u-loading>
          <text class="u-upload-video__progress-text">上传中 {{ file.progress }}%</text>
        </view>

        <!-- 状态图标 -->
        <view class="u-upload-video__status" v-if="file.status !== 'uploading'">
          <u-icon
              :name="file.status === 'success' ? 'success' : 'error'"
              size="24"
              :color="file.status === 'success' ? '#4cd964' : '#ff3b30'"
          ></u-icon>
        </view>
      </view>
    </view>

    <!-- 提示信息 -->
<!--    <view class="u-upload-video__tips" v-if="tips">{{ tips }}</view>-->

    <!-- 加载遮罩 -->
<!--    <u-loading-mask :show="isUploading" :message="'正在上传...'" z-index="999"></u-loading-mask>-->
  </view>
</template>

<script>
export default {
  name: 'upload-video',
  props: {
    // 最大上传数量
    limit: {
      type: Number,
      default: 9
    },
    // 视频最大时长（秒）
    maxDuration: {
      type: Number,
      default: 60
    },
    // 视频来源（album/camera）
    sourceType: {
      type: Array,
      default() {
        return ['album', 'camera']
      }
    },
    // 上传按钮文本
    buttonText: {
      type: String,
      default: '上传视频'
    },
    // 提示信息
    tips: {
      type: String,
      default: '支持mp4、mov等常见视频格式'
    },
    // 上传接口地址
    uploadUrl: {
      type: String,
      default: ''
    },
    // 上传参数
    uploadParams: {
      type: Object,
      default() {
        return {}
      }
    },
    // 是否自动上传
    autoUpload: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      // 已上传文件列表
      files: [],
      // 是否正在上传
      isUploading: false
    }
  },
  methods: {
    // 选择视频
    chooseVideo() {
      if (this.isUploading) {
        this.$u.toast('上传中，请稍后再试')
        return
      }

      const that = this

      uni.chooseVideo({
        sourceType: this.sourceType,
        maxDuration: this.maxDuration,
        camera: 'back',
        success(res) {
          // 添加到文件列表
          const videoFile = {
            id: that.generateId(),
            url: res.tempFilePath,
            name: res.tempFilePath.split('/').pop(),
            size: res.size,
            status: 'ready',
            progress: 0,
            // 生成视频封面
            coverPath: res.thumbTempFilePath
          }

          that.files.push(videoFile)
          that.$emit('change', that.files)

          // 如果设置了上传地址和自动上传，则自动上传
          if (that.uploadUrl && that.autoUpload) {
            that.uploadFile(videoFile, that.files.length - 1)
          }
        },
        fail(err) {
          // 取消选择不会触发fail
          if (err.errMsg !== 'chooseVideo:fail cancel') {
            that.$u.toast('选择视频失败')
            console.error('选择视频失败:', err)
          }
        }
      })
    },

    // 上传文件
    uploadFile(file, index) {
      const that = this
      that.isUploading = true
      that.files[index].status = 'uploading'

      // 触发上传开始事件
      that.$emit('before-upload', file)

      uni.uploadFile({
        url: that.uploadUrl,
        filePath: file.url,
        name: 'file',
        formData: {
          ...that.uploadParams,
          fileName: file.name,
          fileSize: file.size
        },
        success(res) {
          try {
            const data = JSON.parse(res.data)
            that.files[index].status = 'success'
            that.files[index].response = data

            // 触发上传成功事件
            that.$emit('success', data, file)
          } catch (e) {
            that.handleUploadError(index, '上传成功但解析返回数据失败')
          }
        },
        fail(err) {
          that.handleUploadError(index, '上传失败')
          console.error('上传失败:', err)
        },
        complete() {
          that.isUploading = false

          // 触发上传完成事件
          that.$emit('complete', that.files)
        },
        // 上传进度回调
        onProgressUpdate(res) {
          if (that.files[index]) {
            that.files[index].progress = res.progress
          }
        }
      })
    },

    // 处理上传错误
    handleUploadError(index, message) {
      this.files[index].status = 'error'
      this.$emit('error', message, this.files[index])
      this.$u.toast(message)
    },

    // 删除视频
    removeVideo(index) {
      // 弹出确认对话框
      this.$u.dialog.confirm({
        title: '提示',
        content: '确定要删除这个视频吗？',
        confirmText: '确定',
        cancelText: '取消'
      }).then(() => {
        const file = this.files[index]
        this.files.splice(index, 1)
        this.$emit('change', this.files)
        this.$emit('remove', file)
      }).catch(() => {
        // 取消删除
      })
    },

    // 获取文件名（不包含扩展名）
    getFileName(name) {
      const lastDotIndex = name.lastIndexOf('.')
      return lastDotIndex > -1 ? name.substring(0, lastDotIndex) : name
    },

    // 格式化文件大小
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B'

      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))

      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },

    // 生成唯一ID
    generateId() {
      return 'video_' + Date.now() + '_' + Math.floor(Math.random() * 10000)
    },

    // 清空所有文件
    clearFiles() {
      this.files = []
      this.$emit('change', this.files)
    },

    // 获取文件列表（供外部调用）
    getFiles() {
      return this.files
    },

    // 手动上传所有待上传文件
    uploadAllFiles() {
      if (this.isUploading) {
        this.$u.toast('上传中，请稍后再试')
        return false
      }

      const pendingFiles = this.files.filter(file => file.status === 'ready')

      if (pendingFiles.length === 0) {
        this.$u.toast('没有待上传的文件')
        return false
      }

      // 依次上传文件
      this.uploadSequentially(pendingFiles, 0)
      return true
    },

    // 顺序上传文件
    uploadSequentially(files, index) {
      if (index >= files.length) return

      const fileIndex = this.files.findIndex(f => f.id === files[index].id)
      if (fileIndex !== -1) {
        this.uploadFile(files[index], fileIndex)

        // 监听上传完成事件
        const completeHandler = () => {
          this.uploadSequentially(files, index + 1)
          this.$off('complete', completeHandler)
        }

        this.$on('complete', completeHandler)
      }
    }
  }
}
</script>

<style scoped lang="scss">
$u-content-bg-color: #f5f7fa;
$u-border-color: #dcdfe6;
$u-text-color-placeholder: #c0c4cc;
$u-text-color: #303133;
$u-text-color-tips: #909399;
$u-primary-color: #2979ff;
$u-danger-color: #ff3b30;
$u-success-color: #4cd964;

.u-upload-video {
  width: 100%;

  &__btn {
    width: 156rpx; /* 修改为156rpx（相当于78px） */
    height: 156rpx; /* 修改为156rpx（相当于78px） */
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border: 1px dashed $u-border-color;
    border-radius: 8rpx;
    background-color: $u-content-bg-color;
    //margin-bottom: 20rpx;
    box-sizing: border-box;

    &:active {
      opacity: 0.8;
      background-color: #f0f2f5;
    }

    &__icon {
      color: $u-text-color-placeholder;
      margin-bottom: 10rpx;
    }

    &__text {
      font-size: 26rpx;
      color: $u-text-color-placeholder;
    }
  }

  &__list {
    display: flex;
    flex-wrap: wrap;
    margin: -10rpx;

    &__item {
      position: relative;
      width: 156rpx; /* 修改为固定宽度156rpx（相当于78px） */
      height: 156rpx; /* 添加固定高度156rpx（相当于78px） */
      margin: 10rpx;
      background-color: #fff;
      border-radius: 8rpx;
      overflow: hidden;
      box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);

      &__preview {
        width: 100%;
        position: relative;

        video {
          width: 100%;
          height: 156rpx;
          object-fit: cover;
          background-color: #000;
        }

        &__cover {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;

          image {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }

        &__info {
          padding: 10rpx;

          &__name {
            display: block;
            font-size: 24rpx;
            color: $u-text-color;
            line-height: 1.4;
          }

          &__size {
            display: block;
            font-size: 20rpx;
            color: $u-text-color-tips;
            margin-top: 5rpx;
          }
        }
      }

      &__delete {
        position: absolute;
        top: 10rpx;
        right: 10rpx;
        width: 40rpx;
        height: 40rpx;
        background-color: rgba(0, 0, 0, 0.5);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10;
      }

      &__progress {
        padding: 10rpx;
        display: flex;
        align-items: center;

        &-text {
          font-size: 20rpx;
          color: $u-primary-color;
          margin-left: 8rpx;
        }
      }

      &__status {
        position: absolute;
        top: 10rpx;
        right: 10rpx;
        width: 40rpx;
        height: 40rpx;
        background-color: rgba(0, 0, 0, 0.5);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10;
      }
    }
  }

  &__tips {
    font-size: 24rpx;
    color: $u-text-color-tips;
    text-align: center;
    margin-top: 20rpx;
  }
}
</style>