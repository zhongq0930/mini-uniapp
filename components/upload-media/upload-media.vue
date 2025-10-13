<template>
  <view class="u-upload-media">
    <!-- 上传视频时的布局 - 视频预览在上传按钮下方，一行一个 -->
    <template v-if="uploadType === 'video'">
      <!-- 视频预览列表 -->
      <view class="u-upload-media__video-list" v-if="files.length > 0">
        <view class="u-upload-media__video-item" v-for="(file, index) in files" :key="index">
          <!-- 视频预览 -->
          <view class="u-upload-media__video-preview">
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
<!--            <view class="u-upload-media__cover" v-if="file.coverPath">-->
<!--              <image :src="file.coverPath" mode="aspectFill"></image>-->
<!--              <u-icon name="play" size="40" color="#fff"></u-icon>-->
<!--            </view>-->
          </view>

          <!-- 删除按钮 - 显示在视频右上角 -->
          <view class="u-upload-media__video-delete" @tap.stop="removeMedia(index)">
            <u-icon name="close" size="24" color="#fff"></u-icon>
          </view>

          <!-- 上传进度 -->
          <view class="u-upload-media__video-progress" v-if="file.status === 'uploading'">
            <u-loading :show="file.status === 'uploading'" size="24" color="#2979ff"></u-loading>
            <view class="u-upload-media__progress-bar">
              <view class="u-upload-media__progress-fill" :style="{ width: file.progress + '%' }"></view>
            </view>
          </view>

          <!-- 成功状态图标 -->
          <view class="u-upload-media__video-status" v-if="file.status === 'success'">
            <u-icon
                name="success"
                size="28"
                color="#4cd964"
            ></u-icon>
          </view>
        </view>
      </view>

      <!-- 上传按钮 - 放在视频列表下方 -->
      <view class="u-upload-media__btn" v-if="!isUploading && files.length < limit" @tap="chooseMedia">
        <u-icon name="plus" class="u-upload-media__icon" size="40"></u-icon>
        <text class="u-upload-media__text">{{ buttonText }}</text>
      </view>
    </template>

    <!-- 上传图片时的布局 - 保持原有网格布局 -->
    <template v-else-if="uploadType === 'image'">
      <!-- 上传容器 - 媒体列表和上传按钮都在同一个容器内自动换行 -->
      <view class="u-upload-media__container">
        <!-- 媒体列表 - 遍历所有文件 -->
        <view class="u-upload-media__item" v-for="(file, index) in files" :key="index">
          <!-- 媒体预览 -->
          <view class="u-upload-media__preview">
            <!-- 图片预览 -->
            <image :src="file.url" mode="aspectFill" @tap="previewImage(index)"></image>
          </view>

          <!-- 删除按钮 - 始终显示在右上角 -->
          <view class="u-upload-media__delete" @tap.stop="removeMedia(index)">
            <u-icon name="close" size="20" color="#fff"></u-icon>
          </view>

          <!-- 上传进度 -->
          <view class="u-upload-media__progress" v-if="file.status === 'uploading'">
            <u-loading :show="file.status === 'uploading'" size="20" color="#2979ff"></u-loading>
            <view class="u-upload-media__progress-bar">
              <view class="u-upload-media__progress-fill" :style="{ width: file.progress + '%' }"></view>
            </view>
          </view>

          <!-- 成功状态图标 -->
          <view class="u-upload-media__status" v-if="file.status === 'success'">
            <u-icon
                name="success"
                size="24"
                color="#4cd964"
            ></u-icon>
          </view>
        </view>

        <!-- 上传按钮 - 文件数量未达到限制时显示 -->
        <view class="u-upload-media__btn" v-if="!isUploading && files.length < limit" @tap="chooseMedia">
          <u-icon name="plus" class="u-upload-media__icon" size="40"></u-icon>
          <text class="u-upload-media__text">{{ buttonText }}</text>
        </view>
      </view>
    </template>
  </view>
</template>

<script>
import Emitter from '@/uview-ui/libs/util/emitter.js';
import { baseUrl, api_v1 } from '@/common/config.js'

