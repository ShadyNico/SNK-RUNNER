import { apiClient } from './api-client.js';

class DatabaseRankingService {
  async getTopScores(limit = 10) {
    return apiClient.get(`/ranking?limit=${encodeURIComponent(limit)}`);
  }

  async fetchRankings(limit = 'all') {
    return apiClient.get(`/rankings?limit=${encodeURIComponent(limit)}`);
  }

  async saveRankingRecord(gameData) {
    return apiClient.post('/rankings', {
      user_id: gameData.user_id ?? gameData.userId,
      run_id: gameData.run_id ?? gameData.runId,
      score: gameData.score ?? gameData.distance,
      coins: gameData.coins ?? gameData.coinsCollected ?? gameData.monedasRecolectadas,
      difficulty: gameData.difficulty
    });
  }
}

export const rankingService = new DatabaseRankingService();
