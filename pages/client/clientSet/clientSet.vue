<template>
	<view>
		<view class="set-box" v-if="showForm">
			<u-form :model="form" :rules="rules" ref="uForm" :error-type="errorType">
        <view class="form-cell">
          <u-form-item :label-position="labelPosition" label="客户名称:" required label-width="160" >
            <u-cell-item
                :title="form.name || '请选择客户名称'"
                is-link
                @click="selectShow = true"
                :border-bottom="false"
                style="width: 550rpx;"
            ></u-cell-item>
          </u-form-item>
        </view>
				<u-form-item :label-position="labelPosition" label="联系人姓名:" label-width="160" v-if="customer_id<=0">
					<u-input v-model="form.contact_name" :border="true"  placeholder="留空则默认客户名称" />
				</u-form-item>
				<u-form-item :label-position="labelPosition" label="联系手机:" label-width="160" prop="mobile">
					<u-input v-model="form.mobile" :border="true" type="number" placeholder="请输入联系手机" />
				</u-form-item>
<!--				<u-form-item :label-position="labelPosition" label="联系电话:" label-width="160" >-->
<!--					<u-input v-model="form.telephone" :border="true" type="tel"  placeholder="请输入联系电话" />-->
<!--				</u-form-item>-->
<!--				<u-form-item :label-position="labelPosition" label="客户等级:" label-width="160" >-->
<!--					<u-input type="select" :border="true" :select-open="levelShow" v-model="levelName" placeholder="选择等级" @click="levelShow = true" />-->
<!--				</u-form-item>-->
        <view class="form-item-cell">
          <u-form-item :label-position="labelPosition" label="客户行业:" required label-width="160" >
            <u-input type="select" :border="true" :select-open="industryShow" v-model="industryName" placeholder="选择行业" @click="industryShow = true" />
            <u-select v-model="industryShow" :list="industryList" :default-value="customerData.industry" value-name="id" label-name="text" @confirm="confirmIndustry"></u-select>
          </u-form-item>
        </view>
<!--        <u-form-item :label-position="labelPosition" label="省市区:" required label-width="160" >-->
<!--          <u-input type="select" :border="true" :select-open="addressShow" v-model="addressName" placeholder="请选择地址" @click="addressShow = true" />-->
<!--        </u-form-item>-->
        <view class="address-cell">
          <u-form-item :label-position="labelPosition" label="客户地址:" required label-width="160" >
            <u-cell-item
                :title="location.name || '点击选择地址'"
                :label="location.address"
                is-link
                @click="chooseLocation"
                :border-bottom="false"
                style="width: 550rpx;"
            ></u-cell-item>
          </u-form-item>
        </view>
				<u-form-item :label-position="labelPosition" label="门牌号:" required label-width="160" >
					<u-input v-model="location.detail" type="textarea"  :border="true" />
				</u-form-item>
<!--				<u-form-item :label-position="labelPosition" label="下次跟进 :"  label-width="160" v-if="type == 'add'">-->
<!--					<u-input type="select" :border="true" :select-open="createTimeShow" v-model="form.next_time" placeholder="选择跟进时间" @click="createTimeShow = true" />-->
<!--				</u-form-item>-->
				<u-form-item :label-position="labelPosition" label="备注 :"  label-width="160" >
					<u-input @blur="textareaBlur" :value="form.remark"  type="textarea"  :border="true" />
				</u-form-item>
				<!-- 自定义字段组件 -->
				<fa-fields :fields="fields" :form="form" v-model="form" :rules="rules" :labelPosition="labelPosition" :border="border"></fa-fields>

