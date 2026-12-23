// The only place the UI talks to the server.
export async function sendMessage(message, employeeId) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, employee_id: employeeId || undefined }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Cannot reach the server. Is it running?');
  return data;
}
