export async function getSession() {
  const response = await fetch('/djangoapp/session');
  if (!response.ok) throw new Error('Could not check the session.');
  return response.json();
}

export async function submitAuth(action, fields = {}) {
  await getSession();
  const cookie = document.cookie.split('; ').find(value => value.startsWith('csrftoken='));
  const token = cookie ? decodeURIComponent(cookie.slice('csrftoken='.length)) : '';
  const response = await fetch('/djangoapp/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': token },
    body: JSON.stringify(fields),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error || result?.status || 'The request could not be completed.');
  if (action === 'logout') sessionStorage.removeItem('username');
  else if (result.userName) sessionStorage.setItem('username', result.userName);
  return result;
}
