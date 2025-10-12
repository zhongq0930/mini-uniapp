<template>
	<view>
		<!-- 自定义字段 -->
		<block v-for="(item,index) in fieldsList" :key="index">
			<!-- 字符 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':' "
				v-if="item.type == 'string'"
			>
				<u-input type="text" :border="border" :placeholder="'请填写' + item.title + item.rule" v-model="forms[item.name]"></u-input>
			</u-form-item>
			<!-- 文本 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':' "
				v-if="item.type == 'text'"
			>
				<u-input type="textarea" :border="border" :placeholder="'请填写' + item.title" @focus="textareaFocus(item.name)" :value="forms[item.name]" @blur="textareaBlur"></u-input>
			</u-form-item>
			<!-- 数字 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':' "
				v-if="item.type == 'number'"
			>
				<u-input type="digit" :border="border" :placeholder="'请填写' + item.title" v-model="forms[item.name]"></u-input>
			</u-form-item>
			<!-- 多选框 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':' "
				v-if="item.type == 'checkbox'"
			>
				<fa-check-radio :faList="item.content_list" v-model="forms[item.name]" :checkValue="item.value || item.defaultvalue"></fa-check-radio>
			</u-form-item>
			<!-- 单选框 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':' "
				v-if="item.type == 'radio'"
			>
				<fa-check-radio
					:faList="item.content_list"
					type="radio"
					v-model="forms[item.name]"
					:checkValue="item.value || item.defaultvalue"
				></fa-check-radio>
			</u-form-item>
			<!-- 编辑器 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':' "
				v-if="item.type == 'editor'"
			>
				<u-input type="textarea" :border="border" @focus="textareaFocus(item.name)" :value="forms[item.name]" @blur="textareaBlur" />
			</u-form-item>
			<!-- 日期 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':' "
				v-if="item.type == 'date'"
			>
				<u-input
					:border="border"
					type="select"
					:select-open="showPicker && mode == 'date'"
					v-model="forms[item.name]"
					:placeholder="'请选择' + item.title"
					@click="selectPicker('date', item.name)"
				></u-input>
			</u-form-item>
			<!-- 时间 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':' "
				v-if="item.type == 'time'"
			>
				<u-input
					:border="border"
					type="select"
					:select-open="showPicker && mode == 'time'"
					v-model="forms[item.name]"
					:placeholder="'请选择' + item.title"
					@click="selectPicker('time', item.name)"
				></u-input>
			</u-form-item>
			<!-- 日期时间 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':' "
				v-if="item.type == 'datetime'"
			>
				<u-input
					:border="border"
					type="select"
					:select-open="showPicker && mode == 'datetime'"
					v-model="forms[item.name]"
					:placeholder="'请选择' + item.title"
					@click="selectPicker('datetime', item.name)"
				></u-input>
			</u-form-item>
			<!-- 日期区间 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':' "
				v-if="item.type == 'datetimerange'"
			>
				<u-input
					:border="border"
					type="select"
					:select-open="calendarShow"
					v-model="forms[item.name]"
					:placeholder="'请选择' + item.title"
					@click="
						calendarShow = true;
						time_field = item.name;
					"
				></u-input>
			</u-form-item>
			<!-- 关联城市 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':'"
				v-if="item.type == 'city'"
			>
				<u-input
					:border="border"
					type="select"
					:select-open="cityShow"
					v-model="forms[item.name]"
					:placeholder="'请选择' + item.title"
					@click="
						cityShow = true;
						city_field = item.name;
					"
				></u-input>
			</u-form-item>
			<!-- 列表单选 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':'"
				v-if="item.type == 'select'"
			>
				<fa-selects
					:fa-list="item.content_list"
					:title="item.title"
					:checkeType="item.type"
					:showValue="item.value || item.defaultvalue"
					v-model="forms[item.name]"
				></fa-selects>
			</u-form-item>
			<!-- 列表多选 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':'"
				v-if="item.type == 'selects'"
			>
				<fa-selects
					:fa-list="item.content_list"
					:title="item.title"
					:checkeType="item.type"
					:showValue="item.value || item.defaultvalue"
					v-model="forms[item.name]"
				></fa-selects>
			</u-form-item>
			<!-- 关联单选 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':'"
				v-if="item.type == 'selectpage'"
			>
				<fa-selectpages
					:fa-id="item.id"
					:title="item.title"
					:checkeType="item.type"
					:showField="item.setting.field"
					:keyField="item.setting.primarykey"
					:showValue="(forms[item.name] ? forms[item.name] : item.value) || item.defaultvalue"
					v-model="forms[item.name]"
				></fa-selectpages>
			</u-form-item>
			<!-- 关联多选 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':'"
				v-if="item.type == 'selectpages'"
			>
				<fa-selectpages
					:fa-id="item.id"
					:title="item.title"
					:checkeType="item.type"
					:showField="item.setting.field"
					:keyField="item.setting.primarykey"
					:showValue="(forms[item.name] ? forms[item.name] : item.value) || item.defaultvalue"
					v-model="forms[item.name]"
				></fa-selectpages>
			</u-form-item>
			<!-- 单图 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':'"
				v-if="item.type == 'image'"
			>
				<upload-media v-model="forms[item.name]"></upload-media>
			</u-form-item>
			<!-- 多图 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':'"
				v-if="item.type == 'images'"
			>
				<upload-media v-model="forms[item.name]" :limit="item.maximum"></upload-media>
			</u-form-item>
      <!-- 单视频 -->
      <u-form-item
          :label-position="labelPosition"
          label-width="160"
          :prop="item.name"
          :required="item.idRequired"
          :label="item.title + ':'"
          v-if="item.type == 'video'"
      >
        <upload-media v-model="forms[item.name]" uploadType="video" @input="handleMediaInput($event, item.name)"></upload-media>
      </u-form-item>
      <!-- 单视频 -->
      <u-form-item
          :label-position="labelPosition"
          label-width="160"
          :prop="item.name"
          :required="item.idRequired"
          :label="item.title + ':'"
          v-if="item.type == 'videos'"
      >
        <upload-media v-model="forms[item.name]" :limit="item.maximum" uploadType="video" @input="handleMediaInput($event, item.name)"></upload-media>
      </u-form-item>
			<!-- 单文件 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':'"
				v-if="item.type == 'file'"
			>
				<fa-upload-file v-model="forms[item.name]" :isDom="true" :showValue="item.value"></fa-upload-file>
			</u-form-item>
			<!-- 多文件 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':'"
				v-if="item.type == 'files'"
			>
				<fa-upload-file v-model="forms[item.name]" fileType="many" :isDom="true" :showValue="item.value"></fa-upload-file>
			</u-form-item>
			<!-- 开关 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':'"
				v-if="item.type == 'switch'"
			>
				<fa-switch v-model="forms[item.name]" :defvalue="item.value || 0"></fa-switch>
			</u-form-item>
			<!-- 数组 -->
			<u-form-item
				:label-position="labelPosition"
				label-width="160"
				:prop="item.name"
				:required="item.idRequired"
				:label="item.title + ':' "
				v-if="item.type == 'array'"
			>
				<fa-array
					:faKey="item.setting.key"
					:faVal="item.setting.value"
					v-model="forms[item.name]"
					:showValue="item.value || item.content_list"
				></fa-array>
			</u-form-item>
		</block>
		<!-- 时间选择 -->
		<u-picker v-model="showPicker" mode="time" :params="params" @confirm="pickerResult"></u-picker>
		<!-- 日期区间 -->
		<u-calendar v-model="calendarShow" mode="range" @change="calendarResult" max-date="3000-01-01"></u-calendar>
		<!-- 城市 -->
		<fa-citys v-model="cityShow" @city-change="cityResult"></fa-citys>
	</view>
