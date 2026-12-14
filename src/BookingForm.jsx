import {useEffect, useState} from 'react';
import {formatDateVN} from './date.js';

const DEFAULT_FORM = {
  roomId: '1',
  owner: 'Nam',
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

export default function BookingForm({prefill}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [message, setMessage] = useState({text: '', isError: false});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms);
  }, []);

  useEffect(() => {
    if (!prefill) return;
    setForm((current) => ({
      ...current,
      roomId: String(prefill.roomId),
      date: prefill.date,
    }));
    setMessage({text: '', isError: false});
  }, [prefill]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage({text: '', isError: false});
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.ok) {
        setMessage({text: 'Đã đặt phòng', isError: false});
        setForm((current) => ({...current, title: ''}));
      } else {
        setMessage({text: result.error || 'Không thể đặt phòng', isError: true});
      }
    } catch {
      setMessage({text: 'Không thể kết nối máy chủ', isError: true});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="booking-heading">
      <h1 id="booking-heading" className="page-title">Đặt phòng</h1>
      <form className="card form-card" onSubmit={submit}>
        <label className="form-field" htmlFor="booking-room">
          <span>Phòng</span>
          <select id="booking-room" name="roomId" {...field('roomId')}>
            {rooms.map((room) => (
              <option key={room.id} value={String(room.id)}>
                {room.name}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field" htmlFor="booking-title">
          <span>Nội dung</span>
          <input id="booking-title" name="title" type="text" placeholder="Nhập nội dung cuộc họp" {...field('title')} />
        </label>
        <label className="form-field" htmlFor="booking-date">
          <span>Ngày ({formatDateVN(form.date)})</span>
          <input id="booking-date" name="date" type="date" {...field('date')} />
        </label>
        <div className="time-row">
          <label className="form-field" htmlFor="booking-start">
            <span>Từ</span>
            <input id="booking-start" name="startTime" type="time" {...field('startTime')} />
          </label>
          <label className="form-field" htmlFor="booking-end">
            <span>Đến</span>
            <input id="booking-end" name="endTime" type="time" {...field('endTime')} />
          </label>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            Đặt phòng
          </button>
        </div>
        {message.text && (
          <p className={message.isError ? 'form-message error' : 'form-message success'} role="status">
            {message.text}
          </p>
        )}
      </form>
    </section>
  );
}
