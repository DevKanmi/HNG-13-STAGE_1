# String Analyzer API

A powerful REST API for analyzing and filtering strings with natural language query support. Built with Node.js and Express.

## 🚀 Features

- **String Analysis**: Analyze strings for various properties (length, palindrome, word count, character frequency, SHA-256 hash)
- **In-Memory Database**: Fast, persistent storage during runtime
- **Natural Language Queries**: Filter strings using human-readable queries
- **RESTful API**: Standard HTTP methods with proper status codes
- **Query Parameters**: Advanced filtering with multiple parameters

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## 🛠️ Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd HNG_13_Stage_1
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## 📚 API Endpoints

### 1. Create/Analyze a String

**POST** `/strings`

Analyzes a string and stores it in the database.

**Request Body:**
```json
{
  "value": "hello world"
}
```

**Success Response (201 Created):**
```json
{
  "id": "b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9",
  "value": "hello world",
  "properties": {
    "length": 11,
    "is_palindrome": false,
    "unique_characters": 8,
    "word_count": 2,
    "sha256_hash": "b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9",
    "character_frequency": {
      "h": 1,
      "e": 1,
      "l": 3,
      "o": 2,
      " ": 1,
      "w": 1,
      "r": 1,
      "d": 1
    }
  },
  "created_at": "2025-10-21T10:00:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request`: Missing "value" field
- `422 Unprocessable Entity`: Invalid data type (must be string)
- `409 Conflict`: String already exists in the system

---

### 2. Get All Strings (with optional filters)

**GET** `/strings`

Retrieve all stored strings with optional query parameter filters.

**Query Parameters:**
- `min_length` (integer): Minimum string length
- `max_length` (integer): Maximum string length
- `word_count` (integer): Exact word count
- `is_palindrome` (boolean): "true" or "false"
- `contains_character` (string): Single character to search for

**Example:**
```bash
GET /strings?min_length=5&is_palindrome=true
```

**Success Response (200 OK):**
```json
{
  "data": [
    {
      "id": "...",
      "value": "racecar",
      "properties": { ... },
      "created_at": "2025-10-21T10:00:00.000Z"
    }
  ],
  "count": 1,
  "filters_applied": {
    "min_length": 5,
    "is_palindrome": true
  }
}
```

---

### 3. Get Specific String

**GET** `/strings/:string_value`

Retrieve a specific string by its value.

**Example:**
```bash
GET /strings/hello%20world
```

**Success Response (200 OK):**
```json
{
  "id": "b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9",
  "value": "hello world",
  "properties": { ... },
  "created_at": "2025-10-21T10:00:00.000Z"
}
```

**Error Response:**
- `404 Not Found`: String does not exist in the system

---

### 4. Natural Language Filtering

**GET** `/strings/filter-by-natural-language?query=<natural_language_query>`

Filter strings using natural language queries.

**Supported Query Patterns:**

#### Word Count
- "single word" or "one word" → `word_count: 1`
- "two words", "three words", etc.

#### Palindrome
- "palindrome" or "palindromic" → `is_palindrome: true`
- "not palindrome" or "non-palindrome" → `is_palindrome: false`

#### Length
- "longer than X" or "more than X" → `min_length: X+1`
- "shorter than X" or "less than X" → `max_length: X-1`
- "exactly X characters" → exact length
- "at least X characters" → `min_length: X`
- "at most X characters" → `max_length: X`

#### Character Filtering
- "containing the letter z" → `contains_character: "z"`
- "with the letter x" → `contains_character: "x"`
- "contains the first vowel" → `contains_character: "a"`
- "contains the second vowel" → `contains_character: "e"`

**Example Queries:**

```bash
# Single word palindromes
GET /strings/filter-by-natural-language?query=all%20single%20word%20palindromic%20strings

# Strings longer than 10 characters
GET /strings/filter-by-natural-language?query=strings%20longer%20than%2010%20characters

# Combined query
GET /strings/filter-by-natural-language?query=string%20is%20more%20than%204%20and%20less%20than%207
```

**Success Response (200 OK):**
```json
{
  "data": [ /* array of matching strings */ ],
  "count": 3,
  "interpreted_query": {
    "original": "all single word palindromic strings",
    "parsed_filters": {
      "word_count": 1,
      "is_palindrome": true
    }
  }
}
```

**Error Responses:**
- `400 Bad Request`: Unable to parse natural language query
- `422 Unprocessable Entity`: Query parsed but resulted in conflicting filters

---

### 5. Delete a String

**DELETE** `/strings/:string_value`

Delete a specific string by its value.

**Example:**
```bash
DELETE /strings/hello%20world
```

**Success Response:**
- `204 No Content`: String deleted successfully

**Error Response:**
- `404 Not Found`: String does not exist in the system

---

## 🧪 Example Usage

### Using cURL

```bash
# Create strings
curl -X POST http://localhost:3000/strings \
  -H "Content-Type: application/json" \
  -d '{"value": "racecar"}'

curl -X POST http://localhost:3000/strings \
  -H "Content-Type: application/json" \
  -d '{"value": "hello world"}'

# Get all strings
curl http://localhost:3000/strings

# Filter with query parameters
curl "http://localhost:3000/strings?is_palindrome=true"

# Natural language query
curl "http://localhost:3000/strings/filter-by-natural-language?query=palindromic%20strings"

# Get specific string
curl http://localhost:3000/strings/racecar

# Delete string
curl -X DELETE http://localhost:3000/strings/racecar
```


## 🏗️ Project Structure

```
HNG_13_Stage_1/
├── index.js                          # Entry point
├── package.json                      # Dependencies and scripts
├── src/
│   ├── app.js                        # Express app configuration
│   ├── db/
│   │   └── memoryDB.js              # In-memory database implementation
│   ├── models/
│   │   └── stringAnalyzer.model.js  # Mongoose schema (currently unused)
│   ├── routes/
│   │   └── stringAnalyzer.routes.js # API route handlers
│   └── utils/
│       ├── nlQueryParser.js         # Natural language query parser
│       └── stringAnalyzer.helper.js # String analysis utilities
└── .github/
    └── copilot-instructions.md      # AI agent instructions
```

## 🔧 Technologies Used

- **Express 5.1.0**: Web framework
- **Morgan**: HTTP request logger
- **Node.js Crypto**: SHA-256 hash generation
- **CORS**: Cross-origin resource sharing (installed)
- **dotenv**: Environment variable management (installed)

## 📝 Notes

- The database is **in-memory only** - data is lost when the server restarts
- Strings are indexed by their **value**, not by an auto-incrementing ID
- The `id` field in responses is the **SHA-256 hash** of the string value


## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

ISC

## 🔗 Links

- [HNG Internship](https://hng.tech/internship)
- [HNG Premium](https://hng.tech/premium)
- [HNG Hire](https://hng.tech/hire)
