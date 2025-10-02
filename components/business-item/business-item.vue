<template>
  <view class="client" @click="onItemClick">
    <view class="top">
      <view class="store u-line-1">{{ item.name }}</view>
      <view class="status-text" v-bind:class="getStatusClass(item.status)">
        {{ statusText }}
        <u-icon name="arrow-right" v-bind:color="vuex_theme.color" :size="26"></u-icon>
      </view>
    </view>
    <view class="item">
      <view class="title">￥{{ item.money }}</view>
      <view class="right u-line-1">{{ customerName }}</view>
    </view>
    <view class="bottom">
      <view class="client_time">提交时间：{{ formattedTime }}</view>
      <view class="btn u-m-l-15 entity" @click.stop="onFollowClick">跟进</view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'business-item',
  props: {
    item: {
      type: Object,
      required: true,
      default: function() { return {}; }
    },
    vuex_theme: {
      type: Object,
      default: function() { return {}; }
    }
  },
  computed: {
    statusText: function() {
      // 使用计算属性确保中文状态文本正确显示
      if (!this.item || typeof this.item.status === 'undefined') {
        return '--';
      }
      var statusMap = {
        0: '待审核',
        1: '审核中',
        2: '已驳回',
        3: '待安装',
        4: '安装中',
        5: '已安装',
        6: '已撤机'
      };
      return statusMap[this.item.status] || '--';
    },
    customerName: function() {
      // 安全获取客户名称
      return this.item.customer && this.item.customer.name ? this.item.customer.name : '';
    },
    formattedTime: function() {
      // 格式化时间
      return this.item.create_time ? this.$u.timeFormat(this.item.create_time, 'yyyy/mm/dd hh:MM') : '--';
    }
  },
  methods: {
    // 查看详情 - 跳转到detail页面
    onItemClick: function() {
      if (this.item && this.item.id) {
        this.$u.route('pages/business/detail', {
          id: this.item.id
        });
      }
    },

    // 跟进操作
    onFollowClick: function() {
      if (this.item && this.item.id) {
        this.$u.route('pages/business/followUp',{
          id: this.item.id
        });
      }
    },

    // 获取状态样式类
    getStatusClass: function(status) {
      // 安全检查
      if (typeof status === 'undefined') {
        return 'underway';
      }
      if (status === 5) {
        return 'succeed';
      } else if (status === 2 || status === 6) {
        return 'fail';
      } else {
        return 'underway';
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.client {
  width: 710rpx;
  background-color: #ffffff;
  margin-bottom: 20rpx;
  border-radius: 20rpx;
  box-sizing: border-box;
  padding: 20rpx;
  font-size: 28rpx;

  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .store {
      max-width: 400rpx;
      font-weight: bold;
    }

    .status-text {
      display: flex;
      align-items: center;
    }

    .succeed { color: $u-type-success; }
    .underway { color: $u-type-info; }
    .fail { color: $u-type-error; }
  }

  .item {
    display: flex;
    justify-content: space-between;
    margin: 20rpx 0;

    .right {
      margin-left: 10rpx;
      text-align: right;
      max-width: 300rpx;
    }
  }

  .bottom {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .client_time {
      color: #777;
      font-size: 26rpx;
    }

    .btn {
      line-height: 60rpx;
      width: 160rpx;
      border-radius: 5px;
      font-size: 26rpx;
      text-align: center;
    }

    .entity {
      color: #fff;
      background-color: #FF6146;
    }
  }
}
</style>