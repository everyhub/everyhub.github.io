// Fixed verified program resources only. This does not measure or bound editor WASM/GPU memory.
export const MAX_PREPARED_BYTES = 256 * 1024 * 1024;
export function preparedSize(assets, limit=MAX_PREPARED_BYTES) {
  if (!Array.isArray(assets) || !assets.length) throw Error('Empty asset inventory');
  let total=0;
  for (const entry of assets) {
    if (!Number.isSafeInteger(entry.bytes) || entry.bytes<0 || entry.bytes>limit-total) throw Error('Studio asset budget exceeded');
    total+=entry.bytes;
  }
  return total;
}
export async function readExactAsset(response, expected) {
  if (!Number.isSafeInteger(expected) || expected<0 || expected>MAX_PREPARED_BYTES || !response.body) throw Error('Invalid asset length');
  const reader=response.body.getReader();
  const result=new Uint8Array(expected);
  let offset=0;
  try {
    while (true) {
      const {done,value}=await reader.read();
      if (done) break;
      if (value.byteLength>expected-offset) throw Error('Studio asset larger than manifest');
      result.set(value,offset); offset+=value.byteLength;
    }
    if (offset!==expected) throw Error('Studio asset shorter than manifest');
    return result.buffer;
  } catch (error) {
    await reader.cancel().catch(()=>{});
    throw error;
  } finally { reader.releaseLock(); }
}
