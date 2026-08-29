export default () => {
  let out = '';

  const errors = [];
  const error = name => {
    errors.push(name);
    out += `
export const ${name} = function (
  ${name === 'AggregateError' ? 'errors: any,' : ''} message: any, options: any = undefined
): ${name} {
  if (message === undefined) message = '';
    else message = ecma262.ToString(message);

  const obj: ${name} = Porffor.malloc(8);
  Porffor.IR.storeJv(obj, 0, message);

  const underlying: object = __Porffor_object_underlying(obj);

  // header-only, the shape V8 gives with Error.stackTraceLimit = 0. A release build strips
  // unwind tables and dead-strips symbols, so real frames are not obtainable. writable so an
  // assignment to .stack still overwrites it, non-enumerable so it stays out of Object.keys
  let stack: any = '${name}';
  if (message.length != 0) stack = '${name}: ' + message;
  __Porffor_object_fastAdd(underlying, 'stack', stack, 0b1010);

  // InstallErrorCause tests presence, not value: new Error(m, { cause: undefined }) has an own one
  if (__Porffor_object_isObject(options)) {
    if ('cause' in options) __Porffor_object_fastAdd(underlying, 'cause', options.cause, 0b1010);
  }

  // https://tc39.es/ecma262/multipage/fundamental-objects.html#sec-aggregate-error
  ${name === 'AggregateError' ? `
  const errorsList: any[] = __Array_from(errors);
  // TODO: should not be enumerable
  obj.errors = errorsList;
  ` : ''}

  return obj;
};

export const __${name}_prototype_constructor$get = function (this: ${name}) {
  return ${name};
};

export const __${name}_prototype_name$get = function (this: ${name}) {
  return '${name}';
};

export const __${name}_prototype_message$get = function (this: ${name}) {
  return Porffor.IR.loadJv(this, 0);
};

export const __${name}_prototype_toString = function (this: any) {
  // this: any, not the error type - a subclass instance's own name has to beat the prototype
  // getter, which the runtime-type dispatch would otherwise short-circuit to
  let name: any = this.name;
  if (name === undefined) name = '${name}';

  const message: any = this.message;
  if (message.length == 0) {
    return name;
  }

  return name + ': ' + message;
};\n`;
  };

  error('Error');
  error('AggregateError');
  error('TypeError');
  error('ReferenceError');
  error('SyntaxError');
  error('RangeError');
  error('EvalError');
  error('URIError');

  out += `
export const __Error_isError = (x: unknown): boolean => Porffor.fastAnd(Porffor.type(x) >= Porffor.TYPES.error, Porffor.type(x) <= Porffor.TYPES.urierror);

// V8 extension. porffor has no frames to capture, so this only ensures the property exists
export const __Error_captureStackTrace = (target: any, _constructorOpt: any): void => {
  if (!__Porffor_object_isObject(target)) return;

  let header: any = 'Error';
  const name: any = target.name;
  if (name !== undefined) header = name;

  const message: any = target.message;
  if (Porffor.fastAnd(message !== undefined, message.length != 0)) header = header + ': ' + message;

  target.stack = header;
};`;

  return out;
};
