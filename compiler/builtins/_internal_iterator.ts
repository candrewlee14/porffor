import type {} from './porffor.d.ts';

// %IteratorPrototype%[@@iterator]: an iterator is its own iterable
export const __Porffor_iterator_self = function (this: any) {
  return this;
};

// 7.4.2 GetIterator (obj, hint)
// https://tc39.es/ecma262/#sec-getiterator
// the builtin iterable types are handled inline by codegen, this is the generic fallback
export const __Porffor_iterator_get = (obj: any): any => {
  if (obj == null) throw new TypeError('Tried for..of on non-iterable type');

  // a generator is its own iterator and steps through the coroutine protocol, not a
  // readable next property
  if (Porffor.comptime.flag`hasType.__porffor_generator`) {
    if (Porffor.type(obj) == Porffor.TYPES.__porffor_generator) return obj;
  }

  const method: any = obj[Symbol.iterator];
  if (Porffor.type(method) != Porffor.TYPES.function) throw new TypeError('Tried for..of on non-iterable type');

  const iterator: any = method.call(obj);
  if (!__Porffor_object_isObject(iterator)) throw new TypeError('Iterator is not an object');

  return iterator;
};

// 7.4.4 IteratorNext (iteratorRecord [, value])
// https://tc39.es/ecma262/#sec-iteratornext
export const __Porffor_iterator_next = (iterator: any): any => {
  if (Porffor.comptime.flag`hasType.__porffor_generator`) {
    if (Porffor.type(iterator) == Porffor.TYPES.__porffor_generator) return __Porffor_Generator_step(iterator, undefined, 0);
  }

  // read then .call: a bare iterator.next() resolves to the builtin prototype dispatch
  const next: any = iterator.next;
  if (Porffor.type(next) != Porffor.TYPES.function) throw new TypeError('Iterator has no next method');

  const result: any = next.call(iterator);
  if (!__Porffor_object_isObject(result)) throw new TypeError('Iterator result is not an object');

  return result;
};

// IteratorNext with a value, for `yield*` delegation
export const __Porffor_iterator_nextValue = (iterator: any, value: any): any => {
  if (Porffor.comptime.flag`hasType.__porffor_generator`) {
    if (Porffor.type(iterator) == Porffor.TYPES.__porffor_generator) return __Porffor_Generator_step(iterator, value, 0);
  }

  const next: any = iterator.next;
  if (Porffor.type(next) != Porffor.TYPES.function) throw new TypeError('Iterator has no next method');

  const result: any = next.call(iterator, value);
  if (!__Porffor_object_isObject(result)) throw new TypeError('Iterator result is not an object');

  return result;
};

// a real iterator object over an array-like, for the @@iterator methods of the builtin
// iterable types. porffor iterates those inline by type, so this exists for user code that
// reaches for the protocol itself
export const __Porffor_iterator_arrayNext = function (this: any): object {
  const target: any = this.__porf_target;   // any, not any[]: also serves string receivers
  const index: i32 = this.__porf_index;

  const result: object = {};
  if (index >= target.length) {
    result.value = undefined;
    result.done = true;
    return result;
  }

  this.__porf_index = index + 1;
  result.value = target[index];
  result.done = false;
  return result;
};


// 7.4.9 IteratorClose: abrupt completion only. an error from return() propagates, but a
// non-callable return is a TypeError and a missing one is fine
export const __Porffor_iterator_close = (iterator: any): void => {
  if (Porffor.comptime.flag`hasType.__porffor_generator`) {
    if (Porffor.type(iterator) == Porffor.TYPES.__porffor_generator) {
      __Porffor_Generator_step(iterator, undefined, 2);
      return;
    }
  }

  const ret: any = iterator.return;
  if (ret == null) return;
  if (Porffor.type(ret) != Porffor.TYPES.function) throw new TypeError('Iterator return is not a function');

  const result: any = ret.call(iterator);
  if (!__Porffor_object_isObject(result)) throw new TypeError('Iterator result is not an object');
};

// wrappers so the builtin iterable types can expose a real @@iterator. Set/Map's values and
// entries return arrays and six internal callers index those directly, so wrap rather than change
export const __Porffor_iterator_fromIndexable = (target: any): object => {
  const iterator: object = {};
  iterator.__porf_target = target;
  iterator.__porf_index = 0;
  iterator.next = __Porffor_iterator_arrayNext;
  iterator[Symbol.iterator] = __Porffor_iterator_self;
  return iterator;
};

export const __Porffor_iterator_stringValues = function (this: any): object {
  return __Porffor_iterator_fromIndexable(this);
};

export const __Porffor_iterator_setValues = function (this: any): object {
  return __Porffor_iterator_fromIndexable(Porffor.callThis(__Set_prototype_values, this));
};

export const __Porffor_iterator_mapEntries = function (this: any): object {
  return __Porffor_iterator_fromIndexable(Porffor.callThis(__Map_prototype_entries, this));
};
