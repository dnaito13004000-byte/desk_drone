// 素材の場所。ファイル版ではHTMLに埋め込んだデータを返す
export const asset=n=>globalThis.__ASSETS?.[n]||'tex/'+n;
