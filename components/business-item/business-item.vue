<template>
  <view class="client" @click="onItemClick">
    <view class="top">
      <view class="store u-line-1">{{ item.name }}</view>
      <view class="status-text" :class="[5, 6].includes(item.status) ? 'succeed' : 'fail'">
        {{ getStatusText() }}
        <u-icon name="arrow-right" :size="26"></u-icon>
      </view>
    </view>
    <view class="item">
      <view class="title">{{ moneyMsg }}</view>
      <view class="right u-line-1">{{ item.customer && item.customer.name ? item.customer.name : '' }}</view>
    </view>
    <view class="bottom">
      <view class="client_time">提交时间：{{ timeFormats(item.create_time) }}</view>
      <view
          class="btn u-m-l-15 entity"
          @click.stop="onContractClick"
          v-if="item.status === 0 || item.status === 2"
      >
        提审核
      </view>
      <view
          class="btn u-m-l-15 entity"
          @click.stop="onInstallClick"
          v-if="item.status === 3"
      >
        报安装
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
      required: true,
      default: function() { return {}; }
    },
    // vuex_theme: {
    //   type: Object,
    //   default: function() { return {}; }
    // }
  },
  computed: {
    statusText: function() {
      // 将原来的方法实现移到这里
      switch (this.status) {
        case 0:
          return '待审核'
        case 1:
          return '审核中'
        case 2:
          return '已驳回'
        case 3:
          return '待安装'
        case 4:
          return '安装中'
        case 5:
          return '已安装'
        case 6:
          return '已撤机'
          // 其他case分支
        default:
          return '未知状态'
      }
    },
    moneyMsg: function() {
      return '提报 ' + Math.round(this.item.money,0) + ' / 激活 ' + Math.round(this.item.activate_money,0)
    }
  },
  methods: {
    // 格式化时间
    timeFormats: function(val) {
      return val ? this.$u.timeFormat(val, 'yyyy/mm/dd hh:MM') : '--';
    },

    // 查看详情 - 跳转到detail页面
    onItemClick: function() {
      if (this.item && this.item.id) {
        this.$u.route('pages/contract/index',{
          id: this.item.contract_id,
          type: 'edit'
        });
        // this.$u.route('pages/business/detail', {
        //   id: this.item.id
        // });
        this.$u.route('pages/business/detail', {
          id: this.item.id
        });
      }
    },

    // 跟进操作
    onContractClick: function() {
      if (this.item.status !== 0 && this.item.status !== 2) {
        // 如果status不等于0或者2，则提示当前状态不可发起审核
        uni.showToast({
          title: '当前状态不可发起审核',
          icon: 'none'
        });
        return;
      }

      const that = this
      // 如果可以发起审核，则请求接口
      that.$u.api.onBusinessAudit({
        id: that.item.id
      }).then(res => {
        if (res.code == 1) {
          uni.showToast({
            title: '发起审核成功',
            icon: 'success'
          });

          this.item.status = 1;
        } else {
          uni.showToast({
            title: res.msg || '发起审核失败',
            icon: 'none'
          });
        }
      }).catch(function(err) {
        uni.showToast({
          title: '请求失败',
          icon: 'none'
        });
      });

      // that.$u.api.onBusinessAudit({
      //   id: that.item.id
      // }).then(function(res) {
      //   if (res.code == 1) {
      //     uni.showToast({
      //       title: '发起审核成功',
      //       icon: 'success'
      //     });
      //   } else {
      //     uni.showToast({
      //       title: res.msg || '发起审核失败',
      //       icon: 'none'
      //     });
      //   }
      // }).catch(function(err) {
      //   uni.showToast({
      //     title: '请求失败',
      //     icon: 'none'
      //   });
      // });

      // if (this.item && this.item.id) {
      //   this.$u.route('pages/business/followUp',{
      //     id: this.item.id
      //   });
      // }
    },

    onInstallClick: function() {
      if (this.item.status !== 3) {
        // 如果status不等于3，则提示当前状态不可发起安装
        uni.showToast({
          title: '当前状态不可发起安装',
          icon: 'none'
        });
        return;
      }

      const that = this
      // 如果可以发起审核，则请求接口
      that.$u.api.onBusinessInstall({
        id: that.item.id
      }).then(function(res) {
        if (res.code == 1) {
          uni.showToast({
            title: '提报安装成功',
            icon: 'success'
          });
        } else {
          uni.showToast({
            title: res.msg || '提报安装失败',
            icon: 'none'
          });
        }
      }).catch(function(err) {
        uni.showToast({
          title: '请求失败',
          icon: 'none'
        });
      });
    },

    // 获取状态文本
    getStatusText: function() {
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