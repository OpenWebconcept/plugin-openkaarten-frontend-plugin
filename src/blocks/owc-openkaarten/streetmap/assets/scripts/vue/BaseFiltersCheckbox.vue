<script setup>
import BaseTooltipCardClose from './BaseTooltipCardClose.vue';
import { decodeEntities } from '../utils/decode-entities.js';

defineProps({
  title: {
    type: String,
    required: true,
  },
  id: {
    type: Number,
    required: true,
  },
  idPrefix: {
    type: [String, Number],
    default: '',
  },
  color: {
    type: String,
    required: true,
  },
  selected: {
    type: Boolean,
    required: true,
    default: false,
  },
});

const emit = defineEmits(['onChange']);
</script>

<template>
	<label
		:for="`owc-checkbox-${idPrefix}-${id}`"
		role="checkbox"
		:aria-checked="selected"
		class="owc-openkaarten-streetmap__filters__checkbox"
		><span class="owc-openkaarten-streetmap__filters__checkbox__label">{{
			decodeEntities(title)
		}}</span>
		<input
			:id="`owc-checkbox-${idPrefix}-${id}`"
			type="checkbox"
			:checked="selected"
			@change="$emit('onChange', id, !selected)"
		/>
		<span class="owc-openkaarten-streetmap__filters__checkbox__mark"></span>
	</label>
</template>

<style scoped lang="scss">
.owc-openkaarten-streetmap__filters__checkbox {
	display: block;
	position: relative;
	padding-left: 30px; // 20px checkbox + 2px border + 8px gap
	margin-bottom: 16px;
	min-width: 0;
	overflow-wrap: break-word;
	hyphens: auto;
	hyphenate-limit-chars: 15;
	cursor: pointer;
	-webkit-user-select: none;
	-moz-user-select: none;
	-ms-user-select: none;
	user-select: none;

	&:focus-within {
		outline: 2px solid var(--owc-filters-primary);
	}

	&__label {
		font-size: 18px;
		font-style: normal;
		font-weight: 700;
		line-height: 120%;
		color: var(--owc-filters-checkbox-label-color);
	}

	input {
		position: absolute;
		opacity: 0;
		cursor: pointer;
		height: 0;
		width: 0;
	}

	&__mark {
		position: absolute;
		top: 2px;
		left: 2px;
		height: 18px;
		width: 18px;
		background-color: #fff;
		border: 1px solid var(--owc-filters-secondary);
		border-radius: 3px;

		&:after {
			content: '';
			position: absolute;
			display: none;
			left: 5px;
			top: 1px;
			width: 6px;
			height: 10px;
			border: solid white;
			border-width: 0 3px 3px 0;
			-webkit-transform: rotate(45deg);
			-ms-transform: rotate(45deg);
			transform: rotate(45deg);
		}
	}

	&:hover {
		input ~ .owc-openkaarten-streetmap__filters__checkbox__mark {
			background-color: #efefef;
		}
	}

	input:checked ~ .owc-openkaarten-streetmap__filters__checkbox__mark {
		background-color: var(--owc-filters-primary);
		border-color: var(--owc-filters-primary);
		&::after {
			display: block;
		}
	}
}
</style>