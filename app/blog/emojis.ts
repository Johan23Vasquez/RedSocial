const emojiDictionary: Record<string, string> = {
    "T_T": "😭",
    ":)": "🙂",
    ":-)": "🙂",
    ":D": "😀",
    ":-D": "😀",
    ":(": "🙁",
    ":-(": "🙁",
    "<3": "❤️",
    ";)": "😉",
    "xD": "😆",
    "XD": "😆",
    "-_-": "😑",
    "O:)": "😇"
  };
  
  // Función para procesar el texto y reemplazar las coincidencias
  export function parseEmojis(text: string): string {
    let parsedText = text;
    for (const [emoticon, emoji] of Object.entries(emojiDictionary)) {
      // Escapamos los caracteres especiales del emoticono para que la Regex no falle
      const escapedEmoticon = emoticon.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedEmoticon, 'g');
      parsedText = parsedText.replace(regex, emoji);
    }
    return parsedText;
  }