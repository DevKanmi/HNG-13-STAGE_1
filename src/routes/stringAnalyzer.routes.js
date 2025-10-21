const express = require('express');
const { analyzeString } = require('../utils/stringAnalyzer.helper');
const db = require('../db/memoryDB');
const { parseNaturalLanguageQuery, applyFilters } = require('../utils/nlQueryParser');

const router = express.Router();

router.post('/', (req, res) => {
    const { value } = req.body;

    if(!value){
        return res
            .status(400)
            .json({ error: "Invalid request body or missing \"value\" field" });
    }

    if(typeof value !== 'string'){
        return res
            .type('application/json')
            .status(422)
            .json({ error: "Invalid data type for \"value\" (must be string)" });
    }

    const existing = db.findByValue(value);
    if (existing) {
        return res
            .status(409)
            .json({
                error: "String already exists in the system",
            });
    }

    const analysis = analyzeString(value);

    const record = db.create(analysis);

    return res
        .status(201)
        .json(record);
});

router.get('/filter-by-natural-language', (req, res) => {
    const { query } = req.query;

    if (!query) {
        return res
            .status(400)
            .json({ error: "Missing 'query' parameter" });
    }

    const parseResult = parseNaturalLanguageQuery(query);

    // Check for parsing errors
    if (parseResult.errors.length > 0) {

        // Check if it's a conflicting filter error
        const hasConflict = parseResult.errors.some(err => err.toLowerCase().includes('conflict'));

        if (hasConflict) {
            return res
                .status(422)
                .json({
                    error: "Query parsed but resulted in conflicting filters"
                });
        }

        // Unable to parse
        return res
            .status(400)
            .json({
                error: "Unable to parse natural language query",
            });
    }

    // Get all strings and apply filters
    const allStrings = db.findAll();
    const filteredData = applyFilters(allStrings, parseResult.parsed_filters);

    return res
        .status(200)
        .json({
            data: filteredData,
            count: filteredData.length,
            interpreted_query: {
                original: parseResult.original,
                parsed_filters: parseResult.parsed_filters
            }
        });
});


router.get('/', (req, res) => {
    const { min_length, max_length, word_count, contains_character, is_palindrome } = req.query;

    const filters = {};
    try {
        if (is_palindrome !== undefined) {
            if (is_palindrome !== 'true' && is_palindrome !== 'false') {
                throw new Error('is_palindrome must be "true" or "false"');
            }
            filters.is_palindrome = (is_palindrome === 'true'); // Convert "true" string to boolean true
        }

        if (min_length !== undefined) {
            const num = parseInt(min_length, 10);
            if (isNaN(num)) throw new Error('min_length must be a valid integer');
            filters.min_length = num;
        }

        if (max_length !== undefined) {
            const num = parseInt(max_length, 10);
            if (isNaN(num)) throw new Error('max_length must be a valid integer');
            filters.max_length = num;
        }

        if (word_count !== undefined) {
            const num = parseInt(word_count, 10);
            if (isNaN(num)) throw new Error('word_count must be a valid integer');
            filters.word_count = num;
        }

        if (contains_character !== undefined) {
            if (typeof contains_character !== 'string' || contains_character.length !== 1) {
                throw new Error('contains_character must be a single character string');
            }
            filters.contains_character = contains_character;
        }

        console.log('Parsed filters:', filters);

    } catch (error) {
        return res.status(400).json({ error: "Invalid query parameter values or types"});
    }

    const allStrings = db.findAll();
    console.log('All strings from DB:', allStrings);

     //Filtering logic
     let filtered = allStrings;
    if(filters.min_length){
        filtered = filtered.filter(item => item.properties.length >= filters.min_length);
    }

    if (filters.max_length) {
        filtered = filtered.filter(item => item.properties.length <= filters.max_length);
    }

    if (filters.word_count) {
        filtered = filtered.filter(item => item.properties.word_count === filters.word_count);
    }

    if (filters.contains_character) {
        filtered = filtered.filter(item => item.value.includes(filters.contains_character));
    }

    if (filters.is_palindrome !== undefined) {
        filtered = filtered.filter(item => item.properties.is_palindrome === filters.is_palindrome);
    }

    return res
        .status(200)
        .json({
            data: filtered,
            count: filtered.length,
            filters_applied: filters
        });
});



router.get('/:string_value', (req, res) => {
    const { string_value } = req.params;
    const record = db.findByValue(string_value);

    if (!record) {
        return res
            .type('application/json')
            .status(404)
            .json({ error: "String does not exist in the system" });
    }

    return res
        .status(200)
        .json(record);

});


router.delete('/:string_value', (req, res) => {
    const { string_value } = req.params;

    const deleted = db.delete(string_value);

    if (!deleted) {
        return res
            .type('application/json')
            .status(404)
            .json({ error: "String does not exist in the system" });
    }

    return res
        .status(204)
        .send();
});

module.exports = router;