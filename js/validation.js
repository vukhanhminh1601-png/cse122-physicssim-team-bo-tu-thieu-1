/**
 * js/validation.js
 * Bộ helper kiểm tra hợp lệ biểu mẫu (Form Validation) và hiển thị lỗi trực quan.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const rules = {
  required: (msg = 'Trường này không được để trống.') => (value) => {
    if (value === null || value === undefined || String(value).trim() === '') {
      return msg;
    }
    return null;
  },

  email: (msg = 'Định dạng email không hợp lệ.') => (value) => {
    if (!value) return null;
    return EMAIL_REGEX.test(String(value).trim()) ? null : msg;
  },

  minLength: (min, msg) => (value) => {
    if (!value) return null;
    return String(value).trim().length >= min
      ? null
      : (msg || `Vui lòng nhập tối thiểu ${min} ký tự.`);
  },

  maxLength: (max, msg) => (value) => {
    if (!value) return null;
    return String(value).trim().length <= max
      ? null
      : (msg || `Không được vượt quá ${max} ký tự.`);
  },

  numberRange: (min, max, msg) => (value) => {
    const num = Number(value);
    if (Number.isNaN(num) || num < min || num > max) {
      return msg || `Giá trị phải nằm trong khoảng ${min} đến ${max}.`;
    }
    return null;
  },

  matchField: (otherFieldName, msg = 'Giá trị nhập lại không khớp.') => (value, allValues) => {
    return value === allValues[otherFieldName] ? null : msg;
  }
};

/**
 * Hiển thị thông báo lỗi dưới ô nhập liệu.
 */
export function showFieldError(inputEl, message) {
  if (!inputEl) return;
  inputEl.classList.add('is-invalid');
  const group = inputEl.closest('.form-group');
  if (!group) return;
  let errorEl = group.querySelector('.form-error');
  if (!errorEl) {
    errorEl = document.createElement('div');
    errorEl.className = 'form-error';
    group.appendChild(errorEl);
  }
  errorEl.textContent = message;
}

/**
 * Xóa trạng thái lỗi của ô nhập liệu.
 */
export function clearFieldError(inputEl) {
  if (!inputEl) return;
  inputEl.classList.remove('is-invalid');
  const group = inputEl.closest('.form-group');
  const errorEl = group ? group.querySelector('.form-error') : null;
  if (errorEl) errorEl.textContent = '';
}

/**
 * Kiểm tra toàn bộ form theo schema { fieldName: [rule1, rule2, ...] }.
 * Trả về { valid: boolean, data: object, errors: object }.
 */
export function validateForm(formEl, schema) {
  const formData = new FormData(formEl);
  const data = {};
  for (const [key, val] of formData.entries()) {
    data[key] = typeof val === 'string' ? val.trim() : val;
  }

  const errors = {};
  let firstInvalidEl = null;

  for (const [fieldName, fieldRules] of Object.entries(schema)) {
    const inputEl = formEl.querySelector(`[name="${fieldName}"]`);
    clearFieldError(inputEl);

    const val = inputEl?.type === 'checkbox' ? inputEl.checked : (data[fieldName] ?? '');
    data[fieldName] = val;

    for (const ruleFn of fieldRules) {
      const errorMessage = ruleFn(val, data);
      if (errorMessage) {
        errors[fieldName] = errorMessage;
        showFieldError(inputEl, errorMessage);
        if (!firstInvalidEl && inputEl) firstInvalidEl = inputEl;
        break;
      }
    }

    // Gắn tự động xóa lỗi khi người dùng sửa lại input
    if (inputEl && !inputEl.dataset.validationBound) {
      inputEl.dataset.validationBound = '1';
      inputEl.addEventListener('input', () => clearFieldError(inputEl));
      inputEl.addEventListener('change', () => clearFieldError(inputEl));
    }
  }

  if (firstInvalidEl) {
    firstInvalidEl.focus();
  }

  return {
    valid: Object.keys(errors).length === 0,
    data,
    errors
  };
}
