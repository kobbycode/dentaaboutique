const fs = require('fs');
const crypto = require('crypto');

const pem = fs.readFileSync('key_from_env.pem', 'utf8');
const parts = pem.split('-----');
const rawB64 = parts[2].replace(/\n/g, '').replace(/\r/g, '');
const fixedB64 = rawB64.replace(/-/g, '+').replace(/_/g, '/');
const der = Buffer.from(fixedB64, 'base64');
const content = der.slice(4);
let newDer = Buffer.alloc(4 + content.length);
newDer[0] = 0x30;
const len = content.length;
newDer[1] = 0x82;
newDer[2] = (len >> 8) & 0xFF;
newDer[3] = len & 0xFF;
content.copy(newDer, 4);

function readTag(buf, off) {
  const tag = buf[off++];
  let len = buf[off++];
  if (len & 0x80) {
    const count = len & 0x7F;
    len = 0;
    for (let i = 0; i < count; i++) len = (len << 8) | buf[off++];
  }
  return { tag, length: len, start: off, end: off + len };
}

function tagName(tag) {
  const names = {
    0x02: 'INTEGER', 0x04: 'OCTET STRING', 0x06: 'OID',
    0x05: 'NULL', 0x30: 'SEQUENCE', 0x31: 'SET',
    0x0C: 'UTF8String', 0x03: 'BIT STRING',
    0xA0: '[0] (ctx,constr)', 0xA1: '[1] (ctx,constr)',
  };
  return names[tag] || `TAG:${tag.toString(16)}`;
}

function dump(buf, off, depth, maxDepth) {
  if (off >= buf.length || depth > maxDepth) return off;
  try {
    const t = readTag(buf, off);
    const indent = '  '.repeat(depth);
    const tn = tagName(t.tag);
    const truncated = (off + (t.end - off) > buf.length) ? ' TRUNCATED!' : '';
    console.log(`${indent}${tn} len=${t.length} [off=${off}]${truncated}`);
    
    if (t.tag === 0x06) {
      const oid = buf.slice(t.start, t.start + t.length);
      // decode OID
      let first = Math.floor(oid[0] / 40) + '.' + (oid[0] % 40);
      let val = 0;
      for (let i = 1; i < oid.length; i++) {
        val = (val << 7) | (oid[i] & 0x7F);
        if (!(oid[i] & 0x80)) { first += '.' + val; val = 0; }
      }
      console.log(`${indent}  OID: ${first}`);
    }
    
    if (t.tag === 0x02 && t.length <= 8) {
      let val = 0n;
      for (let i = 0; i < t.length; i++) val = (val << 8n) | BigInt(buf[t.start + i]);
      console.log(`${indent}  VALUE: ${val.toString()}`);
    }
    
    if (t.tag === 0x30 || t.tag === 0x31 || t.tag === 0xA0 || t.tag === 0xA1) {
      let pos = t.start;
      while (pos < t.start + t.length && pos < buf.length) {
        pos = dump(buf, pos, depth + 1, maxDepth);
      }
      return t.start + t.length;
    }
    
    return t.start + t.length;
  } catch (e) {
    console.log(`${'  '.repeat(depth)}ERROR at off ${off}: ${e.message}`);
    return buf.length;
  }
}

try {
  dump(newDer, 0, 0, 8);
} catch (e) {
  console.log('Dump error:', e.message);
}
