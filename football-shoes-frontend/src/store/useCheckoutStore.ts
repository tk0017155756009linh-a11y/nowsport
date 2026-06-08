import { create } from 'zustand';

interface CheckoutForm {
  receiverName: string;
  phone: string;
  shippingAddress: string;
  note: string;
  paymentMethod: 'COD' | 'VNPAY';
}

interface CheckoutState {
  form: CheckoutForm;
  isSubmitting: boolean;
  error: string | null;

  // Actions
  updateForm: (field: keyof CheckoutForm, value: string) => void;
  resetForm: () => void;
  setSubmitting: (submitting: boolean) => void;
  setError: (error: string | null) => void;
  validateForm: () => boolean;
}

export const useCheckoutStore = create<CheckoutState>((set, get) => ({
  form: {
    receiverName: '',
    phone: '',
    shippingAddress: '',
    note: '',
    paymentMethod: 'COD'
  },
  isSubmitting: false,
  error: null,

  updateForm: (field, value) => {
    set((state) => ({
      form: {
        ...state.form,
        [field]: value
      }
    }));
  },

  resetForm: () => {
    set({
      form: {
        receiverName: '',
        phone: '',
        shippingAddress: '',
        note: '',
        paymentMethod: 'COD'
      },
      error: null
    });
  },

  setSubmitting: (submitting) => {
    set({ isSubmitting: submitting });
  },

  setError: (error) => {
    set({ error });
  },

  validateForm: () => {
    const { form } = get();
    const errors: string[] = [];

    if (!form.receiverName.trim()) {
      errors.push('Tên người nhận là bắt buộc');
    }

    if (!form.phone.trim()) {
      errors.push('Số điện thoại là bắt buộc');
    } else {
      const digits = form.phone.replace(/\D/g, '');
      let local = digits;
      if (local.startsWith('84')) {
        local = `0${local.slice(2)}`;
      }
      const vnMobile = /^0[35789]\d{8}$/;
      if (!vnMobile.test(local)) {
        errors.push('Số điện thoại không hợp lệ (VD: 0912345678)');
      }
    }

    if (!form.shippingAddress.trim()) {
      errors.push('Địa chỉ giao hàng là bắt buộc');
    }

    if (errors.length > 0) {
      set({ error: errors.join(', ') });
      return false;
    }

    set({ error: null });
    return true;
  }
}));