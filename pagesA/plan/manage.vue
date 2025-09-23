<template>
	<view class="container">
		<view class="set-box" v-if="showForm">
			<u-form :model="form" ref="uForm" :rules="rules" :error-type="errorType">
				<u-form-item required label="选择客户:" label-width="160">
					<u-input type="select" :border="border" :select-open="selectShow" v-model="customerName" disabledColor="#f5f7fa" :disabled="type == 'edit'" placeholder="请选择客户" @click="type == 'add' ? selectShow = true : '' " />
				</u-form-item>
				<u-form-item required label="选择合同:" label-width="160">
					<u-input type="select" :border="border" :select-open="contractShow" v-model="contractName" disabledColor="#f5f7fa" :disabled="type == 'edit'"  placeholder="请选择合同" @click="type == 'add' ? contractShow = true : '' " />
				</u-form-item>
				<u-form-item required label="计划名称:" label-width="160" prop="name">
					<u-input v-model="form.name" :border="border" />
				</u-form-item>
				<u-form-item required label="回款方式:" label-width="160">
					<u-input type="select" :border="border" :select-open="accountShow" v-model="accountName" placeholder="请选择回款方式" @click="accountShow = true" />
				</u-form-item>
				<u-form-item required label="回款金额:" label-width="160" prop="money">
					<u-input type='number' v-model="form.money" :border="border" />
				</u-form-item>
				<u-form-item required label="提前提醒:" label-width="190" prop="remind_day">
					<u-input v-model="form.remind_day" :border="border" type='number' />
				</u-form-item>
				<u-form-item required label="计划时间:" label-width="190" prop="plan_time">
					<u-input type="select" :border="border" :select-open="dateShow" v-model="form.plan_time" placeholder="请选择回款日期" @click="dateShow = true" />
				</u-form-item>
				<u-form-item label="备注 :"  label-width="160">
					<u-input @blur="textareaBlur" type="textarea" :value="form.remark"  :border="border" />
				</u-form-item>
			</u-form>
			<view class="u-m-t-40" style="text-align: center;">
				<u-button class="u-m-l-15" type="success"  @click="submit" :custom-style="{backgroundColor: vuex_theme.color, color: vuex_theme.bgColor}" :ripple="true">确认</u-button>
			</view>
		</view>
		<u-modal v-model="show" :content="content"></u-modal>
		<!-- 选择日期 -->
		<u-calendar v-model="dateShow" :min-date="minDate" :max-date="maxDate" mode="date" @change="change"></u-calendar>
		<!-- 选择回款方式 -->
		<u-action-sheet :list="accountList" v-model="accountShow" @click="accountClick"></u-action-sheet>
		<!-- 选择客户弹窗 -->
		<u-popup class="popup-content" mode="bottom" border-radius="38"  v-model="selectShow" >
			<view class="popup-title u-border-bottom">
				<view class=""  style="width: 45px;">
					<!-- <u-icon name="close"  color="#909399" size="30"></u-icon> -->
				</view>
				<text class="">选择客户</text> 
				<view class="" @click="selectShow = false" style="width: 45px;">
					<u-icon name="close"  color="#909399" size="30"></u-icon>
				</view>
			</view>
			<u-search margin="30rpx 20rpx" shape="square" v-model="keyword" :show-action="false" :clearabled="true"  placeholder="输入客户名称搜索" @change="onSearch"></u-search>
			<scroll-view scroll-y style="height: 760rpx;width: 100%;" @scrolltolower="reachBottom">
				<view class="list">
					<block v-if="customerList.length > 0">
						<view class="u-m-b-45">
							<view class="item u-flex u-border-bottom" v-for="(item,index) in customerList" :key="index" @click="onItem(item,index)">
								<view class="title">{{item.name}}</view>
								<view class="check-icon">
									<u-icon v-if="item.checked" name="checkmark" color="#2979ff" size="38"></u-icon>
								</view>
							</view>
						</view>
						<u-loadmore :status="listStatus" ></u-loadmore>
					</block>
					<u-empty text="暂无数据" v-else  margin-top="100" mode="list"></u-empty>
				</view>
			</scroll-view>
		</u-popup>
		<!-- 选择合同弹窗 -->
		<u-popup class="popup-content" mode="bottom" border-radius="38"  v-model="contractShow" >
			<view class="popup-title u-border-bottom">
				<view class=""  style="width: 45px;">
					<!-- <u-icon name="close"  color="#909399" size="30"></u-icon> -->
				</view>
				<text class="">选择合同</text> 
				<view class="" @click="contractShow = false" style="width: 45px;">
					<u-icon name="close"  color="#909399" size="30"></u-icon>
				</view>
			</view>
			<u-search v-if="form.customer_id" margin="30rpx 20rpx" shape="square" v-model="contractkeyword" :show-action="false" :clearabled="true"  placeholder="输入合同名称搜索" @change="onContractSearch"></u-search>
			<scroll-view scroll-y style="height: 760rpx;width: 100%;" @scrolltolower="contractBottom">
				<view class="list">
					<block v-if="contractList.length > 0">
						<view class="u-m-b-45">
							<view class="item u-flex u-border-bottom" v-for="(item,index) in contractList" :key="index" @click="onContract(item,index)">
								<view class="title">{{item.name}}</view>
								<view class="check-icon">
									<u-icon v-if="item.checked" name="checkmark" color="#2979ff" size="38"></u-icon>
								</view>
							</view>
						</view>
						<u-loadmore :status="contractStatus" ></u-loadmore>
					</block>
					<u-empty :text="form.customer_id ? '暂无数据' : '请先选择客户' " v-else  margin-top="100" mode="list"></u-empty>
				</view>
			</scroll-view>
		</u-popup>
	</view>