<!--        <view class="u-flex cif-title u-border-bottom">-->
<!--          <view class="u-flex-1 text">客户定位</view>-->
<!--        </view>-->
<!--        <map id="map" class="map" style="width: 100%; height: 600rpx;" scale="16" :show-location="false" :enable-scroll="false" :latitude="form.lat" :longitude="form.lng" :markers="covers"></map>-->
			</u-form>
			<!-- 底部浮动按钮 -->
			<view class="bottom-btn u-border-top" >
				<u-button type="success"  @click="submit" :custom-style="{backgroundColor: vuex_theme.color, color: vuex_theme.bgColor}" :ripple="true" >提交</u-button>
			</view>
		</view>

    <!-- 客户选择弹窗 -->
    <u-popup class="popup-content" mode="bottom" border-radius="38" v-model="selectShow" :mask-close-able="true">
      <view class="popup-title u-border-bottom">
        <view class="" style="width: 45px;"></view>
        <text class="">选择客户</text>
        <view class="" @click="selectShow = false" style="width: 45px;">
          <u-icon name="close" color="#909399" size="30"></u-icon>
        </view>
      </view>

      <!-- 使用u-field组件作为搜索框，尾部添加绿色搜索按钮 -->
      <view class="search-field-wrapper">
        <u-field v-model="keyword" placeholder="输入客户名称搜索" shape="square" :border="true"
                 :custom-style="{paddingRight: '100rpx', marginLeft: '0'}" label-width="0" :clearable="true">
          <u-button type="primary" size="mini" @click="onSearch" slot="right"
                    :custom-style="{backgroundColor: '#4cd964', color: '#fff', marginRight: '20rpx'}">
            搜索
          </u-button>
        </u-field>
      </view>

      <scroll-view scroll-y style="height: 760rpx;width: 100%;" @scrolltolower="reachBottom">
        <view class="list">
          <block v-if="customerList.length > 0">
            <view class="u-m-b-45">
              <view class="item u-flex u-border-bottom" v-for="(item,index) in customerList" :key="index" @click="onItem(item)">
                <view class="title">{{item.Name || item.Name}}</view>
                <view class="check-icon">
                  <u-icon v-if="item.checked" name="checkmark" color="#2979ff" size="38"></u-icon>
                </view>
              </view>
            </view>
            <u-loadmore :status="listStatus"></u-loadmore>
          </block>
          <u-empty text="暂无数据" v-else margin-top="100" mode="list"></u-empty>
        </view>
      </scroll-view>
    </u-popup>

		<!-- 添加标签弹窗 -->
		<u-popup class="popup-content" mode="bottom" border-radius="38"  v-model="tagsShow" >
			<view class="popup-title u-border-bottom">
				<view class=""  style="width: 45px;">
					<!-- <u-icon name="close"  color="#909399" size="30"></u-icon> -->
				</view>
				<text class="">添加标签</text> 
				<view class="" @click="tagsShow = false" style="width: 45px;">
					<u-icon name="close"  color="#909399" size="30"></u-icon>
				</view>
			</view>
			<scroll-view scroll-y style="height: 660rpx;width: 100%;">
				<view class="list">
					<view class="u-flex">
						<u-input class="u-flex-1 u-m-r-15" v-model="tagVal" :border="true" />
						<u-button type="primary" size="medium" @click="addTag" :custom-style="{backgroundColor: vuex_theme.color, color: vuex_theme.bgColor}" :ripple="true">添加</u-button>
					</view> 
					<view class="u-flex u-m-t-50 u-flex-wrap">
						<view class="u-m-b-20 u-m-r-15" v-for="(item,index) in tagList" :key="index">
							<u-tag :text="item"  closeable @close="tagClick(index)" /> 
						</view>
					</view>
				</view>
			</scroll-view>
			<view class="bottom_btn u-border-top">
				<u-button type="primary"  @click="chosen" size="medium" :custom-style="{backgroundColor: vuex_theme.color, color: vuex_theme.bgColor}" :ripple="true">确定</u-button>
			</view>
		</u-popup>
		<!-- 选择客户等级 -->
		<u-action-sheet :list="levelList" v-model="levelShow" @click="levelClick"></u-action-sheet>
		<!-- 选择客户行业 -->
