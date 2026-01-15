/**
 * Split text into chunks respecting Notion's 2000 character limit per block
 * Preserves line breaks where possible
 */
export function splitTextIntoChunks(text: string, maxLength: number = 1800): string[] {
  const chunks: string[] = [];
  let current = '';

  for (const line of text.split('\n')) {
    const potential = current ? `${current}\n${line}` : line;

    if (potential.length > maxLength) {
      if (current) chunks.push(current);

      if (line.length > maxLength) {
        let remaining = line;
        while (remaining.length > maxLength) {
          chunks.push(remaining.slice(0, maxLength));
          remaining = remaining.slice(maxLength);
        }
        current = remaining;
      } else {
        current = line;
      }
    } else {
      current = potential;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}