</template>

<script>
	import { prePage} from '@/common/mUtils'
	import { formRule } from '@/common/fa.mixin.js'

	export default {
		mixins: [formRule],
		data() {
			return {
				payShow: false,
				id: '',
				labelPosition: 'left',
				border: true,
				contractkeyword: '',
				keyword: '',
				adminkeyword: '',
				selectShow:false,
				selected: false,
				selectList: [],
				customerName: '',
				accountName: '',
				contractName: '',
				adminName: '',
				page: 1,
				pageSize: 20, // 每一页多少条数据
				lastPage: false,
				listStatus: 'loadmore',
				contractPage: 1,
				lastContract: false,
				contractStatus: 'loadmore',
				adminPage: 1,
				lastAdmin: false,
				adminStatus: 'loadmore',
				customerList: [],
				contractList: [],
				adminList:[],
				accountList: [],
				type: '',
				coupon_id: '',
				customer_id: '',
				minDate: '',
				maxDate: '',
				dateShow: false,
				accountShow: false,
				contractShow: false,
				adminShow: false,
				show: false,
				content: '',
				showForm: false,
				showPicker: false,
				fields: [],
				receivablesData: {
					remind_day: '',
				},
				time_field: '',
				params: {},
				form: {
					customer_id: '',
					contract_id: '',
					number: '',
					money: '',
					account_id: '',
					remind_day: '1',
					remark: '',
					plan_time: '',
					name: '',
				},
				timeText: '',
				errorType: ['message','toast'],
				rules: {
					money: [
						{
							required: true,
							message: '请输入回款金额',
							trigger: ['change','blur']
						},
					],
					name: [
						{
							required: true,
							message: '请输入业务名称',
							trigger: ['change','blur']
						},
					],
					remind_day: [
						{
							required: true,
							message: '请输入提醒天数',
							trigger: ['change','blur']
						},
					],
					plan_time: [
						{
							required: true,
							message: '请选择计划回款日期',
							trigger: ['change','blur']
						},
					],
				},
				flowConfig: {
					config: 0
				},
				payList: [
					{
						id: 1,
						name: '默认方式',
						disabled: false,
					},
					{
						id: 2,
						name: '在线收款',
						disabled: false,
					},
				],
				payUrlData: {row:{number: ''}},
			};
		},
		onLoad(e) {
			// 设置计划回款时间可选范围
			this.minDate = this.$u.timeFormat(new Date(), 'yyyy-mm-dd')
			this.maxDate = this.$u.timeFormat(new Date(), 'yyyy-') + '12-31'
			this.onGetInit()
			// 获取配置
			this.getBaseConfig()
			if(e.id) {
				this.id = e.id
			}
			// 默认选中客户
			if(e.customer_id) {
				this.customer_id = e.customer_id
			}
			// 是否是编辑
			this.type = e.type
			if(this.type == "edit") {
				uni.setNavigationBarTitle({
					title: '编辑计划回款'
				});
				// 获取回款详情
				this.getPlanGet()
			} else {
				this.showForm = true
				// 加载客户
				this.getData()
				// 加载合同
				this.getContract()
			}
		},
		// 必须要在onReady生命周期，因为onLoad生命周期组件可能尚未创建完毕
		onReady() {
			this.$refs.uForm.setRules(this.rules);
		},
		methods: {
			// 基本设置
			onGetInit(id) {
				this.$u.api.getInit().then((res) => {
					if(res.code == 1){
						// 是否开启线上收款
						if(res.data.payConfig.online_pay == '0') {
							this.payList[1].disabled = true
						}
					}
				})
			},
			// 收款方式改变
			payTypeChang(val){
				if(val == 2) {
					this.form.plan_time = this.$u.timeFormat('', 'yyyy-mm-dd hh:MM')
					this.form.account_id = this.accountList[0].id
				} else {
					this.form.plan_time = ''
					this.accountName = this.accountList[0].text
					this.form.account_id = this.accountList[0].id
				}
			},
			// 生成收款单
			onGetPayurl(id) {
				this.$u.api.getPayurl({ids: id}).then((res) => {
					if(res.code == 1){
						this.payUrlData = res.data
						this.payShow = true
					}
				})
			},
			// 优化微信小程序input、textarea快速删除时光标会跳到最后 处理：改用 textarea 失去焦点触发修改
			textareaBlur(val) {
				this.form.remark = val
			},
			// 获取基本配置
			getBaseConfig() {
				this.$u.api.getBaseConfig().then((res) => {
					if(res.code == 1){
						this.accountList = this.onJson(res.data.accountList)
						this.accountName = this.accountList[0].text
						this.form.account_id = this.accountList[0].id
						
					}
				})
			},
			// json 转化
			onJson(data) {
				let arr = []
				for (const key in data) {
					if (Object.hasOwnProperty.call(data, key)) {
						let obj = {}
						obj.id = key
						obj.text = data[key]
						arr.push(obj)
					}
				}
				return arr
			},
			// 获取回款配置
			getReceivablesAdd() {
				this.$u.api.getReceivablesAdd().then(res => {
					if(res.code == 1 ) {
						this.flowConfig = res.data
					}
				})
			},
			// 搜索
			onSearch() {
				this.page = 0
				this.getData()
			},
			// 合同搜索
			onContractSearch() {
				this.contractPage = 0
				this.lastContract = false
				this.getContract()
			},
			// 获取回款详情
			getPlanGet() {
				this.$u.api.onPlanGet({
					id: this.id
				}).then(res => {
					if(res.code == 1 ) {
						this.receivablesData = res.data
						//渲染自定义字段,默认字段
						let custom_form = {
							contract_id: this.id ? this.receivablesData.contract_id : '',
							account_id: this.id ? this.receivablesData.account_id : this.form.account_id,
							customer_id: this.id ? this.receivablesData.customer_id : '',
							money: this.id ? this.receivablesData.money : '',
							remind_day: this.id ? this.receivablesData.remind_day : '',
							remark: this.receivablesData.remarks ? this.receivablesData.remarks : '',
							plan_time: this.id ? this.$u.timeFormat(this.receivablesData.plan_time, 'yyyy-mm-dd hh:MM') : '',
							name: this.id ? this.receivablesData.name : '',
						};
						this.form = custom_form // 表单字段数据合并
						this.accountList.forEach((item,index)=>{
							if(this.receivablesData.account_id == item.id) {
								this.accountName = item.text
							}
						})
						// 获取已选合同
						this.$u.api.onContractSelectpage({
							keyField: 'id',
							showField: 'name',
							"keyValue": this.receivablesData.contract_id,
							"searchField": 'id'
						}).then(res => {
							if(res.code == 1 ) {
								this.contractName = res.data.list[0].name
							}
						})
						// 获取已选的客户
						this.defaultCustomer(this.receivablesData.customer_id)
						// 显示form
						this.showForm = true
					}
				})
			},
			// 默认选中已选客户
			defaultCustomer(id) {
				// 获取已选的客户
				this.$u.api.getCustomerSelectpage({
					keyField: 'id',
					showField: 'name',
					"q_word": id,
					"searchField": "id",
					type:'all'
				}).then(res => {
					if(res.code == 1 ) {
						if(res.data.list.length > 0) {
							this.customerName = res.data.list[0].name
							this.form.customer_id = res.data.list[0].id
						}
					}
				})
			},
			// 滚动到底部加载更多
			adminBottom() {
				if(this.lastAdmin || this.adminStatus == 'loading') return ;
				this.adminStatus = 'loading'
				setTimeout(() => {
					if(this.lastAdmin) return ;
					this.onSelectpage(true,++this.adminPage)
					if(this.adminList.length >= 10) this.adminStatus = 'loadmore';
					else this.adminStatus = 'loading';
				}, 1200)
			},
			// 获取客户列表
			getData(isNextPage,pages) {
				// 筛选参数
				let obj = {
					pageNumber: (pages || 1 ),
					pageSize: this.pageSize,
					name: this.keyword,
					keyField: 'id',
					showField: 'name',
					"q_word": this.keyword,
					"searchField": "name",
				}
				
				const admin_info = uni.getStorageSync('admin_info');
				if (admin_info&&admin_info['receivables']) {
					obj.type='all';
				}
				if(this.customer_id) {
					obj.q_word= this.customer_id;
					obj.searchField= 'id';
				}
				this.$u.api.getCustomerSelectpage(obj).then(res => {
					if(res.code == 1 ) {
						// 最后一页
						if(res.data.list.length == 0) {
							this.lastPage = true
						} 
						//不够一页
						if (res.data.list.length < this.pageSize) {
							this.listStatus = 'nomore'
						}
						// 第二页开始
						if(isNextPage) {
							this.customerList = this.customerList.concat(res.data.list)
							return 
						}
						this.customerList = res.data.list
						// 添加默认客户
						if(this.customer_id) {
							this.customerList.forEach((item,index) => {
								if(this.customer_id == item.id) {
									item.checked = true
									this.customerName = item.name
								} else {
									item.checked = false
								}
							})
						}
					}
				})
			},
			// 滚动到底部加载更多
			reachBottom() {
				if(this.lastPage || this.listStatus == 'loading') return ;
				this.listStatus = 'loading'
				setTimeout(() => {
					if(this.lastPage) return ;
					this.getData(true,++this.page)
					if(this.customerList.length >= 10) this.listStatus = 'loadmore';
					else this.listStatus = 'loading';
				}, 1200)
			},
			// 获取合同列表
			getContract(isNextPage,pages) {
				this.$u.api.onContractSelectpage({
					pageNumber: (pages || 1 ),
					pageSize: this.pageSize,
					id: this.contractkeyword,
					keyField: 'id',
					showField: 'name',
					"q_word": this.contractkeyword,
					"searchField": "name",
					'custom[customer_id]': this.form.customer_id
				}).then(res => {
					if(res.code == 1 ) {
						// 最后一页
						if(res.data.list.length == 0) {
							this.lastContract = true
						} 
						//不够一页
						if (res.data.list.length < this.pageSize) {
							this.contractStatus = 'nomore'
						}
						// 第二页开始
						if(isNextPage) {
							this.contractList = this.contractList.concat(res.data.list)
							return 
						}
						this.contractList = res.data.list
					}
				})
			},
			// 合同列表加载更多
			contractBottom() {
				if(this.lastContract || this.contractStatus == 'loading') return ;
				this.contractStatus = 'loading'
				setTimeout(() => {
					if(this.lastContract) return ;
					this.getContract(true,++this.contractPage)
					if(this.contractList.length >= 10) this.contractStatus = 'loadmore';
					else this.contractStatus = 'loading';
				}, 1200)
			},
			// 选择客户
			onItem(val,i) {
				this.customerList.forEach((item,index) => {
					if(val.id == item.id) {
						item.checked = true
					} else {
						item.checked = false
					}
				})
				this.form.customer_id = val.id
				this.customerName = val.name
				this.selectShow = false
				// 选择客户清除已选的合同信息
				this.form.contract_id = ''
				this.contractName = ''
				// 选完客户后 加载合同
				this.contractPage = 0
				this.lastContract = false
				this.getContract()
			},
			// 选择合同
			onContract(val,i) {
				this.contractList.forEach((item,index) => {
					if(val.id == item.id) {
						item.checked = true
					} else {
						item.checked = false
					}
				})
				this.form.contract_id = val.id
				this.contractName = val.name
				this.contractShow = false
			},
			// 选择回款时间变化
			change(e) {
				this.form.plan_time = e.result
			},
			// 选择回款方式
			accountClick(index){
				this.accountName = this.accountList[index].text
				this.form.account_id = this.accountList[index].id
			},
			// 修确认提交
			submit() {
				console.log(this.form)
				this.$refs.uForm.validate(valid => {
					if (valid) {
						// 验证
						if(this.form.contract_id == '') {
							uni.showToast({
								title: '请选择合同',
								icon: 'none',
								duration: 2000
							})
							return
						}
						if(this.form.customer_id == '') {
							uni.showToast({
								title: '请选择客户',
								icon: 'none',
								duration: 2000
							})
							return
						}
						// 添加和编辑操作
						if(this.type == 'add') {
							this.$u.api.onPlanAdd(this.form).then((res) => {
								if(res.code == 1) {
									// 提示
									uni.showToast({
										title: '添加成功',
										icon: 'success',
										duration: 2000
									})
									setTimeout(() => {
										let url = ''
										// #ifdef H5
										url = prePage().route
										// #endif
										// #ifdef MP-WEIXIN
										url = prePage().$scope.route
										// #endif
										// 上一页是客户列表 刷新页面
										if (url == 'pagesA/plan/list') {
											prePage().is_refresh = true
										}
										uni.navigateBack();
									}, 1000);
								}
							})
						} else {
							this.form.id = this.id
							this.$u.api.onPlanEdit(this.form).then((res) => {
								if(res.code == 1) {
									// 提示
									uni.showToast({
										title: '修改成功',
										icon: 'success',
										duration: 2000
									})
									setTimeout(() => {
										let url = ''
										// #ifdef H5
										url = prePage().route
										// #endif
										// #ifdef MP-WEIXIN
										url = prePage().$scope.route
										// #endif
										// 上一页是客户列表 刷新页面
										if (url == 'pagesA/plan/list') {
											prePage().is_refresh = true
										}
										uni.navigateBack();
									}, 1000);
								}
							})
						}
					} else {
						console.log('验证失败');
					}
				});
				
			},
			//自动生成编号
			prefiex(cprefix){
				 var vNow = new Date(),sNow='';
				sNow=cprefix.replace('{:Y}', vNow.getFullYear());
				sNow=sNow.replace('{:m}', this.PrefixZero(vNow.getMonth() + 1, 2));
				sNow=sNow.replace('{:d}', this.PrefixZero(vNow.getDate(),2));
				sNow=sNow.replace('{:h}', this.PrefixZero(vNow.getHours(),2));
				sNow=sNow.replace('{:i}', vNow.getMinutes());
				sNow=sNow.replace('{:s}', vNow.getSeconds());
				sNow=sNow.replace('{:rand}', this.PrefixZero(vNow.getMilliseconds(),6));
				return sNow;
			},
			PrefixZero(num, n) {
				return (Array(n).join(0) + num).slice(-n);
			}
		},
	}
</script>

<style lang="scss">
.container {
	height: 100%;
	width: 100%;
}
.set-box {
	padding: 0rpx 22rpx;
	margin-bottom: 80rpx;
	.cif-title {
		font-size: 30rpx;
		font-weight: 700;
		padding: 22rpx 0;
	}
  .option {
    .text {
      color: #747474;
      font-size: 26rpx;
      text-align: justify;
      padding-bottom: 15rpx;
    }
    .input-box {
      width: 200rpx;
      margin-right: 15rpx;
    }
  }
 }
.popup-content {
	.popup-title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		position: relative;
		font-size: 35rpx;
		font-weight: 600;
		text-align: center;
		height: 50px;
		padding-right: 25rpx;
	}
	.list {
		padding-bottom: 45rpx;
		.item {
			padding: 0 25rpx;
			justify-content: space-between;
			height: 55px;
			.title {
				flex: 1;
				font-size: 28rpx;
				font-weight: 600;
			}
			.check-icon {
				text-align: center;
				width: 100rpx;
			}
		}
	}
	.bottom_btn {
		text-align: right;
		padding: 28rpx 10rpx 45rpx;
	}
}
</style>