<!--		<u-action-sheet :list="industryList" v-model="industryShow" @click="industryClick"></u-action-sheet>-->
		<!-- 选择客户来源 -->
		<u-action-sheet :list="sourceList" v-model="sourceShow" @click="sourceClick"></u-action-sheet>
		<!-- 跟进时间选择 -->
		<u-picker v-model="createTimeShow" :hour="true" mode="time" :params="params" @confirm="createTimeChange"></u-picker>
		<!-- 选择地区 -->
		<u-select v-model="addressShow" mode="mutil-column-auto" label-name="name" :list="regionList" @confirm="addressChange" ></u-select>
	</view>
</template>

<script>
	import { processingImages,getImgUrl,prePage} from '@/common/mUtils'
	import {baseUrl,api_v1} from '@/common/config'
	import { formRule } from '@/common/fa.mixin.js'
	export default {
		mixins: [formRule],
		data() {
			return {
				showForm: false,
				labelPosition: 'left',
				border: true,
				customer_id: '',
				customerData: '',
				tagsShow: false,
				levelShow: false,
				industryShow: false,
				sourceShow: false,
				createTimeShow: false,
				addressShow: false,
				showPicker: false,
				city_field: '',
				params: {
					year: true,
					month: true,
					day: true,
					hour: true,
					minute: true,
					second: false
				},
				time_field: '',
				fields: [],
				column0Index: '',
				column1Index: '',
				regionList: [],
				levelName: '',
				industryName: '',
				sourceName: '',
				addressName: '',
				tagVal: '',
				tagList: [],
				form: {},
				type: 'add',
				timeText: '',
				errorType: ['message','toast'],
				levelList: [],
				industryList: [],
				sourceList: [],
				rules: {},
        covers: [{
          id:0,
          latitude: '29.570658',
          longitude: '106.497212',
          width: 35,
          height: 35,
          iconPath: '../../../static/icon.png'
        }],
        location: {
          name: '',
          address: '',
          detail:'',
          latitude: '',
          longitude: '',
        },
        // 添加客户选择相关的状态变量
        selectShow: false,
        keyword: '',
        page: 1,
        pageSize: 5, // 固定每页5条数据
        lastPage: false,
        listStatus: 'loadmore',
        customerList: [],
			};
		},
    onShow(){
      //#ifdef MP-WEIXIN
      // 直接获取地址位置
      // this.handerChooseLocation()
      //#endif

      //#ifdef H5
      // this.getLocation()
      //#endif
    },
		onLoad(e) {
			// 获取城市区数据
			this.getAllarea();
			if(e.id) {
				this.customer_id = e.id
				this.getCustomer()
			} else {
				// 获取自定义字段
				this.getFields()
				// 获取配置字段
				this.getBaseConfig()
			}
			this.type = e.type
			if(this.type == "edit") {
				uni.setNavigationBarTitle({
					title: '编辑客户'
				});
			}
		},
		// 必须要在onReady生命周期，因为onLoad生命周期组件可能尚未创建完毕
		onReady() {
			// this.$refs.uForm.setRules(this.rules)
		},
		methods: {
      confirmIndustry(e){
        const industryResult = e.shift()

        this.form.industry = industryResult.value
        this.industryName = industryResult.label
        this.industryShow = false
      },

      chooseLocation() {
        const that = this;
        uni.chooseLocation({
          success: function(res) {
            console.log('选择地址成功:', res);
            // 赋值给location
            that.location.name = res.name
            that.location.address = res.address
            that.location.latitude = res.latitude
            that.location.longitude = res.longitude
          },
          fail: function(err) {
            console.log('选择地址失败:', err);
            if (err.errMsg.indexOf('auth deny') !== -1) {
              uni.showModal({
                title: '提示',
                content: '需要您授权位置权限才能选择地址',
                success: function(res) {
                  if (res.confirm) {
                    uni.openSetting();
                  }
                }
              });
            }
          }
        });
      },
      getLocation(){
        console.log('获取经纬度')
        uni.showLoading({
          title: '加载中'
        });
        let _this = this
        uni.getLocation({
          type: 'gcj02',//wgs84 返回 gps 坐标，gcj02 返回可用于 uni.openLocation 的坐标
          isHighAccuracy: true,// 开启高精度定位
          success: function (res) {
            console.log(res)
            _this.form.lat = res.latitude
            _this.form.lng = res.longitude
            _this.covers[0].latitude = res.latitude
            _this.covers[0].longitude = res.longitude
            console.log('当前位置的经度：' + res.longitude);
            console.log('当前位置的纬度：' + res.latitude);
            _this.$u.api.getGeocoder({
              lat: _this.form.lat, //'39.984154'
              lng: _this.form.lng,//'116.307490'
            }).then(res => {
              uni.hideLoading()
              uni.showToast({
                title: '定位成功',
                icon: 'none',
                duration: 3000
              });
              if(res.code == 1 ) {
                _this.form.position = res.data.address
              }
            })
          },
          fail: function (res) {
            uni.hideLoading()
            console.log('失败：',res)
            uni.showToast({
              title: res.errMsg,
              icon: 'none',
              duration: 3000
            });
          },
          complete: function (res) {
            console.log(res)
          }
        });
      },
      // 授权地址信息
      handerChooseLocation() {
        this.getLocation()
      },

			// 优化微信小程序input、textarea快速删除时光标会跳到最后 处理：改用 textarea 失去焦点触发修改
			textareaBlur(val) {
				this.form.remark = val
			},
			// 格式化时间
			timeFormats(val) {
				if(val){
					return this.$u.timeFormat(val, 'yyyy/mm/dd hh:MM')
				} else {
					return '--'
				}
			},
			// 获取客户详情
			getCustomer() {
				this.$u.api.getCustomer({id: this.customer_id}).then(res => {
					if(res.code == 1 ) {
						this.customerData = res.data
						// 标签数据赋值
						if(this.customerData.tags) {
							this.tagList = this.customerData.tags.split(',')
						}
						// 获取自定义字段
						this.getFields()
						// 获取配置字段
						this.getBaseConfig()
						// 地区获取赋值
						this.addProvince()
					}
				})
			},
			// 地区获取赋值
			addProvince() {
				let name = ''
				// 获取省
				this.$u.api.getArea({province: '',city:''}).then((res) => {
					if(res.code == 1){
						res.data.forEach((item,index)=>{
							if(item.value == this.customerData.province){
								name = item.name
								// 获取市
								this.$u.api.getArea({province: item.value,city:''}).then((resc) => {
									if(res.code == 1){
										resc.data.forEach((i,idx)=>{
											if(i.value == this.customerData.city){
												name = name + i.name
												// 获取区
												this.$u.api.getArea({province: item.value,city: i.value}).then((resd) => {
													if(res.code == 1){
														resd.data.forEach((c,idc)=>{
															if(c.value == this.customerData.area){
																name = name + c.name
																this.addressName = name
															}
														})
													}
												})
											}
										})
									}
								})
							}
						})
					}
				})
			},
			// 确定
			chosen() {
				this.form.tags = this.tagList.join(",")
				this.tagsShow = false
			},
			// 选择客户等级
			levelClick(index) {
				this.levelName = this.levelList[index].text
				this.form.level = this.levelList[index].id
			},
			// 选择客户行业
			industryClick(index){
				this.industryName = this.industryList[index].text
				this.form.industry = this.industryList[index].id
			},
			// 选择时间
			createTimeChange(e){
				this.form.next_time = e.year + '-' + e.month + '-' + e.day + ' ' + e.hour + ':' + e.minute
			},
			// 地区选择
			addressChange(e) {
				console.log(e)
				this.form.province = e[0].value
				this.form.city = e[1].value
				this.form.area = e[2].value
				this.addressName = e[0].label + e[1].label + e[2].label
			},
			// 来源选择
			sourceClick(index) {
				this.sourceName = this.sourceList[index].text
				this.form.source = this.sourceList[index].id
			},
			// 添加标签
			addTag(){
				if(this.tagVal) {
					this.tagList.push(this.tagVal)
				}
			},
			// 移除标签
			tagClick(index) {
				this.tagList.splice(index,1)
				this.form.tags = this.tagList.join(',')
			},
			// 自定义字段
			getFields() {
				let arr = []
				this.$u.api.getFields({source: 'customer',id: ''}).then((res) => {
					if(res.code == 1){
						this.detail = res.data.info;
						this.fields = res.data.fields;

            const covers = [{
              id:0,
              latitude: this.customer_id ? this.customerData.lat : '',
              longitude: this.customer_id ? this.customerData.lng : '',
              width: 35,
              height: 35,
              iconPath: '../../../static/icon.png'
            }]


            if (this.customerData.detail_address && this.customerData.lat && this.customerData.lng) {
              const customerData = this.customerData

              const locations =  customerData.detail_address.split('.')
              console.log(locations)
              this.location = {
                name: locations[1],
                address: locations[0],
                detail:locations[2],
                latitude: customerData.lat,
                longitude: customerData.lng,
              }
            }

						//渲染自定义字段,默认字段
						let custom_form = {
							name: this.customer_id ? this.customerData.name : '',
							telephone: this.customer_id ? this.customerData.telephone : '',
							mobile: this.customer_id ? this.customerData.mobile : '',
							level: this.customer_id ? this.customerData.level : '',
							industry: this.customer_id ? this.customerData.industry : '',
							source: this.customer_id ? this.customerData.source : '',
							tags: this.customer_id ? this.customerData.tags : '',
							province: this.customer_id ? this.customerData.province : '',
							city: this.customer_id ? this.customerData.city : '',
							area: this.customer_id ? this.customerData.area : '',
							detail_address: this.customer_id ? this.customerData.detail_address : '',
							next_time: this.customer_id ? this.customerData.next_time : '',
              lng: this.customer_id ? this.customerData.lng : '',
              lat: this.customer_id ? this.customerData.lat : '',

						};
						let rules = {
							// name: [
							// 	{
							// 		required: true,
							// 		message: '请输入客户名称',
							// 		// 可以单个或者同时写两个触发验证方式
							// 		trigger: ['change', 'blur']
							// 	}
							// ],
							mobile: [
								{
									// 自定义验证函数，见上说明
									validator: (rule, value, callback) => {
										if(value == '') {
											return true
										}
										return this.$u.test.mobile(value);
									},
									message: '手机号码不正确',
									// 触发器可以同时用blur和change
									trigger: ['change','blur'],
								}
							]
						};
						this.fields.map(item => {
							// 编辑场景
							if(this.type == 'edit') {
								//表单赋值
								if (item.type == 'number') {
									custom_form[item.name] = this.customerData[item.name]
								} else {
									custom_form[item.name] = this.customerData[item.name]
									item.value = this.customerData[item.name] // 默认值为已有的数据
								}
								//单图赋值
								if (item.type == 'image') {
									if (this.customerData[item.name]) {
										item.value = [
											{
												url: getImgUrl(this.customerData[item.name])
											}
										];
									} else {
										item.value = [];
									}
								}
								//多图赋值
								if (item.type == 'images') {
									if (this.customerData[item.name]) {
										let images = this.customerData[item.name].split(',');
										let urls = [];
										images.forEach(it => {
											urls.push({
												url: getImgUrl(it)
											});
										});
										item.value = urls;
									} else {
										item.value = [];
									}
								}
								//单文件
								if (item.type == 'file') {
									item.value = this.customerData[item.name] ? [this.customerData[item.name]] : [];
								}
								//多文件
								if (item.type == 'files') {
									if (this.customerData[item.name]) {
										item.value = this.customerData[item.name].split(',');
									} else {
										item.value = [];
									}
								}
							} else {
								// 新增场景 表单赋值
								if (item.type == 'number') {
									custom_form[item.name] = item.value || item.defaultvalue || '';
								} else {
									custom_form[item.name] = item.value || item.defaultvalue || '';
								}
								if(item.type == 'radio') {
									item.value = this.customerData[item.name]
								}
								//单图赋值
								if (item.type == 'image') {
									if (item.value) {
										item.value = [
											{
												url: getImgUrl(item.value)
											}
										];
									} else {
										item.value = [];
									}
								}
								//多图赋值
								if (item.type == 'images') {
									if (item.value) {
										let images = item.value.split(',');
										let urls = [];
										images.forEach(it => {
											urls.push({
												url: getImgUrl(it)
											});
										});
										item.value = urls;
									} else {
										item.value = [];
									}
								}
                //单视频赋值
                // if (item.type == 'video') {
                //   if (item.value) {
                //     item.value = [
                //       {
                //         url: getImgUrl(item.value)
                //       }
                //     ];
                //   } else {
                //     item.value = [];
                //   }
                // }
                // //多视频赋值
                // if (item.type == 'videos') {
                //   if (item.value) {
                //     let images = item.value.split(',');
                //     let urls = [];
                //     images.forEach(it => {
                //       urls.push({
                //         url: getImgUrl(it)
                //       });
                //     });
                //     item.value = urls;
                //   } else {
                //     item.value = [];
                //   }
                // }
								//单文件
								if (item.type == 'file') {
									item.value = item.value ? [item.value] : [];
								}
								//多文件
								if (item.type == 'files') {
									if (item.value) {
										item.value = item.value.split(',');
									} else {
										item.value = [];
									}
								}
							}
							//追加自定义表单验证
							rules[item.name] = this.getRules(item)
						});
						this.form = custom_form // 表单字段数据合并
						this.rules = rules;
						this.showForm = true;
						//设置表单验证规则
						//console.log(this.form, this.rules, this.fields);
						this.$nextTick(() => {
							this.$refs.uForm.setRules(this.rules);
						});
					}
				})
			},
			// 获取配置字段
			getBaseConfig() {
				this.$u.api.getBaseConfig().then((res) => {
					if(res.code == 1){
						this.levelList = this.onJson(res.data.levelList)
						this.industryList = this.onJson(res.data.industryList)
						this.sourceList = this.onJson(res.data.sourceList)
						// 编辑 数据赋值
						if(this.type == 'edit'){
							this.levelName = res.data.levelList[this.customerData.level]
							this.industryName = res.data.industryList[this.customerData.industry]
							this.sourceName = res.data.sourceList[this.customerData.source]
						}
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
			//获取所有省市区数据 用于下拉选择
			getAllarea(){
				let arrList = uni.getStorageSync('storage_getAllarea');
				if(this.$u.test.array(arrList)&&arrList.length>0) {
					this.regionList = arrList
				} else {
					this.$u.api.getAllarea().then((res) => {
						if(res.code == 1){
							this.regionList = (res.data);
							uni.setStorageSync('storage_getAllarea',res.data);
						}
					})
				}
			},
			// 修确认提交
			submit() {
        const form = this.form
        const location = this.location

        if (form.name === '') {
          uni.showToast({
            title: '请输入客户名称',
            icon: 'none',
            duration: 2000
          })

          return
        }

        if(form.industry === '') {
          uni.showToast({
            title: '请选择客户行业',
            icon: 'none',
            duration: 2000
          })

          return
        }

        if (location.name === '') {
          uni.showToast({
            title: '请选择客户地址',
            icon: 'none',
            duration: 2000
          })

          return
        }

        if (location.detail === '') {
          uni.showToast({
            title: '请输入门牌号',
            icon: 'none',
            duration: 2000
          })

          return
        }

        //手动合并地址
        form.detail_address = location.address + '.' + location.name + '.' + location.detail
        form.lng = location.longitude
        form.lat = location.latitude

        if (form.follow_status === '') {
          uni.showToast({
            title: '请选择跟进状态',
            icon: 'none',
            duration: 2000
          })

          return
        }

				this.$refs.uForm.validate(valid => {
					if (valid) {
						// 提交
						this.onSubmit()
					} else {
						console.log('验证失败');
					}
				});
			},
			// 提交
			onSubmit() {
				if(this.type == 'add') {
					this.$u.api.onCustomerAdd(this.form).then((res) => {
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
								if (url == 'pages/client/index') {
									prePage().is_refresh = true
								}
								uni.navigateBack()
							}, 1000);
						}
					})
				} else {
					this.form.id = this.customer_id
					this.$u.api.onCustomerEdit(this.form).then((res) => {
						if(res.code == 1) {
							// 提示
							uni.showToast({
								title: '修改成功',
								icon: 'success',
								duration: 2000
							})
							setTimeout(() => {
								uni.navigateBack();
							}, 1000);
						}
					})
				}
			},
      // 获取客户列表数据
      getData(isNextPage) {
        if(isNextPage && this.lastPage) return;

        this.listStatus = 'loading';

        let params = {
          searchKey: this.keyword,
          page: isNextPage ? ++this.page : 1,
          pageSize: this.pageSize
        };

        this.$u.api.onQccSearch(params).then(res => {
          if(res.code == 1) {
            // 处理数据
            if(res.data.list && res.data.list.length > 0) {
              // 标记已选中的客户
              // res.data.list.forEach(item => {
              //   item.checked = item.id === this.form.customer_id;
              // });

              if(isNextPage) {
                this.customerList = this.customerList.concat(res.data.list);
              } else {
                this.customerList = res.data.list;
              }

              // 判断是否为最后一页
              if(res.data.list.length < this.pageSize) {
                this.lastPage = true;
                this.listStatus = 'nomore';
              } else {
                this.listStatus = 'loadmore';
              }
            } else {
              if(!isNextPage) {
                this.customerList = [];
              }
              this.lastPage = true;
              this.listStatus = 'nomore';
            }
          } else {
            uni.showToast({
              title: res.msg || '获取客户列表失败',
              icon: 'none'
            });
            this.listStatus = 'loadmore';
          }
        }).catch(() => {
          this.listStatus = 'loadmore';
          uni.showToast({
            title: '网络异常，请重试',
            icon: 'none'
          });
        });
      },

      // 点击搜索按钮触发搜索
      onSearch() {
        // 重置页码和状态
        this.page = 1;
        this.lastPage = false;
        this.getData();
      },

      // 滚动到底部加载更多
      reachBottom() {
        if(this.lastPage || this.listStatus === 'loading') return;
        this.getData(true);
      },

      // 选择客户
      onItem(item) {
        // 设置选中状态
        this.customerList.forEach(customer => {
          customer.checked = customer.id === item.id;
        });

        // 更新表单数据
        this.form.name = item.Name;
        this.form.customer_id = item.id;

        // 关闭弹窗
        this.selectShow = false;
      },
		},
	}
</script>

<style lang="scss">
.u-field {
  padding: 0 !important;
}
.set-box {
	padding: 0 22rpx 250rpx;

  .address-cell {
    .u-form-item {
      .u-cell {
        padding: 0 !important;
      }
    }
  }

  /* 新增：滚动列表样式 */
  .scrollable-list {
    max-height: 400rpx;  /* 固定最大高度，超出则滚动 */
    overflow-y: auto;    /* 开启垂直滚动 */
    padding: 0 20rpx;    /* 保持内边距一致 */
  }

  /* 优化滚动条样式（可选） */
  .scrollable-list::-webkit-scrollbar {
    width: 6rpx;
  }
  .scrollable-list::-webkit-scrollbar-thumb {
    background: #eee;
    border-radius: 3rpx;
  }

	.cif-title {
		//font-size: 30rpx;
		//font-weight: 700;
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

  /* 搜索框容器样式调整 */
  .search-field-wrapper {
    padding: 30rpx 20rpx;
    background-color: #fff;
  }

  /* 列表样式调整为参考contract/index的样式 */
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
.slot-btn {
	position: relative;
	width: 200rpx;
	height: 200rpx;
	display: flex;
	justify-content: center;
	flex-direction: column;
	align-items: center;
	background: rgb(244, 245, 246);
	border-radius: 10rpx;
	.text {
		font-size: 26rpx;
		margin-top: 20rpx;
    line-height: 40rpx;
	}
}

.slot-btn__hover {
	background-color: rgb(235, 236, 238);
}
.bottom-btn {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	padding: 25rpx 30rpx 45rpx;
	background-color: #fff;
	z-index: 100;
}
</style>
