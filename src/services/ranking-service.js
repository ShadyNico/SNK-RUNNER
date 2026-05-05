const STORAGE_KEY = 'snk_ranking_v1';

class LocalStorageRankingService {
  async saveScore(entry) {
    const records = await this.getTopScores(100);
    const next = {
      playerName: String(entry.playerName || 'Cadete').trim().slice(0, 14),
      score: Math.max(0, Number(entry.score) || 0),
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...records, next].sort((a, b) => b.score - a.score).slice(0, 100)));
  }

  async getTopScores(limit = 10) {
    try {
      const records = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return records.sort((a, b) => b.score - a.score).slice(0, limit);
    } catch {
      return [];
    }
  }

  async clearAll() {
    localStorage.removeItem(STORAGE_KEY);
  }
}

class FirebaseRankingService {
  async saveScore() {
    throw new Error('FirebaseRankingService requiere configurar Firestore.');
  }

  async getTopScores() {
    return [];
  }

  async clearAll() {}
}

export function createRankingService(provider = 'local') {
  if (provider === 'firebase') return new FirebaseRankingService();
  return new LocalStorageRankingService();
}
