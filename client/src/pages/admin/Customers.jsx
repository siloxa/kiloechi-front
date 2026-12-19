import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { formatDate, formatMoney, formatNumber } from '../../lib/format.js';

export default function Customers() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/users').then(setUsers).catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <div className="admin__head"><h1>مشتریان</h1></div>
      {error && <p className="error">{error}</p>}
      {!users && !error && <p className="muted">در حال بارگذاری…</p>}
      {users && (
        <div className="card table-wrap">
          <table className="table table--cards">
            <thead>
              <tr><th>نام</th><th>نام کاربری</th><th>موبایل</th><th>نقش</th><th>سفارش‌ها</th><th>مجموع خرید</th><th>تاریخ عضویت</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="is-main"><strong>{u.name}</strong></td>
                  <td data-label="نام کاربری"><span dir="ltr">{u.username}</span></td>
                  <td data-label="موبایل">{u.phone ? <a href={`tel:${u.phone}`} dir="ltr">{u.phone}</a> : <span className="muted">—</span>}</td>
                  <td data-label="نقش">{u.role === 'admin' ? <span className="dtag is-live">مدیر</span> : 'مشتری'}</td>
                  <td data-label="سفارش‌ها">{formatNumber(u.order_count)}</td>
                  <td data-label="مجموع خرید">{formatMoney(u.spent)}</td>
                  <td data-label="تاریخ عضویت" className="muted small">{formatDate(u.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
