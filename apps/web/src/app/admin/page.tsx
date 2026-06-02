'use client';

/** Админ-панель — подключается к /api/v1/admin/* с JWT роли admin */
export default function AdminPage() {
  return (
    <div>
      <h1>Админ-панель</h1>
      <p>Эндпоинты:</p>
      <ul className="sector-list">
        <li>GET /admin/users</li>
        <li>GET /admin/withdrawals/pending</li>
        <li>POST /admin/settings</li>
        <li>POST /admin/giveaways</li>
        <li>POST /admin/tournaments</li>
        <li>GET /admin/audit-logs</li>
      </ul>
      <p>Назначьте role=admin в БД для Telegram-пользователя.</p>
    </div>
  );
}