</template>

<script>
import Emitter from '@/uview-ui/libs/util/emitter.js';
export default {
	name: 'fa-fields',
	mixins: [Emitter],
	props: {
		fields:{
			type:[String, Object,Array],
			default:''
		},
		form: {
			type:[Object,Array],
			default:''
		},
		rules: {
			type:[String, Object,Array],
			default:''
		},
		labelPosition: {
			type:[String],
			default:''
		},
		border: {
			type:[Boolean],
			default:'false'
		}
	},
	data() {
		return {
			calendarShow: false,
			cityShow: false,
			showPicker: false,
			params: {},
			city_field: '',
			time_field: '',
			forms: {},
			textareaName: '',
			fieldsList: [],
		};
	},
	watch: {
		
	},
	created() {
		// 子组件不能修改props传过来的值，需要替换成data数据
		this.forms = this.form
		// 子组件通过v-modal改变父组件中的值
		this.$emit("input",this.forms)
		// 添加是否是必填项，添加 idRequired 判断
		this.fields.forEach((item,index) => {
			if(item.rule.indexOf('required') != -1) {
				item.idRequired = true
			} else {
				item.idRequired = false
			}
		});
		// 赋值data数据 渲染，直接修改fields渲染不生效
		this.fieldsList = this.fields
	},
	methods: {
    handleMediaInput(value, fieldName) {
      console.log(value,'value')
      console.log(fieldName,'fieldName')

      this.$set(this.forms, fieldName, value);
    },

		//聚焦时触发 获取 textarea 当前字段名称
		textareaFocus(val){
			this.textareaName = val
		},
		//失去焦点时触发  优化微信小程序input、textarea快速删除时光标会跳到最后 处理：改用 textarea 失去焦点触发修改
		textareaBlur(val) {
			this.forms[this.textareaName] = val
		},
		//时间显示
		selectPicker(mode, field) {
			this.mode = mode;
			this.time_field = field;
			switch (mode) {
				case 'date':
					this.params = {
						year: true,
						month: true,
						day: true,
						hour: false,
						minute: false,
						second: false
					};
					break;
				case 'time':
					this.params = {
						year: false,
						month: false,
						day: false,
						hour: true,
						minute: true,
						second: true
					};
					break;
				case 'datetime':
					this.params = {
						year: true,
						month: true,
						day: true,
						hour: true,
						minute: true,
						second: true
					};
					break;
			}
			this.showPicker = true;
		},
		//时间的选择结果
		pickerResult(e) {
			switch (this.mode) {
				case 'date':
					this.$set(this.forms, this.time_field, e.year + '-' + e.month + '-' + e.day);
					break;
				case 'time':
					this.$set(this.forms, this.time_field, e.hour + ':' + e.minute + ':' + e.second);
					break;
				case 'datetime':
					this.$set(this.forms, this.time_field, e.year + '-' + e.month + '-' + e.day + ' ' + e.hour + ':' + e.minute + ':' + e.second);
					break;
			}
		},
		//时间范围选择的结果
		calendarResult(e) {
			this.$set(this.forms, this.time_field, e.startDate + ' 00:00:00 - ' + e.endDate + ' 23:59:59');
		},
		//城市选择
		cityResult(e) {
			this.$set(this.forms, this.city_field, e[0].label + '/' + e[1].label+ '/' + e[2].label)
		},
	}
};
</script>

<style lang="scss"></style>