export default {
  name: 'upload-media',
  mixins: [Emitter],
  props: {
    // 最大上传数量 - 默认为9
    limit: {
      type: Number,
      default: 1
    },
    // 视频最大时长（秒）
    maxDuration: {
      type: Number,
      default: 60
    },
    // 上传类型（image/video）
    uploadType: {
      type: String,
      default: 'image',
      validator: (value) => {
        return ['image', 'video'].indexOf(value) !== -1
      }
    },
    // 上传按钮文本
    buttonText: {
      type: String,
      default: '上传图片'
    },
    // 提示信息
    tips: {
      type: String,
      default: '支持jpg、png等常见图片格式'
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
    },
    // 是否为OSS直传
    isOssUpload: {
      type: Boolean,
      default: false
    },
    // OSS直传配置
    ossConfig: {
      type: Object,
      default() {
        return {
          accessKeyId: '',
          policy: '',
          signature: '',
          bucket: '',
          region: '',
          dir: '',
          host: ''
        }
      }
    },
    // 初始文件列表
    initialFiles: {
      type: Array,
      default() {
        return []
      }
    },
    // 添加value属性用于v-model绑定
    value: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // 已上传文件列表
      files: [],
      // 是否正在上传
      isUploading: false,
      // 上传header
      header: {
        token: '',
        uid: 0
      }
    }
  },
  created() {
    // 设置上传header
    this.header = {
      token: this.vuex_token || '',
      uid: this.vuex_user?.id || 0
    };

    // 如果没有设置上传地址，使用默认地址
    if (!this.uploadUrl) {
      this.uploadUrl = baseUrl + api_v1 + '/facrm.common/upload'
    }
  },
  watch: {
    uploadType: {
      handler(newVal) {
        if (newVal === 'image') {
          this.buttonText = '上传图片'
          this.tips = '支持jpg、png等常见图片格式'
        } else if (newVal === 'video') {
          this.buttonText = '上传视频'
          this.tips = '支持mp4、mov等常见视频格式'
        }
      },
      immediate: true
    },
    // 监听初始文件变化
    initialFiles: {
      handler(newVal) {
        if (newVal && newVal.length > 0) {
          this.files = newVal.map(file => ({
            ...file,
            status: 'success', // 初始文件默认为成功状态
            isInitial: true, // 标记为初始文件
            progress: 100
          }))

          // 更新v-model值
          this.updateFormValue()
        }
      },
      immediate: true,
      deep: true
    },
    // 监听value变化，实现v-model双向绑定
    value: {
      handler(newVal) {
        if (newVal && newVal !== this.getValue()) {
          // 如果value不为空，且与当前值不同，则更新文件列表
          const urls = typeof newVal === 'string' ? newVal.split(',') : [newVal]
          this.files = urls.map(url => ({
            id: this.generateId(),
            url: url,
            name: url.split('/').pop(),
            type: this.uploadType,
            status: 'success',
            progress: 100,
            isInitial: true
          }))
        }
      },
      immediate: true
    }
  },
  methods: {
    previewImage(index) {
      const file = this.files[index];
      if (file && file.status === 'success') {
        const urls = this.files
            .filter(f => f.status === 'success' && f.type === 'image')
            .map(f => f.url);

        const currentIndex = urls.findIndex(url => url === file.url);

        uni.previewImage({
          urls: urls,
          current: urls[currentIndex],
          success: function(res) {
            console.log('预览图片成功:', res);
          },
          fail: function(err) {
            console.error('预览图片失败:', err);
          }
        });
      }
    },

    // 获取当前值用于v-model
    getValue() {
      if (this.files.length === 0) {
        return ''
      }

      // 获取所有成功上传的文件URL
      const urls = this.files
          .filter(file => file.status === 'success')
          .map(file => file.response?.data?.fullurl)
          .filter(url => url) // 过滤掉为空的fullurl

      console.log(this.files)

      // 用逗号连接多个URL
      return urls.join(',')
    },

    // 更新表单值
    updateFormValue() {
      const value = this.getValue()

      this.$emit('input', value);
      console.log('Emitted input event with value:', value);

      // 触发表单模糊事件，用于表单验证
      setTimeout(() => {
        this.dispatch('u-form-item', 'on-form-blur', value);
      }, 50);
    },

    // 选择媒体
    chooseMedia() {
      if (this.isUploading) {
        this.$u.toast('上传中，请稍后再试')
        return
      }

      // 根据上传类型选择不同的API
      if (this.uploadType === 'image') {
        this.chooseImage()
      } else if (this.uploadType === 'video') {
        this.chooseVideo()
      }
    },

    // 选择图片
    chooseImage() {
      const that = this

      uni.chooseImage({
        count: this.limit - this.files.length,
        sourceType: ['camera'], // 只允许相机
        success(res) {
          res.tempFilePaths.forEach((path, index) => {
            const imageFile = {
              id: that.generateId(),
              url: path,
              name: path.split('/').pop(),
              size: res.tempFiles[index].size,
              type: 'image',
              status: 'ready',
              progress: 0
            }

            that.files.push(imageFile)
          })

          that.$emit('change', that.files)

          // 如果设置了自动上传，则自动上传
          if (that.autoUpload) {
            that.uploadAllFiles()
          }
        },
        fail(err) {
          // 取消选择不会触发fail
          if (err.errMsg !== 'chooseImage:fail cancel') {
            that.$u.toast('选择图片失败')
            console.error('选择图片失败:', err)
          }
        }
      })
    },

    // 选择视频
    chooseVideo() {
      const that = this

      uni.chooseVideo({
        sourceType: ['camera'], // 只允许相机
        maxDuration: this.maxDuration,
        camera: 'back',
        success(res) {
          // 添加到文件列表
          const videoFile = {
            id: that.generateId(),
            url: res.tempFilePath,
            name: res.tempFilePath.split('/').pop(),
            size: res.size,
            type: 'video',
            status: 'ready',
            progress: 0,
            // 生成视频封面
            coverPath: res.thumbTempFilePath
          }

          that.files.push(videoFile)
          that.$emit('change', that.files)

          // 如果设置了自动上传，则自动上传
          if (that.autoUpload) {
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

      // 判断是否为OSS直传
      if (this.isOssUpload) {
        this.uploadToOss(file, index)
      } else {
        // 普通上传
        uni.uploadFile({
          url: that.uploadUrl,
          filePath: file.url,
          name: 'file',
          header: that.header,
          formData: {
            ...that.uploadParams,
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type
          },
          success(res) {
            try {
              const data = JSON.parse(res.data)
              that.files[index].status = 'success'
              that.files[index].response = data

              // 触发上传成功事件
              that.$emit('success', data, file)
              // 更新表单值
              that.updateFormValue()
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
      }
    },

    // 上传到阿里云OSS
    uploadToOss(file, index) {
      const that = this
      const { accessKeyId, policy, signature, bucket, region, dir, host } = this.ossConfig

      // 生成文件名
      const timestamp = new Date().getTime()
      const random = Math.floor(Math.random() * 10000)
      const extension = file.name.split('.').pop()
      const fileName = `${dir}${timestamp}_${random}.${extension}`

      // 构建OSS上传参数
      const formData = {
        'key': fileName,
        'OSSAccessKeyId': accessKeyId,
        'policy': policy,
        'Signature': signature,
        'success_action_status': '200'
      }

      // 上传到OSS
      uni.uploadFile({
        url: host || `https://${bucket}.${region}.aliyuncs.com`,
        filePath: file.url,
        name: 'file',
        header: that.header,
        formData: formData,
        success(res) {
          if (res.statusCode === 200) {
            const ossUrl = host ? `${host}/${fileName}` : `https://${bucket}.${region}.aliyuncs.com/${fileName}`
            that.files[index].status = 'success'
            that.files[index].response = { url: ossUrl, fileName: fileName }
            that.files[index].ossUrl = ossUrl
            that.files[index].ossKey = fileName

            // 触发上传成功事件
            that.$emit('success', { url: ossUrl, fileName: fileName }, file)
            // 更新表单值
            that.updateFormValue()
          } else {
            that.handleUploadError(index, 'OSS上传失败')
          }
        },
        fail(err) {
          that.handleUploadError(index, 'OSS上传失败')
          console.error('OSS上传失败:', err)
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

    // 删除媒体 - 使用uni.showModal代替uView的对话框
    removeMedia(index) {
      const that = this

      uni.showModal({
        title: '确认删除',
        content: '确定要删除这个媒体文件吗？',
        success(res) {
          if (res.confirm) {
            const removedFile = that.files[index]
            that.files.splice(index, 1)
            that.$emit('change', that.files)
            that.$emit('remove', removedFile)
            // 更新表单值
            that.updateFormValue()
          }
        },
        fail(err) {
          console.error('删除确认框失败:', err)
        }
      })
    },

    // 生成唯一ID
    generateId() {
      return this.uploadType + '_' + Date.now() + '_' + Math.floor(Math.random() * 10000)
    },

    // 清空所有文件
    clearFiles() {
      this.files = []
      this.$emit('change', this.files)
      // 更新表单值
      this.updateFormValue()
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

.u-upload-media {
  width: 100%;

  // 图片上传时的容器布局
  &__container {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 20rpx; // 使用gap属性设置统一的间距
  }

  // 图片上传时的媒体项样式
  &__item {
    position: relative;
    // 同时使用rpx和px单位，确保固定为78px
    width: 78px !important; /* 强制固定宽度为78px */
    height: 78px !important; /* 强制固定高度为78px */
    background-color: #fff;
    border-radius: 8rpx;
    overflow: hidden;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
    // 增加固定尺寸的优先级，确保在所有状态下都保持78px
    min-width: 78px !important;
    min-height: 78px !important;
    max-width: 78px !important;
    max-height: 78px !important;
    flex-shrink: 0; // 防止flex布局下被压缩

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

  // 图片上传时的预览样式
  &__preview {
    width: 100%;
    height: 100%;
    position: relative;
    // 确保预览容器严格固定尺寸
    overflow: hidden;

     image {
      width: 100% !important;
      height: 100% !important;
      object-fit: cover;
      background-color: #000;
      // 确保媒体元素固定尺寸
      min-width: 78px !important;
      min-height: 78px !important;
      max-width: 78px !important;
      max-height: 78px !important;
      display: block; // 防止图片底部出现空白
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
        width: 100% !important;
        height: 100% !important;
        object-fit: cover;
      }
    }
  }

  // 图片上传时的删除按钮样式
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

  // 图片上传时的进度条样式
  &__progress {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 10rpx;
    display: flex;
    align-items: center;
    background-color: rgba(0, 0, 0, 0.5);
    flex-direction: column;

    &-bar {
      width: 100%;
      height: 6rpx;
      background-color: rgba(255, 255, 255, 0.3);
      border-radius: 3rpx;
      margin-top: 6rpx;
      overflow: hidden;

      &-fill {
        height: 100%;
        background-color: $u-primary-color;
        transition: width 0.3s ease;
      }
    }
  }

  // 上传按钮样式
  &__btn {
    // 同时使用rpx和px单位，确保固定为78px
    width: 78px !important; /* 强制固定宽度为78px */
    height: 78px !important; /* 强制固定高度为78px */
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border: 1px dashed $u-border-color;
    border-radius: 8rpx;
    background-color: $u-content-bg-color;
    box-sizing: border-box;
    // 增加固定尺寸的优先级
    min-width: 78px !important;
    min-height: 78px !important;
    max-width: 78px !important;
    max-height: 78px !important;
    flex-shrink: 0; // 防止flex布局下被压缩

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

  // 视频上传时的样式
  &__video-list {
    width: 100%;
    //margin-bottom: 10rpx;
  }

  &__video-item {
    position: relative;
    width: 100%;
    //margin-bottom: 10rpx;
    background-color: #fff;
    border-radius: 8rpx;
    overflow: hidden;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  }

  &__video-preview {
    width: 550rpx;
    height: 374rpx;
    position: relative;
    overflow: hidden;

    video {
      width: 100% !important;
      height: 100% !important;
      object-fit: cover;
      background-color: #000;
    }

    &__cover {
      position: absolute;
      top: 0;
      left: 0;
      width: 100% !important;
      height: 100% !important;
      display: flex;
      align-items: center;
      justify-content: center;

      image {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover;
      }
    }
  }

  &__video-delete {
    position: absolute;
    top: 10rpx;
    right: 10rpx;
    width: 60rpx;
    height: 60rpx;
    background-color: rgba(0, 0, 0, 0.5);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
  }

  &__video-progress {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 20rpx;
    display: flex;
    align-items: center;
    background-color: rgba(0, 0, 0, 0.5);
    flex-direction: column;

    &-bar {
      width: 100%;
      height: 8rpx;
      background-color: rgba(255, 255, 255, 0.3);
      border-radius: 4rpx;
      margin-top: 8rpx;
      overflow: hidden;

      &-fill {
        height: 100%;
        background-color: $u-primary-color;
        transition: width 0.3s ease;
      }
    }
  }

  &__video-status {
    position: absolute;
    top: 10rpx;
    right: 10rpx;
    width: 60rpx;
    height: 60rpx;
    background-color: rgba(0, 0, 0, 0.5);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }
}
</style>