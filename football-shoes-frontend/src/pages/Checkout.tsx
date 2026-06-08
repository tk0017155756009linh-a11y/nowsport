import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { useCheckoutStore } from '../store/useCheckoutStore';
import { useOrderStore } from '../store/useOrderStore';
import { useAuthStore } from '../store/useAuthStore';
import Loading from '../components/Loading';
import Toast from '../components/Toast';
import { getErrorMessage } from '../utils/apiError';

export default function Checkout() {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart, loadCart } = useCartStore();
  const errorBoxRef = useRef<HTMLDivElement>(null);
  const { form, updateForm, isSubmitting, error, validateForm, resetForm, setSubmitting } = useCheckoutStore();
  const { createOrder } = useOrderStore();
  const { isAuthenticated } = useAuthStore();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (items.length === 0 && !orderSuccess) {
      navigate('/cart');
      return;
    }
  }, [isAuthenticated, items.length, navigate, orderSuccess]);

  useEffect(() => {
    if (isAuthenticated) {
      void loadCart();
    }
  }, [isAuthenticated, loadCart]);

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      errorBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setShowConfirmDialog(true);
  };

  const confirmOrder = async () => {
    setShowConfirmDialog(false);

    try {
      setSubmitting(true);
      await loadCart();
      if (useCartStore.getState().items.length === 0) {
        showToast('Giỏ hàng trên hệ thống đang trống. Vui lòng thêm sản phẩm rồi thử lại.', 'error');
        return;
      }

      await createOrder({
        receiverName: form.receiverName,
        phone: form.phone,
        shippingAddress: form.shippingAddress,
        note: `Phương thức thanh toán: ${form.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng' : 'Thanh toán qua VNPAY'}${form.note ? ` | Ghi chú: ${form.note}` : ''}`
      });

      setOrderSuccess(true);
      clearCart();
      resetForm();
      showToast('Đặt hàng thành công! Cảm ơn bạn đã mua sắm tại NowSport.', 'success');

      setTimeout(() => {
        navigate('/');
      }, 2000);

    } catch (err: unknown) {
      showToast(getErrorMessage(err, 'Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return <Loading />;
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-md">
          <p className="text-2xl font-bold text-green-700 mb-2">Đặt hàng thành công</p>
          <p className="text-gray-600 text-sm">Cảm ơn bạn đã mua sắm tại NowSport. Đang chuyển về trang chủ...</p>
        </div>
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    );
  }

  if (items.length === 0) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Thanh toán</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Order Summary */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Tóm tắt đơn hàng</h2>

            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.variantId} className="flex items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h3 className="font-medium">{item.name}</h3>
                    <p className="text-sm text-gray-600">Size: {item.size}</p>
                    <p className="text-sm text-gray-600">Số lượng: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{(item.price * item.quantity).toLocaleString()}đ</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t mt-4 pt-4">
              <div className="flex justify-between text-lg font-semibold">
                <span>Tổng cộng:</span>
                <span>{totalPrice().toLocaleString()}đ</span>
              </div>
            </div>
          </div>

          {/* Checkout Form */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Thông tin giao hàng</h2>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  ref={errorBoxRef}
                  className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên người nhận *
                </label>
                <input
                  type="text"
                  value={form.receiverName}
                  onChange={(e) => updateForm('receiverName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                  required
                  placeholder="Nhập tên người nhận"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateForm('phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                  required
                  placeholder="Nhập số điện thoại"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Địa chỉ giao hàng *
                </label>
                <textarea
                  value={form.shippingAddress}
                  onChange={(e) => updateForm('shippingAddress', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                  required
                  placeholder="Nhập địa chỉ giao hàng chi tiết"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ghi chú
                </label>
                <textarea
                  value={form.note}
                  onChange={(e) => updateForm('note', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                  placeholder="Ghi chú thêm (tùy chọn)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phương thức thanh toán *
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={form.paymentMethod === 'COD'}
                      onChange={() => updateForm('paymentMethod', 'COD')}
                    />
                    Thanh toán khi nhận hàng (COD)
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={form.paymentMethod === 'VNPAY'}
                      onChange={() => updateForm('paymentMethod', 'VNPAY')}
                    />
                    Thanh toán qua VNPAY
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-red-600 text-white py-3 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 flex items-center justify-center"
              >
                {isSubmitting ? <Loading /> : 'Tiến hành thanh toán'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1100]">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Xác nhận đặt hàng</h3>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Vui lòng kiểm tra lại thông tin:</p>
              <div className="text-sm space-y-1">
                <p><strong>Người nhận:</strong> {form.receiverName}</p>
                <p><strong>Số điện thoại:</strong> {form.phone}</p>
                <p><strong>Địa chỉ:</strong> {form.shippingAddress}</p>
                <p><strong>Thanh toán:</strong> {form.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : 'Thanh toán qua VNPAY'}</p>
                <p><strong>Tổng tiền:</strong> {totalPrice().toLocaleString()}đ</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                onClick={confirmOrder}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {isSubmitting ? <Loading /> : 'Xác nhận đặt hàng'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}