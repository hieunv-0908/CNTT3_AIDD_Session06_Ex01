import {useEffect, useState} from 'react';
import {formatDateVN} from './date.js';

const CURRENT_USER = 'Nam';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = () => {
    setLoading(true);
    setError('');
    fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(setBookings)
      .catch(() => setError('Không tải được danh sách lịch đặt'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setCancelling(true);
    setError('');
    setStatusMessage('');
    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || 'Không thể hủy lịch');
      } else {
        setBookings((current) =>
          current.map((item) => (item.id === pendingCancel.id ? result.booking : item)),
        );
        setStatusMessage('Đã hủy lịch đặt phòng');
        setPendingCancel(null);
      }
    } catch {
      setError('Không thể kết nối máy chủ');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section aria-labelledby="my-bookings-heading">
      <h1 id="my-bookings-heading" className="page-title">Lịch của tôi</h1>

      {error && <p className="status-banner error" role="alert">{error}</p>}
      {statusMessage && <p className="status-banner success" role="status">{statusMessage}</p>}

      {!loading && !error && bookings.length === 0 && (
        <div className="card empty-card">
          <p className="card-meta">Bạn chưa có lịch đặt phòng nào.</p>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="card booking-card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.roomName}</p>
                  <p className="card-meta">
                    {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                  <div className="badge-row">
                    <span className={isCancelled ? 'badge badge-cancelled' : 'badge badge-booked'}>
                      {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                    </span>
                  </div>
                </div>
                {!isCancelled && (
                  <div className="card-footer">
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setPendingCancel(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
        >
          <div className="modal-card">
            <h2 id="cancel-dialog-title" className="modal-title">Xác nhận hủy lịch</h2>
            <p className="modal-text">
              Bạn có chắc chắn muốn hủy lịch "{pendingCancel.title}" tại {pendingCancel.roomName} (
              {formatDateVN(pendingCancel.date)} · {pendingCancel.startTime}–{pendingCancel.endTime})?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setPendingCancel(null)}
                disabled={cancelling}
              >
                Quay lại
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={confirmCancel}
                disabled={cancelling}
              >
                Xác nhận hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
