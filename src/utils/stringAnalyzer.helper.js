const crypto = require('crypto');


const getLength = (str) => {
  return str.length;
}


const isPalindrome = (str) => {
  const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, '');
  return cleaned === cleaned.split('').reverse().join('');
}

const countUniqueCharacters = (str) => {
  return new Set(str).size;
}


const countWords = (str) => {
  return str.trim().split(/\s+/).filter(word => word.length > 0).length;
}


const generateHash = (str) => {
  return crypto.createHash('sha256').update(str).digest('hex');
}


const getCharacterFrequency = (str) => {
  const frequency = {};
  for (const char of str) {
    frequency[char] = (frequency[char] || 0) + 1;
  }
  return frequency;
}



exports.analyzeString = (value) => {

  return {
    id : generateHash(value),
    value,
    length: getLength(value),
    is_palindrome: isPalindrome(value),
    unique_characters: countUniqueCharacters(value),
    word_count: countWords(value),
    sha256_hash: generateHash(value),
    character_frequency: getCharacterFrequency(value)
  };
}

