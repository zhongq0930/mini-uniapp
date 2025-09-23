import {isWeiXinBrowser,} from './mUtils'

export const tools = {
	methods: {
		//富文本的回调
		navigate(e) {
			if (e.href && e.href.indexOf('http') == -1) { //不完整的链接					
				// #ifdef MP
				this.$util.uniCopy({
					content: this.vuex_config.upload.cdnurl + e.href,
					success: () => {
						this.$u.toast('链接已复制,请在浏览器中打开')
					}
				})
				// #endif
				// #ifndef MP				
				window.open(this.vuex_config.upload.cdnurl + e.href);
				// #endif
			}
		},
		//复制url
		copyUrl() {
			this.$util.uniCopy({
				content: window.location.href,
				success: () => {
					this.$u.toast('复制成功，请去粘贴发送给好友吧');
				},
				error: () => {
					console.log('复制失败！')
				}
			})
		},
		//cdnurl
		cdnurl(url) {
			if (!/^((?:[a-z]+:)?\/\/|data:image\/)(.*)/.test(url)) {
				return this.vuex_config.upload.cdnurl + url;
			};
			return url;
		},
		//页面跳转
		goPage(path, auth) {
			if (auth && !this.vuex_token) {
				this.$u.route('/pages/login/mobilelogin');
				return;
			}
			uni.navigateTo({
				url: path
			})
		}
	}
}

