const pdfParse = require('pdf-parse');

/**
 * Fallback extractor for PDFs with corrupted xref tables or uncompressed streams
 */
const fallbackExtractText = (buffer) => {
  try {
    const raw = buffer.toString('latin1');
    const tjMatches = raw.match(/\(([^)]{2,})\)\s*T[jJ]/g) || [];
    let extracted = tjMatches.map(m => m.replace(/^\(/, '').replace(/\)\s*T[jJ]$/, '')).join(' ');

    if (!extracted || extracted.length < 50) {
      const readableChunks = raw.match(/[A-Za-z0-9\s.,;@:/\-+#_]{5,}/g) || [];
      extracted = readableChunks
        .filter(c => !c.includes('endobj') && !c.includes('xref') && !c.includes('stream') && !c.includes('Filter'))
        .join(' ');
    }
    return extracted.replace(/[ \t]+/g, ' ').trim();
  } catch (err) {
    return '';
  }
};

/**
 * Extract raw text from a PDF Buffer
 * @param {Buffer} dataBuffer - Buffer containing PDF data
 * @returns {Promise<string>} - Extracted text content
 */
const extractTextFromPDF = async (dataBuffer) => {
  if (!dataBuffer || !Buffer.isBuffer(dataBuffer)) {
    throw new Error('Invalid PDF buffer provided for extraction');
  }

  let cleanedText = '';

  try {
    const data = await pdfParse(dataBuffer);
    cleanedText = (data.text || '')
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .trim();
  } catch (error) {
    console.warn(`Primary PDF parser encountered an issue (${error.message}). Attempting fallback extraction...`);
    cleanedText = fallbackExtractText(dataBuffer);
  }

  if (!cleanedText || cleanedText.length < 20) {
    // If text was still too short, try fallback extraction
    const fallbackText = fallbackExtractText(dataBuffer);
    if (fallbackText && fallbackText.length >= 20) {
      cleanedText = fallbackText;
    } else {
      throw new Error('The uploaded PDF contains insufficient extractable text. Please ensure it is not an image-only scan or password-protected.');
    }
  }

  return cleanedText;
};

module.exports = { extractTextFromPDF };
