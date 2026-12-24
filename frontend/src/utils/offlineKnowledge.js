const knowledgeModules = import.meta.glob('../data/knowledge/*.json', { eager: true });

const STOP_WORDS = new Set([
  'what', 'when', 'where', 'which', 'who', 'whom', 'whose', 'why', 'how',
  'the', 'and', 'for', 'are', 'was', 'were', 'will', 'would', 'should', 'could',
  'can', 'may', 'might', 'must', 'does', 'did', 'has', 'have', 'had',
  'with', 'from', 'this', 'that', 'these', 'those', 'into', 'about',
  'explain', 'tell', 'define', 'give', 'show', 'please', 'you', 'your',
  'java', 'between', 'not', 'but', 'all', 'any', 'some', 'more', 'most',
  'its', 'their', 'there', 'then', 'than', 'use', 'used', 'using', 'purpose',
  'different', 'main', 'types',
]);

const SHORT_TECH_TERMS = new Set(['di', 'io', 'gc', 'el', 'pk', 'fk', 'l1', 'l2']);

const GREETINGS = new Set([
  'hi', 'hello', 'hey', 'hii', 'hola',
  'good morning', 'good afternoon', 'good evening',
]);

const THANKS = new Set(['thanks', 'thank you', 'thx', 'ty']);
const FAREWELLS = new Set(['bye', 'goodbye', 'see you']);

const FALLBACK_MESSAGE =
  'I can help with Core Java, OOP, Collections, Multithreading, Exception Handling, JDBC, SQL, PostgreSQL, Servlets, JSP, Hibernate, JPA, Spring Framework, and Spring Boot.';

const ALL_QUESTIONS = Object.values(knowledgeModules).flatMap((mod) => {
  const data = mod?.default ?? mod;
  return Array.isArray(data?.questions) ? data.questions : [];
});

function extractWords(text) {
  const cleaned = text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');
  const words = new Set();

  for (const raw of cleaned.split(/\s+/)) {
    if (!raw) continue;
    const word = raw === 'vs' || raw === 'versus' ? 'difference' : raw;
    if ((word.length > 2 || SHORT_TECH_TERMS.has(word)) && !STOP_WORDS.has(word)) {
      words.add(word);
    }
  }

  return words;
}

export function getOfflineAnswer(question) {
  if (!question || !question.trim()) {
    return 'Please enter a question.';
  }

  const normalized = question
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');

  if (GREETINGS.has(normalized)) {
    return "Hello! I'm your JavaForge AI Assistant. Ask me anything about Core Java, OOP, Collections, Multithreading, Exception Handling, JDBC, SQL, PostgreSQL, Servlets, JSP, Hibernate, JPA, Spring Framework, or Spring Boot.";
  }

  if (THANKS.has(normalized)) {
    return "You're welcome! Let me know if you have any other Java or Spring Boot questions.";
  }

  if (FAREWELLS.has(normalized)) {
    return 'Goodbye! Happy coding with Java.';
  }

  const userWords = extractWords(question);
  if (userWords.size === 0) {
    return FALLBACK_MESSAGE;
  }

  let bestMatch = null;
  let highestScore = 0;
  let highestRatio = 0;

  for (const item of ALL_QUESTIONS) {
    if (!item?.question || !item?.answer) continue;
    const storedWords = extractWords(item.question);
    if (storedWords.size === 0) continue;

    let score = 0;
    for (const word of userWords) {
      if (storedWords.has(word)) score++;
    }

    if (score === 0) continue;

    const ratio = score / storedWords.size;
    if (score > highestScore || (score === highestScore && ratio > highestRatio)) {
      highestScore = score;
      highestRatio = ratio;
      bestMatch = item;
    }
  }

  return bestMatch ? bestMatch.answer : FALLBACK_MESSAGE;
}
