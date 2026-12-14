import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw || '{}');
};

const bookingSelect = `
  SELECT
    b.id,
    b.room_id AS roomId,
    r.name AS roomName,
    b.owner,
    b.title,
    b.date,
    b.start_time AS startTime,
    b.end_time AS endTime,
    b.status
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
`;

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id').all());
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const date = url.searchParams.get('date');
    const owner = url.searchParams.get('owner');
    const clauses = [];
    const params = [];

    if (date) {
      clauses.push('b.date = ?', "b.status = 'booked'");
      params.push(date);
    }
    if (owner) {
      clauses.push('b.owner = ?');
      params.push(owner);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = db.prepare(`${bookingSelect} ${where} ORDER BY b.date ASC, b.start_time ASC, b.id ASC`).all(...params);
    return send(response, 200, rows);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu không hợp lệ'});
    }

    const {roomId, owner, title, date, startTime, endTime} = payload;
    const trimmedTitle = typeof title === 'string' ? title.trim() : '';
    const trimmedOwner = typeof owner === 'string' ? owner.trim() : '';

    if (!roomId || !trimmedOwner || !trimmedTitle || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!room) {
      return send(response, 404, {error: 'Không tìm thấy phòng'});
    }

    const clash = db
      .prepare("SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?")
      .get(roomId, date, endTime, startTime);
    if (clash) {
      return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    }

    const info = db
      .prepare("INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')")
      .run(roomId, trimmedOwner, trimmedTitle, date, startTime, endTime);

    return send(response, 201, {ok: true, id: Number(info.lastInsertRowid)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const id = Number(cancelMatch[1]);
    const existing = db.prepare('SELECT id, status FROM bookings WHERE id = ?').get(id);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
    }

    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
    const updated = db.prepare(`${bookingSelect} WHERE b.id = ?`).get(id);
    return send(response, 200, {ok: true, booking: updated});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
