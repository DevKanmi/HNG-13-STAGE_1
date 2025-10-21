class MemoryDB {
  constructor() {
    this.strings = new Map();
  }

  create(data) {
    const record = {
      id: data.id,
      value: data.value,
      properties: {
        length: data.length,
        is_palindrome: data.is_palindrome,
        unique_characters: data.unique_characters,
        word_count: data.word_count,
        sha256_hash: data.sha256_hash,
        character_frequency: data.character_frequency
      },
      created_at: new Date().toISOString()
    };
    this.strings.set(data.value, record);
    return record;
  }


  findByValue(value) {
    return this.strings.get(value) || null;
  }


  findAll() {
    return Array.from(this.strings.values());
  }


  delete(value) {
    return this.strings.delete(value);
  }


  clear() {
    this.strings.clear();
  }

}

// Export singleton instance
const db = new MemoryDB();
module.exports = db;
