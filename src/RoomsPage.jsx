import {useEffect, useState} from 'react';
import {formatDateVN} from './date.js';

export default function RoomsPage({onSelectRoom}) {
  const [selectedDate, setSelectedDate] = useState('2026-12-14');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([
      fetch('/api/rooms').then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      }),
      fetch(`/api/bookings?date=${encodeURIComponent(selectedDate)}`).then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      }),
    ])
      .then(([roomsData, bookingsData]) => {
        if (cancelled) return;
        setRooms(roomsData);
        setBookings(bookingsData);
      })
      .catch(() => {
        if (!cancelled) setError('Không tải được danh sách phòng họp');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  const bookingsByRoom = new Map();
  for (const booking of bookings) {
    const list = bookingsByRoom.get(booking.roomId) || [];
    list.push(booking);
    bookingsByRoom.set(booking.roomId, list);
  }

  return (
    <section aria-labelledby="rooms-heading">
      <h1 id="rooms-heading" className="page-title">Phòng họp</h1>

      <div className="toolbar">
        <label className="date-pill" htmlFor="rooms-date">
          <span>Ngày: {formatDateVN(selectedDate)}</span>
          <input
            id="rooms-date"
            name="selectedDate"
            type="date"
            aria-label="Chọn ngày xem phòng"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) setSelectedDate(event.target.value);
            }}
            onClick={(event) => {
              try {
                event.currentTarget.showPicker?.();
              } catch {
                // Browsers without showPicker fall back to standard input focus.
              }
            }}
          />
        </label>
      </div>

      {error && <p className="status-banner error" role="alert">{error}</p>}

      {!loading && !error && (
        <div className="card-grid">
          {rooms.map((room) => {
            const roomBookings = bookingsByRoom.get(room.id) || [];
            return (
              <article key={room.id} className="card room-card">
                <div className="card-body">
                  <h2 className="card-title">{room.name}</h2>
                  <p className="card-meta">Sức chứa: {room.capacity} người</p>
                  <div className="slot-list">
                    {roomBookings.length > 0 ? (
                      roomBookings.map((booking) => (
                        <p key={booking.id} className="slot-item">
                          {booking.startTime}–{booking.endTime} đã đặt
                        </p>
                      ))
                    ) : (
                      <p className="slot-item">Còn trống cả ngày</p>
                    )}
                  </div>
                </div>
                <div className="card-footer">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onSelectRoom(room.id, selectedDate)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
