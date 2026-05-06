import { apiClient } from './api-client.js';

class DatabaseRankingService {
  async getTopScores(limit = 10) {
    return apiClient.get(`/ranking?limit=${encodeURIComponent(limit)}`);
  }
}

export const rankingService = new DatabaseRankingService();
