import type {} from './porffor.d.ts';

// timers are backed by the C table + event loop in render.js: the loop runs after the entry
// function returns and drains the microtask queue after every callback

export const setTimeout = (callback: any, delay: any, ...args: any[]): number => {
  let id: i32 = 0;
  Porffor.c`id = (i32)porf_timer_set(callback, args, delay, 0);`;
  return id;
};

export const setInterval = (callback: any, delay: any, ...args: any[]): number => {
  let id: i32 = 0;
  Porffor.c`id = (i32)porf_timer_set(callback, args, delay, 1);`;
  return id;
};

export const clearTimeout = (id: any): void => {
  Porffor.c`porf_timer_clear(id);`;
};

export const clearInterval = (id: any): void => {
  Porffor.c`porf_timer_clear(id);`;
};

export const queueMicrotask = (callback: any): void => {
  if (Porffor.type(callback) != Porffor.TYPES.function) throw new TypeError('queueMicrotask callback must be a function');

  Promise.resolve(undefined).then(callback);
};
