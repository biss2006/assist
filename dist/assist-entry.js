/*! Assist | MIT | https://github.com/biss2006/assist */
/*! The MIT License (MIT)

Copyright (c) 2011-present i18next

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
  typeof define === 'function' && define.amd ? define(factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, global.AssistEntry = factory());
})(this, (function () { 'use strict';

  const isString = obj => typeof obj === 'string';
  const defer = () => {
    let res;
    let rej;
    const promise = new Promise((resolve, reject) => {
      res = resolve;
      rej = reject;
    });
    promise.resolve = res;
    promise.reject = rej;
    return promise;
  };
  const makeString = object => {
    if (object == null) return '';
    return String(object);
  };
  const isSafeLanguageCode = code => isString(code) && /^[A-Za-z0-9_@.-]{1,128}$/.test(code) && !code.includes('..') && !['__proto__', 'constructor', 'prototype'].includes(code);
  const callbackApiOf = plugin => plugin?.callbackApi ?? plugin?.constructor?.callbackApi;
  const copy = (a, s, t) => {
    a.forEach(m => {
      if (s[m]) t[m] = s[m];
    });
  };
  const lastOfPathSeparatorRegExp = /###/g;
  const cleanKey = key => key && key.includes('###') ? key.replace(lastOfPathSeparatorRegExp, '.') : key;
  const canNotTraverseDeeper = object => !object || typeof object !== 'object' && typeof object !== 'function';
  const getLastOfPath = (object, path, Empty) => {
    const stack = !isString(path) ? path : path.split('.');
    let stackIndex = 0;
    while (stackIndex < stack.length - 1) {
      if (canNotTraverseDeeper(object)) return {};
      const key = cleanKey(stack[stackIndex]);
      if (!object[key] && Empty) object[key] = new Empty();
      if (Object.prototype.hasOwnProperty.call(object, key)) {
        object = object[key];
      } else {
        object = {};
      }
      ++stackIndex;
    }
    if (canNotTraverseDeeper(object)) return {};
    return {
      obj: object,
      k: cleanKey(stack[stackIndex])
    };
  };
  const setPath = (object, path, newValue) => {
    const {
      obj,
      k
    } = getLastOfPath(object, path, Object);
    if (obj !== undefined && !(Array.isArray(obj) && k === 'length') || path.length === 1) {
      obj[k] = newValue;
      return;
    }
    let e = path[path.length - 1];
    let p = path.slice(0, path.length - 1);
    let last = getLastOfPath(object, p, Object);
    while (last.obj === undefined && p.length) {
      e = `${p[p.length - 1]}.${e}`;
      p = p.slice(0, p.length - 1);
      last = getLastOfPath(object, p, Object);
      if (last?.obj && typeof last.obj[`${last.k}.${e}`] !== 'undefined') {
        last.obj = undefined;
      }
    }
    last.obj[`${last.k}.${e}`] = newValue;
  };
  const pushPath = (object, path, newValue, concat) => {
    const {
      obj,
      k
    } = getLastOfPath(object, path, Object);
    if (!Object.prototype.hasOwnProperty.call(obj, k) || !obj[k]) obj[k] = [];
    obj[k].push(newValue);
  };
  const getPath = (object, path) => {
    const {
      obj,
      k
    } = getLastOfPath(object, path);
    if (!obj) return undefined;
    if (!Object.prototype.hasOwnProperty.call(obj, k)) return undefined;
    return obj[k];
  };
  const getPathWithDefaults = (data, defaultData, key) => {
    const value = getPath(data, key);
    if (value !== undefined) {
      return value;
    }
    return getPath(defaultData, key);
  };
  const isLeaf = value => value === null || typeof value !== 'object' || value instanceof String;
  const deepExtend = (target, source, overwrite) => {
    for (const prop in source) {
      if (prop !== '__proto__' && prop !== 'constructor') {
        if (Object.prototype.hasOwnProperty.call(target, prop)) {
          if (isLeaf(target[prop]) || isLeaf(source[prop])) {
            if (overwrite) target[prop] = source[prop];
          } else {
            deepExtend(target[prop], source[prop], overwrite);
          }
        } else {
          target[prop] = source[prop];
        }
      }
    }
    return target;
  };
  const regexEscape = str => str.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
  const _entityMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };
  const escape = data => {
    if (isString(data)) {
      return data.replace(/[&<>"']/g, s => _entityMap[s]);
    }
    return data;
  };
  class RegExpCache {
    constructor(capacity) {
      this.capacity = capacity;
      this.regExpMap = new Map();
      this.regExpQueue = [];
    }
    getRegExp(pattern) {
      const regExpFromCache = this.regExpMap.get(pattern);
      if (regExpFromCache !== undefined) {
        return regExpFromCache;
      }
      const regExpNew = new RegExp(pattern);
      if (this.regExpQueue.length === this.capacity) {
        this.regExpMap.delete(this.regExpQueue.shift());
      }
      this.regExpMap.set(pattern, regExpNew);
      this.regExpQueue.push(pattern);
      return regExpNew;
    }
  }
  const chars = [' ', ',', '?', '!', ';'];
  const looksLikeObjectPathRegExpCache = new RegExpCache(20);
  const looksLikeObjectPath = (key, nsSeparator, keySeparator) => {
    nsSeparator = nsSeparator || '';
    keySeparator = keySeparator || '';
    const possibleChars = chars.filter(c => !nsSeparator.includes(c) && !keySeparator.includes(c));
    if (possibleChars.length === 0) return true;
    const r = looksLikeObjectPathRegExpCache.getRegExp(`(${possibleChars.map(c => c === '?' ? '\\?' : c).join('|')})`);
    let matched = !r.test(key);
    if (!matched) {
      const ki = key.indexOf(keySeparator);
      if (ki > 0 && !r.test(key.substring(0, ki))) {
        matched = true;
      }
    }
    return matched;
  };
  const MAX_JOINED_SEGMENTS = 100;
  const deepFind = (obj, path, keySeparator = '.') => {
    if (!obj) return undefined;
    if (obj[path]) {
      if (!Object.prototype.hasOwnProperty.call(obj, path)) return undefined;
      return obj[path];
    }
    if (!keySeparator) {
      return Object.prototype.hasOwnProperty.call(obj, path) ? obj[path] : undefined;
    }
    const tokens = path.split(keySeparator);
    if (tokens.length > MAX_JOINED_SEGMENTS) {
      return Object.prototype.hasOwnProperty.call(obj, path) ? obj[path] : undefined;
    }
    let current = obj;
    for (let i = 0; i < tokens.length;) {
      if (!current || typeof current !== 'object') {
        return undefined;
      }
      let next;
      let nextPath = '';
      for (let j = i; j < tokens.length; ++j) {
        if (j !== i) {
          nextPath += keySeparator;
        }
        nextPath += tokens[j];
        next = current[nextPath];
        if ((typeof next === 'function' || nextPath === '__proto__') && !Object.prototype.hasOwnProperty.call(current, nextPath)) {
          next = undefined;
        }
        if (next !== undefined) {
          if (['string', 'number', 'boolean'].includes(typeof next) && j < tokens.length - 1) {
            continue;
          }
          i += j - i + 1;
          break;
        }
      }
      current = next;
    }
    return current;
  };
  const getCleanedCode = code => code?.replace(/_/g, '-');
  const isSpace = c => c === ' ' || c === '\t' || c === '\n' || c === '\r';
  const splitFormats = (str, separator) => {
    const formats = [];
    let depth = 0;
    let quoted = false;
    let prev = '';
    let start = 0;
    for (let i = 0; i < str.length; i += 1) {
      if (separator && depth === 0 && str.startsWith(separator, i)) {
        formats.push(str.slice(start, i));
        i += separator.length - 1;
        start = i + 1;
        quoted = false;
        prev = '';
        continue;
      }
      const c = str[i];
      if (quoted) {
        if (c === "'") {
          let j = i + 1;
          while (j < str.length && isSpace(str[j])) j += 1;
          if (str[j] === ')' || str[j] === ';') {
            quoted = false;
            prev = c;
          }
        }
      } else if (c === "'" && (prev === '(' || prev === ':' || prev === ';')) {
        quoted = true;
      } else {
        if (c === '(') depth += 1;else if (c === ')' && depth > 0) depth -= 1;
        if (!isSpace(c)) prev = c;
      }
    }
    formats.push(str.slice(start));
    return formats;
  };

  const consoleLogger = {
    type: 'logger',
    log(args) {
      this.output('log', args);
    },
    warn(args) {
      this.output('warn', args);
    },
    error(args) {
      this.output('error', args);
    },
    output(type, args) {
      console?.[type]?.apply?.(console, args);
    }
  };
  class Logger {
    constructor(concreteLogger, options = {}) {
      this.init(concreteLogger, options);
    }
    init(concreteLogger, options = {}) {
      this.prefix = options.prefix || 'i18next:';
      this.logger = concreteLogger || consoleLogger;
      this.options = options;
      this.debug = options.debug;
      this.seen = new Set();
    }
    log(...args) {
      return this.forward(args, 'log', '', true);
    }
    warn(...args) {
      return this.forward(args, 'warn', '', true);
    }
    error(...args) {
      return this.forward(args, 'error', '');
    }
    deprecate(...args) {
      return this.forward(args, 'warn', 'WARNING DEPRECATED: ', true);
    }
    once(key, lvl, ...args) {
      if (!this.debug || this.seen.has(key) || this.seen.size >= 1000) return null;
      this.seen.add(key);
      return this[lvl](...args);
    }
    forward(args, lvl, prefix, debugOnly) {
      if (debugOnly && !this.debug) return null;
      args = args.map(a => isString(a) ? a.replace(/[\r\n\x00-\x1F\x7F]/g, ' ') : a);
      if (isString(args[0])) args[0] = `${prefix}${this.prefix} ${args[0]}`;
      return this.logger[lvl](args);
    }
    create(moduleName) {
      return new Logger(this.logger, {
        ...{
          prefix: `${this.prefix}:${moduleName}:`
        },
        ...this.options
      });
    }
    clone(options) {
      options = options || this.options;
      options.prefix = options.prefix || this.prefix;
      return new Logger(this.logger, options);
    }
  }
  var baseLogger = new Logger();

  const onceListeners = new WeakSet();
  class EventEmitter {
    constructor() {
      this.observers = {};
    }
    on(events, listener) {
      events.split(' ').forEach(event => {
        if (!this.observers[event]) this.observers[event] = new Map();
        const numListeners = this.observers[event].get(listener) || 0;
        this.observers[event].set(listener, numListeners + 1);
      });
      return this;
    }
    off(events, listener) {
      (typeof events === 'string' ? events.split(' ') : [events]).forEach(event => {
        if (!this.observers[event]) return;
        if (!listener) {
          delete this.observers[event];
          return;
        }
        this.observers[event].delete(listener);
        if (onceListeners.has(listener)) {
          this.observers[event].forEach((_, observer) => {
            if (observer.listener === listener) this.observers[event].delete(observer);
          });
        }
      });
    }
    once(event, listener) {
      const wrapper = (...args) => {
        this.off(event, wrapper);
        listener(...args);
      };
      wrapper.listener = listener;
      onceListeners.add(listener);
      this.on(event, wrapper);
      return this;
    }
    emit(event, ...args) {
      if (this.observers[event]) {
        const cloned = Array.from(this.observers[event].entries());
        cloned.forEach(([observer, numTimesAdded]) => {
          for (let i = 0; i < numTimesAdded; i++) {
            observer(...args);
          }
        });
      }
      if (this.observers['*']) {
        const cloned = Array.from(this.observers['*'].entries());
        cloned.forEach(([observer, numTimesAdded]) => {
          for (let i = 0; i < numTimesAdded; i++) {
            observer(event, ...args);
          }
        });
      }
    }
  }

  const nonEmptyBundles = new WeakSet();
  const assertSeparateArguments = (method, ...args) => {
    if (args.some(a => !isString(a))) {
      throw new TypeError(`${method}: pass language, namespace${method === 'addResource' ? ' and key' : ''} as separate strings; the dotted form ('en.translation.key') was removed in i18next v27`);
    }
  };
  class ResourceStore extends EventEmitter {
    constructor(data, options = {
      ns: ['translation'],
      defaultNS: 'translation'
    }, logger = baseLogger) {
      super();
      this.data = data || {};
      this.options = options;
      this.logger = logger.create('resourceStore');
      if (this.options.keySeparator === undefined) {
        this.options.keySeparator = '.';
      }
      if (this.options.ignoreJSONStructure === undefined) {
        this.options.ignoreJSONStructure = true;
      }
    }
    addNamespaces(ns) {
      if (!this.options.ns.includes(ns)) {
        this.options.ns.push(ns);
      }
    }
    removeNamespaces(ns) {
      const index = this.options.ns.indexOf(ns);
      if (index > -1) {
        this.options.ns.splice(index, 1);
      }
    }
    getResource(lng, ns, key, options = {}) {
      const keySeparator = options.keySeparator !== undefined ? options.keySeparator : this.options.keySeparator;
      const ignoreJSONStructure = options.ignoreJSONStructure !== undefined ? options.ignoreJSONStructure : this.options.ignoreJSONStructure;
      let path = [lng, ns];
      if (key) {
        if (Array.isArray(key)) {
          path = [lng, ns, ...key];
        } else if (isString(key) && keySeparator) {
          path = [lng, ns, ...key.split(keySeparator)];
        } else {
          path.push(key);
        }
      }
      const result = getPath(this.data, path);
      if (result != null || !ignoreJSONStructure || !isString(key)) return result;
      return deepFind(this.data?.[lng]?.[ns], key, keySeparator);
    }
    addResource(lng, ns, key, value, options = {
      silent: false
    }) {
      assertSeparateArguments('addResource', lng, ns, key);
      const keySeparator = options.keySeparator !== undefined ? options.keySeparator : this.options.keySeparator;
      let path = [lng, ns];
      if (key) path = path.concat(keySeparator ? key.split(keySeparator) : key);
      this.addNamespaces(ns);
      setPath(this.data, path, value);
      if (!options.silent) this.emit('added', lng, ns, key, value);
    }
    addResources(lng, ns, resources, options = {
      silent: false
    }) {
      assertSeparateArguments('addResources', lng, ns);
      Object.keys(resources || {}).forEach(m => {
        if (m === '__proto__' || m === 'constructor') return;
        this.addResource(lng, ns, m, resources[m], {
          silent: true
        });
      });
      if (!options.silent) this.emit('added', lng, ns, resources);
    }
    addResourceBundle(lng, ns, resources, deep, overwrite, options = {
      silent: false,
      skipCopy: false
    }) {
      assertSeparateArguments('addResourceBundle', lng, ns);
      const path = [lng, ns];
      this.addNamespaces(ns);
      let pack = getPath(this.data, path) || {};
      if (!options.skipCopy) resources = JSON.parse(JSON.stringify(resources));
      if (deep) {
        deepExtend(pack, resources, overwrite);
      } else {
        pack = {
          ...pack,
          ...resources
        };
      }
      setPath(this.data, path, pack);
      if (!options.silent) this.emit('added', lng, ns, resources);
    }
    removeResourceBundle(lng, ns) {
      if (this.hasResourceBundle(lng, ns)) {
        delete this.data[lng][ns];
      }
      this.removeNamespaces(ns);
      this.emit('removed', lng, ns);
    }
    hasResourceBundle(lng, ns) {
      return this.getResource(lng, ns) !== undefined;
    }
    getResourceBundle(lng, ns) {
      if (!ns) ns = this.options.defaultNS;
      return this.getResource(lng, ns);
    }
    getDataByLanguage(lng) {
      return this.data[lng];
    }
    hasLanguageSomeTranslations(lng) {
      const data = this.getDataByLanguage(lng);
      const n = data && Object.keys(data) || [];
      return !!n.find(v => {
        const bundle = data[v];
        if (nonEmptyBundles.has(bundle)) return true;
        if (!bundle || Object.keys(bundle).length === 0) return false;
        if (typeof bundle === 'object') nonEmptyBundles.add(bundle);
        return true;
      });
    }
    toJSON() {
      return this.data;
    }
  }

  const PATH_KEY = Symbol('i18next/PATH_KEY');
  function createProxy() {
    const state = [];
    const handler = Object.create(null);
    let proxy;
    handler.get = (target, key) => {
      proxy?.revoke?.();
      if (key === PATH_KEY) return state;
      state.push(key);
      proxy = Proxy.revocable(target, handler);
      return proxy.proxy;
    };
    return Proxy.revocable(Object.create(null), handler).proxy;
  }
  function keysFromSelector(selector, opts) {
    const {
      [PATH_KEY]: path
    } = selector(createProxy());
    const keySeparator = opts?.keySeparator || '.';
    const nsSeparator = opts?.nsSeparator ?? ':';
    const strict = opts?.enableSelector === 'strict';
    if (path.length > 1 && nsSeparator) {
      const ns = opts?.ns;
      const nsList = strict ? Array.isArray(ns) ? ns : ns ? [ns] : null : Array.isArray(ns) ? ns : null;
      if (nsList) {
        const candidates = strict ? nsList : nsList.length > 1 ? nsList.slice(1) : [];
        if (candidates.includes(path[0])) {
          return `${path[0]}${nsSeparator}${path.slice(1).join(keySeparator)}`;
        }
      }
    }
    return path.join(keySeparator);
  }

  const isZeroCount = count => count === 0 || typeof count === 'bigint' && !count;
  const CHILD = {};
  const shouldHandleAsObject = res => !isString(res) && typeof res !== 'boolean' && typeof res !== 'number';
  class Translator extends EventEmitter {
    constructor(services, options = {}) {
      super();
      copy(['resourceStore', 'languageUtils', 'pluralResolver', 'interpolator', 'backendConnector', 'i18nFormat', 'utils', 'postProcessors'], services, this);
      this.options = options;
      if (this.options.keySeparator === undefined) {
        this.options.keySeparator = '.';
      }
      this.logger = (services.logger || baseLogger).create('translator');
      this.checkedLoadedFor = {};
    }
    changeLanguage(lng) {
      if (lng) this.language = lng;
    }
    exists(key, o = {
      interpolation: {}
    }) {
      const opt = {
        ...o
      };
      if (key == null) return false;
      const resolved = this.resolve(key, opt);
      if (resolved?.res === undefined) return false;
      const isObject = shouldHandleAsObject(resolved.res);
      if (opt.returnObjects === false && isObject) {
        return false;
      }
      return true;
    }
    extractFromKey(key, opt) {
      let nsSeparator = opt.nsSeparator !== undefined ? opt.nsSeparator : this.options.nsSeparator;
      if (nsSeparator === undefined) nsSeparator = ':';
      const keySeparator = opt.keySeparator !== undefined ? opt.keySeparator : this.options.keySeparator;
      let namespaces = opt.ns || this.options.defaultNS || [];
      const wouldCheckForNsInKey = nsSeparator && key.includes(nsSeparator);
      const seemsNaturalLanguage = wouldCheckForNsInKey && !this.options.userDefinedKeySeparator && !opt.keySeparator && !this.options.userDefinedNsSeparator && !opt.nsSeparator && !looksLikeObjectPath(key, nsSeparator, keySeparator);
      if (wouldCheckForNsInKey && !seemsNaturalLanguage) {
        const m = key.match(this.interpolator.nestingRegexp);
        if (m && m.length > 0) {
          return {
            key,
            namespaces: isString(namespaces) ? [namespaces] : namespaces
          };
        }
        const parts = key.split(nsSeparator);
        if (nsSeparator !== keySeparator || nsSeparator === keySeparator && this.options.ns.includes(parts[0])) namespaces = parts.shift();
        key = parts.join(keySeparator === false ? nsSeparator : keySeparator);
      }
      return {
        key,
        namespaces: isString(namespaces) ? [namespaces] : namespaces
      };
    }
    translate(keys, o, lastKey, isChild) {
      let opt = typeof o === 'object' ? {
        ...o
      } : o;
      if (typeof opt !== 'object' && this.options.overloadTranslationOptionHandler) {
        opt = this.options.overloadTranslationOptionHandler(arguments);
      }
      if (typeof opt === 'object') opt = {
        ...opt
      };
      if (!opt) opt = {};
      if (keys == null) return '';
      if (typeof keys === 'function') keys = keysFromSelector(keys, {
        ...this.options,
        ...opt
      });
      if (!Array.isArray(keys)) keys = [String(keys)];
      keys = keys.map(k => typeof k === 'function' ? keysFromSelector(k, {
        ...this.options,
        ...opt
      }) : String(k));
      const returnDetails = opt.returnDetails !== undefined ? opt.returnDetails : this.options.returnDetails;
      const keySeparator = opt.keySeparator !== undefined ? opt.keySeparator : this.options.keySeparator;
      const lookupOpt = isChild === CHILD ? {
        ...opt,
        nsSeparator: false
      } : opt;
      const {
        key,
        namespaces
      } = this.extractFromKey(keys[keys.length - 1], lookupOpt);
      const namespace = namespaces[namespaces.length - 1];
      let nsSeparator = opt.nsSeparator !== undefined ? opt.nsSeparator : this.options.nsSeparator;
      if (nsSeparator === undefined) nsSeparator = ':';
      const lng = opt.lng || this.language;
      const appendNamespaceToCIMode = opt.appendNamespaceToCIMode || this.options.appendNamespaceToCIMode;
      if (lng?.toLowerCase() === 'cimode') {
        if (appendNamespaceToCIMode) {
          if (returnDetails) {
            return {
              res: `${namespace}${nsSeparator}${key}`,
              usedKey: key,
              exactUsedKey: key,
              usedLng: lng,
              usedNS: namespace,
              usedParams: this.getUsedParamsDetails(opt)
            };
          }
          return `${namespace}${nsSeparator}${key}`;
        }
        if (returnDetails) {
          return {
            res: key,
            usedKey: key,
            exactUsedKey: key,
            usedLng: lng,
            usedNS: namespace,
            usedParams: this.getUsedParamsDetails(opt)
          };
        }
        return key;
      }
      const resolved = this.resolve(keys, lookupOpt);
      let res = resolved?.res;
      const resUsedKey = resolved?.usedKey || key;
      const resExactUsedKey = resolved?.exactUsedKey || key;
      const noObject = ['[object Number]', '[object Function]', '[object RegExp]'];
      const joinArrays = opt.joinArrays !== undefined ? opt.joinArrays : this.options.joinArrays;
      const handleAsObjectInI18nFormat = !this.i18nFormat || this.i18nFormat.handleAsObject;
      const needsPluralHandling = opt.count !== undefined && !isString(opt.count);
      const hasDefaultValue = Translator.hasDefaultValue(opt);
      const defaultValueSuffix = needsPluralHandling ? this.pluralResolver.getSuffix(lng, opt.count, opt) : '';
      const defaultValueSuffixOrdinalFallback = opt.ordinal && needsPluralHandling ? this.pluralResolver.getSuffix(lng, opt.count, {
        ordinal: false
      }) : '';
      const needsZeroSuffixLookup = needsPluralHandling && !opt.ordinal && isZeroCount(opt.count);
      const sep = this.options.pluralSeparator;
      const otherDefaultValue = opt.defaultValue ?? (needsPluralHandling ? opt[`defaultValue${opt.ordinal ? `${sep}ordinal${sep}` : sep}other`] : undefined);
      const countDefaultValue = opt[`defaultValue${defaultValueSuffix}`] ?? opt[`defaultValue${defaultValueSuffixOrdinalFallback}`] ?? otherDefaultValue;
      const defaultValue = (needsZeroSuffixLookup ? opt[`defaultValue${sep}zero`] : undefined) ?? countDefaultValue;
      let resForObjHndl = res;
      if (handleAsObjectInI18nFormat && !res && hasDefaultValue) {
        resForObjHndl = defaultValue;
      }
      const handleAsObject = shouldHandleAsObject(resForObjHndl);
      const resType = Object.prototype.toString.apply(resForObjHndl);
      const isObjectHit = handleAsObjectInI18nFormat && resForObjHndl && handleAsObject && !noObject.includes(resType) && !(isString(joinArrays) && Array.isArray(resForObjHndl));
      const objectNotReturned = isObjectHit && !opt.returnObjects && !this.options.returnObjects;
      if (objectNotReturned && this.options.returnedObjectHandler) {
        const r = this.options.returnedObjectHandler(resUsedKey, resForObjHndl, {
          ...opt,
          ns: namespaces
        });
        if (returnDetails) {
          resolved.res = r;
          resolved.usedParams = this.getUsedParamsDetails(opt);
          return resolved;
        }
        return r;
      }
      if (objectNotReturned) {
        this.logger.warn('accessing an object - but returnObjects options is not enabled!');
      }
      if (isObjectHit && !objectNotReturned) {
        if (keySeparator) {
          const resTypeIsArray = Array.isArray(resForObjHndl);
          const copy = resTypeIsArray ? [] : {};
          const newKeyToUse = resTypeIsArray ? resExactUsedKey : resUsedKey;
          for (const m in resForObjHndl) {
            if (Object.prototype.hasOwnProperty.call(resForObjHndl, m)) {
              const deepKey = `${newKeyToUse}${keySeparator}${m}`;
              const childOpt = {
                ...opt,
                joinArrays: false,
                ns: namespaces
              };
              if (hasDefaultValue && !res) {
                childOpt.defaultValue = shouldHandleAsObject(defaultValue) ? defaultValue[m] : undefined;
              }
              copy[m] = this.translate(deepKey, childOpt, undefined, CHILD);
              if (copy[m] === deepKey) copy[m] = resForObjHndl[m];
            }
          }
          res = copy;
        }
      } else if (handleAsObjectInI18nFormat && isString(joinArrays) && Array.isArray(res)) {
        res = res.join(joinArrays);
        if (res) res = this.extendTranslation(res, keys, opt, resolved, lastKey);
      } else {
        let usedDefault = false;
        let usedKey = false;
        if (objectNotReturned) res = undefined;
        if (!this.isValidLookup(res) && hasDefaultValue && !(objectNotReturned && shouldHandleAsObject(defaultValue))) {
          usedDefault = true;
          res = defaultValue;
        }
        if (!this.isValidLookup(res) && !(usedDefault && res === '')) {
          usedKey = true;
          res = key;
        }
        const missingKeyNoValueFallbackToKey = opt.missingKeyNoValueFallbackToKey || this.options.missingKeyNoValueFallbackToKey;
        const resForMissing = missingKeyNoValueFallbackToKey && usedKey ? undefined : res;
        const updateMissing = hasDefaultValue && defaultValue !== res && this.options.updateMissing;
        if (!objectNotReturned && (usedKey || usedDefault || updateMissing)) {
          this.logger.log(updateMissing ? 'updateKey' : 'missingKey', lng, namespace, needsPluralHandling && !updateMissing ? `${key}${this.pluralResolver.getSuffix(lng, opt.count, opt)}` : key, updateMissing ? defaultValue : res);
          if (keySeparator && this.logger.debug) {
            const fk = this.resolve(key, {
              ...lookupOpt,
              keySeparator: false
            });
            if (fk && fk.res) this.logger.warn('Seems the loaded translations were in flat JSON format instead of nested. Either set keySeparator: false on init or make sure your translations are published in nested format.');
          }
          let lngs = [];
          const fallbackLngs = this.languageUtils.getFallbackCodes(this.options.fallbackLng, opt.lng || this.language);
          if (this.options.saveMissingTo === 'fallback' && fallbackLngs && fallbackLngs[0]) {
            for (let i = 0; i < fallbackLngs.length; i++) {
              lngs.push(fallbackLngs[i]);
            }
          } else if (this.options.saveMissingTo === 'all') {
            lngs = this.languageUtils.toResolveHierarchy(opt.lng || this.language);
          } else {
            lngs.push(opt.lng || this.language);
          }
          const send = (l, k, specificDefaultValue) => {
            const defaultForMissing = hasDefaultValue && specificDefaultValue !== res ? specificDefaultValue : resForMissing;
            if (this.options.missingKeyHandler) {
              this.options.missingKeyHandler(l, namespace, k, defaultForMissing, updateMissing, opt);
            } else if (this.backendConnector?.saveMissing) {
              this.backendConnector.saveMissing(l, namespace, k, defaultForMissing, updateMissing, opt, undefined, this.utils?.hasLoadedNamespace);
            }
            this.emit('missingKey', l, namespace, k, res);
          };
          if (this.options.saveMissing) {
            if (this.options.saveMissingPlurals && needsPluralHandling) {
              lngs.forEach(language => {
                const suffixes = this.pluralResolver.getSuffixes(language, opt);
                const zeroDefaultValue = opt[`defaultValue${sep}zero`];
                if (needsZeroSuffixLookup && zeroDefaultValue !== undefined && zeroDefaultValue !== null && !suffixes.includes(`${sep}zero`)) {
                  suffixes.push(`${sep}zero`);
                }
                suffixes.forEach(suffix => {
                  send([language], key + suffix, opt[`defaultValue${suffix}`] ?? (suffix === defaultValueSuffix ? countDefaultValue : otherDefaultValue) ?? defaultValue);
                });
              });
            } else {
              send(lngs, key, defaultValue);
            }
          }
        }
        res = this.extendTranslation(res, keys, opt, resolved, lastKey);
        if (usedKey && res === key && this.options.appendNamespaceToMissingKey) {
          res = `${namespace}${nsSeparator}${key}`;
        }
        if ((usedKey || usedDefault) && this.options.parseMissingKeyHandler) {
          res = this.options.parseMissingKeyHandler(this.options.appendNamespaceToMissingKey ? `${namespace}${nsSeparator}${key}` : key, usedDefault ? res : undefined, opt);
        }
      }
      if (returnDetails) {
        resolved.res = res;
        resolved.usedParams = this.getUsedParamsDetails(opt);
        return resolved;
      }
      return res;
    }
    extendTranslation(res, key, opt, resolved, lastKey) {
      if (this.i18nFormat?.parse) {
        res = this.i18nFormat.parse(res, {
          ...this.options.interpolation.defaultVariables,
          ...opt
        }, opt.lng || this.language || resolved.usedLng, resolved.usedNS, resolved.usedKey, {
          resolved
        });
      } else if (!opt.skipInterpolation) {
        const previous = opt.interpolation ? {
          ...this.interpolator
        } : undefined;
        try {
          if (previous) this.interpolator.init({
            ...opt,
            ...{
              interpolation: {
                ...this.options.interpolation,
                ...opt.interpolation
              }
            }
          });
          const skipOnVariables = isString(res) && (opt?.interpolation?.skipOnVariables !== undefined ? opt.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables);
          let nestBef;
          if (skipOnVariables) {
            const nb = res.includes(this.interpolator.nestingPrefixText) ? res.match(this.interpolator.nestingRegexp) : null;
            nestBef = nb && nb.length;
          }
          let data = opt.replace && !isString(opt.replace) ? opt.replace : opt;
          if (this.options.interpolation.defaultVariables) data = {
            ...this.options.interpolation.defaultVariables,
            ...data
          };
          res = this.interpolator.interpolate(res, data, opt.lng || this.language || resolved.usedLng, opt);
          if (skipOnVariables) {
            const na = res.includes(this.interpolator.nestingPrefixText) ? res.match(this.interpolator.nestingRegexp) : null;
            const nestAft = na && na.length;
            if (nestBef < nestAft) opt.nest = false;
          }
          if (!opt.lng && resolved && resolved.res) opt.lng = this.language || resolved.usedLng;
          if (opt.nest !== false) res = this.interpolator.nest(res, (...args) => {
            if (lastKey?.[0] === args[0] && !opt.context) {
              this.logger.warn(`It seems you are nesting recursively key: ${args[0]} in key: ${key[0]}`);
              return null;
            }
            return this.translate(...args, key);
          }, opt);
        } finally {
          if (previous) Object.assign(this.interpolator, previous);
        }
      }
      const postProcess = opt.postProcess || this.options.postProcess;
      const postProcessorNames = isString(postProcess) ? [postProcess] : postProcess;
      if (res != null && postProcessorNames?.length && opt.applyPostProcessor !== false) {
        const ppOptions = this.options?.postProcessPassResolved ? {
          i18nResolved: {
            ...resolved,
            usedParams: this.getUsedParamsDetails(opt)
          },
          ...opt
        } : opt;
        postProcessorNames.forEach(name => {
          const processor = this.postProcessors?.[name];
          if (!processor) {
            this.logger.once(`postProcess:${name}`, 'warn', `postProcess: '${name}' is not registered on this i18next instance; call use() with it on this instance`);
            return;
          }
          res = processor.process(res, key, ppOptions, this) ?? res;
        });
      }
      return res;
    }
    resolve(keys, opt = {}) {
      let found;
      let usedKey;
      let exactUsedKey;
      let usedLng;
      let usedNS;
      if (isString(keys)) keys = [keys];
      if (Array.isArray(keys)) keys = keys.map(k => typeof k === 'function' ? keysFromSelector(k, {
        ...this.options,
        ...opt
      }) : k);
      keys.forEach(k => {
        if (this.isValidLookup(found)) return;
        const extracted = this.extractFromKey(k, opt);
        const key = extracted.key;
        usedKey = key;
        let namespaces = extracted.namespaces;
        if (this.options.fallbackNS) namespaces = namespaces.concat(this.options.fallbackNS);
        const needsPluralHandling = opt.count !== undefined && !isString(opt.count);
        const needsZeroSuffixLookup = needsPluralHandling && !opt.ordinal && isZeroCount(opt.count);
        const needsContextHandling = opt.context !== undefined && (isString(opt.context) || typeof opt.context === 'number') && opt.context !== '';
        const codes = opt.lngs ? opt.lngs : this.languageUtils.toResolveHierarchy(opt.lng || this.language, opt.fallbackLng);
        namespaces.forEach(ns => {
          if (this.isValidLookup(found)) return;
          usedNS = ns;
          if (!this.checkedLoadedFor[`${codes[0]}-${ns}`] && this.utils?.hasLoadedNamespace && !this.utils?.hasLoadedNamespace(usedNS)) {
            this.checkedLoadedFor[`${codes[0]}-${ns}`] = true;
            this.logger.warn(`key "${usedKey}" for languages "${codes.join(', ')}" won't get resolved as namespace "${usedNS}" was not yet loaded`, 'This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!');
          }
          codes.forEach(code => {
            if (this.isValidLookup(found)) return;
            usedLng = code;
            const finalKeys = [key];
            if (this.i18nFormat?.addLookupKeys) {
              this.i18nFormat.addLookupKeys(finalKeys, key, code, ns, opt);
            } else {
              let pluralSuffix;
              if (needsPluralHandling) pluralSuffix = this.pluralResolver.getSuffix(code, opt.count, opt);
              const zeroSuffix = `${this.options.pluralSeparator}zero`;
              const ordinalPrefix = `${this.options.pluralSeparator}ordinal${this.options.pluralSeparator}`;
              if (needsPluralHandling) {
                if (opt.ordinal && pluralSuffix.startsWith(ordinalPrefix)) {
                  finalKeys.push(key + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
                }
                finalKeys.push(key + pluralSuffix);
                if (needsZeroSuffixLookup) {
                  finalKeys.push(key + zeroSuffix);
                }
              }
              if (needsContextHandling) {
                const contextKey = `${key}${this.options.contextSeparator || '_'}${opt.context}`;
                finalKeys.push(contextKey);
                if (needsPluralHandling) {
                  if (opt.ordinal && pluralSuffix.startsWith(ordinalPrefix)) {
                    finalKeys.push(contextKey + pluralSuffix.replace(ordinalPrefix, this.options.pluralSeparator));
                  }
                  finalKeys.push(contextKey + pluralSuffix);
                  if (needsZeroSuffixLookup) {
                    finalKeys.push(contextKey + zeroSuffix);
                  }
                }
              }
              if (needsPluralHandling) {
                const otherSuffix = `${opt.ordinal ? ordinalPrefix : this.options.pluralSeparator}other`;
                if (pluralSuffix !== otherSuffix) {
                  if (needsContextHandling) {
                    finalKeys.unshift(`${key}${this.options.contextSeparator || '_'}${opt.context}${otherSuffix}`);
                  }
                  finalKeys.unshift(key + otherSuffix);
                }
              }
            }
            let possibleKey;
            while (possibleKey = finalKeys.pop()) {
              if (!this.isValidLookup(found)) {
                exactUsedKey = possibleKey;
                found = this.getResource(code, ns, possibleKey, opt);
              }
            }
          });
        });
      });
      return {
        res: found,
        usedKey,
        exactUsedKey,
        usedLng,
        usedNS
      };
    }
    isValidLookup(res) {
      return res !== undefined && !(!this.options.returnNull && res === null) && !(!this.options.returnEmptyString && res === '');
    }
    getResource(code, ns, key, options = {}) {
      if (this.i18nFormat?.getResource) return this.i18nFormat.getResource(code, ns, key, options);
      return this.resourceStore.getResource(code, ns, key, options);
    }
    getUsedParamsDetails(options = {}) {
      const optionsKeys = ['defaultValue', 'ordinal', 'context', 'replace', 'lng', 'lngs', 'fallbackLng', 'ns', 'keySeparator', 'nsSeparator', 'returnObjects', 'returnDetails', 'joinArrays', 'postProcess', 'interpolation'];
      const useOptionsReplaceForData = options.replace && !isString(options.replace);
      let data = useOptionsReplaceForData ? options.replace : options;
      if (useOptionsReplaceForData && typeof options.count !== 'undefined') {
        data = {
          ...data,
          count: options.count
        };
      }
      if (this.options.interpolation.defaultVariables) {
        data = {
          ...this.options.interpolation.defaultVariables,
          ...data
        };
      }
      if (!useOptionsReplaceForData) {
        data = {
          ...data
        };
        for (const key of optionsKeys) {
          delete data[key];
        }
      }
      return data;
    }
    static hasDefaultValue(options) {
      const prefix = 'defaultValue';
      for (const option in options) {
        if (Object.prototype.hasOwnProperty.call(options, option) && option.startsWith(prefix) && undefined !== options[option]) {
          return true;
        }
      }
      return false;
    }
  }

  class LanguageUtil {
    constructor(options, logger = baseLogger) {
      this.options = options;
      this.supportedLngs = this.options.supportedLngs || false;
      this.logger = logger.create('languageUtils');
      this.resolveHierarchyCache = {};
      this.formattedCodes = new Map();
    }
    clearCache() {
      this.resolveHierarchyCache = {};
      this.formattedCodes.clear();
    }
    getScriptPartFromCode(code) {
      code = getCleanedCode(code);
      if (!code || !code.includes('-')) return null;
      const p = code.split('-');
      if (p.length === 2) return null;
      p.pop();
      if (p[p.length - 1].toLowerCase() === 'x') return null;
      return this.formatLanguageCode(p.join('-'));
    }
    getLanguagePartFromCode(code) {
      code = getCleanedCode(code);
      if (!code) return code;
      if (!code.includes('-')) return this.formatLanguageCode(code);
      const p = code.split('-');
      return this.formatLanguageCode(p[0]);
    }
    formatLanguageCode(code) {
      if (!isString(code)) return code;
      let formatted = this.formattedCodes.get(code);
      if (formatted !== undefined) return formatted;
      formatted = this.formatUncached(code);
      if (this.formattedCodes.size >= 1000) this.formattedCodes.clear();
      this.formattedCodes.set(code, formatted);
      return formatted;
    }
    formatUncached(code) {
      const hasSubtags = code.includes('-');
      if (hasSubtags || this.options.cleanCode !== false) {
        let canonical;
        try {
          canonical = Intl.getCanonicalLocales(code)[0];
        } catch (e) {}
        if (canonical && (hasSubtags || canonical.toLowerCase() === code.toLowerCase())) {
          return this.options.lowerCaseLng ? canonical.toLowerCase() : canonical;
        }
        if (canonical) return code.toLowerCase();
      }
      return this.options.lowerCaseLng || this.options.cleanCode && !hasSubtags ? code.toLowerCase() : code;
    }
    isSupportedCode(code) {
      if (this.options.load === 'languageOnly' || this.options.nonExplicitSupportedLngs) {
        code = this.getLanguagePartFromCode(code);
      }
      if (!this.supportedLngs || !this.supportedLngs.length) return true;
      if (!Array.isArray(this.supportedLngs)) return this.supportedLngs.includes(code);
      const formatted = this.formatLanguageCode(code);
      return this.supportedLngs.some(supportedLng => this.formatLanguageCode(supportedLng) === formatted);
    }
    getBestMatchFromCodes(codes) {
      if (!codes) return null;
      let found;
      codes.forEach(code => {
        if (found) return;
        const cleanedLng = this.formatLanguageCode(code);
        if (!this.options.supportedLngs || this.isSupportedCode(cleanedLng)) found = cleanedLng;
      });
      if (!found && this.options.supportedLngs) {
        codes.forEach(code => {
          if (found) return;
          const lngScOnly = this.getScriptPartFromCode(code);
          if (this.isSupportedCode(lngScOnly)) return found = lngScOnly;
          const lngOnly = this.getLanguagePartFromCode(code);
          if (this.isSupportedCode(lngOnly)) return found = lngOnly;
          found = this.options.supportedLngs.map(supportedLng => this.formatLanguageCode(supportedLng)).find(supportedLng => {
            if (supportedLng === lngOnly) return true;
            if (!supportedLng.includes('-') && !lngOnly.includes('-')) return false;
            if (supportedLng.includes('-') && !lngOnly.includes('-') && supportedLng.slice(0, supportedLng.indexOf('-')) === lngOnly) return true;
            return false;
          });
        });
      }
      if (!found) found = this.getFallbackCodes(this.options.fallbackLng)[0];
      return found;
    }
    getFallbackCodes(fallbacks, code) {
      if (!fallbacks) return [];
      if (typeof fallbacks === 'function') fallbacks = fallbacks(code);
      if (isString(fallbacks)) fallbacks = [fallbacks];
      if (Array.isArray(fallbacks)) return fallbacks;
      const getOwnFallback = key => Object.prototype.hasOwnProperty.call(fallbacks, key) ? fallbacks[key] : undefined;
      if (!code) return getOwnFallback('default') || [];
      let found = getOwnFallback(code);
      if (!found) found = getOwnFallback(this.getScriptPartFromCode(code));
      if (!found) found = getOwnFallback(this.formatLanguageCode(code));
      if (!found) found = getOwnFallback(this.getLanguagePartFromCode(code));
      if (!found) found = getOwnFallback('default');
      return found || [];
    }
    toResolveHierarchy(code, fallbackCode) {
      const fallbackLng = this.options.fallbackLng;
      const fallbackLngKey = Array.isArray(fallbackLng) ? fallbackLng.join('|') : fallbackLng;
      if (fallbackLngKey !== this._cachedFallbackLng) {
        this.resolveHierarchyCache = {};
        this._cachedFallbackLng = fallbackLngKey;
      }
      const hasCacheableFallback = fallbackCode === undefined || fallbackCode === false || isString(fallbackCode);
      const usesUncacheableOptionsFallback = fallbackCode === undefined && typeof this.options.fallbackLng === 'function';
      const cacheable = isString(code) && hasCacheableFallback && !usesUncacheableOptionsFallback;
      let cacheKey = null;
      if (cacheable) {
        let fallbackCacheKey;
        if (fallbackCode === undefined) fallbackCacheKey = 'undefined';else if (fallbackCode === false) fallbackCacheKey = 'boolean:false';else fallbackCacheKey = `string:${fallbackCode}`;
        cacheKey = `${code.length}:${code}|${fallbackCacheKey}`;
      }
      if (cacheKey !== null) {
        const cached = this.resolveHierarchyCache[cacheKey];
        if (cached !== undefined) return cached.slice();
      }
      const fallbackCodes = this.getFallbackCodes((fallbackCode === false ? [] : fallbackCode) || this.options.fallbackLng || [], code);
      const codes = [];
      const addCode = c => {
        if (!c) return;
        if (this.isSupportedCode(c)) {
          codes.push(c);
        } else {
          this.logger.warn(`rejecting language code not found in supportedLngs: ${c}`);
        }
      };
      if (isString(code) && (code.includes('-') || code.includes('_'))) {
        if (this.options.load !== 'languageOnly') addCode(this.formatLanguageCode(code));
        if (this.options.load !== 'languageOnly' && this.options.load !== 'currentOnly') addCode(this.getScriptPartFromCode(code));
        if (this.options.load !== 'currentOnly') addCode(this.getLanguagePartFromCode(code));
      } else if (isString(code)) {
        addCode(this.formatLanguageCode(code));
      }
      fallbackCodes.forEach(fc => {
        const formattedFc = this.formatLanguageCode(fc);
        if (!codes.includes(formattedFc)) addCode(formattedFc);
      });
      if (cacheKey !== null) {
        if (Object.keys(this.resolveHierarchyCache).length >= 1000) this.resolveHierarchyCache = {};
        this.resolveHierarchyCache[cacheKey] = codes;
        return codes.slice();
      }
      return codes;
    }
  }

  const suffixesOrder = {
    zero: 0,
    one: 1,
    two: 2,
    few: 3,
    many: 4,
    other: 5
  };
  const dummyRule = {
    select: count => count === 1 ? 'one' : 'other',
    resolvedOptions: () => ({
      pluralCategories: ['one', 'other']
    })
  };
  class PluralResolver {
    constructor(languageUtils, options = {}, logger = baseLogger) {
      this.languageUtils = languageUtils;
      this.options = options;
      this.logger = logger.create('pluralResolver');
      this.pluralRulesCache = {};
    }
    clearCache() {
      this.pluralRulesCache = {};
    }
    getRule(code, options = {}) {
      const cleanedCode = getCleanedCode(code === 'dev' ? 'en' : code);
      const type = options.ordinal ? 'ordinal' : 'cardinal';
      const cacheKey = JSON.stringify({
        cleanedCode,
        type
      });
      if (cacheKey in this.pluralRulesCache) {
        return this.pluralRulesCache[cacheKey];
      }
      let rule;
      try {
        rule = new Intl.PluralRules(cleanedCode, {
          type
        });
      } catch (err) {
        if (typeof Intl === 'undefined') {
          this.logger.error('No Intl support, please use an Intl polyfill!');
          return dummyRule;
        }
        if (!code.match(/-|_/)) return dummyRule;
        const lngPart = this.languageUtils.getLanguagePartFromCode(code);
        rule = this.getRule(lngPart, options);
      }
      if (Object.keys(this.pluralRulesCache).length >= 1000) this.pluralRulesCache = {};
      this.pluralRulesCache[cacheKey] = rule;
      return rule;
    }
    needsPlural(code, options = {}) {
      let rule = this.getRule(code, options);
      if (!rule) rule = this.getRule('dev', options);
      return rule?.resolvedOptions().pluralCategories.length > 1;
    }
    getPluralFormsOfKey(code, key, options = {}) {
      return this.getSuffixes(code, options).map(suffix => `${key}${suffix}`);
    }
    getSuffixes(code, options = {}) {
      let rule = this.getRule(code, options);
      if (!rule) rule = this.getRule('dev', options);
      if (!rule) return [];
      return rule.resolvedOptions().pluralCategories.sort((pluralCategory1, pluralCategory2) => suffixesOrder[pluralCategory1] - suffixesOrder[pluralCategory2]).map(pluralCategory => `${this.options.prepend}${options.ordinal ? `ordinal${this.options.prepend}` : ''}${pluralCategory}`);
    }
    getSuffix(code, count, options = {}) {
      const rule = this.getRule(code, options);
      if (rule) {
        const n = typeof count === 'bigint' ? Number(count) : count;
        return `${this.options.prepend}${options.ordinal ? `ordinal${this.options.prepend}` : ''}${rule.select(n)}`;
      }
      this.logger.warn(`no plural rule found for: ${code}`);
      return this.getSuffix('dev', count, options);
    }
  }

  const deepFindWithDefaults = (data, defaultData, key, keySeparator = '.', ignoreJSONStructure = true) => {
    let path = getPathWithDefaults(data, defaultData, key);
    if (path == null && ignoreJSONStructure && isString(key)) {
      path = deepFind(data, key, keySeparator);
      if (path === undefined) path = deepFind(defaultData, key, keySeparator);
    }
    return path;
  };
  const escapeNestingOptionsValue = value => makeString(value).replace(/["'\\&<>\u0000-\u001f]/g, c => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
  const countStarts = (value, marks) => {
    if (isString(value)) {
      let n = 0;
      marks.forEach(m => {
        for (let i = value.indexOf(m); i !== -1; i = value.indexOf(m, i + 1)) n += 1;
      });
      return n;
    }
    if (value && typeof value === 'object') {
      return Object.values(value).reduce((n, v) => n + countStarts(v, marks), 0);
    }
    return 0;
  };
  class Interpolator {
    constructor(options = {}, logger = baseLogger) {
      this.logger = logger.create('interpolator');
      this.options = options;
      this.format = options?.interpolation?.format || (value => value);
      this.init(options);
    }
    init(options = {}) {
      if (!options.interpolation) options.interpolation = {
        escapeValue: true
      };
      const {
        escape: escape$1,
        escapeValue,
        useRawValueToEscape,
        prefix,
        suffix,
        formatSeparator,
        unescapeSuffix,
        unescapePrefix,
        nestingPrefix,
        nestingSuffix,
        nestingOptionsSeparator,
        maxReplaces,
        alwaysFormat
      } = options.interpolation;
      this.escape = escape$1 !== undefined ? escape$1 : escape;
      this.escapeValue = escapeValue !== undefined ? escapeValue : true;
      this.useRawValueToEscape = useRawValueToEscape !== undefined ? useRawValueToEscape : false;
      this.prefix = prefix ? regexEscape(prefix) : '{{';
      this.suffix = suffix ? regexEscape(suffix) : '}}';
      this.formatSeparator = formatSeparator || ',';
      this.unescapePrefix = unescapeSuffix ? '' : unescapePrefix ? regexEscape(unescapePrefix) : '-';
      this.unescapeSuffix = this.unescapePrefix ? '' : unescapeSuffix ? regexEscape(unescapeSuffix) : '';
      this.prefixText = prefix || '{{';
      this.nestingPrefixText = nestingPrefix || '$t(';
      this.nestingPrefix = regexEscape(nestingPrefix || '$t(');
      this.nestingSuffix = regexEscape(nestingSuffix || ')');
      this.nestingOptionsSeparator = nestingOptionsSeparator || ',';
      this.maxReplaces = maxReplaces || 1000;
      this.alwaysFormat = alwaysFormat !== undefined ? alwaysFormat : false;
      this.resetRegExp();
    }
    reset() {
      if (this.options) this.init(this.options);
    }
    resetRegExp() {
      const getOrResetRegExp = (existingRegExp, pattern) => {
        if (existingRegExp?.source === pattern) {
          existingRegExp.lastIndex = 0;
          return existingRegExp;
        }
        return new RegExp(pattern, 'g');
      };
      this.regexp = getOrResetRegExp(this.regexp, `${this.prefix}(?:(.+?)${this.suffix}|.+)`);
      this.regexpUnescape = getOrResetRegExp(this.regexpUnescape, `${this.prefix}${this.unescapePrefix}(?:(.+?)${this.unescapeSuffix}${this.suffix}|.+)`);
      this.nestingRegexp = getOrResetRegExp(this.nestingRegexp, `${this.nestingPrefix}((?:[^()"']|"[^"]*"|'[^']*'|\\((?:[^()"']|"[^"]*"|'[^']*')*\\))*?)${this.nestingSuffix}`);
    }
    interpolate(str, data, lng, options, escape) {
      let match;
      let value;
      let replaces;
      const original = str;
      const defaultData = this.options && this.options.interpolation && this.options.interpolation.defaultVariables || {};
      const handleFormat = key => {
        if (!key.includes(this.formatSeparator)) {
          const path = deepFindWithDefaults(data, defaultData, key, this.options.keySeparator, this.options.ignoreJSONStructure);
          return this.alwaysFormat ? this.format(path, undefined, lng, {
            ...options,
            ...data,
            interpolationkey: key
          }) : path;
        }
        const p = key.split(this.formatSeparator);
        const k = p.shift().trim();
        const f = p.join(this.formatSeparator).trim();
        return this.format(deepFindWithDefaults(data, defaultData, k, this.options.keySeparator, this.options.ignoreJSONStructure), f, lng, {
          ...options,
          ...data,
          interpolationkey: k
        });
      };
      if (this.logger.debug && typeof str === 'string' && /\$t\([^)]*\{[^}]*\{\{-/.test(str)) {
        this.logger.warn('nesting options string contains a variable inserted unescaped with {{- }}: ' + 'if its value is attacker-controlled it can inject additional nesting options ' + '(e.g. redirect lng/ns). Use {{var}} there, which is escaped for the options, or ' + 'sanitise untrusted input before passing it to t().');
      }
      const missingInterpolationHandler = options?.missingInterpolationHandler || this.options.missingInterpolationHandler;
      const skipOnVariables = options?.interpolation?.skipOnVariables !== undefined ? options.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables;
      if (isString(str) && !str.includes(this.prefixText)) return str;
      this.resetRegExp();
      if (!escape) {
        escape = val => this.escapeValue ? this.escape(val) : val;
        if (isString(str) && str.includes(this.nestingPrefixText)) {
          const nestingRegexp = new RegExp(this.nestingRegexp);
          const optionsRegexp = new RegExp(`${regexEscape(this.nestingOptionsSeparator)}[ ]*{`);
          let out = '';
          let lastEnd = 0;
          let nesting;
          while (nesting = nestingRegexp.exec(str)) {
            const inner = nesting.index + this.nestingPrefixText.length;
            const opts = optionsRegexp.exec(nesting[1]);
            const start = opts ? inner + opts.index + opts[0].length - 1 : -1;
            const end = inner + nesting[1].lastIndexOf('}') + 1;
            if (start !== -1 && end > start && !str.startsWith(this.prefixText, start)) {
              out += this.interpolate(str.slice(lastEnd, start), data, lng, options, escape) + str.slice(start, end);
              lastEnd = end;
            }
          }
          if (lastEnd) return out + this.interpolate(str.slice(lastEnd), data, lng, options, escape);
        }
      }
      const todos = [{
        regex: this.regexpUnescape,
        safeValue: val => val
      }, {
        regex: this.regexp,
        safeValue: escape
      }];
      const unescapedValues = [];
      let shift = 0;
      todos.forEach(todo => {
        replaces = 0;
        todo.regex.lastIndex = 0;
        while (match = todo.regex.exec(str)) {
          if (match[1] === undefined) continue;
          const at = match.index - shift;
          const written = unescapedValues.find(([start, end]) => at >= start && at < end);
          if (written) {
            todo.regex.lastIndex = written[1] + shift;
            continue;
          }
          const matchedVar = match[1].trim();
          const matchEnd = todo.regex.lastIndex;
          value = handleFormat(matchedVar);
          todo.regex.lastIndex = matchEnd;
          let fromHandler = false;
          if (value === undefined) {
            if (typeof missingInterpolationHandler === 'function') {
              const temp = missingInterpolationHandler(str, match, options);
              todo.regex.lastIndex = matchEnd;
              value = isString(temp) ? temp : '';
              fromHandler = true;
            } else if (options && Object.prototype.hasOwnProperty.call(options, matchedVar.split(this.formatSeparator)[0].trim())) {
              value = '';
            } else if (skipOnVariables) {
              if (this.logger.debug) {
                this.logger.once(`${original}\u0000${match[0]}`, 'warn', `missed to pass in variable ${matchedVar} for interpolating ${original}`);
              }
              value = match[0];
              continue;
            } else {
              this.logger.warn(`missed to pass in variable ${matchedVar} for interpolating ${str}`);
              value = '';
            }
          } else if (!isString(value) && !this.useRawValueToEscape) {
            value = makeString(value);
          }
          const safeValue = makeString(todo.safeValue(value, fromHandler));
          str = str.slice(0, match.index) + safeValue + str.slice(match.index + match[0].length);
          if (skipOnVariables) {
            if (todo.regex === this.regexpUnescape) {
              unescapedValues.push([match.index, match.index + safeValue.length]);
            } else {
              shift += safeValue.length - match[0].length;
            }
            todo.regex.lastIndex = matchEnd + safeValue.length - match[0].length;
          } else {
            todo.regex.lastIndex = 0;
          }
          replaces++;
          if (replaces >= this.maxReplaces) {
            break;
          }
        }
      });
      return str;
    }
    nest(str, fc, options = {}) {
      let match;
      let value;
      let clonedOptions;
      const handleHasOptions = (key, inheritedOptions) => {
        const sep = this.nestingOptionsSeparator;
        if (!key.includes(sep)) return key;
        const c = key.split(new RegExp(`${regexEscape(sep)}[ ]*{`));
        const template = `{${c[1]}`;
        key = c[0];
        let optionsString;
        const parse = escape => {
          optionsString = this.interpolate(template, inheritedOptions, options.lng, options, escape);
          const matchedSingleQuotes = optionsString.match(/'/g);
          const matchedDoubleQuotes = optionsString.match(/"/g);
          if ((matchedSingleQuotes?.length ?? 0) % 2 === 0 && !matchedDoubleQuotes || (matchedDoubleQuotes?.length ?? 0) % 2 !== 0) {
            optionsString = optionsString.replace(/'/g, '"');
          }
          return JSON.parse(optionsString);
        };
        try {
          const parsed = parse(escapeNestingOptionsValue);
          const verbatim = Object.keys(parsed).filter(k => k.startsWith('defaultValue') || k === 'joinArrays');
          if (verbatim.length) {
            const fill = this.escapeValue ? val => escapeNestingOptionsValue(this.escape(val)) : escapeNestingOptionsValue;
            const escaped = this.escapeValue ? parse(fill) : parsed;
            const skipOnVariables = options.interpolation?.skipOnVariables ?? this.options.interpolation.skipOnVariables;
            const marks = [this.prefixText, this.nestingPrefixText];
            const digit = ['1', '2', '3'].find(d => !marks.some(m => m.includes(d)));
            const literal = skipOnVariables && verbatim.some(k => countStarts(escaped[k], marks) > 0) && parse((val, fromHandler) => fromHandler ? fill(val) : digit);
            verbatim.forEach(k => {
              if (literal && countStarts(escaped[k], marks) > countStarts(literal[k], marks)) {
                this.logger.warn(`a value in the nesting options of ${key} adds a placeholder or a nesting to ${k}, which is left out`);
                delete parsed[k];
              } else {
                parsed[k] = escaped[k];
              }
            });
          }
          clonedOptions = inheritedOptions ? {
            ...inheritedOptions,
            ...parsed
          } : parsed;
        } catch (e) {
          this.logger.warn(`failed parsing options string in nesting for key ${key}`, e);
          return `${key}${sep}${optionsString}`;
        }
        return key;
      };
      if (isString(str) && !str.includes(this.nestingPrefixText)) return str;
      const nestingRegexp = new RegExp(this.nestingRegexp);
      let out = '';
      let lastEnd = 0;
      while (match = nestingRegexp.exec(str)) {
        let formatters = [];
        clonedOptions = {
          ...options
        };
        clonedOptions = clonedOptions.replace && !isString(clonedOptions.replace) ? clonedOptions.replace : clonedOptions;
        clonedOptions.applyPostProcessor = false;
        delete clonedOptions.defaultValue;
        const optionsStart = match[1].indexOf('{');
        const optionsEnd = match[1].lastIndexOf('}') + 1;
        const keyEndIndex = optionsStart > -1 && optionsEnd > optionsStart ? optionsEnd : match[1].indexOf(this.formatSeparator);
        if (keyEndIndex !== -1) {
          formatters = splitFormats(match[1].slice(keyEndIndex), this.formatSeparator).map(elem => elem.trim()).filter(Boolean);
          match[1] = match[1].slice(0, keyEndIndex);
        }
        value = fc(handleHasOptions.call(this, match[1].trim(), clonedOptions), clonedOptions);
        if (value && match[0] === str && !isString(value)) return value;
        if (!isString(value)) value = makeString(value);
        if (!value) {
          this.logger.warn(`missed to resolve ${match[1]} for nesting ${str}`);
          value = '';
        }
        if (formatters.length) {
          value = formatters.reduce((v, f) => this.format(v, f, options.lng, {
            ...options,
            interpolationkey: match[1].trim()
          }), value.trim());
        }
        out += str.slice(lastEnd, match.index) + makeString(value);
        lastEnd = nestingRegexp.lastIndex;
        this.regexp.lastIndex = 0;
      }
      return lastEnd ? out + str.slice(lastEnd) : str;
    }
  }

  const parseFormatStr = formatStr => {
    const trimmed = formatStr.trim();
    let formatName = trimmed.toLowerCase();
    const formatOptions = {};
    const openIdx = trimmed.indexOf('(');
    if (openIdx > -1) {
      formatName = trimmed.slice(0, openIdx).toLowerCase().trim();
      const closeIdx = trimmed.lastIndexOf(')');
      const optStr = closeIdx > openIdx ? trimmed.slice(openIdx + 1, closeIdx) : trimmed.slice(openIdx + 1);
      if (formatName === 'currency' && !optStr.includes(':')) {
        if (!formatOptions.currency) formatOptions.currency = optStr.trim();
      } else if (formatName === 'relativetime' && !optStr.includes(':')) {
        if (!formatOptions.range) formatOptions.range = optStr.trim();
      } else {
        const opts = optStr.split(';');
        opts.forEach(opt => {
          if (opt) {
            const [key, ...rest] = opt.split(':');
            const val = rest.join(':').trim().replace(/^'+|'+$/g, '');
            const trimmedKey = key.trim();
            if (!formatOptions[trimmedKey]) formatOptions[trimmedKey] = val;
            if (val === 'false') formatOptions[trimmedKey] = false;
            if (val === 'true') formatOptions[trimmedKey] = true;
            if (!isNaN(val) && val.trim() !== '') formatOptions[trimmedKey] = parseFloat(val);
          }
        });
      }
    }
    return {
      formatName,
      formatOptions
    };
  };
  const cachedFormattersLimit = 1000;
  const createCachedFormatter = fn => {
    const cache = new Map();
    return (v, l, o) => {
      let optForCache = o;
      if (o?.interpolationkey && o[o.interpolationkey] !== undefined) {
        optForCache = {
          ...o,
          [o.interpolationkey]: undefined
        };
      }
      let key;
      try {
        key = l + JSON.stringify(optForCache);
      } catch (e) {
        return fn(getCleanedCode(l), o)(v);
      }
      let frm = cache.get(key);
      if (!frm) {
        frm = fn(getCleanedCode(l), o);
        if (cache.size >= cachedFormattersLimit) cache.delete(cache.keys().next().value);
        cache.set(key, frm);
      }
      return frm(v);
    };
  };
  const createNonCachedFormatter = fn => (v, l, o) => fn(getCleanedCode(l), o)(v);
  class Formatter {
    constructor(options = {}) {
      this.logger = baseLogger.create('formatter');
      this.options = options;
      this.init(options);
    }
    init(services, options = {
      interpolation: {}
    }) {
      if (services?.logger?.create) this.logger = services.logger.create('formatter');
      this.formatSeparator = options.interpolation.formatSeparator || ',';
      const cf = options.cacheInBuiltFormats ? createCachedFormatter : createNonCachedFormatter;
      this.formats = {
        number: cf((lng, opt) => {
          const formatter = new Intl.NumberFormat(lng, {
            ...opt
          });
          return val => formatter.format(val);
        }),
        currency: cf((lng, opt) => {
          const formatter = new Intl.NumberFormat(lng, {
            ...opt,
            style: 'currency'
          });
          return val => formatter.format(val);
        }),
        datetime: cf((lng, opt) => {
          const formatter = new Intl.DateTimeFormat(lng, {
            ...opt
          });
          return val => formatter.format(val);
        }),
        relativetime: cf((lng, opt) => {
          const formatter = new Intl.RelativeTimeFormat(lng, {
            ...opt
          });
          return val => formatter.format(val, opt.range || 'day');
        }),
        list: cf((lng, opt) => {
          const formatter = new Intl.ListFormat(lng, {
            ...opt
          });
          return val => formatter.format(val);
        })
      };
    }
    add(name, fc) {
      this.formats[name.toLowerCase().trim()] = fc;
    }
    addCached(name, fc) {
      this.formats[name.toLowerCase().trim()] = createCachedFormatter(fc);
    }
    format(value, format, lng, options = {}) {
      if (!format) return value;
      if (value == null) return value;
      const formats = splitFormats(format, this.formatSeparator);
      const result = formats.reduce((mem, f) => {
        const {
          formatName,
          formatOptions
        } = parseFormatStr(f);
        if (this.formats[formatName]) {
          let formatted = mem;
          try {
            const valOptions = options?.formatParams?.[options.interpolationkey] || {};
            const l = valOptions.locale || valOptions.lng || options.locale || options.lng || lng;
            formatted = this.formats[formatName](mem, l, {
              ...formatOptions,
              ...options,
              ...valOptions
            });
          } catch (error) {
            this.logger.warn(error);
          }
          return formatted;
        } else {
          this.logger.warn(`there was no format function for ${formatName}`);
        }
        return mem;
      }, value);
      return result;
    }
  }

  const maxFailedLoads = 1000;
  const removePending = (q, name) => {
    if (q.pending[name] !== undefined) {
      delete q.pending[name];
      q.pendingCount--;
    }
  };
  class Connector extends EventEmitter {
    constructor(backend, store, services, options = {}) {
      super();
      this.backend = backend;
      this.store = store;
      this.services = services;
      this.languageUtils = services.languageUtils;
      this.options = options;
      this.logger = (services.logger || baseLogger).create('backendConnector');
      this.waitingReads = [];
      this.maxParallelReads = options.maxParallelReads || 10;
      this.readingCalls = 0;
      this.maxRetries = options.maxRetries >= 0 ? options.maxRetries : 5;
      this.retryTimeout = options.retryTimeout >= 1 ? options.retryTimeout : 350;
      this.state = {};
      this.failed = new Set();
      this.queue = [];
      this.backend?.init?.(services, options.backend, options);
      this.callbackApi = callbackApiOf(this.backend);
      if (this.backend && this.callbackApi === undefined && (this.backend.read || this.backend.create)) {
        this.logger.deprecate('backend: set callbackApi to declare the calling convention (true: read(language, namespace, callback) and create(languages, namespace, key, fallbackValue, callback, options); false: both return a promise or a value); guessing it from the number of parameters is deprecated');
      }
    }
    queueLoad(languages, namespaces, options, callback) {
      const toLoad = {};
      const pending = {};
      const toLoadLanguages = {};
      const toLoadNamespaces = {};
      languages.forEach(lng => {
        let hasAllNamespaces = true;
        namespaces.forEach(ns => {
          const name = `${lng}|${ns}`;
          if (!options.reload && this.store.hasResourceBundle(lng, ns)) {
            this.state[name] = 2;
          } else if (!options.reload && this.state[name] < 0) ; else if (this.state[name] === 1) {
            if (pending[name] === undefined) pending[name] = true;
          } else {
            this.state[name] = 1;
            hasAllNamespaces = false;
            if (pending[name] === undefined) pending[name] = true;
            if (toLoad[name] === undefined) toLoad[name] = true;
            if (toLoadNamespaces[ns] === undefined) toLoadNamespaces[ns] = true;
          }
        });
        if (!hasAllNamespaces) toLoadLanguages[lng] = true;
      });
      if (Object.keys(toLoad).length || Object.keys(pending).length) {
        this.queue.push({
          pending,
          pendingCount: Object.keys(pending).length,
          loaded: {},
          errors: [],
          callback
        });
      }
      return {
        toLoad: Object.keys(toLoad),
        pending: Object.keys(pending),
        toLoadLanguages: Object.keys(toLoadLanguages),
        toLoadNamespaces: Object.keys(toLoadNamespaces)
      };
    }
    loaded(name, err, data) {
      const s = name.split('|');
      const lng = s[0];
      const ns = s[1];
      if (err) this.emit('failedLoading', lng, ns, err);
      if (!err && data) {
        this.store.addResourceBundle(lng, ns, data, undefined, undefined, {
          skipCopy: true
        });
      }
      this.state[name] = err ? -1 : 2;
      if (err && data) this.state[name] = 0;
      this.failed.delete(name);
      if (err) {
        this.failed.add(name);
        if (this.failed.size > maxFailedLoads) {
          const oldest = this.failed.values().next().value;
          this.failed.delete(oldest);
          if (this.state[oldest] < 1) delete this.state[oldest];
        }
      }
      const loaded = {};
      const thrown = [];
      this.queue.forEach(q => {
        pushPath(q.loaded, [lng], ns);
        removePending(q, name);
        if (err) q.errors.push(err);
        if (q.pendingCount === 0 && !q.done) {
          Object.keys(q.loaded).forEach(l => {
            if (!Object.prototype.hasOwnProperty.call(loaded, l)) loaded[l] = {};
            const loadedKeys = q.loaded[l];
            if (loadedKeys.length) {
              loadedKeys.forEach(n => {
                if (loaded[l][n] === undefined) loaded[l][n] = true;
              });
            }
          });
          q.done = true;
          try {
            if (q.errors.length) {
              q.callback(q.errors);
            } else {
              q.callback();
            }
          } catch (e) {
            thrown.push(e);
          }
        }
      });
      this.queue = this.queue.filter(q => !q.done);
      this.emit('loaded', loaded);
      if (thrown.length) throw thrown[0];
    }
    read(lng, ns, fcName, tried = 0, wait = this.retryTimeout, callback) {
      if (!lng.length) return callback(null, {});
      if (this.readingCalls >= this.maxParallelReads) {
        this.waitingReads.push({
          lng,
          ns,
          fcName,
          tried,
          wait,
          callback
        });
        return;
      }
      this.readingCalls++;
      const resolver = (err, data) => {
        this.readingCalls--;
        if (this.waitingReads.length > 0) {
          const next = this.waitingReads.shift();
          this.read(next.lng, next.ns, next.fcName, next.tried, next.wait, next.callback);
        }
        if (err && data && tried < this.maxRetries) {
          setTimeout(() => {
            this.read(lng, ns, fcName, tried + 1, wait * 2, callback);
          }, wait);
          return;
        }
        callback(err, data);
      };
      const fc = this.backend[fcName].bind(this.backend);
      if (this.callbackApi === false || this.callbackApi === undefined && fc.length === 2) {
        let r;
        try {
          r = fc(lng, ns);
        } catch (err) {
          resolver(err);
          return;
        }
        if (r && typeof r.then === 'function') {
          r.then(data => resolver(null, data), resolver);
        } else {
          resolver(null, r);
        }
        return;
      }
      return fc(lng, ns, resolver);
    }
    prepareLoading(languages, namespaces, options = {}, callback) {
      if (!this.backend) {
        this.logger.warn('No backend was added via i18next.use. Will not load resources.');
        return callback && callback();
      }
      if (isString(languages)) languages = this.languageUtils.toResolveHierarchy(languages);
      if (isString(namespaces)) namespaces = [namespaces];
      const toLoad = this.queueLoad(languages, namespaces, options, callback);
      if (!toLoad.toLoad.length) {
        if (!toLoad.pending.length) callback();
        return null;
      }
      let thrown;
      toLoad.toLoad.forEach(name => {
        try {
          this.loadOne(name);
        } catch (e) {
          if (!thrown) thrown = {
            error: e
          };
        }
      });
      if (thrown) throw thrown.error;
    }
    load(languages, namespaces, callback) {
      this.prepareLoading(languages, namespaces, {}, callback);
    }
    reload(languages, namespaces, callback) {
      this.prepareLoading(languages, namespaces, {
        reload: true
      }, callback);
    }
    loadOne(name, prefix = '') {
      const s = name.split('|');
      const lng = s[0];
      const ns = s[1];
      this.read(lng, ns, 'read', undefined, undefined, (err, data) => {
        if (err) this.logger.warn(`${prefix}loading namespace ${ns} for language ${lng} failed`, err);
        if (!err && data) this.logger.log(`${prefix}loaded namespace ${ns} for language ${lng}`, data);
        this.loaded(name, err, data);
      });
    }
    saveMissing(languages, namespace, key, fallbackValue, isUpdate, options = {}, clb = () => {}, hasLoadedNamespace = this.newestCloneHasLoadedNamespace || this.services?.utils?.hasLoadedNamespace) {
      if (hasLoadedNamespace && !hasLoadedNamespace(namespace)) {
        this.logger.warn(`did not save key "${key}" as the namespace "${namespace}" was not yet loaded`, 'This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!');
        return;
      }
      if (key === undefined || key === null || key === '') return;
      if (this.backend?.create) {
        const opts = {
          ...options,
          isUpdate
        };
        const fc = this.backend.create.bind(this.backend);
        if (this.callbackApi === false || this.callbackApi === undefined && fc.length < 6) {
          try {
            let r;
            if (this.callbackApi === false || fc.length === 5) {
              r = fc(languages, namespace, key, fallbackValue, opts);
            } else {
              r = fc(languages, namespace, key, fallbackValue);
            }
            if (r && typeof r.then === 'function') {
              r.then(data => clb(null, data)).catch(clb);
            } else {
              clb(null, r);
            }
          } catch (err) {
            clb(err);
          }
        } else {
          fc(languages, namespace, key, fallbackValue, clb, opts);
        }
      }
      if (!languages || !languages[0]) return;
      this.store.addResource(languages[0], namespace, key, fallbackValue);
    }
  }

  const get = () => ({
    debug: false,
    initAsync: true,
    ns: ['translation'],
    defaultNS: ['translation'],
    fallbackLng: false,
    fallbackNS: false,
    supportedLngs: false,
    nonExplicitSupportedLngs: false,
    load: 'all',
    preload: false,
    keySeparator: '.',
    nsSeparator: ':',
    pluralSeparator: '_',
    contextSeparator: '_',
    enableSelector: false,
    partialBundledLanguages: false,
    saveMissing: false,
    updateMissing: false,
    saveMissingTo: 'fallback',
    saveMissingPlurals: true,
    missingKeyHandler: false,
    missingInterpolationHandler: false,
    postProcess: false,
    postProcessPassResolved: false,
    returnNull: false,
    returnEmptyString: false,
    returnObjects: false,
    joinArrays: false,
    returnedObjectHandler: false,
    parseMissingKeyHandler: false,
    appendNamespaceToMissingKey: false,
    appendNamespaceToCIMode: false,
    overloadTranslationOptionHandler: args => {
      let ret = {};
      if (typeof args[1] === 'object') ret = args[1];
      if (isString(args[1])) ret.defaultValue = args[1];
      if (isString(args[2])) ret.tDescription = args[2];
      if (typeof args[2] === 'object' || typeof args[3] === 'object') {
        const options = args[3] || args[2];
        Object.keys(options).forEach(key => {
          ret[key] = options[key];
        });
      }
      return ret;
    },
    interpolation: {
      escapeValue: true,
      prefix: '{{',
      suffix: '}}',
      formatSeparator: ',',
      unescapePrefix: '-',
      nestingPrefix: '$t(',
      nestingSuffix: ')',
      nestingOptionsSeparator: ',',
      maxReplaces: 1000,
      skipOnVariables: true
    },
    cacheInBuiltFormats: true
  });
  const transformOptions = options => {
    if (isString(options.ns)) options.ns = [options.ns];
    if (isString(options.fallbackLng)) options.fallbackLng = [options.fallbackLng];
    if (isString(options.fallbackNS)) options.fallbackNS = [options.fallbackNS];
    if (options.supportedLngs && !options.supportedLngs.includes('cimode')) {
      options.supportedLngs = options.supportedLngs.concat(['cimode']);
    }
    return options;
  };

  const noop = () => {};
  const withDefaults = options => {
    const defOpts = get();
    const merged = {
      ...defOpts,
      ...options
    };
    merged.interpolation = {
      ...defOpts.interpolation,
      ...options.interpolation
    };
    if (typeof merged.overloadTranslationOptionHandler !== 'function') {
      merged.overloadTranslationOptionHandler = defOpts.overloadTranslationOptionHandler;
    }
    return merged;
  };
  const configuredLanguageCodes = options => {
    const codes = [].concat(options.supportedLngs || [], options.preload || []);
    codes.push(...Object.keys(options.resources || {}));
    const fallbackLng = options.fallbackLng;
    if (isString(fallbackLng) || Array.isArray(fallbackLng)) codes.push(...[].concat(fallbackLng));else if (fallbackLng && typeof fallbackLng === 'object') {
      Object.keys(fallbackLng).forEach(code => {
        if (code !== 'default') codes.push(code);
        codes.push(...[].concat(fallbackLng[code]));
      });
    }
    return codes;
  };
  const isRefusedLanguageCode = (i18n, code) => {
    if (!isString(code) || isSafeLanguageCode(code) || i18n.configuredLngs?.has(code)) return false;
    i18n.logger.once(`lng:${code}`, 'warn', `refused the language code '${code.slice(0, 64)}' from lng, changeLanguage(), the language detector, loadLanguages(), loadResources() or reloadResources(): it is not configured and has other characters than letters, digits, '-', '_', '@' and '.' (or '..', or more than 128). List it in supportedLngs to use it`);
    return true;
  };
  const maxAddedLanguages = 1000;
  const keepRecentAddedLanguages = (i18n, preload) => {
    const added = preload.filter(code => !i18n.configuredLngs?.has(code));
    if (added.length <= maxAddedLanguages) return preload;
    const dropped = new Set(added.slice(0, added.length - maxAddedLanguages));
    return preload.filter(code => !dropped.has(code));
  };
  const appendHierarchy = (i18n, toLoad, lng) => {
    if (!lng || lng === 'cimode') return;
    i18n.services.languageUtils.toResolveHierarchy(lng).forEach(l => {
      if (l !== 'cimode' && !toLoad.includes(l)) toLoad.push(l);
    });
  };
  const bindMemberFunctions = inst => {
    const mems = Object.getOwnPropertyNames(Object.getPrototypeOf(inst));
    mems.forEach(mem => {
      if (typeof inst[mem] === 'function') {
        inst[mem] = inst[mem].bind(inst);
      }
    });
  };
  class I18n extends EventEmitter {
    constructor(options = {}, callback) {
      super();
      this.userOptions = transformOptions(options);
      this.options = withDefaults(this.userOptions);
      this.services = {
        postProcessors: Object.create(null)
      };
      this.logger = new Logger(null, this.options);
      this.modules = {
        external: []
      };
      bindMemberFunctions(this);
      if (callback && !this.isInitialized && !options.isClone) {
        if (!this.userOptions.initAsync) {
          this.init(options, callback);
          return this;
        }
        setTimeout(() => {
          this.init(options, callback);
        }, 0);
      }
    }
    init(options = {}, callback) {
      this.isInitializing = true;
      if (typeof options === 'function') {
        callback = options;
        options = {};
      }
      if (options.defaultNS == null && options.ns) {
        if (isString(options.ns)) {
          options.defaultNS = options.ns;
        } else if (!options.ns.includes('translation')) {
          options.defaultNS = options.ns[0];
        }
      }
      transformOptions(options);
      const userOptions = {
        ...this.userOptions,
        ...options
      };
      this.options = withDefaults({
        ...this.options,
        ...options
      });
      if (userOptions.keySeparator !== undefined) {
        this.options.userDefinedKeySeparator = userOptions.keySeparator;
      }
      if (userOptions.nsSeparator !== undefined) {
        this.options.userDefinedNsSeparator = userOptions.nsSeparator;
      }
      if (!this.options.isClone) {
        this.configuredLngs = new Set([...(this.configuredLngs || []), ...configuredLanguageCodes(userOptions)]);
      }
      const createClassOnDemand = ClassOrObject => {
        if (!ClassOrObject) return null;
        if (typeof ClassOrObject === 'function') return new ClassOrObject();
        return ClassOrObject;
      };
      if (!this.options.isClone) {
        this.logger.init(createClassOnDemand(this.modules.logger), this.options);
        const {
          logger
        } = this;
        this.pendingWarnings?.forEach(msg => this.logger.warn(msg));
        this.pendingWarnings = undefined;
        let formatter;
        if (this.modules.formatter) {
          formatter = this.modules.formatter;
        } else {
          formatter = Formatter;
        }
        const lu = new LanguageUtil(this.options, logger);
        this.store = new ResourceStore(this.options.resources, this.options, logger);
        const s = this.services;
        s.logger = logger;
        s.resourceStore = this.store;
        s.languageUtils = lu;
        s.pluralResolver = new PluralResolver(lu, {
          prepend: this.options.pluralSeparator
        }, logger);
        if (formatter) {
          s.formatter = createClassOnDemand(formatter);
          if (s.formatter.init) s.formatter.init(s, this.options);
          this.options.interpolation.format = s.formatter.format.bind(s.formatter);
        }
        s.interpolator = new Interpolator(this.options, logger);
        s.utils = {
          hasLoadedNamespace: this.hasLoadedNamespace.bind(this),
          reloadResources: this.reloadResources.bind(this)
        };
        s.backendConnector = new Connector(createClassOnDemand(this.modules.backend), s.resourceStore, s, this.options);
        s.backendConnector.on('*', (event, ...args) => {
          this.emit(event, ...args);
        });
        if (this.modules.languageDetector) {
          s.languageDetector = createClassOnDemand(this.modules.languageDetector);
          if (s.languageDetector.init) s.languageDetector.init(s, this.options.detection, this.options);
          if (s.languageDetector.async && callbackApiOf(s.languageDetector) === undefined) {
            this.logger.deprecate('languageDetector: set callbackApi to declare how the async detect() answers (true: detect(callback); false: detect() returns a promise); guessing it from the number of parameters is deprecated');
          }
        }
        if (this.modules.i18nFormat) {
          s.i18nFormat = createClassOnDemand(this.modules.i18nFormat);
          if (s.i18nFormat.init) s.i18nFormat.init(this);
        }
        this.translator = new Translator(this.services, this.options);
        this.translator.on('*', (event, ...args) => {
          this.emit(event, ...args);
        });
        this.modules.external.forEach(m => {
          if (m.init) m.init(this);
        });
      }
      this.format = this.options.interpolation.format;
      if (!callback) callback = noop;
      if (this.options.fallbackLng && !this.services.languageDetector && !this.options.lng) {
        const codes = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
        if (codes.length > 0 && codes[0] !== 'dev') this.options.lng = codes[0];
      }
      if (!this.services.languageDetector && !this.options.lng) {
        this.logger.warn('init: no languageDetector is used and no lng is defined');
      }
      const storeApi = ['getResource', 'hasResourceBundle', 'getResourceBundle', 'getDataByLanguage'];
      storeApi.forEach(fcName => {
        this[fcName] = (...args) => this.store[fcName](...args);
      });
      const storeApiChained = ['addResource', 'addResources', 'addResourceBundle', 'removeResourceBundle'];
      storeApiChained.forEach(fcName => {
        this[fcName] = (...args) => {
          this.store[fcName](...args);
          return this;
        };
      });
      const deferred = defer();
      const load = () => {
        const finish = (err, t) => {
          this.isInitializing = false;
          if (this.isInitialized && !this.initializedStoreOnce) this.logger.warn('init: i18next is already initialized. You should call init just once!');
          this.isInitialized = true;
          if (!this.options.isClone) this.logger.log('initialized', this.options);
          this.emit('initialized', this.options);
          deferred.resolve(t);
          callback(err, t);
        };
        if ((this.languages || this.isLanguageChangingTo) && !this.isInitialized) return finish(null, this.t.bind(this));
        this.changeLanguage(this.options.lng, finish);
      };
      if (this.options.resources || !this.options.initAsync) {
        load();
      } else {
        setTimeout(load, 0);
      }
      return deferred;
    }
    loadResources(language, callback = noop) {
      let usedCallback = callback;
      const usedLng = isString(language) && !isRefusedLanguageCode(this, language) ? language : this.language;
      if (typeof language === 'function') usedCallback = language;
      if (!this.options.resources || this.options.partialBundledLanguages) {
        if (usedLng?.toLowerCase() === 'cimode' && (!this.options.preload || this.options.preload.length === 0)) return usedCallback();
        const toLoad = [];
        const append = lng => appendHierarchy(this, toLoad, lng);
        if (!usedLng) {
          const fallbacks = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
          fallbacks.forEach(l => append(l));
        } else {
          append(usedLng);
        }
        this.options.preload?.forEach?.(l => append(l));
        this.services.backendConnector.load(toLoad, this.options.ns, e => {
          if (!e && !this.resolvedLanguage && this.language) this.setResolvedLanguage(this.language);
          usedCallback(e);
        });
      } else {
        usedCallback(null);
      }
    }
    reloadResources(lngs, ns, callback) {
      const deferred = defer();
      if (typeof lngs === 'function') {
        callback = lngs;
        lngs = undefined;
      }
      if (typeof ns === 'function') {
        callback = ns;
        ns = undefined;
      }
      if (!lngs) {
        const requested = Object.keys(this.services.backendConnector.state).map(name => name.split('|')[0]);
        lngs = [...new Set([...(this.languages || []), ...requested])].filter(l => l !== 'cimode');
      } else if (isString(lngs)) {
        if (isRefusedLanguageCode(this, lngs)) lngs = [];
      } else {
        lngs = lngs.filter(l => !isRefusedLanguageCode(this, l));
      }
      if (!ns) ns = this.options.ns;
      if (!callback) callback = noop;
      this.services.backendConnector.reload(lngs, ns, err => {
        deferred.resolve();
        callback(err);
      });
      return deferred;
    }
    use(module) {
      if (!module) throw new Error('You are passing an undefined module! Please check the object you are passing to i18next.use()');
      if (!module.type) throw new Error('You are passing a wrong module! Please check the object you are passing to i18next.use()');
      const setModule = type => {
        if (this.modules[type] && this.modules[type] !== module) {
          const msg = `use: this ${type} replaces the ${type} passed to an earlier use() call; only one ${type} is used per instance`;
          if (this.isInitializing || this.isInitialized) this.logger.warn(msg);else (this.pendingWarnings = this.pendingWarnings || []).push(msg);
        }
        this.modules[type] = module;
      };
      if (module.type === 'backend') {
        setModule('backend');
      }
      if (module.type === 'logger' || module.log && module.warn && module.error) {
        this.modules.logger = module;
      }
      if (module.type === 'languageDetector') {
        setModule('languageDetector');
      }
      if (module.type === 'i18nFormat') {
        setModule('i18nFormat');
      }
      if (module.type === 'postProcessor') {
        this.services.postProcessors[module.name] = module;
      }
      if (module.type === 'formatter') {
        setModule('formatter');
      }
      if (module.type === '3rdParty') {
        this.modules.external.push(module);
      }
      return this;
    }
    hydrate(resources, lng) {
      if (this.options.isClone) return this;
      if (!this.services.resourceStore) {
        this.logger.warn('hydrate: call init() first, the instance has no resource store yet');
        return this;
      }
      if (resources && !this.initializedStoreOnce) {
        this.services.resourceStore.data = resources;
        Object.values(resources).forEach(lngResources => {
          Object.keys(lngResources).forEach(ns => {
            if (!this.options.ns.includes(ns)) this.options.ns.push(ns);
          });
        });
        this.initializedStoreOnce = true;
        this.isInitialized = true;
      }
      if (lng && !this.initializedLanguageOnce) {
        this.changeLanguage(lng);
        this.initializedLanguageOnce = true;
      }
      return this;
    }
    setResolvedLanguage(l) {
      if (!l || !this.languages) return;
      if (['cimode', 'dev'].includes(l)) return;
      for (let li = 0; li < this.languages.length; li++) {
        const lngInLngs = this.languages[li];
        if (['cimode', 'dev'].includes(lngInLngs)) continue;
        if (this.store.hasLanguageSomeTranslations(lngInLngs)) {
          this.resolvedLanguage = lngInLngs;
          break;
        }
      }
      if (!this.resolvedLanguage && !this.languages.includes(l) && this.store.hasLanguageSomeTranslations(l)) {
        this.resolvedLanguage = l;
        this.languages.unshift(l);
      }
    }
    changeLanguage(lng, callback) {
      this.isLanguageChangingTo = lng;
      const deferred = defer();
      this.emit('languageChanging', lng);
      const setLngProps = l => {
        this.language = l;
        this.languages = this.services.languageUtils.toResolveHierarchy(l);
        this.resolvedLanguage = undefined;
        this.setResolvedLanguage(l);
      };
      const done = (err, l) => {
        if (l) {
          if (this.isLanguageChangingTo === lng) {
            setLngProps(l);
            this.translator.changeLanguage(l);
            this.isLanguageChangingTo = undefined;
            this.emit('languageChanged', l);
            this.logger.log('languageChanged', l);
          }
        } else {
          this.isLanguageChangingTo = undefined;
        }
        deferred.resolve((...args) => this.t(...args));
        if (callback) callback(err, (...args) => this.t(...args));
      };
      const setLng = lngs => {
        if (!lng && !lngs && this.services.languageDetector) lngs = [];
        const {
          supportedLngs
        } = this.options;
        if (lngs && !supportedLngs) {
          const accepted = [].concat(lngs).filter(c => !isRefusedLanguageCode(this, c));
          if (accepted.length < [].concat(lngs).length) lngs = accepted;
        }
        const fl = isString(lngs) ? lngs : lngs && lngs[0];
        let l = this.store.hasLanguageSomeTranslations(fl) ? fl : this.services.languageUtils.getBestMatchFromCodes(isString(lngs) ? [lngs] : lngs);
        if (supportedLngs && isRefusedLanguageCode(this, l)) l = this.services.languageUtils.getBestMatchFromCodes([]);
        if (l) {
          if (!this.language) {
            setLngProps(l);
          }
          if (!this.translator.language) this.translator.changeLanguage(l);
          this.services.languageDetector?.cacheUserLanguage?.(l);
        }
        this.loadResources(l, err => {
          done(err, l);
        });
      };
      if (!lng && this.services.languageDetector && !this.services.languageDetector.async) {
        setLng(this.services.languageDetector.detect());
      } else if (!lng && this.services.languageDetector && this.services.languageDetector.async) {
        const callbackApi = callbackApiOf(this.services.languageDetector);
        if (callbackApi === false || callbackApi === undefined && this.services.languageDetector.detect.length === 0) {
          this.services.languageDetector.detect().then(setLng);
        } else {
          this.services.languageDetector.detect(setLng);
        }
      } else {
        setLng(lng);
      }
      return deferred;
    }
    getFixedT(lng, ns, keyPrefix, fixedOpts) {
      const scopeNs = fixedOpts?.scopeNs;
      const fixedT = (key, opts, ...rest) => {
        let o;
        if (typeof opts !== 'object') {
          o = this.options.overloadTranslationOptionHandler([key, opts].concat(rest));
        } else {
          o = {
            ...opts
          };
        }
        o.lng = o.lng || fixedT.lng;
        o.lngs = o.lngs || fixedT.lngs;
        const explicitCallNs = o.ns !== undefined && o.ns !== null;
        o.ns = o.ns || fixedT.ns;
        if (o.keyPrefix !== '') o.keyPrefix = o.keyPrefix || keyPrefix || fixedT.keyPrefix;
        const selectorOpts = {
          ...this.options,
          ...o
        };
        if (Array.isArray(scopeNs) && !explicitCallNs) selectorOpts.ns = scopeNs;
        if (typeof o.keyPrefix === 'function') o.keyPrefix = keysFromSelector(o.keyPrefix, selectorOpts);
        const keySeparator = this.options.keySeparator || '.';
        let resultKey;
        if (o.keyPrefix && Array.isArray(key)) {
          resultKey = key.map(k => {
            if (typeof k === 'function') k = keysFromSelector(k, selectorOpts);
            return `${o.keyPrefix}${keySeparator}${k}`;
          });
        } else {
          if (typeof key === 'function') key = keysFromSelector(key, selectorOpts);
          resultKey = o.keyPrefix ? `${o.keyPrefix}${keySeparator}${key}` : key;
        }
        return this.t(resultKey, o);
      };
      if (isString(lng)) {
        fixedT.lng = lng;
      } else {
        fixedT.lngs = lng;
      }
      fixedT.ns = ns;
      fixedT.keyPrefix = keyPrefix;
      return fixedT;
    }
    t(...args) {
      if (!this.translator) {
        this.logger.warn('t: called before init(); returning an empty string');
        return '';
      }
      return this.translator.translate(...args);
    }
    exists(...args) {
      return this.translator?.exists(...args);
    }
    setDefaultNamespace(ns) {
      this.options.defaultNS = ns;
      if (this.translator?.options) this.translator.options.defaultNS = ns;
    }
    hasLoadedNamespace(ns, options = {}) {
      if (!this.isInitialized) {
        this.logger.warn('hasLoadedNamespace: i18next was not initialized', this.languages);
        return false;
      }
      if (!this.languages || !this.languages.length) {
        this.logger.warn('hasLoadedNamespace: i18n.languages were undefined or empty', this.languages);
        return false;
      }
      const lng = options.lng || this.resolvedLanguage || this.languages[0];
      const fallbackLng = this.options ? this.options.fallbackLng : false;
      const lastLng = this.languages[this.languages.length - 1];
      if (lng.toLowerCase() === 'cimode') return true;
      const loadNotPending = (l, n) => {
        const loadState = this.services.backendConnector.state[`${l}|${n}`];
        return loadState === -1 || loadState === 0 || loadState === 2;
      };
      if (options.precheck) {
        const preResult = options.precheck(this, loadNotPending);
        if (preResult !== undefined) return preResult;
      }
      if (this.hasResourceBundle(lng, ns)) return true;
      if (!this.services.backendConnector.backend || this.options.resources && !this.options.partialBundledLanguages) return true;
      const {
        languageUtils
      } = this.services;
      const loadLng = !options.lng ? lng : languageUtils.isSupportedCode(lng) && languageUtils.toResolveHierarchy(lng, false)[0];
      if ((!loadLng || loadNotPending(loadLng, ns)) && (!fallbackLng || loadNotPending(lastLng, ns))) return true;
      return false;
    }
    loadNamespaces(ns, callback) {
      const deferred = defer();
      if (!this.options.ns || !this.services.backendConnector) {
        if (callback) callback();
        return Promise.resolve();
      }
      if (isString(ns)) ns = [ns];
      ns.forEach(n => {
        if (!this.options.ns.includes(n)) this.options.ns.push(n);
      });
      this.loadResources(err => {
        deferred.resolve();
        if (callback) callback(err);
      });
      return deferred;
    }
    loadLanguages(lngs, callback) {
      const deferred = defer();
      if (isString(lngs)) lngs = [lngs];
      const preloaded = this.options.preload || [];
      const newLngs = lngs.filter(lng => !preloaded.includes(lng) && !isRefusedLanguageCode(this, lng) && this.services.languageUtils.isSupportedCode(lng));
      if (!newLngs.length) {
        if (callback) callback();
        return Promise.resolve();
      }
      this.options.preload = keepRecentAddedLanguages(this, preloaded.concat(newLngs));
      const done = err => {
        deferred.resolve();
        if (callback) callback(err);
      };
      if (this.options.resources && !this.options.partialBundledLanguages) {
        done(null);
        return deferred;
      }
      const toLoad = [];
      newLngs.forEach(lng => appendHierarchy(this, toLoad, lng));
      this.services.backendConnector.load(toLoad, this.options.ns, err => {
        if (!err && !this.resolvedLanguage && this.language) this.setResolvedLanguage(this.language);
        done(err);
      });
      return deferred;
    }
    dir(lng) {
      if (!lng) lng = this.resolvedLanguage || (this.languages?.length > 0 ? this.languages[0] : this.language);
      if (!lng) return 'ltr';
      try {
        const l = new Intl.Locale(lng);
        if (l && l.getTextInfo) {
          const ti = l.getTextInfo();
          if (ti && ti.direction) return ti.direction;
        }
      } catch (e) {}
      const rtlLngs = ['ar', 'shu', 'sqr', 'ssh', 'xaa', 'yhd', 'yud', 'aao', 'abh', 'abv', 'acm', 'acq', 'acw', 'acx', 'acy', 'adf', 'ads', 'aeb', 'aec', 'afb', 'ajp', 'apc', 'apd', 'arb', 'arq', 'ars', 'ary', 'arz', 'auz', 'avl', 'ayh', 'ayl', 'ayn', 'ayp', 'bbz', 'pga', 'he', 'iw', 'ps', 'pbt', 'pbu', 'pst', 'prp', 'prd', 'ug', 'ur', 'ydd', 'yds', 'yih', 'ji', 'yi', 'hbo', 'men', 'xmn', 'fa', 'jpr', 'peo', 'pes', 'prs', 'dv', 'sam', 'ckb'];
      const languageUtils = this.services?.languageUtils || new LanguageUtil(get());
      if (lng.toLowerCase().indexOf('-latn') > 1) return 'ltr';
      return rtlLngs.includes(languageUtils.getLanguagePartFromCode(lng)?.toLowerCase()) || lng.toLowerCase().indexOf('-arab') > 1 ? 'rtl' : 'ltr';
    }
    static createInstance(options = {}, callback) {
      const instance = new I18n(options, callback);
      instance.createInstance = I18n.createInstance;
      return instance;
    }
    cloneInstance(options = {}, callback = noop) {
      const forkResourceStore = options.forkResourceStore;
      if (forkResourceStore) {
        options = {
          ...options
        };
        delete options.forkResourceStore;
      }
      const mergedOptions = {
        ...this.options,
        preload: false,
        ...options,
        ...{
          isClone: true
        }
      };
      const clone = new I18n(mergedOptions);
      clone.logger = options.debug !== undefined || options.prefix !== undefined ? this.logger.clone(options) : this.logger;
      const membersToCopy = ['store', 'language'];
      membersToCopy.forEach(m => {
        clone[m] = this[m];
      });
      clone.services = {
        ...this.services
      };
      clone.services.postProcessors = Object.create(this.services.postProcessors);
      clone.services.utils = {
        ...clone.services.utils,
        hasLoadedNamespace: clone.hasLoadedNamespace.bind(clone),
        reloadResources: clone.reloadResources.bind(clone)
      };
      if (forkResourceStore) {
        const copyData = obj => {
          const copied = Array.isArray(obj) ? [...obj] : {
            ...obj
          };
          Object.keys(copied).forEach(k => {
            if (copied[k] && typeof copied[k] === 'object') copied[k] = copyData(copied[k]);
          });
          return copied;
        };
        const clonedData = copyData(this.store.data);
        clone.store = new ResourceStore(clonedData, mergedOptions, this.logger);
        clone.services.resourceStore = clone.store;
      }
      if (options.interpolation) {
        const defOpts = get();
        const mergedInterpolation = {
          ...defOpts.interpolation,
          ...this.options.interpolation,
          ...options.interpolation
        };
        const mergedForInterpolator = {
          ...mergedOptions,
          interpolation: mergedInterpolation
        };
        clone.services.interpolator = new Interpolator(mergedForInterpolator, this.logger);
      }
      clone.configuredLngs = new Set([...(this.configuredLngs || []), ...configuredLanguageCodes(options)]);
      clone.translator = new Translator(clone.services, mergedOptions);
      clone.translator.on('*', (event, ...args) => {
        clone.emit(event, ...args);
      });
      clone.init(mergedOptions, callback);
      clone.translator.options = mergedOptions;
      clone.translator.backendConnector.newestCloneHasLoadedNamespace = clone.hasLoadedNamespace.bind(clone);
      return clone;
    }
    toJSON() {
      return {
        options: this.options,
        store: this.store,
        language: this.language,
        languages: this.languages,
        resolvedLanguage: this.resolvedLanguage
      };
    }
  }
  const instance$1 = I18n.createInstance();

  const createInstance = instance$1.createInstance;
  instance$1.dir;
  instance$1.init;
  instance$1.loadResources;
  instance$1.reloadResources;
  instance$1.use;
  instance$1.changeLanguage;
  instance$1.getFixedT;
  instance$1.t;
  instance$1.exists;
  instance$1.setDefaultNamespace;
  instance$1.hasLoadedNamespace;
  instance$1.loadNamespaces;
  instance$1.loadLanguages;

  var zh = {
    languageName: "简体中文",
    language: "语言",
    automatic: "自动",
    panel: "无障碍阅读",
    dragPanel: "拖动调整面板位置",
    launcher: "打开无障碍阅读",
    moveLauncher: "无障碍阅读（可拖动或用方向键移动）",
    open: "阅读设置",
    collapse: "收起",
    close: "退出",
    reset: "恢复默认",
    read: "朗读选区或正文",
    stop: "停止",
    previous: "上一句",
    next: "下一句",
    pause: "暂停",
    resume: "继续",
    speechSettings: "语音设置",
    voice: "首选本地语音",
    autoVoice: "自动匹配文本语言",
    follow: "跟随朗读滚动",
    rate: "语速",
    zoom: "页面缩放",
    font: "字号",
    increaseRate: "提高语速",
    decreaseRate: "降低语速",
    increaseZoom: "提高页面缩放",
    decreaseZoom: "降低页面缩放",
    increaseFont: "提高字号",
    decreaseFont: "降低字号",
    hover: "指读",
    bigtext: "大字幕",
    mask: "阅读遮罩",
    pointer: "十字线",
    cursor: "大鼠标",
    spacing: "宽间距",
    contrast: "高对比度",
    links: "突出链接",
    motion: "减少动画",
    left: "左侧停靠",
    displaySettings: "显示设置",
    palette: "对比配色",
    dark: "黑底白字",
    yellow: "黑底黄字",
    light: "白底黑字",
    soft: "柔和绿底",
    line: "行距",
    letter: "字距",
    band: "遮罩开口",
    shade: "遮罩深度",
    captionSize: "字幕字号",
    captionTop: "字幕位置",
    bottom: "底部",
    top: "顶部",
    captionLight: "字幕背景",
    navy: "深蓝底白字",
    lineUnit: "倍",
    pixelUnit: "px",
    emUnit: "em",
    percentUnit: "%",
    speedUnit: "×",
    hint: "选中文字后朗读，或直接朗读正文",
    hoverHint: "指向文字或用键盘聚焦即可朗读",
    captionHint: "指向需要阅读的文字",
    invalidNamespace: "无效的工具条标识",
    duplicateNamespace: "工具条标识已被使用",
    finished: "朗读结束",
    empty: "没有可朗读的内容",
    paused: "已暂停",
    unsupported: "此浏览器不支持语音朗读",
    loading: "正在加载本地语音",
    speechBusy: "网页语音正在使用或已暂停，请在播放结束后重试。",
    missingVoice: "未找到匹配的本地语音，请安装文本语言对应的语音包",
    changed: "正文已变化，请重新朗读",
    speaking: "正在朗读",
    failed: "朗读失败，请检查系统语音设置",
    position: "位置设置",
    movePanel: "移动面板",
    moveButton: "移动悬浮球",
    goLeft: "向左",
    goRight: "向右",
    goUp: "向上",
    goDown: "向下"
  };

  var en = {
    languageName: "English",
    language: "Language",
    automatic: "Automatic",
    panel: "Reading tools",
    dragPanel: "Drag to move the panel",
    launcher: "Open reading tools",
    moveLauncher: "Reading tools (drag or use arrow keys to move)",
    open: "Reading settings",
    collapse: "Minimize",
    close: "Exit",
    reset: "Reset to defaults",
    read: "Read selection or article",
    stop: "Stop",
    previous: "Previous",
    next: "Next",
    pause: "Pause",
    resume: "Resume",
    speechSettings: "Speech settings",
    voice: "Preferred local voice",
    autoVoice: "Match the text language automatically",
    follow: "Scroll with speech",
    rate: "Speed",
    zoom: "Page zoom",
    font: "Font size",
    increaseRate: "Increase speech speed",
    decreaseRate: "Decrease speech speed",
    increaseZoom: "Zoom in",
    decreaseZoom: "Zoom out",
    increaseFont: "Increase font size",
    decreaseFont: "Decrease font size",
    hover: "Read on hover",
    bigtext: "Captions",
    mask: "Reading mask",
    pointer: "Crosshairs",
    cursor: "Large cursor",
    spacing: "Extra spacing",
    contrast: "High contrast",
    links: "Highlight links",
    motion: "Reduce motion",
    left: "Dock left",
    displaySettings: "Display settings",
    palette: "Color scheme",
    dark: "White on black",
    yellow: "Yellow on black",
    light: "Black on white",
    soft: "Soft green",
    line: "Line height",
    letter: "Letter spacing",
    band: "Reading window height",
    shade: "Mask opacity",
    captionSize: "Caption size",
    captionTop: "Caption position",
    bottom: "Bottom",
    top: "Top",
    captionLight: "Caption background",
    navy: "White on navy",
    lineUnit: "×",
    pixelUnit: "px",
    emUnit: "em",
    percentUnit: "%",
    speedUnit: "×",
    hint: "Select text to read, or start reading the article.",
    hoverHint: "Point to text or focus it with the keyboard to read it aloud.",
    captionHint: "Point to text to show captions.",
    invalidNamespace: "Invalid toolbar ID",
    duplicateNamespace: "This toolbar ID is already in use",
    finished: "Reading complete",
    empty: "No readable content found",
    paused: "Paused",
    unsupported: "This browser does not support speech synthesis.",
    loading: "Loading local voices…",
    speechBusy: "Page speech is busy or paused. Try again when it finishes.",
    missingVoice: "No matching local voice. Install a voice for the text language.",
    changed: "The text has changed. Start reading again.",
    speaking: "Reading aloud",
    failed: "Reading failed. Check your device’s speech settings.",
    position: "Position",
    movePanel: "Move panel",
    moveButton: "Move launcher",
    goLeft: "Left",
    goRight: "Right",
    goUp: "Up",
    goDown: "Down"
  };

  const resources = { 'zh-CN': {translation:zh}, en: {translation:en} };
  const locales = Object.keys(resources);
  const fallback = 'zh-CN';
  const i18n = createInstance();
  i18n.init({ resources, lng:fallback, fallbackLng:fallback, initAsync:false });

  function resolveLocale(value) {
    const automatic = !value || value === 'auto';
    const tag = automatic ? document.documentElement.lang || navigator.language : value;
    try {
      const locale = new Intl.Locale(tag.replaceAll('_', '-'));
      return locales.find(key => key === locale.baseName) ||
        locales.find(key => new Intl.Locale(key).language === locale.language) || fallback
    } catch {
      return fallback
    }
  }

  function translator(locale) {
    return i18n.getFixedT(locale)
  }

  // Resource strings are text, never HTML. Keep live controls and focus intact.
  function translatePanel(root, t) {
    for (const node of root.querySelectorAll('[data-t]')) node.textContent = t(node.dataset.t);
    for (const node of root.querySelectorAll('[data-label]')) node.setAttribute('aria-label', t(node.dataset.label));
    for (const node of root.querySelectorAll('[data-title]')) node.title = t(node.dataset.title);
  }

  // Observe only the containers that own our nodes. Content updates inside a
  // framework root should not trigger a full document scan.
  function navigation(app, prepare) {
    let head, body;
    const observer = new MutationObserver(restore);
    function watch() {
      observer.disconnect();
      head = document.head;
      body = document.body;
      for (const node of [document.documentElement, head, body]) {
        if (node) observer.observe(node, {childList:true});
      }
    }

    function restore() {
      // A router can move our host into the new body without disconnecting it
      // by the time this observer runs. Rebind font observation in that case.
      const changed = body !== document.body;
      if (head !== document.head || changed) watch();
      if (!body || !head || app.events.signal.aborted) return
      const missing = !app.host.isConnected;
      const needsFonts = app.fonts.scale !== 1 && !app.fonts.sheet.isConnected;
      if (!changed && !missing && app.style.isConnected && !needsFonts) return
      if (changed || missing) {
        app.routeChanged();
        if (missing) body.append(app.host);
        prepare();
      }
      if (!app.style.isConnected) head.append(app.style);
      if ((changed || missing || needsFonts) && app.fonts.scale !== 1) app.fonts.refresh();
    }

    watch();
    app.events.signal.addEventListener('abort', () => observer.disconnect(), {once:true});
    for (const type of ['astro:before-swap', 'pjax:send']) {
      app.on(document, type, () => app.routeChanged());
    }
    for (const type of ['astro:page-load', 'pjax:end', 'pjax:complete']) {
      app.on(document, type, () => {
        restore();
        prepare();
      });
    }
  }

  // Only internal element and attribute names are used here. Translations are
  // applied separately as text, without HTML parsing or a Trusted Types policy.
  function el(tag, attrs, ...children) {
    const node = ['svg','circle','path'].includes(tag)
      ? document.createElementNS('http://www.w3.org/2000/svg', tag)
      : document.createElement(tag);
    for (const key of Object.keys(attrs)) node.setAttribute(key, attrs[key]);
    node.append(...children);
    return node
  }

  // Keep docking separate from reading preferences so exiting doesn't move the button.
  function launcher(app) {
    const button = app.root.querySelector('[data-id=open]');
    const area = button.parentElement;
    const controls = app.root.getElementById('moveButton');
    controls.hidden = !app.config.floating;
    if (!app.config.floating) return button

    button.className = 'launcher';
    button.dataset.label = 'launcher';
    button.dataset.title = 'moveLauncher';
    button.replaceChildren(el('svg', {'aria-hidden':true,viewBox:'0 0 32 32'},
      el('circle', {cx:16,cy:6,r:3.5,fill:'currentColor',stroke:'none'}),
      el('path', {d:'M5 11Q16 15 27 11M16 14V19M10 28L16 19L22 28','stroke-width':3.5})
    ));

    const key = app.config.namespace + ':launcher';
    let left = false, ratio = .65;
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && Number.isFinite(saved.ratio) && saved.ratio >= 0 && saved.ratio <= 1) {
        left = saved.left === true;
        ratio = saved.ratio;
      }
    } catch { /* Storage may be blocked. */ }

    function dock(save = false) {
      button.classList.toggle('dock-left', left);
      button.style.left = '';
      button.style.right = '';
      button.style.top = '';
      button.style.setProperty('--position', ratio);
      if (save) {
        try { localStorage.setItem(key, JSON.stringify({left, ratio})); } catch { /* Session only. */ }
      }
    }
    dock();

    let drag, moved = false;
    app.on(button, 'pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || drag) return
      moved = false;
      drag = { id:e.pointerId, x:e.clientX, y:e.clientY, left:button.offsetLeft, top:button.offsetTop };
      button.setPointerCapture(e.pointerId);
    });
    app.on(button, 'pointermove', e => {
      if (drag?.id !== e.pointerId) return
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 6) return
      moved = true;
      const x = Math.max(0, Math.min(drag.left + dx, area.clientWidth - button.offsetWidth));
      const y = Math.max(0, Math.min(drag.top + dy, area.clientHeight - button.offsetHeight));
      button.style.right = 'auto';
      button.style.left = x + 'px';
      button.style.top = y + 'px';
    });
    app.on(button, 'pointerup', e => {
      if (drag?.id !== e.pointerId) return
      drag = null;
      if (!moved) return
      left = button.offsetLeft + button.offsetWidth / 2 < area.clientWidth / 2;
      ratio = Math.min(1, button.offsetTop / Math.max(1, area.clientHeight - button.offsetHeight));
      dock(true);
    });
    app.on(button, 'lostpointercapture', e => {
      if (drag?.id !== e.pointerId) return
      drag = null;
      dock();
    });
    app.on(button, 'click', e => {
      if (moved && e.detail) e.stopPropagation();
      moved = false;
    });
    function move(direction) {
      switch (direction) {
        case 'Left': left = true; break
        case 'Right': left = false; break
        case 'Up': ratio = Math.max(0, ratio - .1); break
        case 'Down': ratio = Math.min(1, ratio + .1); break
        default: return
      }
      dock(true);
    }
    app.on(controls, 'click', e => move(e.target.closest('button')?.dataset.move));
    app.on(button, 'keydown', e => {
      if (drag || e.altKey || e.ctrlKey || e.metaKey || !e.key.startsWith('Arrow')) return
      e.preventDefault();
      move(e.key.slice(5));
    });
    return button
  }

  const palettes = {
    dark: ['#000','#fff'],
    yellow: ['#000','#ffed69'],
    light: ['#fff','#000'],
    soft: ['#e4f1df','#183527']
  };

  const ranges = {
    line: [1, 3, .05, 'lineUnit','spacing'],
    letter: [0, .4, .01, 'emUnit','spacing'],
    band: [50, 300, 10, 'pixelUnit','mask'],
    shade: [10, 90, 5, 'percentUnit','mask'],
    captionSize: [20, 60, 2, 'pixelUnit','bigtext']
  };

  function preferences(app) {
    const root = app.root;
    const group = root.querySelector('#custom');
    const select = (name, options) => el('label', {},
      el('span', {'data-t':name}),
      el('select', {name}, ...Object.entries(options).map(([value,key]) =>
        el('option', {value,'data-t':key}))));
    group.append(
      el('summary', {'data-t':'displaySettings'}),
      select('palette', Object.fromEntries(Object.keys(palettes).map(key => [key,key]))),
      ...Object.entries(ranges).map(([name,[min,max,step]]) => el('label', {},
        el('span', {'data-t':name}), el('span', {class:'value','aria-hidden':true}),
        el('input', {type:'range',name,min,max,step}))),
      select('captionTop', {false:'bottom',true:'top'}),
      select('captionLight', {false:'navy',true:'light'})
    );
    app.on(group, 'input', e => {
      const {name,value} = e.target;
      const s = app.state;
      if (ranges[name]) {
        s[name] = Number(value);
        s[ranges[name][4]] = true;
      } else if (name === 'palette') {
        s.palette = value;
        s.contrast = true;
      } else {
        s[name] = value === 'true';
        s.bigtext = true;
      }
      app.update();
    });

    const panel = root.querySelector('aside');
    const area = panel.parentElement;
    const handle = root.querySelector('strong');
    let drag;
    const position = () => {
      const {x,y} = app.state;
      if (x < 0 || y < 0) {
        panel.style.removeProperty('left');
        panel.style.removeProperty('right');
        panel.style.removeProperty('top');
        return
      }
      panel.style.right = 'auto';
      panel.style.left = 'clamp(0px,' + x + 'px,100% - ' + panel.offsetWidth + 'px)';
      panel.style.top = Math.max(0,Math.min(y,area.clientHeight - panel.offsetHeight)) + 'px';
    };
    app.on(root.getElementById('movePanel'), 'click', e => {
      const direction = e.target.closest('button')?.dataset.move;
      if (!direction) return
      const dx = {Left:-32, Right:32}[direction] || 0;
      const dy = {Up:-32, Down:32}[direction] || 0;
      app.state.x = Math.max(0, Math.min(panel.offsetLeft + dx, area.clientWidth - panel.offsetWidth));
      app.state.y = Math.max(0, Math.min(panel.offsetTop + dy, area.clientHeight - panel.offsetHeight));
      app.update();
    });
    app.on(handle, 'pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || drag) return
      drag = { originalX:app.state.x, originalY:app.state.y, x:e.clientX - panel.offsetLeft, y:e.clientY - panel.offsetTop };
      handle.setPointerCapture(e.pointerId);
    });
    app.on(handle, 'pointermove', e => {
      if (!drag || !handle.hasPointerCapture(e.pointerId)) return
      app.state.x = Math.max(0,Math.min(e.clientX - drag.x,area.clientWidth - panel.offsetWidth));
      app.state.y = Math.max(0,Math.min(e.clientY - drag.y,area.clientHeight - panel.offsetHeight));
      position();
    });
    app.on(handle, 'pointercancel', () => {
      if (!drag) return
      app.state.x = drag.originalX;
      app.state.y = drag.originalY;
      drag = null;
      position();
    });
    app.on(handle, 'lostpointercapture', () => {
      drag = null;
      app.update();
    });
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    observer.observe(area);
    app.on(window, 'resize', position);
    app.events.signal.addEventListener('abort', () => observer.disconnect(), { once:true });
    return s => {
      group.querySelectorAll('input,select').forEach(el => {
        el.value = s[el.name];
        if (el.type === 'range') {
          const value = el.value + app.t(ranges[el.name][3]);
          el.previousElementSibling.textContent = value;
          el.setAttribute('aria-valuetext', value);
        }
      });
      const mask = root.getElementById('mask');
      mask.style.setProperty('--height', s.band + 'px');
      mask.style.setProperty('--shade', s.shade + '%');
      app.caption.style.fontSize = s.captionSize + 'px';
      app.caption.classList.toggle('top', s.captionTop);
      app.caption.classList.toggle('light', s.captionLight);
      position();
    }
  }

  const defaults = {
    show: false, zoom: 1, rate: 1, cursor: false, pointer: false, bigtext: false,
    hover: false, contrast: false, links: false, motion: false, spacing: false,
    line: 1.85, letter: .1, band: 110, shade: 65, captionSize: 32, captionTop: false,
    captionLight: false, palette: 'dark', x: -1, y: -1,
    follow: false, voice: '', mask: false, left: false, font: 1
  };

  function save(key, state) {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* Session only */ }
  }

  function load(key) {
    const state = { ...defaults };
    try {
      const stored = localStorage.getItem(key);
      const legacy = !stored && document.cookie.split('; ').find(s => s.startsWith(key + '='));
      const data = JSON.parse(stored || (legacy && decodeURIComponent(legacy.slice(key.length + 1))) || '{}');
      if (legacy) {
        data.zoom = data.zomm;
        data.rate = data.speed === 'fast' ? 1.5 : 1;
        data.hover = data.audio && data.overead;
      }
      if (Object.hasOwn(palettes,data.palette)) state.palette = data.palette;
      for (const [key,[min,max]] of Object.entries(ranges)) {
        if (Number.isFinite(data[key]) && data[key] >= min && data[key] <= max) state[key] = data[key];
      }
      for (const key of ['x','y']) if (Number.isInteger(data[key]) && data[key] >= 0) state[key] = data[key];
      if (typeof data.voice === 'string') state.voice = data.voice;
      for (const name in defaults) {
        if (typeof defaults[name] === 'boolean') state[name] = data[name] === true;
      }
      for (const k of ['font', 'zoom', 'rate']) {
        if (Number.isFinite(data[k]) && data[k] >= (k === 'rate' ? 0.75 : 1) && data[k] <= 2) state[k] = data[k];
      }
      if (legacy) {
        localStorage.setItem(key, JSON.stringify(state));
        document.cookie = key + '=; Max-Age=0; Path=/';
      }
    } catch { /* Blocked storage or malformed data */ }
    return state
  }

  // Keep punctuation inside numbers, dates, hostnames and query strings together.
  // Chinese punctuation and ASCII sentence endings also work across scripts.
  const sentencePattern = /(?:(?![.!?](?=\s|$|\p{Script=Han}))[^。！？；]){1,100}(?:[。！？；]|[.!?](?=\s|$|\p{Script=Han}))?|[。！？；.!?]/gu;

  // All three reading modes share the same exclusions.
  const excluded = 'input,textarea,select,option,script,style,template,noscript,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="searchbox"],[role="combobox"],[data-assist-private],[aria-hidden="true" i],[hidden],[inert],dialog:not([open])';

  function accessibleName(el) {
    return el.getAttribute('aria-label') || (el.tagName === 'IMG' ? el.alt : '')
  }

  // Closed details expose only their first direct summary, including its descendants.
  function folded(node) {
    const parent = node.parentElement;
    return parent?.matches('details:not([open])') && parent.querySelector(':scope > summary') !== node
  }

  function language(node) {
    const el = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
    const tag = el?.closest('[lang]')?.getAttribute('lang');
    try { return tag ? new Intl.Locale(tag.replaceAll('_','-')).baseName : '' }
    catch { return '' }
  }

  function visibleStyle(el) {
    if (el.matches(excluded)) return null
    const style = getComputedStyle(el);
    return style.display !== 'none' && style.visibility === 'visible' &&
      style.contentVisibility !== 'hidden' && style.opacity !== '0' ? style : null
  }

  function allowed(el, checked) {
    if (!el?.isConnected || el.isContentEditable) return false
    for (; el; el = el.parentElement) {
      if (checked?.has(el)) break
      if (folded(el) || !visibleStyle(el)) return false
      checked?.add(el);
    }
    return true
  }

  const secondary = 'nav,aside,[role="navigation"],[role="complementary"],#comments,.comments-area,[data-assist-skip]';
  const bodySelectors = [
    '[data-assist-content]',
    '.post-content,.post-body,.entry-content,.vp-doc,.theme-doc-markdown,.markdown-body,[itemprop="articleBody"]',
    'main,[role="main"],article'
  ];

  function readingRoot(selector) {
    if (selector !== undefined) {
      try { return document.querySelector(selector) }
      catch { return null }
    }
    for (const group of bodySelectors) {
      for (const el of document.querySelectorAll(group)) {
        if (!el.closest(secondary) && allowed(el)) return el
      }
    }
    return null
  }

  function* fragments(node, range, hover, auto = false) {
    if (folded(node) || (range && !range.intersectsNode(node))) return
    if (node.nodeType === Node.TEXT_NODE) {
      const start = range?.startContainer === node ? range.startOffset : 0;
      const end = range?.endContainer === node ? range.endOffset : node.length;
      yield { text: node.data.slice(start,end), node, start };
      return
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return
    if (auto && node.matches(secondary)) return
    const style = visibleStyle(node);
    if (!style) return
    const name = accessibleName(node);
    if (!range && name && (hover || node.matches('img,svg,button,a,[role="img"]'))) {
      yield { text:name, node };
      return
    }
    const block = !style.display.startsWith('inline') || node.tagName === 'BR';
    if (block) yield { text:' ' };
    for (const child of node.childNodes) yield* fragments(child, range, false, auto);
    if (block) yield { text:' ' };
  }

  function readableText(root, runs, limit = 300) {
    if (!allowed(root)) return ''
    let result = '';
    for (const {text,node} of fragments(root, null, true)) {
      // Leading block separators must not shorten the preview of nested text.
      const piece = (result ? text : text.trimStart()).slice(0, limit - result.length);
      if (runs && piece) {
        const last = runs.at(-1);
        const lang = node && language(node);
        if (last && (lang === undefined || last.lang === lang)) last.text += piece;
        else runs.push({text:piece,lang,node});
      }
      result += piece;
      if (result.length >= limit) break
    }
    return result.replace(/\s+/g,' ').trim() || root.title?.slice(0,limit) || ''
  }

  // Keep DOM offsets for CSS Highlights. Pull the next sentence only on demand.
  function* sentences(selector, range) {
    let root;
    const auto = !range && selector === undefined;
    if (range) {
      const node = range.commonAncestorContainer;
      root = node.nodeType === 1 ? node : node.parentElement;
    } else root = readingRoot(selector);
    if (!allowed(root)) return
    let text = '', spans = [], lang;
    for (const part of fragments(root, range, false, auto)) {
      if (part.node && part.text.trim()) {
        const next = language(part.node);
        if (spans.length && next !== lang) {
          yield { text:text.replace(/\s+/g,' ').trim(), spans, lang };
          text = '';
          spans = [];
        }
        lang = next;
      }
      let offset = part.start;
      for (const match of part.text.matchAll(sentencePattern)) {
        const piece = match[0];
        if (part.node && piece.trim()) {
          const span = new Range();
          if (part.node.nodeType === Node.TEXT_NODE) {
            // The generator can resume after the site has edited this text node.
            if (part.node.data.slice(offset, offset + piece.length) !== piece) return 'changed'
            span.setStart(part.node, offset);
            span.setEnd(part.node, offset + piece.length);
          } else span.selectNodeContents(part.node);
          spans.push({ range:span, node:part.node, original:part.node.nodeType === Node.TEXT_NODE ? piece : part.text });
        }
        offset += piece.length;
        text += piece;
        if (text.length >= 100 || /[。！？；!?.]$/.test(piece)) {
          if (text.trim()) yield { text:text.replace(/\s+/g,' ').trim(), spans, lang };
          text = '';
          spans = [];
        }
      }
    }
    if (text.trim()) yield { text:text.replace(/\s+/g,' ').trim(), spans, lang };
  }

  class Reader {
    constructor(report, caption, signal, options, locale) {
      this.report = report;
      this.caption = caption;
      this.options = options;
      this.locale = locale;
      this.synth = window.speechSynthesis;
      this.synth?.addEventListener('voiceschanged', () => {
        if (this.pending && this.voices(this.history[this.index].lang).length) this.pending();
      }, { signal });
    }

    voices(lang) {
      // No argument lists all local choices for the panel. Empty lang uses the UI fallback.
      const primary = lang === undefined ? null : (lang || this.locale).split('-')[0];
      return (this.synth?.getVoices() || []).filter(v => v.localService && v.lang &&
        (!primary || v.lang.toLowerCase().split(/[-_]/)[0] === primary))
    }

    cancel() {
      if (this.current) {
        this.current = null;
        this.synth.cancel();
      }
    }

    stop() {
      clearTimeout(this.timer);
      this.pending = null;
      this.cancel();
      this.paused = false;
      this.queue = null;
      this.history = [];
      this.index = -1;
      CSS.highlights?.delete('assist-reading');
    }

    read(source, hoverTarget, runs) {
      this.stop();
      this.queue = hoverTarget ? sentencesOfText(source, hoverTarget, runs) : source;
      this.move(1);
    }

    move(delta) {
      if (!this.queue || this.index + delta < 0) return
      this.index += delta;
      if (!this.history[this.index]) {
        const { value:item, done } = this.queue.next();
        if (done) return this.finish(item || (this.index ? 'finished' : 'empty'))
        this.history.push(item);
        if (this.history.length > 50) {
          this.history.shift();
          this.index--;
        }
      }
      this.play();
    }

    finish(message) {
      this.stop();
      this.report(message);
    }

    pause() {
      if (!this.queue) return
      if (this.paused) return this.play()
      this.cancel();
      clearTimeout(this.timer);
      this.pending = null;
      this.paused = true;
      this.report('paused');
    }

    play() {
      this.cancel();
      this.paused = false;
      clearTimeout(this.timer);
      this.pending = null;
      if (!this.synth || !window.SpeechSynthesisUtterance) return this.finish('unsupported')
      if (this.voices(this.history[this.index].lang).length) return this.speak()
      this.pending = () => this.speak();
      this.timer = setTimeout(this.pending, 1800);
      this.report('loading');
    }

    speak() {
      clearTimeout(this.timer);
      this.pending = null;
      const options = this.options();
      const { text, spans, hoverTarget, originalText, lang, node } = this.history[this.index];
      const voices = this.voices(lang);
      const voice = voices.find(v => v.voiceURI === options.voice) ||
        voices.find(v => v.lang.replace('_', '-').toLowerCase() === (lang || this.locale).toLowerCase()) || voices[0];
      if (!voice) return this.finish('missingVoice')
      // The page shares a single synthesis queue. Check again for each sentence.
      if (this.synth.speaking || this.synth.pending || this.synth.paused) {
        return this.finish('speechBusy')
      }
      if (hoverTarget && (readableText(hoverTarget) !== originalText || language(node) !== lang)) {
        return this.finish('changed')
      }
      if (spans.length) {
        const elements = spans.map(({node}) => node.nodeType === 1 ? node : node.parentElement);
        // Only reuse ancestor checks within this synchronous playback attempt.
        const checked = new Set();
        if (elements.some(el => !allowed(el, checked)) || spans.some(({range,node,original}) =>
            folded(node) || language(node) !== lang || (node.nodeType === Node.TEXT_NODE
              ? range.startContainer !== node || range.toString() !== original
              : accessibleName(node) !== original))) {
          return this.finish('changed')
        }
        if (CSS.highlights && window.Highlight) CSS.highlights.set('assist-reading', new Highlight(...spans.map(s => s.range)));
        if (options.follow) {
          const rect = spans[0].range.getBoundingClientRect();
          if (rect.top < 0 || rect.bottom > innerHeight * .7) {
            elements[0].scrollIntoView({block:'center',behavior:'instant'});
          }
        }
      }
      const msg = new SpeechSynthesisUtterance(text);
      this.current = msg;
      msg.voice = voice;
      msg.lang = voice.lang;
      msg.rate = options.rate;
      this.caption(text);
      this.report('speaking');
      msg.onend = () => {
        if (this.current !== msg) return
        this.current = null;
        this.move(1);
      };
      msg.onerror = () => {
        if (this.current !== msg) return
        this.current = null;
        this.finish('failed');
      };
      try { this.synth.speak(msg); } catch { msg.onerror(); }
    }
  }

  function* sentencesOfText(originalText, hoverTarget, runs) {
    if (!runs.length) runs.push({text:originalText,node:hoverTarget,lang:language(hoverTarget)});
    for (const {text,lang,node} of runs) {
      for (const [piece] of text.matchAll(sentencePattern)) {
        if (piece.trim()) yield { text:piece.trim(), spans:[], lang, node, hoverTarget, originalText };
      }
    }
  }

  const arrow = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="48"><path d="M4 3v38l10-10 7 14 8-4-7-14h15Z" stroke="white" stroke-width="4" stroke-linejoin="round"/><path d="M4 3v38l10-10 7 14 8-4-7-14h15Z" stroke="black" stroke-width="2" fill="#ffdc35"/></svg>');

  // Removing this stylesheet restores the site's own rules, including inline styles.
  function effects(id, s) {
    if (!s.show) return ''
    const page = `body > :not(#${id})`;
    const all = `:is(${page}, ${page} *)`;
    const rules = [`.${id}-hide,.qunar-assist-hide {display:none!important}`];
    if (s.zoom !== 1) rules.push(`${page}:not([data-assist-no-zoom],dialog,[role="dialog"],[aria-modal="true"],.el-overlay){zoom:${s.zoom}!important}`);
    if (s.cursor) rules.push(`${all}{cursor:url("data:image/svg+xml,${arrow}") 4 3,auto!important}`);
    const [bg,fg] = palettes[s.palette];
    if (s.contrast) rules.push(`html,body,${all}{background-color:${bg}!important;color:${fg}!important;text-shadow:none!important;border-color:${fg}!important}
    ${all}:is(a,a *){color:${bg === '#000' ? '#ffed69' : '#003b8e'}!important;text-decoration:underline!important}`);
    if (s.links) rules.push(`${all}:is(a[href],a[href] *){color:#102d48!important;background:#ffe368!important;text-decoration:underline!important}`);
    if (s.spacing) rules.push(`${all}{line-height:${s.line}!important;letter-spacing:${s.letter}em!important;word-spacing:.2em!important}`);
    if (s.motion) rules.push(`${all},${all}::before,${all}::after{animation:none!important;transition:none!important}html{scroll-behavior:auto!important}`);
    rules.push('::highlight(assist-reading){background-color:#ffdf55;color:#102d48}');
    return rules.join('\n')
  }

  const fontTargets = 'p,li,td,dd,blockquote,label,button,a,span,h1,h2,h3,h4,h5,h6,div,summary,pre';

  function textOnly(nodes) {
    return !nodes.length || (nodes.length === 1 && nodes[0].nodeType === Node.TEXT_NODE)
  }

  function hasText(el) {
    for (let child = el.firstChild; child; child = child.nextSibling) {
      if (child.nodeType === Node.TEXT_NODE && child.data.trim()) return true
    }
    return false
  }

  // Measure every baseline before applying any scale so nested em sizes don't compound.
  class FontScale {
    constructor(id, nonce) {
      this.attr = 'data-' + id.toLowerCase() + '-fontsize';
      this.sheet = document.createElement('style');
      if (nonce) this.sheet.nonce = nonce;
      this.observer = new MutationObserver(records => {
        if (this.frame) return
        for (const record of records) {
          // Updating a counter in place needs no new baseline unless text appears or disappears.
          const direct = record.type === 'characterData';
          if (direct || (textOnly(record.addedNodes) && textOnly(record.removedNodes))) {
            const el = direct ? record.target.parentElement : record.target;
            if (!el?.matches(fontTargets) || el.hasAttribute(this.attr) === hasText(el)) continue
          }
          this.frame = requestAnimationFrame(() => this.refresh());
          break
        }
      });
      this.marked = [];
    }

    set(scale) {
      if (this.scale === scale) return
      this.scale = scale;
      this.refresh();
    }

    refresh() {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.observer.disconnect();
      this.sheet.remove();
      if (this.scale === 1) {
        for (const el of this.marked) el.removeAttribute(this.attr);
        this.marked = [];
        return
      }
      // Disabling our sheet restores the underlying sizes. Keep unchanged markers
      // in place so host observers don't receive two mutations per paragraph.
      const stale = new Set(this.marked);
      this.marked = [];
      const sizes = new Map();
      for (const el of document.body.querySelectorAll(fontTargets)) {
        if (!hasText(el)) continue
        const owned = stale.delete(el);
        if (!owned && el.hasAttribute(this.attr)) continue
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (!sizes.has(size)) sizes.set(size, []);
        sizes.get(size).push(el);
      }
      for (const el of stale) el.removeAttribute(this.attr);
      const rules = [];
      for (const [size, elements] of sizes) {
        for (const el of elements) {
          if (el.getAttribute(this.attr) !== String(size)) el.setAttribute(this.attr, size);
          this.marked.push(el);
        }
        rules.push(`[${this.attr}="${size}"]{font-size:${size * this.scale}px!important}`);
      }
      this.sheet.textContent = rules.join('\n');
      document.head.append(this.sheet);
      this.observer.observe(document.body, {childList:true, characterData:true, subtree:true});
    }
  }

  var css = ":host{all:initial!important;direction:ltr!important;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important;font:16px/1.5 system-ui,\"Microsoft YaHei\",sans-serif!important;color:#102d48!important}#safe{--ink:#102d48;--sea:#006762;--mist:#edf4f6;--edge:14px;container-type:size;position:absolute;inset:max(env(safe-area-inset-top,0),var(--assist-top, 0px)) max(env(safe-area-inset-right,0),var(--assist-right, 0px)) max(env(safe-area-inset-bottom,0),var(--assist-bottom, 0px)) max(env(safe-area-inset-left,0),var(--assist-left, 0px))}*{box-sizing:border-box}[hidden]{display:none!important}aside,[data-id=open]{pointer-events:auto;position:absolute;right:var(--edge);top:var(--edge);border-radius:16px;background:#fff;box-shadow:0 8px 36px #102d4838;border:1px solid #b5c8d0}:host([data-left]) :is(aside,[data-id=open]:not(.launcher)){right:auto;left:var(--edge)}aside{width:min(352px,100% - 2*var(--edge));overflow:hidden;display:flex;flex-direction:column;max-height:calc(100% - 2*var(--edge))}header,footer,.step,button{display:flex;align-items:center}header{padding:6px 10px 6px 18px;background:var(--ink);color:#fff;flex-wrap:wrap}strong{cursor:grab;touch-action:none;user-select:none;margin-right:auto;font-size:19px}section{overflow:auto;overscroll-behavior:contain;padding:14px}button{font:inherit;font-weight:600;justify-content:center;gap:6px;cursor:pointer;border-radius:9px;border:1px solid #536b7d;background:var(--mist);color:inherit;padding:6px;min-height:44px;min-width:44px}svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}header button,footer button{background:0 0;border-color:currentColor}.grid,.tools{display:grid;grid-template-columns:2fr 1fr;gap:8px}.tools{grid-template-columns:repeat(2,1fr);margin-top:12px}[data-id=read],[data-id=open],[aria-pressed=true]{color:#fff;background:var(--sea)}[data-id=open]{padding:10px 15px}[aria-pressed=true]::after{content:\"✓\";font-weight:700}button:hover{box-shadow:inset 0 0 0 2px currentColor}:focus-visible{outline:3px solid #102d48;outline-offset:2px;box-shadow:0 0 0 2px #fff;scroll-margin:6px}button:disabled{opacity:.5;cursor:default}button[aria-disabled=true]{cursor:default;border-style:dashed;color:#465b69}button[aria-disabled=true]:hover{box-shadow:none}[role=status]{color:#38536b;font-size:14px;margin:9px 0}.step{min-height:52px;border-top:1px solid #d3e0e6}.step span{flex:1}.step button{background:0 0}output{width:64px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums}footer{border-top:1px solid #d3e0e6;justify-content:center}footer button{width:100%}#custom label{display:block;padding:6px 2px}#custom .value{float:right;width:auto}#custom input{display:block;width:100%;min-height:44px;accent-color:var(--sea)}#caption.top{top:0;bottom:auto}#caption.light{background:#fff;color:#000}#caption:empty{display:none}#caption{pointer-events:auto;overscroll-behavior:contain;position:absolute;bottom:0;left:0;width:100%;overflow:auto;max-height:28%;background:var(--ink);color:#fff;text-align:center;padding:8px 16px;font-size:clamp(24px,3vw,42px);overflow-wrap:anywhere;border-top:4px solid #54d8c2}#mask{position:absolute;top:calc(var(--y,50%) - var(--height)/2);height:var(--height);width:100%;box-shadow:0 0 0 150vmax rgb(6 23 42/var(--shade));border-block:2px solid #54d8c2}#lines::before,#lines::after{content:\"\";position:absolute;background:#cf2525;outline:1px solid #fff}#lines::before{top:var(--y,50%);width:100%;height:2px}#lines::after{left:var(--x,50%);height:100%;width:2px}@media (max-width:480px){#safe{--edge:6px}section{padding:10px}button{gap:4px;font-size:15px}aside{max-height:calc(100% - 12px)}.step{min-height:46px}}.playback{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}summary{padding:10px 0;cursor:pointer;font-weight:600}select,details button{width:100%;font:inherit;min-height:44px;margin-bottom:8px}select{border:1px solid #536b7d;color:var(--ink);background:#fff;border-radius:6px}[data-id=open].launcher{--size:56px;width:var(--size);height:var(--size);padding:0;border-radius:50%;top:clamp(var(--edge),(100% - var(--size))*var(--position),100% - var(--size) - var(--edge));border:2px solid #fff;box-shadow:0 3px 12px #102d4859;touch-action:none;user-select:none}[data-id=open].launcher.dock-left{left:var(--edge);right:auto}.launcher svg{width:34px;height:34px;pointer-events:none}.launcher:hover{background:#004e4b}.launcher:active{cursor:grabbing}button span,.playback button,.step span{min-width:0;overflow-wrap:anywhere}button svg{flex-shrink:0}#locale{margin-top:4px}#position fieldset{min-width:0;margin:4px 0;border:1px solid #536b7d;padding:8px}#position fieldset div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#position button{margin:0;overflow-wrap:anywhere}#custom input{margin-inline:0}#custom .value{font-weight:700}header :focus-visible,[data-id=open]:focus-visible{outline-color:#fff;box-shadow:0 0 0 6px var(--ink)}#caption:focus-visible{outline:3px solid currentColor;outline-offset:-4px}:host([data-avoid=top]) :is([data-id=open],#caption){top:var(--edge)!important;bottom:auto}:host([data-avoid=bottom]) :is([data-id=open],#caption){top:auto!important;bottom:var(--edge)}@media (max-height:420px){aside{display:block;overflow:auto;overscroll-behavior:contain}section{overflow:visible}}@container (max-height: 420px){aside{display:block;overflow:auto;overscroll-behavior:contain}section{overflow:visible}}@media (prefers-color-scheme:dark){aside,select{color-scheme:dark;background:#142634;color:#eef6fa;--mist:#253e50}button,select,#position fieldset{border-color:#a4bdca}[role=status],button[aria-disabled=true]{color:#c5dbe6}:focus-visible{outline-color:#fff;box-shadow:0 0 0 2px var(--ink)}}@media (forced-colors:active){button,select,aside,[data-id=open],#position fieldset{border-color:ButtonText}[aria-pressed=true]{border:3px double Highlight}:focus-visible,header :focus-visible,[data-id=open]:focus-visible,#caption:focus-visible{outline-color:Highlight}button:disabled,button[aria-disabled=true]{opacity:1;color:GrayText}}@media (prefers-reduced-motion:reduce){*,::before,::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

  const icons = {
    read: 'M5 4l14 8-14 8z',
    stop: 'M5 5h14v14H5z',
    hover: 'M4 3l16 9-7 2-3 7z',
    bigtext: 'M2 4h20v16H2z M6 11h5m2 0h5M6 15h12',
    pointer: 'M2 12h20M12 2v20M9 9h6v6H9z',
    mask: 'M2 7h20M2 17h20M5 4h14M5 20h14',
    cursor: 'M4 3v17l5-5 4 7 4-2-4-7h7z',
    contrast: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20v20M15 5v14m3-11v8',
    links: 'M9 15l6-6M7 11l-3 3a5 5 0 0 0 7 7l3-3M10 6l3-3a5 5 0 0 1 7 7l-3 3',
    spacing: 'M8 5h13M8 12h13M8 19h13M3 4v16M1 6l2-2 2 2M1 18l2 2 2-2',
    motion: 'M8 5v14M16 5v14',
    left: 'M2 4h20v16H2zM8 4v16m4-4 4-4-4-4',
    collapse: 'M5 12h14',
    close: 'M5 5l14 14M5 19L19 5',
    reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
    open: 'M3 6h18M3 12h18M3 18h12'
  };

  function icon(d) {
    return el('svg', {'aria-hidden':true,viewBox:'0 0 24 24'}, el('path', {d}))
  }

  function button(id, toggle = false) {
    const attrs = {type:'button','data-id':id};
    if (toggle) attrs['aria-pressed'] = false;
    return icons[id]
      ? el('button', attrs, icon(icons[id]), el('span', {'data-t':id}))
      : el('button', {...attrs,'data-t':id})
  }

  function step(id, decrease, increase) {
    const adjust = (suffix, key, path) => el('button', {
      type:'button','data-id':id + suffix,'data-label':key,'data-title':key
    }, icon(path));
    return el('div', {class:'step'}, el('span', {'data-t':id}),
      adjust('-', decrease, 'M5 12h14'),
      el('output', {id,'data-label':id}),
      adjust('+', increase, 'M5 12h14M12 5v14'))
  }

  function movement(id) {
    const buttons = ['Left','Right','Up','Down'].map(direction =>
      el('button', {type:'button','data-move':direction,'data-t':'go' + direction}));
    return el('fieldset', {id}, el('legend', {'data-t':id}), el('div', {}, ...buttons))
  }

  function panel(root, nonce) {
    const style = document.createElement('style');
    if (nonce) style.nonce = nonce;
    style.textContent = css;
    const tools = ['hover','bigtext','mask','pointer','cursor','spacing','contrast','links','motion','left'];
    const section = el('section', {},
      el('div', {class:'grid'}, button('read'), button('stop')),
      el('div', {role:'status','aria-atomic':true}),
      el('div', {class:'playback'}, button('previous'), button('pause'), button('next')),
      el('details', {id:'speech'}, el('summary', {'data-t':'speechSettings'}),
        el('select', {id:'voice','data-label':'voice'}), button('follow', true)),
      step('rate','decreaseRate','increaseRate'),
      step('zoom','decreaseZoom','increaseZoom'),
      step('font','decreaseFont','increaseFont'),
      el('div', {class:'tools'}, ...tools.map(id => button(id,true))),
      el('details', {id:'custom'}),
      el('details', {id:'position'}, el('summary', {'data-t':'position'}),
        movement('movePanel'), movement('moveButton')),
      el('label', {}, el('span', {'data-t':'language'}),
        el('select', {id:'locale'}, el('option', {value:'auto','data-t':'automatic'}))));
    const aside = el('aside', {'data-label':'panel',hidden:''},
      el('header', {}, el('strong', {'data-title':'dragPanel','data-t':'panel'}),
        button('collapse'), button('close')),
      section, el('footer', {}, button('reset')));
    root.append(style, el('div', {id:'mask',hidden:''}), el('div', {id:'lines',hidden:''}),
      el('div', {id:'safe'},
        el('div', {id:'caption',tabindex:0,role:'region','data-label':'bigtext',hidden:''}),
        aside, button('open')));
  }

  const trigger = '#assist-open,[data-assist-open]';

  class Assist {
    constructor({ namespace = 'wza-assist', content, nonce = document.currentScript?.nonce, disabled = [], shortcuts = true, floating = true, locale = 'auto' } = {}) {
      this.locale = resolveLocale(locale);
      this.t = translator(this.locale);
      if (!/^[a-zA-Z][\w-]*$/.test(namespace)) throw new Error(this.t('invalidNamespace'))
      this.config = { namespace, content, nonce, shortcuts, floating, locale };
      this.disabled = new Set(disabled);
      this.state = load(namespace);
      for (const id of this.disabled) {
        if (Object.hasOwn(defaults,id)) this.state[id] = defaults[id];
        if (id === 'read') this.state.hover = false;
      }
      this.events = new AbortController();
      const listeners = new Map();
      this.events.signal.addEventListener('abort', () => listeners.clear(), { once:true });
      this.message = {
        subscribe: (key, fn) => {
          if (this.events.signal.aborted) return () => {}
          if (!listeners.has(key)) listeners.set(key, new Set());
          listeners.get(key).add(fn);
          return () => listeners.get(key)?.delete(fn)
        },
        unsubscribe: (key, fn) => fn ? listeners.get(key)?.delete(fn) : listeners.delete(key),
        publish: (key, value) => listeners.get(key)?.forEach(fn => fn(value))
      };
      this.resetAction = () => this.reset();
      const mount = () => {
        try { this.mount(); }
        catch (error) {
          this.destroy();
          throw error
        }
      };
      if (document.body) mount();
      else this.on(document, 'DOMContentLoaded', mount);
    }

    on(target, type, fn) {
      target.addEventListener(type, fn, { signal: this.events.signal });
    }

    mount() {
      const { namespace } = this.config;
      if (document.getElementById(namespace)) throw new Error(this.t('duplicateNamespace'))
      this.style = document.createElement('style');
      if (this.config.nonce) this.style.nonce = this.config.nonce;
      document.head.append(this.style);
      this.host = document.createElement('div');
      this.fonts = new FontScale(namespace, this.config.nonce);
      this.host.id = namespace;
      this.host.dataset.assistPrivate = '';
      document.body.append(this.host);
      const root = this.host.attachShadow({ mode: 'open' });
      panel(root, this.config.nonce);
      this.root = root;
      this.launcher = launcher(this);
      this.status = root.querySelector('[role=status]');
      this.caption = root.getElementById('caption');
      this.display = preferences(this);
      if (this.disabled.has('read')) {
        this.disabled.add('hover');
        for (const el of root.querySelectorAll('.grid,.playback,#speech,#rate,[role=status]')) {
          (el.closest('.step') || el).hidden = true;
        }
      }
      for (const el of root.querySelectorAll('.tools button')) el.hidden = this.disabled.has(el.dataset.id);
      for (const id of ['zoom','font']) if (this.disabled.has(id)) root.getElementById(id).closest('.step').hidden = true;
      const groups = {palette:'contrast',line:'spacing',letter:'spacing',band:'mask',shade:'mask',
        captionSize:'bigtext',captionLight:'bigtext',captionTop:'bigtext'};
      for (const el of root.querySelectorAll('#custom [name]')) {
        el.closest('label').hidden = this.disabled.has(groups[el.name]);
      }
      root.querySelector('#custom').hidden = !root.querySelector('#custom label:not([hidden])');
      this.reader = new Reader(msg => {
        if (!this.reader.queue) this.continuous = false;
        if (msg === 'changed') this.caption.textContent = '';
        this.updatePlayback(msg);
      }, text => {
        if (this.state.bigtext && this.continuous) {
          this.caption.textContent = text;
          this.caption.scrollTop = 0;
          this.revealFocus(document.activeElement);
        }
      }, this.events.signal, () => this.state, this.locale);
      const voices = root.querySelector('#voice');
      const refreshVoices = () => {
        voices.replaceChildren(new Option(this.t('autoVoice'),''));
        for (const v of this.reader.voices()) voices.add(new Option(v.name, v.voiceURI));
        voices.value = this.state.voice;
        if (voices.selectedIndex < 0) voices.selectedIndex = 0;
      };
      this.refreshVoices = refreshVoices;
      const language = root.querySelector('#locale');
      for (const tag of locales) {
        const option = new Option(translator(tag)('languageName'), tag);
        option.lang = tag;
        language.add(option);
      }
      this.on(language, 'change', () => this.setLocale(language.value));
      const syncLanguage = () => this.setLocale(this.config.locale);
      const observer = new MutationObserver(syncLanguage);
      observer.observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
      this.events.signal.addEventListener('abort', () => observer.disconnect(), {once:true});
      this.on(window, 'languagechange', syncLanguage);
      syncLanguage();
      if (this.reader.synth) this.on(this.reader.synth, 'voiceschanged', refreshVoices);
      this.on(voices, 'change', () => {
        this.state.voice = voices.value;
        if (this.reader.queue && !this.reader.paused) this.reader.play();
        this.update();
      });
      this.on(root, 'click', event => {
        const button = event.target.closest('button');
        if (button?.dataset.id && button.getAttribute('aria-disabled') !== 'true') this.action(button.dataset.id);
      });
      this.on(root, 'mousedown', e => {
        if (e.target.closest('[data-id=read]')) e.preventDefault();
      });
      this.on(document, 'click', event => {
        const opener = event.target.closest?.(trigger);
        if (!opener) return
        event.preventDefault();
        if (this.redirect) {
          const href = opener.getAttribute('assist-href');
          if (href) {
            const url = new URL(href, location.href);
            if (url.origin === location.origin && /^https?:$/.test(url.protocol)) {
              save(namespace, { ...this.state, show: true });
              location.assign(url);
            }
          }
          return
        }
        this.show(opener);
      });
      this.on(document, 'keydown', e => {
        if (e.defaultPrevented || e.isComposing) return
        if (!this.config.shortcuts && (e.key === 'Escape' || e.altKey)) return
        if (e.key === 'Escape' && (e.composedPath().some(el =>
            el.matches?.('input,textarea,select,[contenteditable],[aria-expanded=true]')) ||
            [...document.querySelectorAll('dialog[open],[role=dialog],[role=alertdialog],[aria-modal=true],.el-overlay')].some(el => el.getClientRects().length))) return
        if (e.key === 'Escape' && this.state.show) this.close();
        else if (e.altKey && e.shiftKey && e.code === 'KeyA') {
          e.preventDefault();
          this.state.show ? this.close() : this.show();
        } else if (['Enter',' '].includes(e.key) && e.target.matches?.(trigger) && !e.target.matches('button,a[href]')) {
          e.preventDefault();
          e.target.click();
        }
      });
      const added = new Set();
      const prepare = () => {
        for (const entry of added) if (!entry[0].isConnected) added.delete(entry);
        document.querySelectorAll(trigger).forEach(el => {
          if (!el.matches('button,a[href]')) {
            for (const [name,value] of [['tabindex','0'],['role','button']]) {
              if (!el.hasAttribute(name)) {
                el.setAttribute(name, value);
                added.add([el,name,value]);
              }
            }
          }
        });
      };
      this.events.signal.addEventListener('abort', () => {
        for (const [el,name,value] of added) if (el.getAttribute(name) === value) el.removeAttribute(name);
      });
      prepare();
      if (document.readyState === 'loading') this.on(document, 'DOMContentLoaded', prepare);
      navigation(this, prepare);
      let url = location.href;
      const checkRoute = () => {
        if (url === location.href) return
        url = location.href;
        this.routeChanged();
      };
      this.on(window, 'popstate', checkRoute);
      this.on(window, 'hashchange', checkRoute);
      this.on(window, 'pagehide', () => this.routeChanged());
      if (window.navigation) this.on(window.navigation, 'currententrychange', checkRoute);
      else {
        const poll = setInterval(checkRoute, 300);
        this.events.signal.addEventListener('abort', () => clearInterval(poll));
      }
      this.on(document, 'pointerover', e => this.inspect(e.target));
      this.on(document, 'pointerout', e => {
        if (!e.relatedTarget) this.inspect(null);
      });
      this.on(document, 'focusin', e => {
        this.inspect(e.target);
        this.revealFocus(e.target);
      });
      this.on(document, 'pointermove', e => {
        if (!this.state.show || !(this.state.pointer || this.state.mask)) return
        this.x = e.clientX;
        this.y = e.clientY;
        if (!this.frame) this.frame = requestAnimationFrame(() => {
          this.frame = 0;
          this.host.style.setProperty('--x', this.x + 'px');
          this.host.style.setProperty('--y', this.y + 'px');
        });
      });
      this.collapsed ??= this.state.show;
      this.updatePlayback('hint');
      this.render();
      queueMicrotask(() => { if (!this.events.signal.aborted) this.notify(); });
    }

    setLocale(value = 'auto') {
      if (this.events.signal.aborted) return
      this.config.locale = value || 'auto';
      const locale = resolveLocale(this.config.locale);
      const changed = this.locale !== locale;
      if (changed) {
        this.locale = locale;
        this.t = translator(locale);
      }
      if (!this.root) return
      this.root.querySelector('#locale').value = this.config.locale === 'auto' ? 'auto' : locale;
      if (!changed && this.host.lang === locale) return
      if (changed) {
        this.stop();
        this.caption.textContent = '';
      }
      this.host.lang = locale;
      this.reader.locale = locale;
      translatePanel(this.root, this.t);
      this.refreshVoices();
      if (changed) this.render();
    }

    routeChanged() {
      if (!this.opener?.isConnected) this.opener = null;
      this.stop();
      if (this.caption) this.caption.textContent = '';
    }

    // Avoid covering a keyboard user's next control without moving focus back.
    revealFocus(target) {
      this.host.removeAttribute('data-avoid');
      if (!target || target === this.host || !target.matches?.(':focus-visible')) return
      const rect = target.getBoundingClientRect();
      const covers = (el, partial = false) => {
        if (el.hidden || !el.offsetWidth) return false
        const box = el.getBoundingClientRect();
        if (partial) return box.left < rect.right && box.right > rect.left &&
          box.top < rect.bottom && box.bottom > rect.top
        return box.left <= rect.left && box.right >= rect.right &&
          box.top <= rect.top && box.bottom >= rect.bottom
      };
      if (covers(this.root.querySelector('aside'))) {
        this.collapsed = true;
        this.render();
      }
      if (covers(this.launcher, true) || covers(this.caption)) {
        this.host.setAttribute('data-avoid', rect.top < innerHeight / 2 ? 'bottom' : 'top');
      }
    }

    inspect(target) {
      const s = this.state;
      clearTimeout(this.delay);
      if (!s.show || !(s.hover || s.bigtext) || target === this.host || this.continuous) return
      if (!target || target === document.body || target === document.documentElement || target.closest?.(trigger)) {
        this.lastText = '';
        this.caption.textContent = '';
        return
      }
      this.delay = setTimeout(() => {
        if (!target.isConnected) return
        const runs = s.hover ? [] : null;
        const text = readableText(target, runs);
        if (text && text === this.lastText) return
        this.lastText = text;
        if (s.bigtext) {
          this.caption.textContent = text;
          this.caption.scrollTop = 0;
          this.revealFocus(document.activeElement);
        }
        if (s.hover && text) this.reader.read(text, target, runs);
      }, 160);
    }

    action(id) {
      if (this.disabled.has(id.replace(/[+-]$/, '')) && !['close','reset','open','collapse','stop'].includes(id)) return
      const s = this.state;
      switch (id) {
        case 'open':
          if (!s.show) this.opener = this.launcher;
          return this.show()
        case 'close': return this.close()
        case 'collapse':
          this.collapsed = true;
          this.render();
          return this.launcher.focus()
        case 'reset': return this.reset()
        case 'read': {
          this.stop();
          s.hover = false;
          this.update();
          const selection = window.getSelection();
          const range = selection?.rangeCount && !selection.isCollapsed ? selection.getRangeAt(0).cloneRange() : null;
          this.continuous = true;
          this.reader.read(sentences(this.config.content, range));
          return
        }
        case 'pause': return this.reader.pause()
        case 'previous': return this.reader.move(-1)
        case 'next': return this.reader.move(1)
        case 'stop':
          this.stop();
          s.hover = false;
          break
        default: {
          if (id in defaults && typeof defaults[id] === 'boolean') {
            s[id] = !s[id];
            if (id === 'left') s.x = s.y = -1;
            if (id === 'hover') {
              this.stop();
              if (s.hover) this.status.textContent = this.t('hoverHint');
            }
            if (id === 'bigtext') this.caption.textContent = s.bigtext ? this.t('captionHint') : '';
          } else {
            const key = id.slice(0, -1);
            const step = key === 'rate' ? .25 : .1;
            const value = Math.round((s[key] + (id.endsWith('+') ? step : -step)) * 100) / 100;
            s[key] = Math.min(2, Math.max(key === 'rate' ? .75 : 1, value));
            if (key === 'rate' && this.reader.queue && !this.reader.paused) this.reader.play();
          }
        }
      }
      this.update();
    }

    render() {
      const s = this.state;
      const root = this.root;
      this.host.toggleAttribute('data-left', s.left);
      root.querySelector('aside').hidden = !s.show || this.collapsed;
      this.launcher.hidden = s.show ? !this.collapsed : !this.config.floating || !!this.redirect;
      root.getElementById('mask').hidden = !s.show || !s.mask;
      root.getElementById('lines').hidden = !s.show || !s.pointer;
      this.caption.hidden = !s.show || !s.bigtext;
      root.querySelectorAll('[aria-pressed]').forEach(el => el.setAttribute('aria-pressed', s[el.dataset.id]));
      for (const key of ['rate', 'zoom', 'font']) {
        const output = root.getElementById(key);
        const value = key === 'rate' ? s[key] + this.t('speedUnit') : Math.round(s[key] * 100) + this.t('percentUnit');
        if (output.value !== value) output.value = value;
        const minus = root.querySelector(`[data-id="${key}-"]`);
        const plus = root.querySelector(`[data-id="${key}+"]`);
        const focused = root.activeElement;
        minus.disabled = s[key] <= (key === 'rate' ? .75 : 1);
        plus.disabled = s[key] >= 2 || (key === 'zoom' && !CSS.supports('zoom', '1.1'));
        if (focused === minus && minus.disabled) plus.focus();
        if (focused === plus && plus.disabled) minus.focus();
      }
      this.display(s);
      this.fonts.set(s.show ? s.font : 1);
      const css = effects(this.config.namespace, s);
      if (this.style.textContent !== css) this.style.textContent = css;
    }

    notify() {
      const { show, zoom, bigtext } = this.state;
      const current = { openState: show, zoomState: show ? zoom : 1, bigTextState: show && bigtext };
      const previous = this.previous;
      this.previous = current;
      for (const key in current) if (previous?.[key] !== current[key]) this.message.publish(key, current[key]);
    }

    update() {
      if (this.events.signal.aborted) return
      save(this.config.namespace, this.state);
      if (this.root) {
        this.render();
        this.notify();
      }
    }

    show(opener = document.activeElement) {
      if (this.events.signal.aborted) return
      if (opener && opener !== this.host && opener !== document.body) this.opener = opener;
      this.state.show = true;
      this.collapsed = false;
      this.update();
      this.root?.querySelector('[data-id=collapse]').focus();
    }

    updatePlayback(key) {
      // Avoid announcing the same live-region message at every sentence boundary.
      const message = this.t(key);
      if (this.status.textContent !== message) this.status.textContent = message;
      const pause = this.root.querySelector('[data-id=pause]');
      const label = this.t(this.reader.paused ? 'resume' : 'pause');
      if (pause.textContent !== label) pause.textContent = label;
      for (const control of this.root.querySelectorAll('.playback button')) {
        const unavailable = !this.reader.queue ||
          (control.dataset.id === 'previous' && this.reader.index < 1);
        if (control.getAttribute('aria-disabled') !== String(unavailable)) {
          control.setAttribute('aria-disabled', String(unavailable));
        }
      }
    }

    stop() {
      clearTimeout(this.delay);
      this.lastText = '';
      this.continuous = false;
      this.reader?.stop();
      if (this.reader) this.updatePlayback('hint');
    }

    reset() {
      if (this.events.signal.aborted) return
      this.stop();
      this.state = { ...defaults, show: this.state.show };
      if (this.root) this.root.querySelector('#voice').value = '';
      if (this.caption) this.caption.textContent = '';
      this.update();
    }

    close() {
      if (this.events.signal.aborted) return
      this.state.show = false;
      this.reset();
      const target = this.opener?.isConnected ? this.opener : this.launcher;
      target?.focus({ preventScroll: true });
      this.opener = null;
    }

    showTag() {
      this.redirect = true;
      this.close();
    }

    destroy() {
      if (this.events.signal.aborted) return
      this.stop();
      cancelAnimationFrame(this.frame);
      this.events.abort();
      this.fonts?.set(1);
      this.style?.remove();
      this.host?.remove();
    }
  }

  // A PJAX theme may execute the same bundle again, even before DOMContentLoaded.
  const key = Symbol.for('assist.auto');
  let instance = window[key];
  if (!instance) {
    instance = new Assist(window.AssistOptions);
    window[key] = instance;
    instance.events.signal.addEventListener('abort', () => { delete window[key]; }, { once:true });
  }
  var instance_default = instance;

  return instance_default;

}));
