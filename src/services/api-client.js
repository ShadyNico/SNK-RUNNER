class ApiClient {
  async get(path) {
    return this.#request(path);
  }

  async post(path, body = {}) {
    return this.#request(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
  }

  async #request(path, options = {}) {
    const response = await fetch(`/api${path}`, {
      credentials: 'include',
      ...options
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.error || 'No se pudo conectar con el servidor.');
    }
    return payload;
  }
}

export const apiClient = new ApiClient();