//form
export const formRule = {
	methods: {
		//表单验证
		getRules(row) {		
			let rule = row.rule;
			let arr = rule.split(';');
			let rule_arr = [];
			// 是否为必选, 不是必须项，验证添加可以为空规则
			let required = arr.indexOf('required')
			arr.forEach(item => {
				// 定义验证规则数据
				let obj = {trigger: ['change', 'blur']}
				// 去掉空格
				item = this.$u.trim(item);
				switch (item) {
					case 'required':
						rule_arr.push({
							validator: (rule, value, callback) => {
								if(typeof value == 'string'){
									value = value.replace(/<[^>]+>/g, "").replace(/\s/ig, "");
								}
								return !(this.$u.test.empty(value));
							},
							message: row.title + '不能为空',
							// 可以单个或者同时写两个触发验证方式
							trigger: ['change', 'blur']
						});
						break;
					case 'digits': //数字校验
						obj.message = '请填写数字'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return this.$u.test.digits(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return this.$u.test.digits(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'letters': //字母校验
						obj.message = '请填写字母'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return this.$u.test.letter(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return this.$u.test.letter(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'date': //日期校验
						obj.message = '请填写正确日期格式'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return this.$u.test.date(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return this.$u.test.date(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'time': //时间校验
						obj.message = '请填写正确时间格式'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return /^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'email': //邮箱校验
						obj.message = '请填写正确邮箱'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return this.$u.test.email(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return this.$u.test.email(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'url': //网址
						obj.message = '请填写正确网址'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return this.$u.test.url(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return this.$u.test.url(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'qq': //qq
						obj.message = '请填写正确QQ号码'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return /^[1-9][0-9]{4,10}$/.test(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return /^[1-9][0-9]{4,10}$/.test(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'IDcard': //身份证
						obj.message = '请填写正确身份证件号'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return this.$u.test.idCard(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return this.$u.test.idCard(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'tel': //电话
						obj.message = '请填写正确电话号码'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return /^\d{3}-\d{8}$|^\d{4}-\d{7,8}$/.test(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return /^\d{3}-\d{8}$|^\d{4}-\d{7,8}$/.test(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'mobile': //手机
						obj.message = '请填写正确手机号码'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return this.$u.test.mobile(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return this.$u.test.mobile(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'zipcode': //邮编
						obj.message = '请填写正确邮编'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return /^(0[1-7]|1[0-356]|2[0-7]|3[0-6]|4[0-7]|5[1-7]|6[1-7]|7[0-5]|8[013-6])\d{4}$/
								.test(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return /^(0[1-7]|1[0-356]|2[0-7]|3[0-6]|4[0-7]|5[1-7]|6[1-7]|7[0-5]|8[013-6])\d{4}$/
								.test(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'chinese': //中文
						obj.message = '请填写中文'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return /^(?:[\u3400-\u4DB5\u4E00-\u9FEA\uFA0E\uFA0F\uFA11\uFA13\uFA14\uFA1F\uFA21\uFA23\uFA24\uFA27-\uFA29]|[\uD840-\uD868\uD86A-\uD86C\uD86F-\uD872\uD874-\uD879][\uDC00-\uDFFF]|\uD869[\uDC00-\uDED6\uDF00-\uDFFF]|\uD86D[\uDC00-\uDF34\uDF40-\uDFFF]|\uD86E[\uDC00-\uDC1D\uDC20-\uDFFF]|\uD873[\uDC00-\uDEA1\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0])+$/
									.test(
										value
									);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return /^(?:[\u3400-\u4DB5\u4E00-\u9FEA\uFA0E\uFA0F\uFA11\uFA13\uFA14\uFA1F\uFA21\uFA23\uFA24\uFA27-\uFA29]|[\uD840-\uD868\uD86A-\uD86C\uD86F-\uD872\uD874-\uD879][\uDC00-\uDFFF]|\uD869[\uDC00-\uDED6\uDF00-\uDFFF]|\uD86D[\uDC00-\uDF34\uDF40-\uDFFF]|\uD86E[\uDC00-\uDC1D\uDC20-\uDFFF]|\uD873[\uDC00-\uDEA1\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0])+$/
									.test(
										value
									);
							}
						}
						rule_arr.push(obj);
						break;
					case 'username': //用户名
						obj.message = '请填写3-12位数字、字母、下划线'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								return /^[a-zA-Z0-9_]{3,12}$/.test(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								return /^[a-zA-Z0-9_]{3,12}$/.test(value);
							}
						}
						rule_arr.push(obj);
						break;
					case 'password': //密码
						obj.message = '请填写6-16位字符，不能包含空格'
						if(required == -1) {
							obj.validator = (rule, value, callback) => {
								// 不是必选项，验证可为空
								if(value == ''){
									return true
								}
								let val = this.$u.trim(value, 'all');
								if (val != value) {
									return false;
								}
								return /^[0-9a-zA-Z!@#$%^&*?]{6,16}$/.test(value);
							}
						} else {
							obj.validator = (rule, value, callback) => {
								let val = this.$u.trim(value, 'all');
								if (val != value) {
									return false;
								}
								return /^[0-9a-zA-Z!@#$%^&*?]{6,16}$/.test(value);
							}
						}
						rule_arr.push(obj);
						break;
				}
			});

			//多选额外的判断
			if (row.type == 'checkbox') {
				//最少
				if (row.minimum > 0) {
					rule_arr.push({
						validator: (rule, value, callback) => {
							if (!value) {
								return false;
							}
							let arr = value.split(',')
							return arr.length >= row.minimum;
						},
						message: '最少必须选择'+row.minimum+'项',
						// 可以单个或者同时写两个触发验证方式
						trigger: ['change', 'blur']
					});
				}
			}
			if(['checkbox','selects','images','files'].indexOf(row.type) != -1){
				//最多
				if (row.maximum > 0) {
					rule_arr.push({
						validator: (rule, value, callback) => {
							if (!value) {
								return false;
							}
							let arr = value.split(',')
							return arr.length <= row.maximum;
						},
						message: '最多只能选择'+row.maximum+'项',
						// 可以单个或者同时写两个触发验证方式
						trigger: ['change', 'blur']
					});
				}
			}
			return rule_arr;
		}
	}
}


//登录成功跳转
export const loginfunc = {
	methods: {
		//登录成功
		success(index) {
			//不在H5
			// #ifndef H5
			uni.navigateBack({
				delta: index
			})
			// #endif
			// 在H5 刷新导致路由丢失
			// #ifdef H5
			// 默认返回首页
			uni.switchTab({
				url: '/pages/index/index'
			});
			// #endif
		},
		// #ifdef H5
		async goAuth() {
			// 微信公众号H5 微信登录
			if (isWeiXinBrowser()) {
				let url = '',authUrl = ''
				if (window.location.hash != '') {
					url = window.location.origin + window.location.pathname + '#/pages/login/auth'
				} else {
					url = window.location.origin + window.location.pathname.replace(/pages.*/,'pages/login/auth');
				};
				console.log(url)
				// return
				// 获取配置信息，appid
				this.$u.api.getInit().then(res => {
					if(res.code == 1) {
						let redirect_url = encodeURIComponent(url)
						console.log(res.data.app_id,redirect_url,'https%3A%2F%2Fcrmdemo.rycl.vip%2Fh5%2Fpages%2Flogin%2Fauth')
						// 微信授权获取code地址
						authUrl = 'https://open.weixin.qq.com/connect/oauth2/authorize?appid=' + res.data.app_id + '&redirect_uri=' + redirect_url + '&response_type=code&scope=snsapi_userinfo&state=STATE#wechat_redirect'
						var pages = getCurrentPages()
						let len = pages.length
						if (len > 1) {
							let url = pages[len - 1].route;
							if (url.indexOf('login') != -1) {
								//找到上一个不是登录页面
								for (let i = len - 1; i >= 0; i--) {
									if (pages[i].route.indexOf('login') == -1) {
										this.$u.vuex('vuex_lasturl', '/' + pages[i].route + this.$u.queryParams(pages[i]
											.options));
										break;
									}
								}
							} else {
								this.$u.vuex('vuex_lasturl', '/' + url + this.$u.queryParams(pages[pages.length - 1]
									.options))
							}
						}
						// 跳转微信授权
						window.location.href = authUrl
					} else {
						this.$u.toast(res.msg);
					}
				})
			}
		},
		// #endif
		// #ifdef H5
		async goQyWxAuth() {
			// 企业微信H5 登录
			let url = '',authUrl = ''
			if (window.location.hash != '') {
				url = window.location.origin + window.location.pathname + '#/pages/login/auth'
			} else {
				url = window.location.origin + window.location.pathname.replace(/pages.*/,'pages/login/auth');
			};
			console.log(url)
			// return
			// 获取企业微信配置信息，appid
			this.$u.api.getQyH5().then(res => {
				console.log(res)
				if(res.code == 1) {
					let redirect_url = encodeURIComponent(url)
					// 微信授权获取code地址
					authUrl = 'https://open.weixin.qq.com/connect/oauth2/authorize?appid=' + res.data.ag_config.corpid + '&redirect_uri=' + redirect_url + '&response_type=code&scope=snsapi_base&state=&agentid=' + res.data.ag_config.agentid + '#wechat_redirect'
					var pages = getCurrentPages()
					let len = pages.length
					if (len > 1) {
						let url = pages[len - 1].route;
						if (url.indexOf('login') != -1) {
							//找到上一个不是登录页面
							for (let i = len - 1; i >= 0; i--) {
								if (pages[i].route.indexOf('login') == -1) {
									this.$u.vuex('vuex_lasturl', '/' + pages[i].route + this.$u.queryParams(pages[i]
										.options));
									break;
								}
							}
						} else {
							this.$u.vuex('vuex_lasturl', '/' + url + this.$u.queryParams(pages[pages.length - 1]
								.options))
						}
					}
					console.log(authUrl)
					// 跳转微信授权
					window.location.href = authUrl
				} else {
					this.$u.toast(res.msg);
				}
			})
		},
		// #endif
	}
}
