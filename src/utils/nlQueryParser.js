const { error } = require("console");

const parseNaturalLanguageQuery = (query) => {

  const lowerQuery = query.toLowerCase().trim();
  const parsed_filters = {};
  const errors = [];

  // Pattern matching rules
  const patterns = {
    'single word': { word_count: 1 },
    'one word': { word_count: 1 },
    'two words': { word_count: 2 },
    'three words': { word_count: 3 },
    'four words': { word_count: 4 },
    'five words': { word_count: 5 },
    'multiple words': { word_count: null },

    'palindrome': { is_palindrome: true },
    'palindromic': { is_palindrome: true },
    'not palindrome': { is_palindrome: false },
    'non-palindrome': { is_palindrome: false },
    'non palindrome': { is_palindrome: false },
  };

  for (const [pattern, filters] of Object.entries(patterns)) {
    if (lowerQuery.includes(pattern)) {
      Object.assign(parsed_filters, filters);
    }
  }

  const longerThanMatch = lowerQuery.match(/(?:longer|more|greater)\s+than\s+(\d+)(?:\s+characters?)?/i);
  if (longerThanMatch) {
    parsed_filters.min_length = parseInt(longerThanMatch[1], 10) + 1;
  }

  const shorterThanMatch = lowerQuery.match(/(?:shorter|less|fewer)\s+than\s+(\d+)(?:\s+characters?)?/i);
  if (shorterThanMatch) {
    parsed_filters.max_length = parseInt(shorterThanMatch[1], 10) - 1;
  }

  const exactLengthMatch = lowerQuery.match(/(?:exactly\s+)?(\d+)\s+characters?\s+long|exactly\s+(\d+)\s+character/i);
  if (exactLengthMatch) {
    const length = parseInt(exactLengthMatch[1] || exactLengthMatch[2], 10);
    parsed_filters.min_length = length;
    parsed_filters.max_length = length;
  }

  const atLeastMatch = lowerQuery.match(/at\s+least\s+(\d+)\s+character/i);
  if (atLeastMatch) {
    parsed_filters.min_length = parseInt(atLeastMatch[1], 10);
  }

  const atMostMatch = lowerQuery.match(/at\s+most\s+(\d+)\s+character/i);
  if (atMostMatch) {
    parsed_filters.max_length = parseInt(atMostMatch[1], 10);
  }


  const containsLetterMatch = lowerQuery.match(/contain(?:ing|s)?\s+(?:the\s+)?letter\s+([a-z])/i);
  if (containsLetterMatch) {
    parsed_filters.contains_character = containsLetterMatch[1].toLowerCase();
  }


  const withLetterMatch = lowerQuery.match(/with\s+(?:the\s+)?letter\s+([a-z])/i);
  if (withLetterMatch) {
    parsed_filters.contains_character = withLetterMatch[1].toLowerCase();
  }

  // Vowel specification handling (mutually exclusive)
  if (lowerQuery.includes('first vowel') || lowerQuery.includes('contains a vowel a')) {
    parsed_filters.contains_character = 'a';
  } else if (lowerQuery.includes('second vowel')) {
    parsed_filters.contains_character = 'e';
  } else if (lowerQuery.includes('third vowel')) {
    parsed_filters.contains_character = 'i';
  } else if (lowerQuery.includes('fourth vowel')) {
    parsed_filters.contains_character = 'o';
  } else if (lowerQuery.includes('fifth vowel')) {
    parsed_filters.contains_character = 'u';
  } else if (lowerQuery.match(/contain(?:ing|s)?\s+(?:a\s+)?vowel(?!s)/i)) {
    errors.push('Ambiguous vowel specification: multiple vowels present without clear indication of which one to filter by');
  }


  // Validate for conflicting filters
  if (parsed_filters.min_length && parsed_filters.max_length && parsed_filters.min_length > parsed_filters.max_length) {
    errors.push('Conflicting length constraints: min_length > max_length');
  }

  // Check if we parsed anything
  if (Object.keys(parsed_filters).length === 0) {
    errors.push('Unable to parse natural language query');
  }

  return {
    original: query,
    parsed_filters,
    errors
  };
}



const applyFilters = (records, filters) => {
  let filtered = records;

  if (filters.min_length !== undefined) {
    filtered = filtered.filter(item => item.properties.length >= filters.min_length);
  }

  if (filters.max_length !== undefined) {
    filtered = filtered.filter(item => item.properties.length <= filters.max_length);
  }

  if (filters.word_count !== undefined) {
    filtered = filtered.filter(item => item.properties.word_count === filters.word_count);
  }

  if (filters.is_palindrome !== undefined) {
    filtered = filtered.filter(item => item.properties.is_palindrome === filters.is_palindrome);
  }

  if (filters.contains_character !== undefined) {
    filtered = filtered.filter(item => item.value.toLowerCase().includes(filters.contains_character));
  }

  if (filters.contains_vowel) {
    const vowels = ['a', 'e', 'i', 'o', 'u'];
    filtered = filtered.filter(item => {
      const lowerValue = item.value.toLowerCase();
      return vowels.some(vowel => lowerValue.includes(vowel));
    });
  }

  return filtered;
}

module.exports = {
  parseNaturalLanguageQuery,
  applyFilters
};
