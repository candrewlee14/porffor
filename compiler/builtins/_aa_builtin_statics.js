export default async () => {
  // A builtin constructor's static methods (Array.isArray, Object.keys, ...) exist only as
  // compile-time name resolution, so reading one off a value - `const A = Array; A.isArray` -
  // found nothing. Attach them to the function's underlying property store instead, gated on the
  // constructor being included so programs that never use it pay nothing.
  const fs = (await import('node:fs')).default;
  const { join } = await import('node:path');
  const dir = new URL('.', import.meta.url).pathname;
  const constructors = new Map();

  // scan sibling builtins rather than take a compile-order dependency on them
  for (const file of fs.readdirSync(dir).toSorted()) {
    if (!file.endsWith('.ts') || file.endsWith('.d.ts')) continue;

    const source = fs.readFileSync(join(dir, file), 'utf8');
    for (const [ , name ] of source.matchAll(/^export const ([A-Z][A-Za-z0-9]*) = /gm)) {
      if (!constructors.has(name)) constructors.set(name, []);
    }
  }

  for (const file of fs.readdirSync(dir).toSorted()) {
    if (!file.endsWith('.ts') || file.endsWith('.d.ts')) continue;

    const source = fs.readFileSync(join(dir, file), 'utf8');
    for (const [ , name, key ] of source.matchAll(/^export const __([A-Z][A-Za-z0-9]*)_([A-Za-z_$][\w$]*) = /gm)) {
      if (!constructors.has(name) || key.startsWith('prototype')) continue;
      constructors.get(name).push(key);
    }
  }

  let out = 'export const __Porffor_object_addStatics = (fn: any, underlying: any): void => {\n';

  for (const [ name, statics ] of [ ...constructors ].sort()) {
    if (statics.length === 0) continue;

    out += `  if (Porffor.comptime.flag\`hasFuncValue.${name}\`) {\n`;
    out += `    if (Porffor.IR.ptr(fn) == Porffor.IR.ptr(${name})) {\n`;
    for (const key of statics) {
      // writable, configurable, not enumerable
      out += `      __Porffor_object_fastAdd(underlying, '${key}', __${name}_${key}, 0b1010);\n`;
    }
    out += '    }\n  }\n\n';
  }

  return out + '};';
};
