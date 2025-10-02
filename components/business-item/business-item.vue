<template>
  <view class="client" @click="onItemClick">
    <view class="top">
      <view class="left">
        <view class="store u-line-1">{{item.name}}</view>
      </view>
      <view :class="colorList[item.status]" :style="{color: item.status == 0 ? vuex_theme.color: ''}">{{item.status | changeStatus}}<u-icon name="arrow-right" :color="vuex_theme.color" :size="26"></u-icon>
      </view>
    </view>
    <view class="item">
      <view class="content">
        <view class="title">￥{{item.money}}</view>
      </view>
      <view class="right u-line-1">{{item.customer ? item.customer.name : ''}}</view>
    </view>
    <view class="bottom">
      <view class="client_time">提交时间：{{timeFormats(item.create_time)}}</view>
      <view class="u-flex">
        <view class="u-flex">
          <view class="btn u-m-l-15 entity" :style="{backgroundColor: vuex_theme.color, color: vuex_theme.bgColor}" @click.stop="follow(items.id)">跟进</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'business-item',
  props: {
    item: {
      type: Object,
      required: true
    },
    vuex_theme: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      colorList: ['underway', 'underway', 'fail', 'underway', 'underway', 'succeed', 'fail'],
    };
  },
  computed: {
    // 按钮文字
    buttonText() {
      const status = this.item.status;
      if ([0, 1, 2].includes(status)) {
        return '审核';
      } else if (status === 3) {
        return '安装';
      }
      return '';
    },
    // 按钮是否可点击
    isButtonActive() {
      const status = this.item.status;
      return status === 0 || status === 2 || status === 3;
    },
    // 按钮样式
    buttonStyle() {
      if (this.isButtonActive) {
        return {
          backgroundColor: this.vuex_theme.color,
          color: this.vuex_theme.bgColor
        };
      }
      return {};
    },
    // 是否显示按钮
    showButton() {
      const status = this.item.status;
      // 安装中(4)、已安装(5)、已撤机(6)状态不显示按钮
      return ![4, 5, 6].includes(status);
    }
  },
  filters: {
    changeStatus(val){
      switch (val) {
        case 0:
          return '待审核'
          break;
        case 1:
          return '审核中'
          break;
        case 2:
          return '已驳回'
          break;
        case 3:
          return '待安装'
          break;
        case 4:
          return '安装中'
          break;
        case 5:
          return '已安装'
          break;
        case 6:
          return '已撤机'
          break;
        default:
          return '--'
          break;
      }
    },
  },
  methods: {
    // 格式化时间
    timeFormats(val) {
      if(val) {
        return this.$u.timeFormat(val, 'yyyy/mm/dd hh:MM')
      } else {
        return '--'
      }
    },
    // 查看详情
    onItemClick() {
      const item = this.item
      this.$u.route('pages/business/addBusiness/index',{
        id: item.id,
        type: 'edit',
      });
    },
    // 跟进/操作
    onFollowClick() {
      if (this.isButtonActive) {
        this.$emit('follow-click', this.item.id)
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
    .left {
      display: flex;
      align-items: center;
      .store {
        max-width: 400rpx;
        font-size: 28rpx;
        font-weight: bold;
      }
    }
    .succeed {
      color: $u-type-success
    }
    .underway {
      color: $u-type-info
    }
    .fail {
      color: $u-type-error
    }
  }
  .item {
    display: flex;
    margin: 20rpx 0 0;
    .content {
      flex: 1;
      .title {
        font-size: 28rpx;
        line-height: 50rpx;
      }
    }
    .right {
      margin-left: 10rpx;
      text-align: right;
      max-width: 300rpx;
    }
  }
  .bottom {
    display: flex;
    margin-top: 20rpx;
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
      color: $u-type-info-dark;
    }
    .entity {
      color: #fff;
      background-color: #FF6146;
    }
    .disabled {
      background-color: #ccc !important;
      color: #999 !important;
      cursor: not-allowed;
    }
  }
}
</style>