/**
* github: https://github.com/muzihuaner/assist
**/
(function (global, factory) {
	typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
	typeof define === 'function' && define.amd ? define(factory) :
	(global = typeof globalThis !== 'undefined' ? globalThis : global || self, global.AssistEntry = factory());
})(this, (function () { 'use strict';

	var commonjsGlobal = typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : typeof global !== 'undefined' ? global : typeof self !== 'undefined' ? self : {};

	var es_symbol = {};

	var es_symbol_constructor = {};

	var globalThis_1;
	var hasRequiredGlobalThis;

	function requireGlobalThis () {
		if (hasRequiredGlobalThis) return globalThis_1;
		hasRequiredGlobalThis = 1;
		var check = function (it) {
		  return it && it.Math === Math && it;
		};

		// https://github.com/zloirock/core-js/issues/86#issuecomment-115759028
		globalThis_1 =
		  // eslint-disable-next-line es/no-global-this -- safe
		  check(typeof globalThis == 'object' && globalThis) ||
		  check(typeof window == 'object' && window) ||
		  // eslint-disable-next-line no-restricted-globals -- safe
		  check(typeof self == 'object' && self) ||
		  check(typeof commonjsGlobal == 'object' && commonjsGlobal) ||
		  check(typeof globalThis_1 == 'object' && globalThis_1) ||
		  // eslint-disable-next-line no-new-func -- fallback
		  (function () { return this; })() || Function('return this')();
		return globalThis_1;
	}

	var objectGetOwnPropertyDescriptor = {};

	var fails;
	var hasRequiredFails;

	function requireFails () {
		if (hasRequiredFails) return fails;
		hasRequiredFails = 1;
		fails = function (exec) {
		  try {
		    return !!exec();
		  } catch (error) {
		    return true;
		  }
		};
		return fails;
	}

	var descriptors;
	var hasRequiredDescriptors;

	function requireDescriptors () {
		if (hasRequiredDescriptors) return descriptors;
		hasRequiredDescriptors = 1;
		var fails = requireFails();

		// Detect IE8's incomplete defineProperty implementation
		descriptors = !fails(function () {
		  // eslint-disable-next-line es/no-object-defineproperty -- required for testing
		  return Object.defineProperty({}, 1, { get: function () { return 7; } })[1] !== 7;
		});
		return descriptors;
	}

	var functionBindNative;
	var hasRequiredFunctionBindNative;

	function requireFunctionBindNative () {
		if (hasRequiredFunctionBindNative) return functionBindNative;
		hasRequiredFunctionBindNative = 1;
		var fails = requireFails();

		functionBindNative = !fails(function () {
		  // eslint-disable-next-line es/no-function-prototype-bind -- safe
		  var test = function () { /* empty */ }.bind();
		  // eslint-disable-next-line no-prototype-builtins -- safe
		  return typeof test != 'function' || test.hasOwnProperty('prototype');
		});
		return functionBindNative;
	}

	var functionCall;
	var hasRequiredFunctionCall;

	function requireFunctionCall () {
		if (hasRequiredFunctionCall) return functionCall;
		hasRequiredFunctionCall = 1;
		var NATIVE_BIND = requireFunctionBindNative();

		var call = Function.prototype.call;
		// eslint-disable-next-line es/no-function-prototype-bind -- safe
		functionCall = NATIVE_BIND ? call.bind(call) : function () {
		  return call.apply(call, arguments);
		};
		return functionCall;
	}

	var objectPropertyIsEnumerable = {};

	var hasRequiredObjectPropertyIsEnumerable;

	function requireObjectPropertyIsEnumerable () {
		if (hasRequiredObjectPropertyIsEnumerable) return objectPropertyIsEnumerable;
		hasRequiredObjectPropertyIsEnumerable = 1;
		var $propertyIsEnumerable = {}.propertyIsEnumerable;
		// eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
		var getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;

		// Nashorn ~ JDK8 bug
		var NASHORN_BUG = getOwnPropertyDescriptor && !$propertyIsEnumerable.call({ 1: 2 }, 1);

		// `Object.prototype.propertyIsEnumerable` method implementation
		// https://tc39.es/ecma262/#sec-object.prototype.propertyisenumerable
		objectPropertyIsEnumerable.f = NASHORN_BUG ? function propertyIsEnumerable(V) {
		  var descriptor = getOwnPropertyDescriptor(this, V);
		  return !!descriptor && descriptor.enumerable;
		} : $propertyIsEnumerable;
		return objectPropertyIsEnumerable;
	}

	var createPropertyDescriptor;
	var hasRequiredCreatePropertyDescriptor;

	function requireCreatePropertyDescriptor () {
		if (hasRequiredCreatePropertyDescriptor) return createPropertyDescriptor;
		hasRequiredCreatePropertyDescriptor = 1;
		createPropertyDescriptor = function (bitmap, value) {
		  return {
		    enumerable: !(bitmap & 1),
		    configurable: !(bitmap & 2),
		    writable: !(bitmap & 4),
		    value: value
		  };
		};
		return createPropertyDescriptor;
	}

	var isCallable;
	var hasRequiredIsCallable;

	function requireIsCallable () {
		if (hasRequiredIsCallable) return isCallable;
		hasRequiredIsCallable = 1;
		// https://tc39.es/ecma262/#sec-IsHTMLDDA-internal-slot
		var documentAll = typeof document == 'object' && document.all;

		// `IsCallable` abstract operation
		// https://tc39.es/ecma262/#sec-iscallable
		// eslint-disable-next-line unicorn/no-typeof-undefined -- required for testing
		isCallable = typeof documentAll == 'undefined' && documentAll !== undefined ? function (argument) {
		  return typeof argument == 'function' || argument === documentAll;
		} : function (argument) {
		  return typeof argument == 'function';
		};
		return isCallable;
	}

	var isObject_1;
	var hasRequiredIsObject;

	function requireIsObject () {
		if (hasRequiredIsObject) return isObject_1;
		hasRequiredIsObject = 1;
		var isCallable = requireIsCallable();

		// eslint-disable-next-line unicorn/consistent-function-style -- Babel reads the typeof directive on declarations
		function isObject(it) {
		  '@babel/helpers - typeof';
		  return typeof it == 'object' ? it !== null : isCallable(it);
		}

		isObject_1 = isObject;
		return isObject_1;
	}

	var isNullOrUndefined;
	var hasRequiredIsNullOrUndefined;

	function requireIsNullOrUndefined () {
		if (hasRequiredIsNullOrUndefined) return isNullOrUndefined;
		hasRequiredIsNullOrUndefined = 1;
		// we can't use just `it == null` since of `document.all` special case
		// https://tc39.es/ecma262/#sec-islooselyequal
		isNullOrUndefined = function (it) {
		  return it === null || it === undefined;
		};
		return isNullOrUndefined;
	}

	var requireObjectCoercible;
	var hasRequiredRequireObjectCoercible;

	function requireRequireObjectCoercible () {
		if (hasRequiredRequireObjectCoercible) return requireObjectCoercible;
		hasRequiredRequireObjectCoercible = 1;
		var isNullOrUndefined = requireIsNullOrUndefined();

		var $TypeError = TypeError;

		// `RequireObjectCoercible` abstract operation
		// https://tc39.es/ecma262/#sec-requireobjectcoercible
		requireObjectCoercible = function (it) {
		  // Rhino 1.7.13 throws a Java exception when coercing an undefined receiver to a string
		  if (isNullOrUndefined(it)) throw new $TypeError("Can't call method on " + (it === null ? 'null' : 'undefined'));
		  return it;
		};
		return requireObjectCoercible;
	}

	var toObject;
	var hasRequiredToObject;

	function requireToObject () {
		if (hasRequiredToObject) return toObject;
		hasRequiredToObject = 1;
		var isObject = requireIsObject();
		var requireObjectCoercible = requireRequireObjectCoercible();

		var $Object = Object;

		// `ToObject` abstract operation
		// https://tc39.es/ecma262/#sec-toobject
		toObject = function (argument) {
		  // Rhino can report `typeof this === 'object'` even when `this === undefined`.
		  requireObjectCoercible(argument);
		  // In Rhino < 1.9, `Object(x)` replaces a null prototype with `Object.prototype`.
		  return isObject(argument) ? argument : $Object(argument);
		};
		return toObject;
	}

	var functionUncurryThis;
	var hasRequiredFunctionUncurryThis;

	function requireFunctionUncurryThis () {
		if (hasRequiredFunctionUncurryThis) return functionUncurryThis;
		hasRequiredFunctionUncurryThis = 1;
		var NATIVE_BIND = requireFunctionBindNative();

		var FunctionPrototype = Function.prototype;
		var call = FunctionPrototype.call;
		// eslint-disable-next-line es/no-function-prototype-bind -- safe
		var uncurryThisWithBind = NATIVE_BIND && FunctionPrototype.bind.bind(call);

		functionUncurryThis = NATIVE_BIND ? uncurryThisWithBind : function (fn) {
		  return function () {
		    return call.apply(fn, arguments);
		  };
		};
		return functionUncurryThis;
	}

	var classofRaw;
	var hasRequiredClassofRaw;

	function requireClassofRaw () {
		if (hasRequiredClassofRaw) return classofRaw;
		hasRequiredClassofRaw = 1;
		var uncurryThis = requireFunctionUncurryThis();

		var toString = uncurryThis({}.toString);
		var stringSlice = uncurryThis(''.slice);

		classofRaw = function (it) {
		  return stringSlice(toString(it), 8, -1);
		};
		return classofRaw;
	}

	var indexedObject;
	var hasRequiredIndexedObject;

	function requireIndexedObject () {
		if (hasRequiredIndexedObject) return indexedObject;
		hasRequiredIndexedObject = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var fails = requireFails();
		var classof = requireClassofRaw();

		var $Object = Object;
		var split = uncurryThis(''.split);

		// fallback for non-array-like ES3 and non-enumerable old V8 strings
		indexedObject = fails(function () {
		  // throws an error in rhino, see https://github.com/mozilla/rhino/issues/346
		  // eslint-disable-next-line no-prototype-builtins -- safe
		  return !$Object('z').propertyIsEnumerable(0);
		}) ? function (it) {
		  return classof(it) === 'String' ? split(it, '') : $Object(it);
		} : $Object;
		return indexedObject;
	}

	var toIndexedObject;
	var hasRequiredToIndexedObject;

	function requireToIndexedObject () {
		if (hasRequiredToIndexedObject) return toIndexedObject;
		hasRequiredToIndexedObject = 1;
		var toObject = requireToObject();
		var IndexedObject = requireIndexedObject();
		var requireObjectCoercible = requireRequireObjectCoercible();

		// Reuse ToObject unless string indices need the legacy fallback.
		// IndexedObject itself must still accept nullish sources in Object.assign.
		toIndexedObject = IndexedObject === Object ? toObject : function (it) {
		  return IndexedObject(requireObjectCoercible(it));
		};
		return toIndexedObject;
	}

	var getBuiltIn;
	var hasRequiredGetBuiltIn;

	function requireGetBuiltIn () {
		if (hasRequiredGetBuiltIn) return getBuiltIn;
		hasRequiredGetBuiltIn = 1;
		var globalThis = requireGlobalThis();
		var isCallable = requireIsCallable();

		var aFunction = function (argument) {
		  return isCallable(argument) ? argument : undefined;
		};

		getBuiltIn = function (namespace, method) {
		  return arguments.length < 2 ? aFunction(globalThis[namespace]) : globalThis[namespace] && globalThis[namespace][method];
		};
		return getBuiltIn;
	}

	var hasOwnProperty_1;
	var hasRequiredHasOwnProperty;

	function requireHasOwnProperty () {
		if (hasRequiredHasOwnProperty) return hasOwnProperty_1;
		hasRequiredHasOwnProperty = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var requireObjectCoercible = requireRequireObjectCoercible();

		// Rhino 1.7.15-1.9.3 `Object.hasOwn` rejects primitives.
		// Use `hasOwnProperty` to avoid feature detection in this widely used helper.
		var hasOwnProperty = uncurryThis({}.hasOwnProperty);

		// `HasOwnProperty` abstract operation
		// https://tc39.es/ecma262/#sec-hasownproperty
		hasOwnProperty_1 = function hasOwn(it, key) {
		  // `hasOwnProperty` boxes primitives but can convert the key before checking `this`.
		  return hasOwnProperty(requireObjectCoercible(it), key);
		};
		return hasOwnProperty_1;
	}

	var objectIsPrototypeOf;
	var hasRequiredObjectIsPrototypeOf;

	function requireObjectIsPrototypeOf () {
		if (hasRequiredObjectIsPrototypeOf) return objectIsPrototypeOf;
		hasRequiredObjectIsPrototypeOf = 1;
		var uncurryThis = requireFunctionUncurryThis();

		objectIsPrototypeOf = uncurryThis({}.isPrototypeOf);
		return objectIsPrototypeOf;
	}

	var sharedStore = {exports: {}};

	var isPure;
	var hasRequiredIsPure;

	function requireIsPure () {
		if (hasRequiredIsPure) return isPure;
		hasRequiredIsPure = 1;
		isPure = false;
		return isPure;
	}

	var defineGlobalProperty;
	var hasRequiredDefineGlobalProperty;

	function requireDefineGlobalProperty () {
		if (hasRequiredDefineGlobalProperty) return defineGlobalProperty;
		hasRequiredDefineGlobalProperty = 1;
		var globalThis = requireGlobalThis();

		// eslint-disable-next-line es/no-object-defineproperty -- safe
		var defineProperty = Object.defineProperty;

		defineGlobalProperty = function (key, value) {
		  try {
		    defineProperty(globalThis, key, { value: value, configurable: true, writable: true });
		  } catch (error) {
		    globalThis[key] = value;
		  } return value;
		};
		return defineGlobalProperty;
	}

	var hasRequiredSharedStore;

	function requireSharedStore () {
		if (hasRequiredSharedStore) return sharedStore.exports;
		hasRequiredSharedStore = 1;
		var IS_PURE = requireIsPure();
		var globalThis = requireGlobalThis();
		var defineGlobalProperty = requireDefineGlobalProperty();

		var SHARED = '__core-js_shared__';
		var store = sharedStore.exports = globalThis[SHARED] || defineGlobalProperty(SHARED, {});

		(store.versions || (store.versions = [])).push({
		  version: '3.52.0',
		  mode: IS_PURE ? 'pure' : 'global',
		  // eslint-disable-next-line no-restricted-syntax -- the copyright stays readable in the sources
		  copyright: '© 2013–2025 Denis Pushkarev (zloirock.ru), 2025–2026 CoreJS Company (core-js.io). All rights reserved.',
		  license: 'https://github.com/zloirock/core-js/blob/v3.52.0/LICENSE',
		  source: 'https://github.com/zloirock/core-js'
		});
		return sharedStore.exports;
	}

	var environmentUserAgent;
	var hasRequiredEnvironmentUserAgent;

	function requireEnvironmentUserAgent () {
		if (hasRequiredEnvironmentUserAgent) return environmentUserAgent;
		hasRequiredEnvironmentUserAgent = 1;
		var globalThis = requireGlobalThis();

		var navigator = globalThis.navigator;
		var userAgent = navigator && navigator.userAgent;

		environmentUserAgent = userAgent ? String(userAgent) : '';
		return environmentUserAgent;
	}

	var environment;
	var hasRequiredEnvironment;

	function requireEnvironment () {
		if (hasRequiredEnvironment) return environment;
		hasRequiredEnvironment = 1;
		/* global Bun, Deno -- detection */
		var globalThis = requireGlobalThis();
		var userAgent = requireEnvironmentUserAgent();
		var classof = requireClassofRaw();

		var userAgentStartsWith = function (string) {
		  return userAgent.slice(0, string.length) === string;
		};

		environment = (function () {
		  if (userAgentStartsWith('Bun/')) return 'BUN';
		  if (userAgentStartsWith('Cloudflare-Workers')) return 'CLOUDFLARE';
		  if (userAgentStartsWith('Deno/')) return 'DENO';
		  if (userAgentStartsWith('Node.js/')) return 'NODE';
		  if (globalThis.Bun && typeof Bun.version == 'string') return 'BUN';
		  if (globalThis.Deno && typeof Deno.version == 'object') return 'DENO';
		  if (classof(globalThis.process) === 'process') return 'NODE';
		  if (globalThis.window && globalThis.document) return 'BROWSER';
		  if ('ScriptApp' in globalThis && 'Utilities' in globalThis) return 'GAS';
		  return 'REST';
		})();
		return environment;
	}

	var environmentV8Version;
	var hasRequiredEnvironmentV8Version;

	function requireEnvironmentV8Version () {
		if (hasRequiredEnvironmentV8Version) return environmentV8Version;
		hasRequiredEnvironmentV8Version = 1;
		var globalThis = requireGlobalThis();
		var userAgent = requireEnvironmentUserAgent();
		var ENVIRONMENT = requireEnvironment();

		var process = globalThis.process;
		var Deno = globalThis.Deno;
		var versions = process && process.versions || Deno && Deno.version;
		// Bun is based on JavaScriptCore, but reports a V8 version for compatibility with NodeJS
		var v8 = versions && ENVIRONMENT !== 'BUN' && versions.v8;
		var match, version;

		if (v8) {
		  match = v8.split('.');
		  // in old Chrome, versions of V8 isn't V8 = Chrome / 10
		  // but their correct versions are not interesting for us
		  version = match[0] > 0 && match[0] < 4 ? 1 : +(match[0] + match[1]);
		}

		// BrowserFS NodeJS `process` polyfill incorrectly set `.v8` to `0.0`
		// so check `userAgent` even if `.v8` exists, but 0
		if (!version && userAgent && !/Ladybird\//.test(userAgent)) {
		  match = userAgent.match(/Edge\/(\d+)/);
		  if (!match || match[1] >= 74) {
		    match = userAgent.match(/Chrome\/(\d+)/);
		    if (match) version = +match[1];
		  }
		}

		environmentV8Version = version;
		return environmentV8Version;
	}

	var symbolConstructorDetection;
	var hasRequiredSymbolConstructorDetection;

	function requireSymbolConstructorDetection () {
		if (hasRequiredSymbolConstructorDetection) return symbolConstructorDetection;
		hasRequiredSymbolConstructorDetection = 1;
		/* eslint-disable es/no-symbol -- required for testing */
		var V8_VERSION = requireEnvironmentV8Version();
		var fails = requireFails();
		var globalThis = requireGlobalThis();

		var $String = globalThis.String;

		// eslint-disable-next-line es/no-object-getownpropertysymbols -- required for testing
		symbolConstructorDetection = !!Object.getOwnPropertySymbols && !fails(function () {
		  var symbol = Symbol('symbol detection');
		  // Chrome 38 Symbol has incorrect toString conversion
		  // `get-own-property-symbols` polyfill symbols converted to object are not Symbol instances
		  // nb: Do not call `String` directly to avoid this being optimized out to `symbol+''` which will,
		  // of course, fail.
		  return !$String(symbol) || !(Object(symbol) instanceof Symbol) ||
		    // Chrome 38-40 symbols are not inherited from DOM collections prototypes to instances
		    !Symbol.sham && V8_VERSION && V8_VERSION < 41;
		});
		return symbolConstructorDetection;
	}

	var useSymbolAsUid;
	var hasRequiredUseSymbolAsUid;

	function requireUseSymbolAsUid () {
		if (hasRequiredUseSymbolAsUid) return useSymbolAsUid;
		hasRequiredUseSymbolAsUid = 1;
		/* eslint-disable es/no-symbol -- required for testing */
		var NATIVE_SYMBOL = requireSymbolConstructorDetection();

		// eslint-disable-next-line unicorn/consistent-function-style -- Babel reads the typeof directive on declarations
		function canUseSymbol() {
		  '@babel/helpers - typeof';
		  return !Symbol.sham && typeof Symbol.iterator == 'symbol';
		}

		useSymbolAsUid = NATIVE_SYMBOL && canUseSymbol();
		return useSymbolAsUid;
	}

	var isSymbol;
	var hasRequiredIsSymbol;

	function requireIsSymbol () {
		if (hasRequiredIsSymbol) return isSymbol;
		hasRequiredIsSymbol = 1;
		var getBuiltIn = requireGetBuiltIn();
		var hasOwn = requireHasOwnProperty();
		var isObject = requireIsObject();
		var isPrototypeOf = requireObjectIsPrototypeOf();
		var shared = requireSharedStore();
		var NATIVE_SYMBOL = requireSymbolConstructorDetection();
		var USE_SYMBOL_AS_UID = requireUseSymbolAsUid();

		// eslint-disable-next-line unicorn/consistent-function-style -- Babel reads the typeof directive on declarations
		function isNativeSymbol(it) {
		  '@babel/helpers - typeof';
		  return typeof it == 'symbol';
		}

		isSymbol = USE_SYMBOL_AS_UID ? isNativeSymbol : function (it) {
		  // Standalone well-known symbol entries can expose their string keys before Symbol is installed.
		  if (typeof it === 'string') {
		    var wks = shared.wks;
		    for (var name in wks) {
		      if (hasOwn(wks, name) && wks[name] === it) return true;
		    }
		    return false;
		  }
		  if (!isObject(it)) return false;
		  if (shared.symbols) {
		    // Requiring internal-state here would introduce a cycle through to-property-key.
		    var state = shared.state && shared.state.get(it);
		    var key = shared.keys && shared.keys.state;
		    if (!state && key && hasOwn(it, key)) state = it[key];
		    return !!state && state.type === 'Symbol' && state.facade === it;
		  }
		  // An external Symbol shim can have its own objects and no core-js registry.
		  var $Symbol = NATIVE_SYMBOL && getBuiltIn('Symbol');
		  return !!$Symbol && isPrototypeOf($Symbol.prototype, it);
		};
		return isSymbol;
	}

	var tryToString;
	var hasRequiredTryToString;

	function requireTryToString () {
		if (hasRequiredTryToString) return tryToString;
		hasRequiredTryToString = 1;
		var $String = String;

		tryToString = function (argument) {
		  try {
		    return $String(argument);
		  } catch (error) {
		    return 'Object';
		  }
		};
		return tryToString;
	}

	var aCallable;
	var hasRequiredACallable;

	function requireACallable () {
		if (hasRequiredACallable) return aCallable;
		hasRequiredACallable = 1;
		var isCallable = requireIsCallable();
		var tryToString = requireTryToString();

		var $TypeError = TypeError;

		// `Assert: IsCallable(argument) is true`
		aCallable = function (argument) {
		  if (isCallable(argument)) return argument;
		  throw new $TypeError(tryToString(argument) + ' is not a function');
		};
		return aCallable;
	}

	var getMethod;
	var hasRequiredGetMethod;

	function requireGetMethod () {
		if (hasRequiredGetMethod) return getMethod;
		hasRequiredGetMethod = 1;
		var aCallable = requireACallable();
		var isNullOrUndefined = requireIsNullOrUndefined();

		// `GetMethod` abstract operation
		// https://tc39.es/ecma262/#sec-getmethod
		getMethod = function (V, P) {
		  var func = V[P];
		  return isNullOrUndefined(func) ? undefined : aCallable(func);
		};
		return getMethod;
	}

	var ordinaryToPrimitive;
	var hasRequiredOrdinaryToPrimitive;

	function requireOrdinaryToPrimitive () {
		if (hasRequiredOrdinaryToPrimitive) return ordinaryToPrimitive;
		hasRequiredOrdinaryToPrimitive = 1;
		var call = requireFunctionCall();
		var isCallable = requireIsCallable();
		var isObject = requireIsObject();

		var $TypeError = TypeError;

		// `OrdinaryToPrimitive` abstract operation
		// https://tc39.es/ecma262/#sec-ordinarytoprimitive
		ordinaryToPrimitive = function (input, pref) {
		  var fn, val;
		  if (pref === 'string' && isCallable(fn = input.toString) && !isObject(val = call(fn, input))) return val;
		  if (isCallable(fn = input.valueOf) && !isObject(val = call(fn, input))) return val;
		  if (pref !== 'string' && isCallable(fn = input.toString) && !isObject(val = call(fn, input))) return val;
		  throw new $TypeError("Can't convert object to primitive value");
		};
		return ordinaryToPrimitive;
	}

	var shared;
	var hasRequiredShared;

	function requireShared () {
		if (hasRequiredShared) return shared;
		hasRequiredShared = 1;
		var store = requireSharedStore();
		// eslint-disable-next-line es/no-object-create -- safe
		var create = Object.create || Object;

		shared = function (key, value) {
		  return store[key] || (store[key] = value || create(null));
		};
		return shared;
	}

	var uid;
	var hasRequiredUid;

	function requireUid () {
		if (hasRequiredUid) return uid;
		hasRequiredUid = 1;
		var uncurryThis = requireFunctionUncurryThis();

		var id = 0;
		var postfix = Math.random();
		var toString = uncurryThis(1.1.toString);

		uid = function (key) {
		  return 'Symbol(' + (key === undefined ? '' : key) + ')_' + toString(++id + postfix, 36);
		};
		return uid;
	}

	var wellKnownSymbol;
	var hasRequiredWellKnownSymbol;

	function requireWellKnownSymbol () {
		if (hasRequiredWellKnownSymbol) return wellKnownSymbol;
		hasRequiredWellKnownSymbol = 1;
		var globalThis = requireGlobalThis();
		var shared = requireShared();
		var hasOwn = requireHasOwnProperty();
		var uid = requireUid();
		var NATIVE_SYMBOL = requireSymbolConstructorDetection();
		var USE_SYMBOL_AS_UID = requireUseSymbolAsUid();

		var Symbol = globalThis.Symbol;
		var WellKnownSymbolsStore = shared('wks');
		var createWellKnownSymbol = USE_SYMBOL_AS_UID ? Symbol['for'] || Symbol : Symbol && Symbol.withoutSetter || uid;

		wellKnownSymbol = function (name) {
		  if (!hasOwn(WellKnownSymbolsStore, name)) {
		    WellKnownSymbolsStore[name] = NATIVE_SYMBOL && hasOwn(Symbol, name)
		      ? Symbol[name]
		      : createWellKnownSymbol('Symbol.' + name);
		  } return WellKnownSymbolsStore[name];
		};
		return wellKnownSymbol;
	}

	var toPrimitive;
	var hasRequiredToPrimitive;

	function requireToPrimitive () {
		if (hasRequiredToPrimitive) return toPrimitive;
		hasRequiredToPrimitive = 1;
		var call = requireFunctionCall();
		var isObject = requireIsObject();
		var isSymbol = requireIsSymbol();
		var getMethod = requireGetMethod();
		var ordinaryToPrimitive = requireOrdinaryToPrimitive();
		var wellKnownSymbol = requireWellKnownSymbol();

		var $TypeError = TypeError;
		var TO_PRIMITIVE = wellKnownSymbol('toPrimitive');

		// `ToPrimitive` abstract operation
		// https://tc39.es/ecma262/#sec-toprimitive
		toPrimitive = function (input, pref) {
		  if (!isObject(input) || isSymbol(input)) return input;
		  var exoticToPrim = getMethod(input, TO_PRIMITIVE);
		  var result;
		  if (exoticToPrim !== undefined) {
		    if (pref === undefined) pref = 'default';
		    result = call(exoticToPrim, input, pref);
		    if (!isObject(result) || isSymbol(result)) return result;
		    throw new $TypeError("Can't convert object to primitive value");
		  }
		  if (pref === undefined) pref = 'number';
		  return ordinaryToPrimitive(input, pref);
		};
		return toPrimitive;
	}

	var toPropertyKey;
	var hasRequiredToPropertyKey;

	function requireToPropertyKey () {
		if (hasRequiredToPropertyKey) return toPropertyKey;
		hasRequiredToPropertyKey = 1;
		var toPrimitive = requireToPrimitive();
		var isSymbol = requireIsSymbol();

		var $String = String;

		// `ToPropertyKey` abstract operation
		// https://tc39.es/ecma262/#sec-topropertykey
		toPropertyKey = function (argument) {
		  var key = toPrimitive(argument, 'string');
		  // Rhino 1.7.14 - 1.9.2 can treat a concatenated array index as a named property in Object.defineProperty.
		  // https://github.com/mozilla/rhino/issues/2600
		  return isSymbol(key) ? key : $String(key);
		};
		return toPropertyKey;
	}

	var documentCreateElement;
	var hasRequiredDocumentCreateElement;

	function requireDocumentCreateElement () {
		if (hasRequiredDocumentCreateElement) return documentCreateElement;
		hasRequiredDocumentCreateElement = 1;
		var globalThis = requireGlobalThis();
		var isObject = requireIsObject();

		var document = globalThis.document;
		// typeof document.createElement is 'object' in old IE
		var EXISTS = isObject(document) && isObject(document.createElement);

		documentCreateElement = function (it) {
		  return EXISTS ? document.createElement(it) : {};
		};
		return documentCreateElement;
	}

	var ie8DomDefine;
	var hasRequiredIe8DomDefine;

	function requireIe8DomDefine () {
		if (hasRequiredIe8DomDefine) return ie8DomDefine;
		hasRequiredIe8DomDefine = 1;
		var DESCRIPTORS = requireDescriptors();
		var fails = requireFails();
		var createElement = requireDocumentCreateElement();

		// Thanks to IE8 for its funny defineProperty
		ie8DomDefine = !DESCRIPTORS && !fails(function () {
		  // eslint-disable-next-line es/no-object-defineproperty -- required for testing
		  return Object.defineProperty(createElement('div'), 'a', {
		    get: function () { return 7; }
		  }).a !== 7;
		});
		return ie8DomDefine;
	}

	var hasRequiredObjectGetOwnPropertyDescriptor;

	function requireObjectGetOwnPropertyDescriptor () {
		if (hasRequiredObjectGetOwnPropertyDescriptor) return objectGetOwnPropertyDescriptor;
		hasRequiredObjectGetOwnPropertyDescriptor = 1;
		var DESCRIPTORS = requireDescriptors();
		var call = requireFunctionCall();
		var propertyIsEnumerableModule = requireObjectPropertyIsEnumerable();
		var createPropertyDescriptor = requireCreatePropertyDescriptor();
		var toIndexedObject = requireToIndexedObject();
		var toPropertyKey = requireToPropertyKey();
		var hasOwn = requireHasOwnProperty();
		var IE8_DOM_DEFINE = requireIe8DomDefine();

		// eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
		var $getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;

		// `Object.getOwnPropertyDescriptor` method
		// https://tc39.es/ecma262/#sec-object.getownpropertydescriptor
		objectGetOwnPropertyDescriptor.f = DESCRIPTORS ? $getOwnPropertyDescriptor : function getOwnPropertyDescriptor(O, P) {
		  O = toIndexedObject(O);
		  P = toPropertyKey(P);
		  if (IE8_DOM_DEFINE) try {
		    return $getOwnPropertyDescriptor(O, P);
		  } catch (error) { /* empty */ }
		  if (hasOwn(O, P)) return createPropertyDescriptor(!call(propertyIsEnumerableModule.f, O, P), O[P]);
		};
		return objectGetOwnPropertyDescriptor;
	}

	var objectDefineProperty = {};

	var v8PrototypeDefineBug;
	var hasRequiredV8PrototypeDefineBug;

	function requireV8PrototypeDefineBug () {
		if (hasRequiredV8PrototypeDefineBug) return v8PrototypeDefineBug;
		hasRequiredV8PrototypeDefineBug = 1;
		var DESCRIPTORS = requireDescriptors();
		var fails = requireFails();

		// V8 ~ Chrome 36-
		// https://issues.chromium.org/issues/41480541
		v8PrototypeDefineBug = DESCRIPTORS && fails(function () {
		  // eslint-disable-next-line es/no-object-defineproperty -- required for testing
		  return Object.defineProperty(function () { /* empty */ }, 'prototype', {
		    value: 42,
		    writable: false
		  }).prototype !== 42;
		});
		return v8PrototypeDefineBug;
	}

	var anObject;
	var hasRequiredAnObject;

	function requireAnObject () {
		if (hasRequiredAnObject) return anObject;
		hasRequiredAnObject = 1;
		var isObject = requireIsObject();

		var $String = String;
		var $TypeError = TypeError;

		// `Assert: Type(argument) is Object`
		anObject = function (argument) {
		  if (isObject(argument)) return argument;
		  throw new $TypeError($String(argument) + ' is not an object');
		};
		return anObject;
	}

	var hasRequiredObjectDefineProperty;

	function requireObjectDefineProperty () {
		if (hasRequiredObjectDefineProperty) return objectDefineProperty;
		hasRequiredObjectDefineProperty = 1;
		var DESCRIPTORS = requireDescriptors();
		var IE8_DOM_DEFINE = requireIe8DomDefine();
		var V8_PROTOTYPE_DEFINE_BUG = requireV8PrototypeDefineBug();
		var anObject = requireAnObject();
		var toPropertyKey = requireToPropertyKey();

		var $TypeError = TypeError;
		// eslint-disable-next-line es/no-object-defineproperty -- safe
		var $defineProperty = Object.defineProperty;
		// eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
		var $getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
		var ENUMERABLE = 'enumerable';
		var CONFIGURABLE = 'configurable';
		var WRITABLE = 'writable';

		// `Object.defineProperty` method
		// https://tc39.es/ecma262/#sec-object.defineproperty
		objectDefineProperty.f = DESCRIPTORS ? V8_PROTOTYPE_DEFINE_BUG ? function defineProperty(O, P, Attributes) {
		  anObject(O);
		  P = toPropertyKey(P);
		  anObject(Attributes);
		  if (typeof O === 'function' && P === 'prototype' && 'value' in Attributes && WRITABLE in Attributes && !Attributes[WRITABLE]) {
		    var current = $getOwnPropertyDescriptor(O, P);
		    if (current && current[WRITABLE]) {
		      O[P] = Attributes.value;
		      Attributes = {
		        configurable: CONFIGURABLE in Attributes ? Attributes[CONFIGURABLE] : current[CONFIGURABLE],
		        enumerable: ENUMERABLE in Attributes ? Attributes[ENUMERABLE] : current[ENUMERABLE],
		        writable: false
		      };
		    }
		  } return $defineProperty(O, P, Attributes);
		} : $defineProperty : function defineProperty(O, P, Attributes) {
		  anObject(O);
		  P = toPropertyKey(P);
		  anObject(Attributes);
		  if (IE8_DOM_DEFINE) try {
		    return $defineProperty(O, P, Attributes);
		  } catch (error) { /* empty */ }
		  if ('get' in Attributes || 'set' in Attributes) throw new $TypeError('Accessors not supported');
		  if ('value' in Attributes) O[P] = Attributes.value;
		  return O;
		};
		return objectDefineProperty;
	}

	var createNonEnumerableProperty;
	var hasRequiredCreateNonEnumerableProperty;

	function requireCreateNonEnumerableProperty () {
		if (hasRequiredCreateNonEnumerableProperty) return createNonEnumerableProperty;
		hasRequiredCreateNonEnumerableProperty = 1;
		var DESCRIPTORS = requireDescriptors();
		var definePropertyModule = requireObjectDefineProperty();
		var createPropertyDescriptor = requireCreatePropertyDescriptor();

		createNonEnumerableProperty = DESCRIPTORS ? function (object, key, value) {
		  return definePropertyModule.f(object, key, createPropertyDescriptor(1, value));
		} : function (object, key, value) {
		  object[key] = value;
		  return object;
		};
		return createNonEnumerableProperty;
	}

	var makeBuiltIn = {exports: {}};

	var functionName;
	var hasRequiredFunctionName;

	function requireFunctionName () {
		if (hasRequiredFunctionName) return functionName;
		hasRequiredFunctionName = 1;
		var DESCRIPTORS = requireDescriptors();
		var hasOwn = requireHasOwnProperty();

		var FunctionPrototype = Function.prototype;
		// eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
		var getDescriptor = DESCRIPTORS && Object.getOwnPropertyDescriptor;

		var EXISTS = hasOwn(FunctionPrototype, 'name');
		// additional protection from minified / mangled / dropped function names
		var PROPER = EXISTS && function something() { /* empty */ }.name === 'something';
		var CONFIGURABLE = EXISTS && (!DESCRIPTORS || (DESCRIPTORS && getDescriptor(FunctionPrototype, 'name').configurable));

		functionName = {
		  EXISTS: EXISTS,
		  PROPER: PROPER,
		  CONFIGURABLE: CONFIGURABLE
		};
		return functionName;
	}

	var inspectSource;
	var hasRequiredInspectSource;

	function requireInspectSource () {
		if (hasRequiredInspectSource) return inspectSource;
		hasRequiredInspectSource = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var isCallable = requireIsCallable();
		var store = requireSharedStore();

		var functionToString = uncurryThis(Function.toString);

		// this helper broken in `core-js@3.4.1-3.4.4`, so we can't use `shared` helper
		if (!isCallable(store.inspectSource)) {
		  store.inspectSource = function (it) {
		    return functionToString(it);
		  };
		}

		inspectSource = store.inspectSource;
		return inspectSource;
	}

	var weakMapBasicDetection;
	var hasRequiredWeakMapBasicDetection;

	function requireWeakMapBasicDetection () {
		if (hasRequiredWeakMapBasicDetection) return weakMapBasicDetection;
		hasRequiredWeakMapBasicDetection = 1;
		var globalThis = requireGlobalThis();
		var isCallable = requireIsCallable();

		var WeakMap = globalThis.WeakMap;

		weakMapBasicDetection = isCallable(WeakMap) && /native code/.test(String(WeakMap));
		return weakMapBasicDetection;
	}

	var sharedKey;
	var hasRequiredSharedKey;

	function requireSharedKey () {
		if (hasRequiredSharedKey) return sharedKey;
		hasRequiredSharedKey = 1;
		var shared = requireShared();
		var uid = requireUid();

		var keys = shared('keys');

		sharedKey = function (key) {
		  return keys[key] || (keys[key] = uid(key));
		};
		return sharedKey;
	}

	var hiddenKeys;
	var hasRequiredHiddenKeys;

	function requireHiddenKeys () {
		if (hasRequiredHiddenKeys) return hiddenKeys;
		hasRequiredHiddenKeys = 1;
		// TODO: Remove the fallback in `core-js@4`
		hiddenKeys = Object.create ? Object.create(null) : {};
		return hiddenKeys;
	}

	var internalState;
	var hasRequiredInternalState;

	function requireInternalState () {
		if (hasRequiredInternalState) return internalState;
		hasRequiredInternalState = 1;
		var NATIVE_WEAK_MAP = requireWeakMapBasicDetection();
		var globalThis = requireGlobalThis();
		var isObject = requireIsObject();
		var createNonEnumerableProperty = requireCreateNonEnumerableProperty();
		var hasOwn = requireHasOwnProperty();
		var shared = requireSharedStore();
		var sharedKey = requireSharedKey();
		var hiddenKeys = requireHiddenKeys();

		var OBJECT_ALREADY_INITIALIZED = 'Object already initialized';
		var TypeError = globalThis.TypeError;
		var WeakMap = globalThis.WeakMap;
		var set, get, has;

		var enforce = function (it) {
		  return has(it) ? get(it) : set(it, {});
		};

		var getterFor = function (TYPE) {
		  return function (it) {
		    var state;
		    if (!isObject(it) || (state = get(it)).type !== TYPE) {
		      throw new TypeError('Incompatible receiver, ' + TYPE + ' required');
		    } return state;
		  };
		};

		if (NATIVE_WEAK_MAP || shared.state) {
		  var store = shared.state || (shared.state = new WeakMap());
		  /* eslint-disable no-self-assign -- prototype methods protection */
		  store.get = store.get;
		  store.has = store.has;
		  store.set = store.set;
		  /* eslint-enable no-self-assign -- prototype methods protection */
		  set = function (it, metadata) {
		    if (store.has(it)) throw new TypeError(OBJECT_ALREADY_INITIALIZED);
		    metadata.facade = it;
		    store.set(it, metadata);
		    return metadata;
		  };
		  get = function (it) {
		    return store.get(it) || {};
		  };
		  has = function (it) {
		    return store.has(it);
		  };
		} else {
		  var STATE = sharedKey('state');
		  hiddenKeys[STATE] = true;
		  set = function (it, metadata) {
		    if (hasOwn(it, STATE)) throw new TypeError(OBJECT_ALREADY_INITIALIZED);
		    metadata.facade = it;
		    createNonEnumerableProperty(it, STATE, metadata);
		    return metadata;
		  };
		  get = function (it) {
		    return hasOwn(it, STATE) ? it[STATE] : {};
		  };
		  has = function (it) {
		    return hasOwn(it, STATE);
		  };
		}

		internalState = {
		  set: set,
		  get: get,
		  has: has,
		  enforce: enforce,
		  getterFor: getterFor
		};
		return internalState;
	}

	var hasRequiredMakeBuiltIn;

	function requireMakeBuiltIn () {
		if (hasRequiredMakeBuiltIn) return makeBuiltIn.exports;
		hasRequiredMakeBuiltIn = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var fails = requireFails();
		var isCallable = requireIsCallable();
		var hasOwn = requireHasOwnProperty();
		var DESCRIPTORS = requireDescriptors();
		var CONFIGURABLE_FUNCTION_NAME = requireFunctionName().CONFIGURABLE;
		var inspectSource = requireInspectSource();
		var InternalStateModule = requireInternalState();

		var enforceInternalState = InternalStateModule.enforce;
		var getInternalState = InternalStateModule.get;
		var $String = String;
		// eslint-disable-next-line es/no-object-defineproperty -- safe
		var defineProperty = Object.defineProperty;
		var stringSlice = uncurryThis(''.slice);
		var replace = uncurryThis(''.replace);
		var join = uncurryThis([].join);

		var CONFIGURABLE_LENGTH = DESCRIPTORS && !fails(function () {
		  return defineProperty(function () { /* empty */ }, 'length', { value: 8 }).length !== 8;
		});

		var TEMPLATE = String(String).split('String');

		var makeBuiltIn$1 = makeBuiltIn.exports = function (value, name, options) {
		  if (stringSlice($String(name), 0, 7) === 'Symbol(') {
		    name = '[' + replace($String(name), /^Symbol\(([^)]*)\).*$/, '$1') + ']';
		  }
		  if (options && options.getter) name = 'get ' + name;
		  if (options && options.setter) name = 'set ' + name;
		  if (!hasOwn(value, 'name') || (CONFIGURABLE_FUNCTION_NAME && value.name !== name)) {
		    if (DESCRIPTORS) defineProperty(value, 'name', { value: name, configurable: true });
		    else value.name = name;
		  }
		  if (CONFIGURABLE_LENGTH && options && hasOwn(options, 'arity') && value.length !== options.arity) {
		    defineProperty(value, 'length', { value: options.arity });
		  }
		  try {
		    if (options && hasOwn(options, 'constructor') && options.constructor) {
		      if (DESCRIPTORS) defineProperty(value, 'prototype', { writable: false });
		    // in V8 ~ Chrome 53, prototypes of some methods, like `Array.prototype.values`, are non-writable
		    } else if (value.prototype) value.prototype = undefined;
		  } catch (error) { /* empty */ }
		  var state = enforceInternalState(value);
		  if (!hasOwn(state, 'source')) {
		    state.source = join(TEMPLATE, typeof name == 'string' ? name : '');
		  } return value;
		};

		// add fake Function#toString for correct work wrapped methods / constructors with methods like LoDash isNative
		// eslint-disable-next-line no-extend-native -- required
		Function.prototype.toString = makeBuiltIn$1(function toString() {
		  return isCallable(this) && getInternalState(this).source || inspectSource(this);
		}, 'toString');
		return makeBuiltIn.exports;
	}

	var defineBuiltIn;
	var hasRequiredDefineBuiltIn;

	function requireDefineBuiltIn () {
		if (hasRequiredDefineBuiltIn) return defineBuiltIn;
		hasRequiredDefineBuiltIn = 1;
		var isCallable = requireIsCallable();
		var definePropertyModule = requireObjectDefineProperty();
		var makeBuiltIn = requireMakeBuiltIn();
		var defineGlobalProperty = requireDefineGlobalProperty();

		defineBuiltIn = function (O, key, value, options) {
		  if (!options) options = {};
		  var simple = options.enumerable;
		  var name = options.name !== undefined ? options.name : key;
		  if (isCallable(value)) makeBuiltIn(value, name, options);
		  if (options.global) {
		    if (simple) O[key] = value;
		    else defineGlobalProperty(key, value);
		  } else {
		    try {
		      if (options.unsafe) {
		        if (O[key]) simple = true;
		      // In IE8- assigning to an existing built-in preserves its non-enumerability.
		      // In V8 `delete` switches built-ins to the slow dictionary mode.
		      } else if (simple) delete O[key];
		    } catch (error) { /* empty */ }
		    if (simple) O[key] = value;
		    else definePropertyModule.f(O, key, {
		      value: value,
		      enumerable: false,
		      configurable: !options.nonConfigurable,
		      writable: !options.nonWritable
		    });
		  } return O;
		};
		return defineBuiltIn;
	}

	var v8NamesOrderBug;
	var hasRequiredV8NamesOrderBug;

	function requireV8NamesOrderBug () {
		if (hasRequiredV8NamesOrderBug) return v8NamesOrderBug;
		hasRequiredV8NamesOrderBug = 1;
		var DESCRIPTORS = requireDescriptors();
		var fails = requireFails();

		// `Object.getOwnPropertyNames` in V8 < 4.9 (Chrome < 49, Node < 6) returns dictionary keys in hash table order.
		v8NamesOrderBug = DESCRIPTORS && fails(function () {
		  var object = { _: 0 };
		  var keys = 'qwertyuiopasdfghjklz';
		  var index = 0;
		  while (index < keys.length) object[keys.charAt(index)] = index++;
		  delete object._;
		  // eslint-disable-next-line es/no-object-getownpropertynames -- required for testing
		  return Object.getOwnPropertyNames(object).join('') !== keys;
		});
		return v8NamesOrderBug;
	}

	var objectGetOwnPropertyNames = {};

	var arrayHasIndex;
	var hasRequiredArrayHasIndex;

	function requireArrayHasIndex () {
		if (hasRequiredArrayHasIndex) return arrayHasIndex;
		hasRequiredArrayHasIndex = 1;
		var $String = String;

		// V8 3.31 - 4.6 (Chrome 41-46, io.js 1-3, Node 4-5) skips inherited indices
		// beyond the length of a packed array when the key is a number.
		// Introduced by the splice optimization in https://issues.chromium.org/42207024#comment5
		// Removed from `in` in V8 4.7 by https://github.com/v8/v8/commit/3dc9b122fa9f7d551e05f5b9d7415bcfdcac92db
		// V8 fixed the same check in its array methods separately in https://github.com/v8/v8/commit/01d228f3cd0125250bb94f1330f9c697568a4768
		var NEEDS_STRING = true;
		try {
		  var array = [];
		  var prototype = { 0: 1 };
		  // eslint-disable-next-line es/no-object-setprototypeof -- detection
		  var setPrototypeOf = Object.setPrototypeOf;
		  if (setPrototypeOf) setPrototypeOf(array, prototype);
		  // eslint-disable-next-line no-proto -- fallback for engines without Object.setPrototypeOf
		  else array.__proto__ = prototype;
		  // With both setters missing, the literal still inherits in V8. IE <= 10 treats __proto__ as an own key.
		  NEEDS_STRING = '0' in array ? !(0 in array) : '0' in { __proto__: prototype };
		} catch (error) { /* empty */ }

		arrayHasIndex = function (object, index) {
		  return (NEEDS_STRING ? $String(index) : index) in object;
		};
		return arrayHasIndex;
	}

	var mathTrunc;
	var hasRequiredMathTrunc;

	function requireMathTrunc () {
		if (hasRequiredMathTrunc) return mathTrunc;
		hasRequiredMathTrunc = 1;
		var ceil = Math.ceil;
		var floor = Math.floor;

		// `Math.trunc` method
		// https://tc39.es/ecma262/#sec-math.trunc
		// eslint-disable-next-line es/no-math-trunc -- safe
		mathTrunc = Math.trunc || function trunc(x) {
		  var n = +x;
		  return (n > 0 ? floor : ceil)(n);
		};
		return mathTrunc;
	}

	var toIntegerOrInfinity;
	var hasRequiredToIntegerOrInfinity;

	function requireToIntegerOrInfinity () {
		if (hasRequiredToIntegerOrInfinity) return toIntegerOrInfinity;
		hasRequiredToIntegerOrInfinity = 1;
		var trunc = requireMathTrunc();

		// `ToIntegerOrInfinity` abstract operation
		// https://tc39.es/ecma262/#sec-tointegerorinfinity
		toIntegerOrInfinity = function (argument) {
		  var number = +argument;
		  // eslint-disable-next-line no-self-compare -- NaN check
		  return number !== number || number === 0 ? 0 : trunc(number);
		};
		return toIntegerOrInfinity;
	}

	var toAbsoluteIndex;
	var hasRequiredToAbsoluteIndex;

	function requireToAbsoluteIndex () {
		if (hasRequiredToAbsoluteIndex) return toAbsoluteIndex;
		hasRequiredToAbsoluteIndex = 1;
		var toIntegerOrInfinity = requireToIntegerOrInfinity();

		var max = Math.max;
		var min = Math.min;

		// Helper for a popular repeating case of the spec:
		// Let integer be ? ToInteger(index).
		// If integer < 0, let result be max((length + integer), 0); else let result be min(integer, length).
		toAbsoluteIndex = function (index, length) {
		  var integer = toIntegerOrInfinity(index);
		  return integer < 0 ? max(integer + length, 0) : min(integer, length);
		};
		return toAbsoluteIndex;
	}

	var toLength;
	var hasRequiredToLength;

	function requireToLength () {
		if (hasRequiredToLength) return toLength;
		hasRequiredToLength = 1;
		var toIntegerOrInfinity = requireToIntegerOrInfinity();

		var min = Math.min;

		// `ToLength` abstract operation
		// https://tc39.es/ecma262/#sec-tolength
		toLength = function (argument) {
		  var len = toIntegerOrInfinity(argument);
		  return len > 0 ? min(len, 0x1FFFFFFFFFFFFF) : 0; // 2 ** 53 - 1 == 9007199254740991
		};
		return toLength;
	}

	var lengthOfArrayLike;
	var hasRequiredLengthOfArrayLike;

	function requireLengthOfArrayLike () {
		if (hasRequiredLengthOfArrayLike) return lengthOfArrayLike;
		hasRequiredLengthOfArrayLike = 1;
		var toLength = requireToLength();

		// `LengthOfArrayLike` abstract operation
		// https://tc39.es/ecma262/#sec-lengthofarraylike
		lengthOfArrayLike = function (obj) {
		  return toLength(obj.length);
		};
		return lengthOfArrayLike;
	}

	var arrayIncludes;
	var hasRequiredArrayIncludes;

	function requireArrayIncludes () {
		if (hasRequiredArrayIncludes) return arrayIncludes;
		hasRequiredArrayIncludes = 1;
		var hasIndex = requireArrayHasIndex();
		var toIndexedObject = requireToIndexedObject();
		var toAbsoluteIndex = requireToAbsoluteIndex();
		var lengthOfArrayLike = requireLengthOfArrayLike();

		// `Array.prototype.{ indexOf, includes }` methods implementation
		var createMethod = function (IS_INCLUDES) {
		  return function ($this, el, fromIndex) {
		    var O = toIndexedObject($this);
		    var length = lengthOfArrayLike(O);
		    if (length === 0) return !IS_INCLUDES && -1;
		    var index = toAbsoluteIndex(fromIndex, length);
		    var value;
		    // Array#includes uses SameValueZero equality algorithm
		    // eslint-disable-next-line no-self-compare -- NaN check
		    if (IS_INCLUDES && el !== el) while (length > index) {
		      value = O[index++];
		      // eslint-disable-next-line no-self-compare -- NaN check
		      if (value !== value) return true;
		    // Array#indexOf ignores holes, Array#includes - not
		    } else for (;length > index; index++) {
		      if ((IS_INCLUDES || hasIndex(O, index)) && O[index] === el) return IS_INCLUDES || index || 0;
		    } return !IS_INCLUDES && -1;
		  };
		};

		arrayIncludes = {
		  // `Array.prototype.includes` method
		  // https://tc39.es/ecma262/#sec-array.prototype.includes
		  includes: createMethod(true),
		  // `Array.prototype.indexOf` method
		  // https://tc39.es/ecma262/#sec-array.prototype.indexof
		  indexOf: createMethod(false)
		};
		return arrayIncludes;
	}

	var objectKeysInternal;
	var hasRequiredObjectKeysInternal;

	function requireObjectKeysInternal () {
		if (hasRequiredObjectKeysInternal) return objectKeysInternal;
		hasRequiredObjectKeysInternal = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var hasOwn = requireHasOwnProperty();
		var toIndexedObject = requireToIndexedObject();
		var indexOf = requireArrayIncludes().indexOf;
		var hiddenKeys = requireHiddenKeys();

		var push = uncurryThis([].push);

		objectKeysInternal = function (object, names) {
		  var O = toIndexedObject(object);
		  var i = 0;
		  var result = [];
		  var key;
		  for (key in O) !hasOwn(hiddenKeys, key) && hasOwn(O, key) && push(result, key);
		  // Don't enum bug & hidden keys
		  while (names.length > i) if (hasOwn(O, key = names[i++])) {
		    ~indexOf(result, key) || push(result, key);
		  }
		  return result;
		};
		return objectKeysInternal;
	}

	var enumBugKeys;
	var hasRequiredEnumBugKeys;

	function requireEnumBugKeys () {
		if (hasRequiredEnumBugKeys) return enumBugKeys;
		hasRequiredEnumBugKeys = 1;
		// IE8- don't enum bug keys
		enumBugKeys = [
		  'constructor',
		  'hasOwnProperty',
		  'isPrototypeOf',
		  'propertyIsEnumerable',
		  'toLocaleString',
		  'toString',
		  'valueOf'
		];
		return enumBugKeys;
	}

	var hasRequiredObjectGetOwnPropertyNames;

	function requireObjectGetOwnPropertyNames () {
		if (hasRequiredObjectGetOwnPropertyNames) return objectGetOwnPropertyNames;
		hasRequiredObjectGetOwnPropertyNames = 1;
		var fails = requireFails();
		var getBuiltIn = requireGetBuiltIn();
		var toIndexedObject = requireToIndexedObject();
		var internalObjectKeys = requireObjectKeysInternal();
		var enumBugKeys = requireEnumBugKeys();

		// eslint-disable-next-line es/no-object-getownpropertynames -- safe
		var nativeGetOwnPropertyNames = Object.getOwnPropertyNames;
		var ownKeys = getBuiltIn('Reflect', 'ownKeys');
		var Proxy = getBuiltIn('Proxy');
		var iterator = Proxy && getBuiltIn('Symbol', 'iterator');
		var hiddenKeys = enumBugKeys.concat('length', 'prototype');

		// Rhino throws if a proxy's ownKeys trap reports a symbol.
		var PROXY_SYMBOL_BUG = ownKeys && typeof iterator == 'symbol' && !fails(function () {
		  var proxy = new Proxy({}, { ownKeys: function () { return [iterator]; } });
		  return !fails(function () { return nativeGetOwnPropertyNames(proxy).length; }) || ownKeys(proxy)[0] !== iterator;
		});

		// `Object.getOwnPropertyNames` method
		// https://tc39.es/ecma262/#sec-object.getownpropertynames
		objectGetOwnPropertyNames.f = PROXY_SYMBOL_BUG ? function getOwnPropertyNames(O) {
		  var keys = ownKeys(toIndexedObject(O));
		  var length = 0;
		  for (var i = 0; i < keys.length; i++) {
		    if (typeof keys[i] == 'string') keys[length++] = keys[i];
		  }
		  keys.length = length;
		  return keys;
		} : nativeGetOwnPropertyNames || function getOwnPropertyNames(O) {
		  return internalObjectKeys(O, hiddenKeys);
		};
		return objectGetOwnPropertyNames;
	}

	var objectGetOwnPropertySymbols = {};

	var hasRequiredObjectGetOwnPropertySymbols;

	function requireObjectGetOwnPropertySymbols () {
		if (hasRequiredObjectGetOwnPropertySymbols) return objectGetOwnPropertySymbols;
		hasRequiredObjectGetOwnPropertySymbols = 1;
		// eslint-disable-next-line es/no-object-getownpropertysymbols -- safe
		objectGetOwnPropertySymbols.f = Object.getOwnPropertySymbols;
		return objectGetOwnPropertySymbols;
	}

	var ownKeys$1;
	var hasRequiredOwnKeys;

	function requireOwnKeys () {
		if (hasRequiredOwnKeys) return ownKeys$1;
		hasRequiredOwnKeys = 1;
		var globalThis = requireGlobalThis();
		var uncurryThis = requireFunctionUncurryThis();
		var V8_NAMES_ORDER_BUG = requireV8NamesOrderBug();
		var getOwnPropertyNamesModule = requireObjectGetOwnPropertyNames();
		var getOwnPropertySymbolsModule = requireObjectGetOwnPropertySymbols();
		var anObject = requireAnObject();

		var result = globalThis.Reflect && globalThis.Reflect.ownKeys;

		if (!result) {
		  var $String = String;
		  var concat = uncurryThis([].concat);
		  // eslint-disable-next-line es/no-object-keys -- safe
		  var nativeObjectKeys = Object.keys;
		  // eslint-disable-next-line es/no-object-create -- safe
		  var nativeObjectCreate = Object.create;

		  // True when `names` already matches `Object.keys` order (or has <= 1 non-index key) without migrating `it`.
		  var hasOrderedNames = function (it, names) {
		    var length = names.length;
		    if (length < 2) return true;
		    var key = names[length - 2];
		    var number = key >>> 0;
		    if ($String(number) === key && number !== 0xFFFFFFFF) return true;
		    var keys = nativeObjectKeys(it);
		    if (keys.length !== length) return false;
		    for (var index = 0; index < length; index++) {
		      if (names[index] !== keys[index]) return false;
		    }
		    return true;
		  };

		  // all object keys, includes non-enumerable and symbols
		  result = function ownKeys(it) {
		    anObject(it);
		    var names = getOwnPropertyNamesModule.f(it);
		    var getOwnPropertySymbols = getOwnPropertySymbolsModule.f;
		    var symbols = getOwnPropertySymbols ? getOwnPropertySymbols(it) : null;
		    if (V8_NAMES_ORDER_BUG && it !== globalThis) {
		      var namesOrdered = hasOrderedNames(it, names);
		      var symbolsUnordered = symbols && symbols.length > 1;
		      if (!namesOrdered || symbolsUnordered) {
		        // Using `it` as a prototype triggers V8 `MigrateSlowToFast`, restoring exact creation order
		        // for strings, non-enumerables, and symbols up to V8's fast-property limit (~1022 properties).
		        nativeObjectCreate(it);
		        if (!namesOrdered) names = getOwnPropertyNamesModule.f(it);
		        if (symbolsUnordered) symbols = getOwnPropertySymbols(it);
		      }
		    }
		    return symbols && symbols.length ? concat(names, symbols) : names;
		  };
		}

		ownKeys$1 = result;
		return ownKeys$1;
	}

	var copyConstructorProperties;
	var hasRequiredCopyConstructorProperties;

	function requireCopyConstructorProperties () {
		if (hasRequiredCopyConstructorProperties) return copyConstructorProperties;
		hasRequiredCopyConstructorProperties = 1;
		var hasOwn = requireHasOwnProperty();
		var ownKeys = requireOwnKeys();
		var getOwnPropertyDescriptorModule = requireObjectGetOwnPropertyDescriptor();
		var definePropertyModule = requireObjectDefineProperty();

		copyConstructorProperties = function (target, source, exceptions) {
		  var keys = ownKeys(source);
		  var defineProperty = definePropertyModule.f;
		  var getOwnPropertyDescriptor = getOwnPropertyDescriptorModule.f;
		  for (var i = 0; i < keys.length; i++) {
		    var key = keys[i];
		    if (!hasOwn(target, key) && !(exceptions && hasOwn(exceptions, key))) {
		      defineProperty(target, key, getOwnPropertyDescriptor(source, key));
		    }
		  }
		};
		return copyConstructorProperties;
	}

	var isForced_1;
	var hasRequiredIsForced;

	function requireIsForced () {
		if (hasRequiredIsForced) return isForced_1;
		hasRequiredIsForced = 1;
		var fails = requireFails();
		var isCallable = requireIsCallable();

		var replacement = /#|\.prototype\./;

		var isForced = function (feature, detection) {
		  var value = data[normalize(feature)];
		  return value === POLYFILL ? true
		    : value === NATIVE ? false
		    : isCallable(detection) ? fails(detection)
		    : !!detection;
		};

		var normalize = isForced.normalize = function (string) {
		  return String(string).replace(replacement, '.').toLowerCase();
		};

		var data = isForced.data = {};
		var NATIVE = isForced.NATIVE = 'N';
		var POLYFILL = isForced.POLYFILL = 'P';

		isForced_1 = isForced;
		return isForced_1;
	}

	var _export;
	var hasRequired_export;

	function require_export () {
		if (hasRequired_export) return _export;
		hasRequired_export = 1;
		var globalThis = requireGlobalThis();
		var getOwnPropertyDescriptor = requireObjectGetOwnPropertyDescriptor().f;
		var createNonEnumerableProperty = requireCreateNonEnumerableProperty();
		var defineBuiltIn = requireDefineBuiltIn();
		var defineGlobalProperty = requireDefineGlobalProperty();
		var copyConstructorProperties = requireCopyConstructorProperties();
		var isForced = requireIsForced();
		var isObject = requireIsObject();

		/*
		  options.target          - name of the target object
		  options.global          - target is the global object
		  options.stat            - export as static methods of target
		  options.proto           - export as prototype methods of target
		  options.real            - real prototype method for the `pure` version
		  options.forced          - export even if the native feature is available
		  options.bind            - bind methods to the target, required for the `pure` version
		  options.wrap            - wrap constructors to preventing global pollution, required for the `pure` version
		  options.constructor     - the export is a constructor with a non-writable .prototype, otherwise .prototype is set to undefined
		  options.unsafe          - use the simple assignment of property instead of defineProperty
		  options.sham            - add a flag to not completely full polyfills
		  options.enumerable      - export as enumerable property
		  options.nonConfigurable - export as non-configurable property
		  options.nonWritable     - export as non-writable property
		  options.dontCallGetSet  - prevent calling a getter on target
		  options.name            - the .name of the function if it does not match the key
		  options.arity           - the .length of the function if it does not match its parameters
		*/
		_export = function (options, source) {
		  var TARGET = options.target;
		  var GLOBAL = options.global;
		  var STATIC = options.stat;
		  var FORCED, target, key, targetProperty, sourceProperty, descriptor;
		  if (GLOBAL) {
		    target = globalThis;
		  } else if (STATIC) {
		    target = globalThis[TARGET] || defineGlobalProperty(TARGET, {});
		  } else {
		    target = globalThis[TARGET] && globalThis[TARGET].prototype;
		  }
		  if (target) for (key in source) {
		    sourceProperty = source[key];
		    if (options.dontCallGetSet) {
		      descriptor = getOwnPropertyDescriptor(target, key);
		      targetProperty = descriptor && descriptor.value;
		    } else targetProperty = target[key];
		    FORCED = isForced(GLOBAL ? key : TARGET + (STATIC ? '.' : '#') + key, options.forced);
		    // contained in target
		    if (!FORCED && targetProperty !== undefined) {
		      if (typeof sourceProperty == typeof targetProperty) continue;
		      if (isObject(sourceProperty) && isObject(targetProperty)) copyConstructorProperties(sourceProperty, targetProperty);
		    }
		    // add a flag to not completely full polyfills
		    if (options.sham || (targetProperty && targetProperty.sham)) {
		      createNonEnumerableProperty(sourceProperty, 'sham', true);
		    }
		    defineBuiltIn(target, key, sourceProperty, options);
		  }
		};
		return _export;
	}

	var toString;
	var hasRequiredToString;

	function requireToString () {
		if (hasRequiredToString) return toString;
		hasRequiredToString = 1;
		var fails = requireFails();
		var isObject = requireIsObject();
		var isSymbol = requireIsSymbol();
		var toPrimitive = requireToPrimitive();
		var USE_SYMBOL_AS_UID = requireUseSymbolAsUid();

		var $Object = Object;
		var $String = String;
		var $TypeError = TypeError;

		// ChakraCore converts `Object(Symbol())` via `String()` without calling `ToPrimitive`
		var BROKEN_BOXED_SYMBOL = USE_SYMBOL_AS_UID && !fails(function () {
		  // eslint-disable-next-line es/no-symbol -- guarded by USE_SYMBOL_AS_UID
		  $String($Object(Symbol('toString detection')));
		});

		toString = function (argument) {
		  if (typeof argument == 'string') return argument;
		  if (BROKEN_BOXED_SYMBOL && isObject(argument)) argument = toPrimitive(argument, 'string');
		  if (isSymbol(argument)) throw new $TypeError('Cannot convert a Symbol value to a string');
		  return $String(argument);
		};
		return toString;
	}

	var objectDefineProperties = {};

	var objectKeys;
	var hasRequiredObjectKeys;

	function requireObjectKeys () {
		if (hasRequiredObjectKeys) return objectKeys;
		hasRequiredObjectKeys = 1;
		var DESCRIPTORS = requireDescriptors();
		var internalObjectKeys = requireObjectKeysInternal();
		var enumBugKeys = requireEnumBugKeys();

		// `Object.keys` method
		// https://tc39.es/ecma262/#sec-object.keys
		// Without descriptors, hidden metadata keys are enumerable, so do not reuse a pre-existing
		// `Object.keys` (for example from another `core-js` copy or a third-party shim) that cannot hide ours.
		// eslint-disable-next-line es/no-object-keys -- safe
		objectKeys = (DESCRIPTORS && Object.keys) || function keys(O) {
		  return internalObjectKeys(O, enumBugKeys);
		};
		return objectKeys;
	}

	var hasRequiredObjectDefineProperties;

	function requireObjectDefineProperties () {
		if (hasRequiredObjectDefineProperties) return objectDefineProperties;
		hasRequiredObjectDefineProperties = 1;
		var DESCRIPTORS = requireDescriptors();
		var V8_PROTOTYPE_DEFINE_BUG = requireV8PrototypeDefineBug();
		var definePropertyModule = requireObjectDefineProperty();
		var anObject = requireAnObject();
		var toIndexedObject = requireToIndexedObject();
		var objectKeys = requireObjectKeys();

		// `Object.defineProperties` method
		// https://tc39.es/ecma262/#sec-object.defineproperties
		// eslint-disable-next-line es/no-object-defineproperties -- safe
		objectDefineProperties.f = DESCRIPTORS && !V8_PROTOTYPE_DEFINE_BUG ? Object.defineProperties : function defineProperties(O, Properties) {
		  anObject(O);
		  var props = toIndexedObject(Properties);
		  var keys = objectKeys(Properties);
		  var length = keys.length;
		  var index = 0;
		  var key;
		  while (length > index) definePropertyModule.f(O, key = keys[index++], props[key]);
		  return O;
		};
		return objectDefineProperties;
	}

	var html;
	var hasRequiredHtml;

	function requireHtml () {
		if (hasRequiredHtml) return html;
		hasRequiredHtml = 1;
		var getBuiltIn = requireGetBuiltIn();

		html = getBuiltIn('document', 'documentElement');
		return html;
	}

	var objectCreate;
	var hasRequiredObjectCreate;

	function requireObjectCreate () {
		if (hasRequiredObjectCreate) return objectCreate;
		hasRequiredObjectCreate = 1;
		/* global ActiveXObject -- old IE, WSH */
		var anObject = requireAnObject();
		var definePropertiesModule = requireObjectDefineProperties();
		var enumBugKeys = requireEnumBugKeys();
		var hiddenKeys = requireHiddenKeys();
		var html = requireHtml();
		var documentCreateElement = requireDocumentCreateElement();
		var sharedKey = requireSharedKey();

		var GT = '>';
		var LT = '<';
		var PROTOTYPE = 'prototype';
		var SCRIPT = 'script';
		var IE_PROTO = sharedKey('IE_PROTO');

		var EmptyConstructor = function () { /* empty */ };

		var scriptTag = function (content) {
		  return LT + SCRIPT + GT + content + LT + '/' + SCRIPT + GT;
		};

		// Create object with fake `null` prototype: use ActiveX Object with cleared prototype
		var NullProtoObjectViaActiveX = function (activeXDocument) {
		  activeXDocument.write(scriptTag(''));
		  activeXDocument.close();
		  var temp = activeXDocument.parentWindow.Object;
		  // eslint-disable-next-line no-useless-assignment -- avoid memory leak
		  activeXDocument = null;
		  return temp;
		};

		// Create object with fake `null` prototype: use iframe Object with cleared prototype
		var NullProtoObjectViaIFrame = function () {
		  // Thrash, waste and sodomy: IE GC bug
		  var iframe = documentCreateElement('iframe');
		  var JS = 'java' + SCRIPT + ':';
		  var iframeDocument;
		  iframe.style.display = 'none';
		  html.appendChild(iframe);
		  // https://github.com/zloirock/core-js/issues/475
		  iframe.src = String(JS);
		  iframeDocument = iframe.contentWindow.document;
		  iframeDocument.open();
		  iframeDocument.write(scriptTag('document.F=Object'));
		  iframeDocument.close();
		  return iframeDocument.F;
		};

		// Check for document.domain and active x support
		// No need to use active x approach when document.domain is not set
		// see https://github.com/es-shims/es5-shim/issues/150
		// variation of https://github.com/es-shims/es5-shim/commit/4f738ac066346
		// avoid IE GC bug
		var activeXDocument;
		var NullProtoObject = function () {
		  try {
		    activeXDocument = new ActiveXObject('htmlfile');
		  } catch (error) { /* ignore */ }
		  NullProtoObject = typeof document == 'undefined' || document.domain && activeXDocument
		    ? NullProtoObjectViaActiveX(activeXDocument) // old IE, WSH
		    : NullProtoObjectViaIFrame();
		  var length = enumBugKeys.length;
		  while (length--) delete NullProtoObject[PROTOTYPE][enumBugKeys[length]];
		  return NullProtoObject();
		};

		hiddenKeys[IE_PROTO] = true;

		// `Object.create` method
		// https://tc39.es/ecma262/#sec-object.create
		// eslint-disable-next-line es/no-object-create -- safe
		objectCreate = Object.create || function create(O, Properties) {
		  var result;
		  if (O !== null) {
		    EmptyConstructor[PROTOTYPE] = anObject(O);
		    result = new EmptyConstructor();
		    EmptyConstructor[PROTOTYPE] = null;
		    // add "__proto__" for Object.getPrototypeOf polyfill
		    result[IE_PROTO] = O;
		  } else result = NullProtoObject();
		  return Properties === undefined ? result : definePropertiesModule.f(result, Properties);
		};
		return objectCreate;
	}

	var objectGetOwnPropertyNamesExternal = {};

	var arraySlice;
	var hasRequiredArraySlice;

	function requireArraySlice () {
		if (hasRequiredArraySlice) return arraySlice;
		hasRequiredArraySlice = 1;
		var uncurryThis = requireFunctionUncurryThis();

		arraySlice = uncurryThis([].slice);
		return arraySlice;
	}

	var hasRequiredObjectGetOwnPropertyNamesExternal;

	function requireObjectGetOwnPropertyNamesExternal () {
		if (hasRequiredObjectGetOwnPropertyNamesExternal) return objectGetOwnPropertyNamesExternal;
		hasRequiredObjectGetOwnPropertyNamesExternal = 1;
		/* eslint-disable es/no-object-getownpropertynames -- safe */
		var classof = requireClassofRaw();
		var toIndexedObject = requireToIndexedObject();
		var $getOwnPropertyNames = requireObjectGetOwnPropertyNames().f;
		var arraySlice = requireArraySlice();

		var windowNames = typeof window == 'object' && window && Object.getOwnPropertyNames
		  ? Object.getOwnPropertyNames(window) : [];

		var getWindowNames = function (it) {
		  try {
		    return $getOwnPropertyNames(it);
		  } catch (error) {
		    return arraySlice(windowNames);
		  }
		};

		// fallback for IE11 buggy Object.getOwnPropertyNames with iframe and window
		objectGetOwnPropertyNamesExternal.f = function getOwnPropertyNames(it) {
		  return classof(it) === 'Window'
		    ? getWindowNames(it)
		    : $getOwnPropertyNames(toIndexedObject(it));
		};
		return objectGetOwnPropertyNamesExternal;
	}

	var defineBuiltInAccessor;
	var hasRequiredDefineBuiltInAccessor;

	function requireDefineBuiltInAccessor () {
		if (hasRequiredDefineBuiltInAccessor) return defineBuiltInAccessor;
		hasRequiredDefineBuiltInAccessor = 1;
		var makeBuiltIn = requireMakeBuiltIn();
		var defineProperty = requireObjectDefineProperty();

		defineBuiltInAccessor = function (target, name, descriptor) {
		  if (descriptor.get) makeBuiltIn(descriptor.get, name, { getter: true });
		  if (descriptor.set) makeBuiltIn(descriptor.set, name, { setter: true });
		  return defineProperty.f(target, name, descriptor);
		};
		return defineBuiltInAccessor;
	}

	var wellKnownSymbolWrapped = {};

	var hasRequiredWellKnownSymbolWrapped;

	function requireWellKnownSymbolWrapped () {
		if (hasRequiredWellKnownSymbolWrapped) return wellKnownSymbolWrapped;
		hasRequiredWellKnownSymbolWrapped = 1;
		var wellKnownSymbol = requireWellKnownSymbol();

		wellKnownSymbolWrapped.f = wellKnownSymbol;
		return wellKnownSymbolWrapped;
	}

	var path;
	var hasRequiredPath;

	function requirePath () {
		if (hasRequiredPath) return path;
		hasRequiredPath = 1;
		var globalThis = requireGlobalThis();

		path = globalThis;
		return path;
	}

	var wellKnownSymbolDefine;
	var hasRequiredWellKnownSymbolDefine;

	function requireWellKnownSymbolDefine () {
		if (hasRequiredWellKnownSymbolDefine) return wellKnownSymbolDefine;
		hasRequiredWellKnownSymbolDefine = 1;
		var path = requirePath();
		var hasOwn = requireHasOwnProperty();
		var wrappedWellKnownSymbolModule = requireWellKnownSymbolWrapped();
		var defineProperty = requireObjectDefineProperty().f;

		wellKnownSymbolDefine = function (NAME) {
		  var Symbol = path.Symbol || (path.Symbol = {});
		  if (!hasOwn(Symbol, NAME)) defineProperty(Symbol, NAME, {
		    value: wrappedWellKnownSymbolModule.f(NAME)
		  });
		};
		return wellKnownSymbolDefine;
	}

	var symbolDefineToPrimitive;
	var hasRequiredSymbolDefineToPrimitive;

	function requireSymbolDefineToPrimitive () {
		if (hasRequiredSymbolDefineToPrimitive) return symbolDefineToPrimitive;
		hasRequiredSymbolDefineToPrimitive = 1;
		var call = requireFunctionCall();
		var getBuiltIn = requireGetBuiltIn();
		var wellKnownSymbol = requireWellKnownSymbol();
		var defineBuiltIn = requireDefineBuiltIn();

		symbolDefineToPrimitive = function () {
		  var Symbol = getBuiltIn('Symbol');
		  var SymbolPrototype = Symbol && Symbol.prototype;
		  var valueOf = SymbolPrototype && SymbolPrototype.valueOf;
		  var TO_PRIMITIVE = wellKnownSymbol('toPrimitive');

		  if (SymbolPrototype && !SymbolPrototype[TO_PRIMITIVE]) {
		    // `Symbol.prototype[@@toPrimitive]` method
		    // https://tc39.es/ecma262/#sec-symbol.prototype-%symbol.toprimitive%
		    // eslint-disable-next-line no-unused-vars -- required for .length
		    defineBuiltIn(SymbolPrototype, TO_PRIMITIVE, function (hint) {
		      return call(valueOf, this);
		    }, { arity: 1, nonWritable: true });
		  }
		};
		return symbolDefineToPrimitive;
	}

	var setToStringTag;
	var hasRequiredSetToStringTag;

	function requireSetToStringTag () {
		if (hasRequiredSetToStringTag) return setToStringTag;
		hasRequiredSetToStringTag = 1;
		var defineProperty = requireObjectDefineProperty().f;
		var hasOwn = requireHasOwnProperty();
		var wellKnownSymbol = requireWellKnownSymbol();

		var TO_STRING_TAG = wellKnownSymbol('toStringTag');

		setToStringTag = function (target, TAG, STATIC) {
		  if (target && !STATIC) target = target.prototype;
		  if (target && !hasOwn(target, TO_STRING_TAG)) {
		    defineProperty(target, TO_STRING_TAG, { configurable: true, value: TAG });
		  }
		};
		return setToStringTag;
	}

	var functionUncurryThisClause;
	var hasRequiredFunctionUncurryThisClause;

	function requireFunctionUncurryThisClause () {
		if (hasRequiredFunctionUncurryThisClause) return functionUncurryThisClause;
		hasRequiredFunctionUncurryThisClause = 1;
		var classofRaw = requireClassofRaw();
		var uncurryThis = requireFunctionUncurryThis();

		functionUncurryThisClause = function (fn) {
		  // Nashorn bug:
		  //   https://github.com/zloirock/core-js/issues/1128
		  //   https://github.com/zloirock/core-js/issues/1130
		  if (classofRaw(fn) === 'Function') return uncurryThis(fn);
		};
		return functionUncurryThisClause;
	}

	var functionBindContext;
	var hasRequiredFunctionBindContext;

	function requireFunctionBindContext () {
		if (hasRequiredFunctionBindContext) return functionBindContext;
		hasRequiredFunctionBindContext = 1;
		var uncurryThis = requireFunctionUncurryThisClause();
		var aCallable = requireACallable();
		var NATIVE_BIND = requireFunctionBindNative();

		var bind = uncurryThis(uncurryThis.bind);

		// optional / simple context binding
		functionBindContext = function (fn, that) {
		  aCallable(fn);
		  return that === undefined ? fn : NATIVE_BIND ? bind(fn, that) : function (/* ...args */) {
		    return fn.apply(that, arguments);
		  };
		};
		return functionBindContext;
	}

	var isArray;
	var hasRequiredIsArray;

	function requireIsArray () {
		if (hasRequiredIsArray) return isArray;
		hasRequiredIsArray = 1;
		var classof = requireClassofRaw();

		// `IsArray` abstract operation
		// https://tc39.es/ecma262/#sec-isarray
		// eslint-disable-next-line es/no-array-isarray -- safe
		isArray = Array.isArray || function isArray(argument) {
		  return classof(argument) === 'Array';
		};
		return isArray;
	}

	var toStringTagSupport;
	var hasRequiredToStringTagSupport;

	function requireToStringTagSupport () {
		if (hasRequiredToStringTagSupport) return toStringTagSupport;
		hasRequiredToStringTagSupport = 1;
		var wellKnownSymbol = requireWellKnownSymbol();

		var TO_STRING_TAG = wellKnownSymbol('toStringTag');
		var test = {};
		// eslint-disable-next-line unicorn/no-immediate-mutation -- ES3 syntax limitation
		test[TO_STRING_TAG] = 'z';

		toStringTagSupport = String(test) === '[object z]';
		return toStringTagSupport;
	}

	var classof;
	var hasRequiredClassof;

	function requireClassof () {
		if (hasRequiredClassof) return classof;
		hasRequiredClassof = 1;
		var TO_STRING_TAG_SUPPORT = requireToStringTagSupport();
		var isCallable = requireIsCallable();
		var classofRaw = requireClassofRaw();
		var wellKnownSymbol = requireWellKnownSymbol();

		var TO_STRING_TAG = wellKnownSymbol('toStringTag');
		var $Object = Object;

		// ES3 wrong here
		var CORRECT_ARGUMENTS = classofRaw(function () { return arguments; }()) === 'Arguments';

		// fallback for IE11 Script Access Denied error
		var tryGet = function (it, key) {
		  try {
		    return it[key];
		  } catch (error) { /* empty */ }
		};

		// getting tag from ES6+ `Object.prototype.toString`
		classof = TO_STRING_TAG_SUPPORT ? classofRaw : function (it) {
		  var O, tag, result;
		  return it === undefined ? 'Undefined' : it === null ? 'Null'
		    // @@toStringTag case
		    : typeof (tag = tryGet(O = $Object(it), TO_STRING_TAG)) == 'string' ? tag
		    // builtinTag case
		    : CORRECT_ARGUMENTS ? classofRaw(O)
		    // ES3 arguments fallback
		    : (result = classofRaw(O)) === 'Object' && isCallable(O.callee) ? 'Arguments' : result;
		};
		return classof;
	}

	var isConstructor;
	var hasRequiredIsConstructor;

	function requireIsConstructor () {
		if (hasRequiredIsConstructor) return isConstructor;
		hasRequiredIsConstructor = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var fails = requireFails();
		var isCallable = requireIsCallable();
		var classof = requireClassof();
		var getBuiltIn = requireGetBuiltIn();
		var inspectSource = requireInspectSource();

		var noop = function () { /* empty */ };
		var constructTarget = noop;
		var construct = getBuiltIn('Reflect', 'construct');
		var constructorRegExp = /^\s*(?:class|function)\b/;
		var exec = uncurryThis(constructorRegExp.exec);
		var INCORRECT_TO_STRING = !constructorRegExp.test(noop);

		var isConstructorModern = function isConstructor(argument) {
		  if (!isCallable(argument)) return false;
		  try {
		    construct(constructTarget, [], argument);
		    return true;
		  } catch (error) {
		    return false;
		  }
		};

		var isConstructorLegacy = function isConstructor(argument) {
		  if (!isCallable(argument)) return false;
		  switch (classof(argument)) {
		    case 'AsyncFunction':
		    case 'GeneratorFunction':
		    case 'AsyncGeneratorFunction': return false;
		  }
		  try {
		    // we can't check .prototype since constructors produced by .bind haven't it
		    // `Function#toString` throws on some built-it function in some legacy engines
		    // (for example, `DOMQuad` and similar in FF41-)
		    return INCORRECT_TO_STRING || !!exec(constructorRegExp, inspectSource(argument));
		  } catch (error) {
		    return true;
		  }
		};

		isConstructorLegacy.sham = true;

		// `IsConstructor` abstract operation
		// https://tc39.es/ecma262/#sec-isconstructor
		isConstructor = !construct || fails(function () {
		  var called;
		  var Proxy = getBuiltIn('Proxy');
		  // a construct trap avoids reading the new target's .prototype
		  if (Proxy) constructTarget = new Proxy(noop, { construct: function () { return {}; } });
		  return isConstructorModern(isConstructorModern.call)
		    || !isConstructorModern(Object)
		    || !isConstructorModern(function () { called = true; })
		    || called;
		}) ? isConstructorLegacy : isConstructorModern;
		return isConstructor;
	}

	var arraySpeciesConstructor;
	var hasRequiredArraySpeciesConstructor;

	function requireArraySpeciesConstructor () {
		if (hasRequiredArraySpeciesConstructor) return arraySpeciesConstructor;
		hasRequiredArraySpeciesConstructor = 1;
		var isArray = requireIsArray();
		var isConstructor = requireIsConstructor();
		var isObject = requireIsObject();
		var isPrototypeOf = requireObjectIsPrototypeOf();
		var wellKnownSymbol = requireWellKnownSymbol();

		var SPECIES = wellKnownSymbol('species');
		var $Array = Array;
		var ArrayPrototype = $Array.prototype;

		// `%Array%` of another realm: its `.prototype` is an array of that realm with `.constructor` pointing back
		var isForeignArrayConstructor = function (C) {
		  var prototype = C.prototype;
		  return isArray(prototype) && prototype.constructor === C && !isPrototypeOf(ArrayPrototype, prototype);
		};

		// a part of `ArraySpeciesCreate` abstract operation
		// https://tc39.es/ecma262/#sec-arrayspeciescreate
		arraySpeciesConstructor = function (originalArray) {
		  var C;
		  if (isArray(originalArray)) {
		    C = originalArray.constructor;
		    if (C !== $Array && isConstructor(C) && isForeignArrayConstructor(C)) C = undefined;
		    else if (isObject(C)) {
		      C = C[SPECIES];
		      if (C === null) C = undefined;
		    }
		  } return C === undefined ? $Array : C;
		};
		return arraySpeciesConstructor;
	}

	var arraySpeciesCreate;
	var hasRequiredArraySpeciesCreate;

	function requireArraySpeciesCreate () {
		if (hasRequiredArraySpeciesCreate) return arraySpeciesCreate;
		hasRequiredArraySpeciesCreate = 1;
		var arraySpeciesConstructor = requireArraySpeciesConstructor();

		// `ArraySpeciesCreate` abstract operation
		// https://tc39.es/ecma262/#sec-arrayspeciescreate
		arraySpeciesCreate = function (originalArray, length) {
		  return new (arraySpeciesConstructor(originalArray))(length);
		};
		return arraySpeciesCreate;
	}

	var createProperty;
	var hasRequiredCreateProperty;

	function requireCreateProperty () {
		if (hasRequiredCreateProperty) return createProperty;
		hasRequiredCreateProperty = 1;
		var DESCRIPTORS = requireDescriptors();
		var definePropertyModule = requireObjectDefineProperty();
		var createPropertyDescriptor = requireCreatePropertyDescriptor();

		createProperty = function (object, key, value) {
		  if (DESCRIPTORS) definePropertyModule.f(object, key, createPropertyDescriptor(0, value));
		  else object[key] = value;
		};
		return createProperty;
	}

	var arrayIteration;
	var hasRequiredArrayIteration;

	function requireArrayIteration () {
		if (hasRequiredArrayIteration) return arrayIteration;
		hasRequiredArrayIteration = 1;
		var hasIndex = requireArrayHasIndex();
		var bind = requireFunctionBindContext();
		var IndexedObject = requireIndexedObject();
		var toObject = requireToObject();
		var lengthOfArrayLike = requireLengthOfArrayLike();
		var arraySpeciesCreate = requireArraySpeciesCreate();
		var createProperty = requireCreateProperty();

		// `Array.prototype.{ forEach, map, filter, some, every, find, findIndex, filterReject }` methods implementation
		var createMethod = function (TYPE) {
		  var IS_MAP = TYPE === 1;
		  var IS_FILTER = TYPE === 2;
		  var IS_SOME = TYPE === 3;
		  var IS_EVERY = TYPE === 4;
		  var IS_FIND_INDEX = TYPE === 6;
		  var IS_FILTER_REJECT = TYPE === 7;
		  var NO_HOLES = TYPE === 5 || IS_FIND_INDEX;
		  return function ($this, callbackfn, that) {
		    var O = toObject($this);
		    var self = IndexedObject(O);
		    var length = lengthOfArrayLike(self);
		    var boundFunction = bind(callbackfn, that);
		    var index = 0;
		    var resIndex = 0;
		    var target = IS_MAP ? arraySpeciesCreate($this, length) : IS_FILTER || IS_FILTER_REJECT ? arraySpeciesCreate($this, 0) : undefined;
		    var value, result;
		    for (;length > index; index++) if (NO_HOLES || hasIndex(self, index)) {
		      value = self[index];
		      result = boundFunction(value, index, O);
		      if (TYPE) {
		        if (IS_MAP) createProperty(target, index, result);    // map
		        else if (result) switch (TYPE) {
		          case 3: return true;                                // some
		          case 5: return value;                               // find
		          case 6: return index;                               // findIndex
		          case 2: createProperty(target, resIndex++, value);  // filter
		        } else switch (TYPE) {
		          case 4: return false;                               // every
		          case 7: createProperty(target, resIndex++, value);  // filterReject
		        }
		      }
		    }
		    return IS_FIND_INDEX ? -1 : IS_SOME || IS_EVERY ? IS_EVERY : target;
		  };
		};

		arrayIteration = {
		  // `Array.prototype.forEach` method
		  // https://tc39.es/ecma262/#sec-array.prototype.foreach
		  forEach: createMethod(0),
		  // `Array.prototype.map` method
		  // https://tc39.es/ecma262/#sec-array.prototype.map
		  map: createMethod(1),
		  // `Array.prototype.filter` method
		  // https://tc39.es/ecma262/#sec-array.prototype.filter
		  filter: createMethod(2),
		  // `Array.prototype.some` method
		  // https://tc39.es/ecma262/#sec-array.prototype.some
		  some: createMethod(3),
		  // `Array.prototype.every` method
		  // https://tc39.es/ecma262/#sec-array.prototype.every
		  every: createMethod(4),
		  // `Array.prototype.find` method
		  // https://tc39.es/ecma262/#sec-array.prototype.find
		  find: createMethod(5),
		  // `Array.prototype.findIndex` method
		  // https://tc39.es/ecma262/#sec-array.prototype.findindex
		  findIndex: createMethod(6),
		  // `Array.prototype.filterReject` method
		  // https://github.com/tc39/proposal-array-filtering
		  filterReject: createMethod(7)
		};
		return arrayIteration;
	}

	var hasRequiredEs_symbol_constructor;

	function requireEs_symbol_constructor () {
		if (hasRequiredEs_symbol_constructor) return es_symbol_constructor;
		hasRequiredEs_symbol_constructor = 1;
		var $ = require_export();
		var globalThis = requireGlobalThis();
		var call = requireFunctionCall();
		var uncurryThis = requireFunctionUncurryThis();
		var IS_PURE = requireIsPure();
		var DESCRIPTORS = requireDescriptors();
		var NATIVE_SYMBOL = requireSymbolConstructorDetection();
		var fails = requireFails();
		var hasOwn = requireHasOwnProperty();
		var isPrototypeOf = requireObjectIsPrototypeOf();
		var anObject = requireAnObject();
		var toIndexedObject = requireToIndexedObject();
		var toPropertyKey = requireToPropertyKey();
		var $toString = requireToString();
		var createPropertyDescriptor = requireCreatePropertyDescriptor();
		var nativeObjectCreate = requireObjectCreate();
		var objectKeys = requireObjectKeys();
		var getOwnPropertyNamesModule = requireObjectGetOwnPropertyNames();
		var getOwnPropertyNamesExternal = requireObjectGetOwnPropertyNamesExternal();
		var getOwnPropertySymbolsModule = requireObjectGetOwnPropertySymbols();
		var getOwnPropertyDescriptorModule = requireObjectGetOwnPropertyDescriptor();
		var definePropertyModule = requireObjectDefineProperty();
		var definePropertiesModule = requireObjectDefineProperties();
		var propertyIsEnumerableModule = requireObjectPropertyIsEnumerable();
		var defineBuiltIn = requireDefineBuiltIn();
		var defineBuiltInAccessor = requireDefineBuiltInAccessor();
		var shared = requireShared();
		var sharedKey = requireSharedKey();
		var hiddenKeys = requireHiddenKeys();
		var uid = requireUid();
		var wellKnownSymbol = requireWellKnownSymbol();
		var wrappedWellKnownSymbolModule = requireWellKnownSymbolWrapped();
		var defineWellKnownSymbol = requireWellKnownSymbolDefine();
		var defineSymbolToPrimitive = requireSymbolDefineToPrimitive();
		var setToStringTag = requireSetToStringTag();
		var InternalStateModule = requireInternalState();
		var $forEach = requireArrayIteration().forEach;

		var HIDDEN = sharedKey('hidden');
		var SYMBOL = 'Symbol';
		var PROTOTYPE = 'prototype';

		var setInternalState = InternalStateModule.set;
		var getInternalState = InternalStateModule.getterFor(SYMBOL);

		var ObjectPrototype = Object[PROTOTYPE];
		var $Symbol = globalThis.Symbol;
		var SymbolPrototype = $Symbol && $Symbol[PROTOTYPE];
		var RangeError = globalThis.RangeError;
		var TypeError = globalThis.TypeError;
		var QObject = globalThis.QObject;
		var nativeGetOwnPropertyDescriptor = getOwnPropertyDescriptorModule.f;
		var nativeDefineProperty = definePropertyModule.f;
		var nativeGetOwnPropertyNames = getOwnPropertyNamesExternal.f;
		var nativePropertyIsEnumerable = propertyIsEnumerableModule.f;
		var concat = uncurryThis([].concat);
		var push = uncurryThis([].push);

		var AllSymbols = !NATIVE_SYMBOL && shared('symbols');
		var ObjectPrototypeSymbols = shared('op-symbols');
		var WellKnownSymbolsStore = shared('wks');

		// Don't use setters in Qt Script, https://github.com/zloirock/core-js/issues/173
		var USE_SETTER = !QObject || !QObject[PROTOTYPE] || !QObject[PROTOTYPE].findChild;

		// fallback for old Android, https://issues.chromium.org/issues/42210117
		var fallbackDefineProperty = function (O, P, Attributes) {
		  var ObjectPrototypeDescriptor = nativeGetOwnPropertyDescriptor(ObjectPrototype, P);
		  if (ObjectPrototypeDescriptor) delete ObjectPrototype[P];
		  nativeDefineProperty(O, P, Attributes);
		  if (ObjectPrototypeDescriptor && O !== ObjectPrototype) {
		    nativeDefineProperty(ObjectPrototype, P, ObjectPrototypeDescriptor);
		  } return O;
		};

		var setSymbolDescriptor = DESCRIPTORS && fails(function () {
		  return nativeObjectCreate(nativeDefineProperty({}, 'a', {
		    get: function () { return nativeDefineProperty(this, 'a', { value: 7 }).a; }
		  })).a !== 7;
		}) ? fallbackDefineProperty : nativeDefineProperty;

		var wrap = function (tag, description, setter) {
		  var symbol = AllSymbols[tag] = nativeObjectCreate(SymbolPrototype);
		  setInternalState(symbol, {
		    type: SYMBOL,
		    tag: tag,
		    description: description,
		    setter: setter
		  });
		  if (!DESCRIPTORS) symbol.description = description;
		  return symbol;
		};

		// Safari <= 5.1 has a special own `__proto__` property on every object, but it is never a symbol tag
		var isSymbolKey = function (key) {
		  return key !== '__proto__' && hasOwn(AllSymbols, key);
		};

		var $defineProperty = function defineProperty(O, P, Attributes) {
		  if (O === ObjectPrototype) $defineProperty(ObjectPrototypeSymbols, P, Attributes);
		  anObject(O);
		  var key = toPropertyKey(P);
		  anObject(Attributes);
		  if (isSymbolKey(key)) {
		    // first definition - default non-enumerable; redefinition - preserve existing state
		    if (!('enumerable' in Attributes) ? !hasOwn(O, key) || (hasOwn(O, HIDDEN) && O[HIDDEN][key]) : !Attributes.enumerable) {
		      if (!hasOwn(O, HIDDEN)) nativeDefineProperty(O, HIDDEN, createPropertyDescriptor(7, nativeObjectCreate(null)));
		      O[HIDDEN][key] = true;
		    } else {
		      if (hasOwn(O, HIDDEN) && O[HIDDEN][key]) O[HIDDEN][key] = false;
		      Attributes = nativeObjectCreate(Attributes, { enumerable: createPropertyDescriptor(0, false) });
		    } return setSymbolDescriptor(O, key, Attributes);
		  } return nativeDefineProperty(O, key, Attributes);
		};

		var $defineProperties = function defineProperties(O, Properties) {
		  anObject(O);
		  var properties = toIndexedObject(Properties);
		  var keys = concat(objectKeys(properties), $getOwnPropertySymbols(properties));
		  $forEach(keys, function (key) {
		    if (!DESCRIPTORS || call($propertyIsEnumerable, properties, key)) $defineProperty(O, key, properties[key]);
		  });
		  return O;
		};

		var $create = function create(O, Properties) {
		  return Properties === undefined ? nativeObjectCreate(O) : $defineProperties(nativeObjectCreate(O), Properties);
		};

		var $propertyIsEnumerable = function propertyIsEnumerable(V) {
		  var P = toPropertyKey(V);
		  var enumerable = call(nativePropertyIsEnumerable, this, P);
		  if (this === ObjectPrototype && isSymbolKey(P) && !hasOwn(ObjectPrototypeSymbols, P)) return false;
		  // check the symbol registry first - for other keys, an own property check is an extra observable proxy trap call
		  return enumerable || !isSymbolKey(P) || !hasOwn(this, P) || hasOwn(this, HIDDEN) && this[HIDDEN][P]
		    ? enumerable : true;
		};

		var $getOwnPropertyDescriptor = function getOwnPropertyDescriptor(O, P) {
		  var it = toIndexedObject(O);
		  var key = toPropertyKey(P);
		  var descriptor = nativeGetOwnPropertyDescriptor(it, key);
		  if (descriptor && isSymbolKey(key)) {
		    // Native __defineGetter__ can leave the internal setter in place. Keep only the user's accessors.
		    if (it === ObjectPrototype && hasOwn(descriptor, 'set') && descriptor.set
		      && descriptor.set === getInternalState(AllSymbols[key]).setter) {
		      if (!descriptor.get && !hasOwn(ObjectPrototypeSymbols, key)) return;
		      descriptor.set = undefined;
		    }
		    if (!(hasOwn(it, HIDDEN) && it[HIDDEN][key])) descriptor.enumerable = true;
		  }
		  return descriptor;
		};

		var $getOwnPropertyNames = function getOwnPropertyNames(O) {
		  var names = nativeGetOwnPropertyNames(toIndexedObject(O));
		  // Reuse the fresh array so inherited setters cannot intercept the filtered names.
		  var count = 0;
		  $forEach(names, function (key) {
		    // Safari <= 5.1 reports `__proto__` as own on both AllSymbols and hiddenKeys.
		    if (key === '__proto__' || !hasOwn(AllSymbols, key) && !hasOwn(hiddenKeys, key)) {
		      names[count] = key;
		      count++;
		    }
		  });
		  names.length = count;
		  return names;
		};

		var $getOwnPropertySymbols = function (O) {
		  var IS_OBJECT_PROTOTYPE = O === ObjectPrototype;
		  var names = nativeGetOwnPropertyNames(IS_OBJECT_PROTOTYPE ? ObjectPrototypeSymbols : toIndexedObject(O));
		  var result = [];
		  $forEach(names, function (key) {
		    if (isSymbolKey(key) && (!IS_OBJECT_PROTOTYPE || hasOwn(ObjectPrototype, key))) {
		      push(result, AllSymbols[key]);
		    }
		  });
		  return result;
		};

		// `Symbol` constructor
		// https://tc39.es/ecma262/#sec-symbol-constructor
		if (!NATIVE_SYMBOL) {
		  $Symbol = function Symbol() {
		    if (isPrototypeOf(SymbolPrototype, this)) throw new TypeError('Symbol is not a constructor');
		    var description = !arguments.length || arguments[0] === undefined ? undefined : $toString(arguments[0]);
		    var tag = uid(description);
		    var setter = function (value) {
		      var $this = this === undefined ? globalThis : this;
		      if ($this === ObjectPrototype) call(setter, ObjectPrototypeSymbols, value);
		      if (hasOwn($this, HIDDEN) && hasOwn($this[HIDDEN], tag)) $this[HIDDEN][tag] = false;
		      var descriptor = createPropertyDescriptor(1, value);
		      try {
		        setSymbolDescriptor($this, tag, descriptor);
		      } catch (error) {
		        if (!(error instanceof RangeError)) throw error;
		        fallbackDefineProperty($this, tag, descriptor);
		      }
		    };
		    if (DESCRIPTORS && USE_SETTER) setSymbolDescriptor(ObjectPrototype, tag, { configurable: true, set: setter });
		    return wrap(tag, description, DESCRIPTORS && USE_SETTER ? setter : undefined);
		  };

		  SymbolPrototype = $Symbol[PROTOTYPE];

		  defineBuiltIn(SymbolPrototype, 'toString', function toString() {
		    return getInternalState(this).tag;
		  });

		  defineBuiltIn($Symbol, 'withoutSetter', function (description) {
		    return wrap(uid(description), description);
		  });

		  propertyIsEnumerableModule.f = $propertyIsEnumerable;
		  definePropertyModule.f = $defineProperty;
		  definePropertiesModule.f = $defineProperties;
		  getOwnPropertyDescriptorModule.f = $getOwnPropertyDescriptor;
		  getOwnPropertyNamesModule.f = getOwnPropertyNamesExternal.f = $getOwnPropertyNames;
		  getOwnPropertySymbolsModule.f = $getOwnPropertySymbols;

		  wrappedWellKnownSymbolModule.f = function (name) {
		    return wrap(wellKnownSymbol(name), name);
		  };

		  if (DESCRIPTORS) {
		    // https://tc39.es/ecma262/#sec-symbol.prototype.description
		    defineBuiltInAccessor(SymbolPrototype, 'description', {
		      configurable: true,
		      get: function description() {
		        return getInternalState(this).description;
		      }
		    });
		    if (!IS_PURE) {
		      defineBuiltIn(ObjectPrototype, 'propertyIsEnumerable', $propertyIsEnumerable, { unsafe: true });
		    }
		  }
		}

		$({ global: true, constructor: true, wrap: true, arity: 0, forced: !NATIVE_SYMBOL, sham: !NATIVE_SYMBOL }, {
		  Symbol: $Symbol
		});

		$forEach(objectKeys(WellKnownSymbolsStore), function (name) {
		  defineWellKnownSymbol(name);
		});

		$({ target: SYMBOL, stat: true, forced: !NATIVE_SYMBOL }, {
		  useSetter: function () { USE_SETTER = true; },
		  useSimple: function () { USE_SETTER = false; }
		});

		$({ target: 'Object', stat: true, forced: !NATIVE_SYMBOL, sham: !DESCRIPTORS }, {
		  // `Object.create` method
		  // https://tc39.es/ecma262/#sec-object.create
		  create: $create,
		  // `Object.defineProperty` method
		  // https://tc39.es/ecma262/#sec-object.defineproperty
		  defineProperty: $defineProperty,
		  // `Object.defineProperties` method
		  // https://tc39.es/ecma262/#sec-object.defineproperties
		  defineProperties: $defineProperties,
		  // `Object.getOwnPropertyDescriptor` method
		  // https://tc39.es/ecma262/#sec-object.getownpropertydescriptors
		  getOwnPropertyDescriptor: $getOwnPropertyDescriptor
		});

		$({ target: 'Object', stat: true, forced: !NATIVE_SYMBOL }, {
		  // `Object.getOwnPropertyNames` method
		  // https://tc39.es/ecma262/#sec-object.getownpropertynames
		  getOwnPropertyNames: $getOwnPropertyNames
		});

		// `Symbol.prototype[@@toPrimitive]` method
		// https://tc39.es/ecma262/#sec-symbol.prototype-%symbol.toprimitive%
		defineSymbolToPrimitive();

		// `Symbol.prototype[@@toStringTag]` property
		// https://tc39.es/ecma262/#sec-symbol.prototype-%symbol.tostringtag%
		setToStringTag($Symbol, SYMBOL);

		hiddenKeys[HIDDEN] = true;
		return es_symbol_constructor;
	}

	var es_symbol_for = {};

	var symbolRegistryDetection;
	var hasRequiredSymbolRegistryDetection;

	function requireSymbolRegistryDetection () {
		if (hasRequiredSymbolRegistryDetection) return symbolRegistryDetection;
		hasRequiredSymbolRegistryDetection = 1;
		var NATIVE_SYMBOL = requireSymbolConstructorDetection();

		/* eslint-disable es/no-symbol -- safe */
		symbolRegistryDetection = NATIVE_SYMBOL && !!Symbol['for'] && !!Symbol.keyFor;
		return symbolRegistryDetection;
	}

	var hasRequiredEs_symbol_for;

	function requireEs_symbol_for () {
		if (hasRequiredEs_symbol_for) return es_symbol_for;
		hasRequiredEs_symbol_for = 1;
		var $ = require_export();
		var createProperty = requireCreateProperty();
		var getOwnPropertyDescriptorModule = requireObjectGetOwnPropertyDescriptor();
		var getBuiltIn = requireGetBuiltIn();
		var hasOwn = requireHasOwnProperty();
		var isNullOrUndefined = requireIsNullOrUndefined();
		var toString = requireToString();
		var shared = requireShared();
		var NATIVE_SYMBOL_REGISTRY = requireSymbolRegistryDetection();

		var StringToSymbolRegistry = shared('string-to-symbol-registry');
		var SymbolToStringRegistry = shared('symbol-to-string-registry');

		// `Symbol.for` method
		// https://tc39.es/ecma262/#sec-symbol.for
		$({ target: 'Symbol', stat: true, forced: !NATIVE_SYMBOL_REGISTRY }, {
		  'for': function (key) {
		    var string = toString(key);
		    var descriptor;
		    // Safari <= 5.1 has an own `__proto__` even before registration.
		    // In Chrome < 25 and NodeJS 0.10, only the descriptor exposes the stored symbol.
		    if (string === '__proto__') {
		      descriptor = getOwnPropertyDescriptorModule.f(StringToSymbolRegistry, string);
		      // Before registration the descriptor exposes Object.prototype in Safari 3.2.3 and null in Chrome 25-27.
		      if (descriptor && !isNullOrUndefined(descriptor.value) && descriptor.value !== Object.prototype) return descriptor.value;
		    } else if (hasOwn(StringToSymbolRegistry, string)) return StringToSymbolRegistry[string];
		    var symbol = getBuiltIn('Symbol')(string);
		    // In Chrome 25-27, `__proto__` is non-configurable and its descriptor exposes the prototype.
		    if (descriptor && !descriptor.configurable) StringToSymbolRegistry[string] = symbol;
		    else createProperty(StringToSymbolRegistry, string, symbol);
		    SymbolToStringRegistry[symbol] = string;
		    return symbol;
		  }
		});
		return es_symbol_for;
	}

	var es_symbol_keyFor = {};

	var hasRequiredEs_symbol_keyFor;

	function requireEs_symbol_keyFor () {
		if (hasRequiredEs_symbol_keyFor) return es_symbol_keyFor;
		hasRequiredEs_symbol_keyFor = 1;
		var $ = require_export();
		var hasOwn = requireHasOwnProperty();
		var isSymbol = requireIsSymbol();
		var tryToString = requireTryToString();
		var shared = requireShared();
		var NATIVE_SYMBOL_REGISTRY = requireSymbolRegistryDetection();

		var SymbolToStringRegistry = shared('symbol-to-string-registry');
		var $TypeError = TypeError;

		// `Symbol.keyFor` method
		// https://tc39.es/ecma262/#sec-symbol.keyfor
		$({ target: 'Symbol', stat: true, forced: !NATIVE_SYMBOL_REGISTRY }, {
		  keyFor: function keyFor(sym) {
		    if (!isSymbol(sym)) throw new $TypeError(tryToString(sym) + ' is not a symbol');
		    if (hasOwn(SymbolToStringRegistry, sym)) return SymbolToStringRegistry[sym];
		  }
		});
		return es_symbol_keyFor;
	}

	var es_json_stringify = {};

	var nativeRawJson;
	var hasRequiredNativeRawJson;

	function requireNativeRawJson () {
		if (hasRequiredNativeRawJson) return nativeRawJson;
		hasRequiredNativeRawJson = 1;
		/* eslint-disable es/no-json -- safe */
		var fails = requireFails();
		var enforceInternalState = requireInternalState().enforce;

		nativeRawJson = !fails(function () {
		  var unsafeInt = '9007199254740993';
		  // eslint-disable-next-line es/no-json-rawjson -- feature detection
		  var raw = JSON.rawJSON(unsafeInt);
		  // eslint-disable-next-line es/no-json-israwjson -- feature detection
		  if (!JSON.isRawJSON(raw) || JSON.stringify(raw) !== unsafeInt) return true;
		  // JavaScriptCore in Bun 1.1.43 - 1.2.2 frees the structure of raw JSON objects on a GC that finds no such object alive,
		  // the next raw JSON object is broken or crashes the engine, https://bugs.webkit.org/show_bug.cgi?id=286154
		  // so the checked object stays alive in the state of `JSON`
		  enforceInternalState(JSON).raw = raw;
		});
		return nativeRawJson;
	}

	var isRawJson;
	var hasRequiredIsRawJson;

	function requireIsRawJson () {
		if (hasRequiredIsRawJson) return isRawJson;
		hasRequiredIsRawJson = 1;
		var getBuiltIn = requireGetBuiltIn();
		var isObject = requireIsObject();
		var getInternalState = requireInternalState().get;
		var NATIVE_RAW_JSON = requireNativeRawJson();

		// only a native `JSON.isRawJSON` sees the internal slot of native raw JSON objects
		isRawJson = NATIVE_RAW_JSON ? getBuiltIn('JSON', 'isRawJSON') : function isRawJSON(O) {
		  if (!isObject(O)) return false;
		  var state = getInternalState(O);
		  return !!state && state.type === 'RawJSON';
		};
		return isRawJson;
	}

	var thisNumberValue;
	var hasRequiredThisNumberValue;

	function requireThisNumberValue () {
		if (hasRequiredThisNumberValue) return thisNumberValue;
		hasRequiredThisNumberValue = 1;
		var uncurryThis = requireFunctionUncurryThis();

		// `thisNumberValue` abstract operation
		// https://tc39.es/ecma262/#sec-thisnumbervalue
		thisNumberValue = uncurryThis(1.1.valueOf);
		return thisNumberValue;
	}

	var hasRequiredEs_json_stringify;

	function requireEs_json_stringify () {
		if (hasRequiredEs_json_stringify) return es_json_stringify;
		hasRequiredEs_json_stringify = 1;
		var $ = require_export();
		var getBuiltIn = requireGetBuiltIn();
		var call = requireFunctionCall();
		var uncurryThis = requireFunctionUncurryThis();
		var fails = requireFails();
		var isArray = requireIsArray();
		var isCallable = requireIsCallable();
		var isObject = requireIsObject();
		var create = requireObjectCreate();
		var isRawJSON = requireIsRawJson();
		var isSymbol = requireIsSymbol();
		var classof = requireClassofRaw();
		var thisNumberValue = requireThisNumberValue();
		var includes = requireArrayIncludes().includes;
		var hasOwn = requireHasOwnProperty();
		var toString = requireToString();
		var lengthOfArrayLike = requireLengthOfArrayLike();
		var uid = requireUid();
		var NATIVE_SYMBOL = requireSymbolConstructorDetection();
		var NATIVE_RAW_JSON = requireNativeRawJson();

		var $String = String;
		var $TypeError = TypeError;
		var $stringify = getBuiltIn('JSON', 'stringify');
		var $BigInt = getBuiltIn('BigInt');
		var stringValueOf = uncurryThis(''.valueOf);
		var booleanValueOf = uncurryThis(true.valueOf);
		var bigIntValueOf = $BigInt && uncurryThis($BigInt.prototype.valueOf);
		var exec = uncurryThis(/./.exec);
		var charAt = uncurryThis(''.charAt);
		var charCodeAt = uncurryThis(''.charCodeAt);
		var replace = uncurryThis(''.replace);
		var slice = uncurryThis(''.slice);
		var split = uncurryThis(''.split);
		var stringIndexOf = uncurryThis(''.indexOf);
		var join = uncurryThis([].join);
		var push = uncurryThis([].push);
		var pop = uncurryThis([].pop);
		var numberToString = uncurryThis(1.1.toString);

		var surrogate = /[\uD800-\uDFFF]/;
		var surrogates = /[\uD800-\uDFFF]/g;
		var leadingSurrogates = /^[\uD800-\uDBFF]$/;
		var trailingSurrogates = /^[\uDC00-\uDFFF]$/;
		var digits = /^\d+$/;

		// a placeholder of a raw JSON value
		var RAW_MARK = uid();
		// a prefix of keys of a reordered object, see `createOrderedObject`
		var KEY_MARK = uid();
		// the last key of a reordered object, marks the end of its serialization
		var END_MARK = uid();

		var WRONG_SYMBOLS_CONVERSION = !NATIVE_SYMBOL || fails(function () {
		  var symbol = getBuiltIn('Symbol')('stringify detection');
		  // MS Edge converts symbol values to JSON as {}
		  return $stringify([symbol]) !== '[null]'
		    // WebKit converts symbol values to JSON as null
		    || $stringify({ a: symbol }) !== '{}'
		    // V8 throws on boxed symbols
		    || $stringify(Object(symbol)) !== '{}';
		});

		// https://github.com/tc39/proposal-well-formed-stringify
		var ILL_FORMED_UNICODE = fails(function () {
		  return $stringify('\uDF06\uD834') !== '"\\udf06\\ud834"'
		    || $stringify('\uDEAD') !== '"\\udead"';
		});

		var stringifyWithProperSymbolsConversion = WRONG_SYMBOLS_CONVERSION ? function (it, replacer, space) {
		  return $stringify(it, function (key, value) {
		    var replaced = call(replacer, this, key, value);
		    if (!isSymbol(replaced)) return replaced;
		  }, space);
		} : $stringify;

		var fixIllFormedJSON = function (match, offset, string) {
		  var prev = charAt(string, offset - 1);
		  var next = charAt(string, offset + 1);
		  if (
		    (exec(leadingSurrogates, match) && !exec(trailingSurrogates, next)) ||
		    (exec(trailingSurrogates, match) && !exec(leadingSurrogates, prev))
		  ) {
		    return '\\u' + numberToString(charCodeAt(match, 0), 16);
		  } return match;
		};

		// `PropertyList` of `JSON.stringify`
		// https://tc39.es/ecma262/#sec-json.stringify
		var getPropertyList = function (replacer) {
		  if (!isArray(replacer)) return;
		  var rawLength = lengthOfArrayLike(replacer);
		  var propertyList = [];
		  // A null-prototype set keeps deduplication linear. Prefix keys since Safari <= 5.1 reports
		  // `__proto__` as own before insertion, while Chrome < 28 and NodeJS 0.10 ignore the assignment of `true`.
		  var addedKeys = create(null);
		  for (var i = 0; i < rawLength; i++) {
		    var element = replacer[i];
		    var key;
		    if (typeof element == 'string') key = element;
		    else if (typeof element == 'number' || classof(element) === 'Number' || classof(element) === 'String') key = toString(element);
		    else continue;
		    var addedKey = '$' + key;
		    if (!hasOwn(addedKeys, addedKey)) {
		      addedKeys[addedKey] = true;
		      push(propertyList, key);
		    }
		  }
		  return propertyList;
		};

		// values with such an internal slot are unwrapped by `SerializeJSONProperty` instead of being serialized as objects
		var hasInternalSlot = function (valueOf, it) {
		  try {
		    valueOf(it);
		    return true;
		  } catch (error) {
		    return false;
		  }
		};

		// the slot check is expensive, so it's performed only for the kind reported by the value itself -
		// a value lying about its kind via `Symbol.toStringTag` is serialized as an ordinary object
		var isBoxedPrimitive = function (it) {
		  var kind = classof(it);
		  return (kind === 'Number' && hasInternalSlot(thisNumberValue, it))
		    || (kind === 'String' && hasInternalSlot(stringValueOf, it))
		    || (kind === 'Boolean' && hasInternalSlot(booleanValueOf, it))
		    || (!!bigIntValueOf && kind === 'BigInt' && hasInternalSlot(bigIntValueOf, it));
		};

		// only objects serialized by `SerializeJSONObject` are affected by the property list
		var isSerializedAsObject = function (it) {
		  if (!isObject(it) || isCallable(it) || isArray(it)) return false;
		  try {
		    // polyfilled symbols are objects, but they should be serialized as symbols
		    return !isBoxedPrimitive(it) && !isSymbol(it);
		  // `classof` reads `Symbol.toStringTag` and `isSymbol` could read the prototype, so a proxy could throw -
		  // it has no internal slots and it's not a symbol anyway
		  } catch (error) {
		    return true;
		  }
		};

		// the engine unwraps it in the same order as it would read the original property,
		// so the property is read lazily and `toJSON` is called once and with the original key
		var createElementHolder = function (holder, key) {
		  return {
		    toJSON: function () {
		      var element = holder[key];
		      if (isObject(element) || typeof element == 'bigint') {
		        var elementToJSON = element.toJSON;
		        if (isCallable(elementToJSON)) element = call(elementToJSON, element, key);
		      } return element;
		    }
		  };
		};

		// own keys of objects are sorted - integer-like keys are moved to the beginning, and some old engines
		// skip the own `__proto__` key of a null prototype object in the enumeration (like Firefox < 39)
		// or treat it as the prototype setter, so such keys should be marked and restored in the serialized string
		var getKeyPrefix = function (propertyList) {
		  for (var i = 0, length = propertyList.length; i < length; i++) {
		    var key = propertyList[i];
		    if (key === '__proto__' || exec(digits, key)) return KEY_MARK;
		  } return '';
		};

		// `SerializeJSONObject` iterates the property list, so the value is replaced with an object with keys in this order
		var createOrderedObject = function (value, propertyList, keyPrefix) {
		  // keys are not marked if the property list has neither integer-like keys nor `__proto__`,
		  // so `Object.prototype` with a setter or a non-writable property should not intercept the assignment
		  var ordered = create(null);
		  for (var i = 0, length = propertyList.length; i < length; i++) {
		    var key = propertyList[i];
		    ordered[keyPrefix + key] = createElementHolder(value, key);
		  }
		  ordered[END_MARK] = null;
		  return ordered;
		};

		// `JSON.stringify` method
		// https://tc39.es/ecma262/#sec-json.stringify
		// https://github.com/tc39/proposal-json-parse-with-source
		if ($stringify) $({ target: 'JSON', stat: true, arity: 3, forced: WRONG_SYMBOLS_CONVERSION || ILL_FORMED_UNICODE || !NATIVE_RAW_JSON }, {
		  stringify: function stringify(text, replacer, space) {
		    var replacerFunction = isCallable(replacer) ? replacer : undefined;
		    var propertyList = replacerFunction ? undefined : getPropertyList(replacer);
		    var keyPrefix = propertyList && getKeyPrefix(propertyList);
		    var rawStrings = [];
		    var openObjects = [];
		    var marked = false;
		    var root = true;
		    var rootValue;
		    var gap;

		    // lone surrogates are fixed below in the whole result, so a gap with them is replaced by a control char,
		    // which is escaped everywhere else, and put back after the fix; a boxed string is converted only here
		    if (ILL_FORMED_UNICODE) {
		      if (isObject(space) && hasInternalSlot(stringValueOf, space)) space = $String(space);
		      if (typeof space == 'string' && exec(surrogate, space)) {
		        gap = slice(space, 0, 10);
		        space = '\u0001';
		      }
		    }

		    var json = stringifyWithProperSymbolsConversion(text, function (key, value) {
		      // some old implementations (like WebKit) could pass numbers as keys
		      key = $String(key);

		      if (propertyList) {
		        if (key === END_MARK) {
		          pop(openObjects);
		          return;
		        }
		        // only host objects with an unusual `typeof` could be serialized as objects without reordering,
		        // like `document.all` in IE11
		        if (typeof this != 'object' && !includes(propertyList, key)) return;
		      } else if (replacerFunction) value = call(replacerFunction, this, key, value);

		      if (root) {
		        root = false;
		        rootValue = value;
		      }

		      if (isRawJSON(value)) {
		        if (NATIVE_RAW_JSON) return value;
		        marked = true;
		        return RAW_MARK + (push(rawStrings, value.rawJSON) - 1);
		      }

		      if (propertyList && isSerializedAsObject(value)) {
		        // reordered objects are new each time, so cycles should be detected before the engine does it
		        if (includes(openObjects, value)) throw new $TypeError('Converting circular structure to JSON');
		        var ordered = createOrderedObject(value, propertyList, keyPrefix);
		        push(openObjects, value);
		        if (keyPrefix) marked = true;
		        return ordered;
		      }

		      return value;
		    }, space);

		    // IE8 returns a string instead of `undefined` when the root, after `toJSON` and the replacer, is not serializable
		    if (rootValue === undefined || isSymbol(rootValue) || isCallable(rootValue)) return;

		    if (typeof json != 'string') return json;

		    if (ILL_FORMED_UNICODE) {
		      json = replace(json, surrogates, fixIllFormedJSON);
		      if (gap) json = join(split(json, '\u0001'), gap);
		    }

		    if (!marked) return json;

		    // marks are unique and the serialization doesn't escape them, so they are found as substrings -
		    // the result is not parsed since the gap could contain anything, quotes included
		    var parts = split(join(split(json, KEY_MARK), ''), '"' + RAW_MARK);
		    var result = parts[0];

		    for (var i = 1, length = parts.length; i < length; i++) {
		      var end = stringIndexOf(parts[i], '"');
		      result += rawStrings[slice(parts[i], 0, end)] + slice(parts[i], end + 1);
		    }

		    return result;
		  }
		});
		return es_json_stringify;
	}

	var es_object_getOwnPropertySymbols = {};

	var hasRequiredEs_object_getOwnPropertySymbols;

	function requireEs_object_getOwnPropertySymbols () {
		if (hasRequiredEs_object_getOwnPropertySymbols) return es_object_getOwnPropertySymbols;
		hasRequiredEs_object_getOwnPropertySymbols = 1;
		var $ = require_export();
		var NATIVE_SYMBOL = requireSymbolConstructorDetection();
		var fails = requireFails();
		var getOwnPropertySymbolsModule = requireObjectGetOwnPropertySymbols();
		var toObject = requireToObject();

		// V8 ~ Chrome 38 and 39 `Object.getOwnPropertySymbols` fails on primitives
		// https://issues.chromium.org/issues/42206758
		var FORCED = !NATIVE_SYMBOL || fails(function () { getOwnPropertySymbolsModule.f(1); });

		// `Object.getOwnPropertySymbols` method
		// https://tc39.es/ecma262/#sec-object.getownpropertysymbols
		$({ target: 'Object', stat: true, forced: FORCED }, {
		  getOwnPropertySymbols: function getOwnPropertySymbols(it) {
		    var $getOwnPropertySymbols = getOwnPropertySymbolsModule.f;
		    return $getOwnPropertySymbols ? $getOwnPropertySymbols(toObject(it)) : [];
		  }
		});
		return es_object_getOwnPropertySymbols;
	}

	var hasRequiredEs_symbol;

	function requireEs_symbol () {
		if (hasRequiredEs_symbol) return es_symbol;
		hasRequiredEs_symbol = 1;
		// TODO: Remove this module from `core-js@4` since it's split to modules listed below
		requireEs_symbol_constructor();
		requireEs_symbol_for();
		requireEs_symbol_keyFor();
		requireEs_json_stringify();
		requireEs_object_getOwnPropertySymbols();
		return es_symbol;
	}

	requireEs_symbol();

	var es_symbol_description = {};

	var hasRequiredEs_symbol_description;

	function requireEs_symbol_description () {
		if (hasRequiredEs_symbol_description) return es_symbol_description;
		hasRequiredEs_symbol_description = 1;
		var $ = require_export();
		var DESCRIPTORS = requireDescriptors();
		var globalThis = requireGlobalThis();
		var call = requireFunctionCall();
		var uncurryThis = requireFunctionUncurryThis();
		var hasOwn = requireHasOwnProperty();
		var isCallable = requireIsCallable();
		var isPrototypeOf = requireObjectIsPrototypeOf();
		var toString = requireToString();
		var defineBuiltIn = requireDefineBuiltIn();
		var defineBuiltInAccessor = requireDefineBuiltInAccessor();
		var copyConstructorProperties = requireCopyConstructorProperties();

		var NativeSymbol = globalThis.Symbol;
		var SymbolPrototype = NativeSymbol && NativeSymbol.prototype;

		if (DESCRIPTORS && isCallable(NativeSymbol) && (!('description' in SymbolPrototype) ||
		  // Safari 12 bug
		  NativeSymbol().description !== undefined
		)) {
		  var EmptyStringDescriptionStore = {};
		  // wrap Symbol constructor for correct work with undefined description
		  var SymbolWrapper = function Symbol() {
		    var description = arguments.length < 1 || arguments[0] === undefined ? undefined : toString(arguments[0]);
		    var result = isPrototypeOf(SymbolPrototype, this)
		      // eslint-disable-next-line sonarjs/inconsistent-function-call -- ok
		      ? new NativeSymbol(description)
		      // in Edge 13, String(Symbol(undefined)) === 'Symbol(undefined)'
		      : description === undefined ? NativeSymbol() : NativeSymbol(description);
		    if (description === '') EmptyStringDescriptionStore[result] = true;
		    return result;
		  };

		  copyConstructorProperties(SymbolWrapper, NativeSymbol);
		  // wrap Symbol.for for correct handling of empty string descriptions
		  var nativeFor = SymbolWrapper['for'];
		  defineBuiltIn(SymbolWrapper, 'for', function (key) {
		    var stringKey = toString(key);
		    var symbol = call(nativeFor, this, stringKey);
		    if (stringKey === '') EmptyStringDescriptionStore[symbol] = true;
		    return symbol;
		  });
		  SymbolWrapper.prototype = SymbolPrototype;
		  SymbolPrototype.constructor = SymbolWrapper;

		  var NATIVE_SYMBOL = String(NativeSymbol('description detection')) === 'Symbol(description detection)';
		  var thisSymbolValue = uncurryThis(SymbolPrototype.valueOf);
		  var symbolDescriptiveString = uncurryThis(SymbolPrototype.toString);
		  var regexp = /^Symbol\((.*)\)[^)]+$/;
		  var replace = uncurryThis(''.replace);
		  var stringSlice = uncurryThis(''.slice);

		  defineBuiltInAccessor(SymbolPrototype, 'description', {
		    configurable: true,
		    get: function description() {
		      var symbol = thisSymbolValue(this);
		      if (hasOwn(EmptyStringDescriptionStore, symbol)) return '';
		      var string = symbolDescriptiveString(symbol);
		      var desc = NATIVE_SYMBOL ? stringSlice(string, 7, -1) : replace(string, regexp, '$1');
		      return desc === '' ? undefined : desc;
		    }
		  });

		  $({ global: true, constructor: true, forced: true }, {
		    Symbol: SymbolWrapper
		  });
		}
		return es_symbol_description;
	}

	requireEs_symbol_description();

	var es_symbol_iterator = {};

	var hasRequiredEs_symbol_iterator;

	function requireEs_symbol_iterator () {
		if (hasRequiredEs_symbol_iterator) return es_symbol_iterator;
		hasRequiredEs_symbol_iterator = 1;
		var defineWellKnownSymbol = requireWellKnownSymbolDefine();

		// `Symbol.iterator` well-known symbol
		// https://tc39.es/ecma262/#sec-symbol.iterator
		defineWellKnownSymbol('iterator');
		return es_symbol_iterator;
	}

	requireEs_symbol_iterator();

	var es_symbol_toPrimitive = {};

	var hasRequiredEs_symbol_toPrimitive;

	function requireEs_symbol_toPrimitive () {
		if (hasRequiredEs_symbol_toPrimitive) return es_symbol_toPrimitive;
		hasRequiredEs_symbol_toPrimitive = 1;
		var defineWellKnownSymbol = requireWellKnownSymbolDefine();
		var defineSymbolToPrimitive = requireSymbolDefineToPrimitive();

		// `Symbol.toPrimitive` well-known symbol
		// https://tc39.es/ecma262/#sec-symbol.toprimitive
		defineWellKnownSymbol('toPrimitive');

		// `Symbol.prototype[@@toPrimitive]` method
		// https://tc39.es/ecma262/#sec-symbol.prototype-%symbol.toprimitive%
		defineSymbolToPrimitive();
		return es_symbol_toPrimitive;
	}

	requireEs_symbol_toPrimitive();

	var es_error_cause = {};

	var functionApply;
	var hasRequiredFunctionApply;

	function requireFunctionApply () {
		if (hasRequiredFunctionApply) return functionApply;
		hasRequiredFunctionApply = 1;
		var NATIVE_BIND = requireFunctionBindNative();

		var FunctionPrototype = Function.prototype;
		var apply = FunctionPrototype.apply;
		var call = FunctionPrototype.call;

		// eslint-disable-next-line es/no-function-prototype-bind, es/no-reflect -- safe
		functionApply = typeof Reflect == 'object' && Reflect.apply || (NATIVE_BIND ? call.bind(apply) : function () {
		  return call.apply(apply, arguments);
		});
		return functionApply;
	}

	var functionUncurryThisAccessor;
	var hasRequiredFunctionUncurryThisAccessor;

	function requireFunctionUncurryThisAccessor () {
		if (hasRequiredFunctionUncurryThisAccessor) return functionUncurryThisAccessor;
		hasRequiredFunctionUncurryThisAccessor = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var aCallable = requireACallable();

		functionUncurryThisAccessor = function (object, key, method) {
		  try {
		    // eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
		    return uncurryThis(aCallable(Object.getOwnPropertyDescriptor(object, key)[method]));
		  } catch (error) { /* empty */ }
		};
		return functionUncurryThisAccessor;
	}

	var isPossiblePrototype;
	var hasRequiredIsPossiblePrototype;

	function requireIsPossiblePrototype () {
		if (hasRequiredIsPossiblePrototype) return isPossiblePrototype;
		hasRequiredIsPossiblePrototype = 1;
		var isObject = requireIsObject();

		isPossiblePrototype = function (argument) {
		  return isObject(argument) || argument === null;
		};
		return isPossiblePrototype;
	}

	var aPossiblePrototype;
	var hasRequiredAPossiblePrototype;

	function requireAPossiblePrototype () {
		if (hasRequiredAPossiblePrototype) return aPossiblePrototype;
		hasRequiredAPossiblePrototype = 1;
		var isPossiblePrototype = requireIsPossiblePrototype();

		var $String = String;
		var $TypeError = TypeError;

		aPossiblePrototype = function (argument) {
		  if (isPossiblePrototype(argument)) return argument;
		  throw new $TypeError("Can't set " + $String(argument) + ' as a prototype');
		};
		return aPossiblePrototype;
	}

	var objectSetPrototypeOf;
	var hasRequiredObjectSetPrototypeOf;

	function requireObjectSetPrototypeOf () {
		if (hasRequiredObjectSetPrototypeOf) return objectSetPrototypeOf;
		hasRequiredObjectSetPrototypeOf = 1;
		/* eslint-disable no-proto -- safe */
		var uncurryThisAccessor = requireFunctionUncurryThisAccessor();
		var isObject = requireIsObject();
		var requireObjectCoercible = requireRequireObjectCoercible();
		var aPossiblePrototype = requireAPossiblePrototype();

		// `Object.setPrototypeOf` method
		// https://tc39.es/ecma262/#sec-object.setprototypeof
		// Works with __proto__ only. Old v8 can't work with null proto objects.
		// eslint-disable-next-line es/no-object-setprototypeof -- safe
		objectSetPrototypeOf = Object.setPrototypeOf || ('__proto__' in {} ? function () {
		  var CORRECT_SETTER = false;
		  var test = {};
		  var setter;
		  try {
		    setter = uncurryThisAccessor(Object.prototype, '__proto__', 'set');
		    setter(test, []);
		    CORRECT_SETTER = test instanceof Array;
		  } catch (error) { /* empty */ }
		  return function setPrototypeOf(O, proto) {
		    requireObjectCoercible(O);
		    aPossiblePrototype(proto);
		    if (!isObject(O)) return O;
		    if (CORRECT_SETTER) setter(O, proto);
		    else O.__proto__ = proto;
		    return O;
		  };
		}() : undefined);
		return objectSetPrototypeOf;
	}

	var proxyAccessor;
	var hasRequiredProxyAccessor;

	function requireProxyAccessor () {
		if (hasRequiredProxyAccessor) return proxyAccessor;
		hasRequiredProxyAccessor = 1;
		var defineProperty = requireObjectDefineProperty().f;

		proxyAccessor = function (Target, Source, key) {
		  key in Target || defineProperty(Target, key, {
		    configurable: true,
		    get: function () { return Source[key]; },
		    set: function (it) { Source[key] = it; }
		  });
		};
		return proxyAccessor;
	}

	var inheritIfRequired;
	var hasRequiredInheritIfRequired;

	function requireInheritIfRequired () {
		if (hasRequiredInheritIfRequired) return inheritIfRequired;
		hasRequiredInheritIfRequired = 1;
		var isCallable = requireIsCallable();
		var isObject = requireIsObject();
		var setPrototypeOf = requireObjectSetPrototypeOf();

		// makes subclassing work correct for wrapped built-ins
		inheritIfRequired = function ($this, dummy, Wrapper) {
		  var NewTarget, NewTargetPrototype;
		  if (
		    // it can work only with native `setPrototypeOf`
		    setPrototypeOf &&
		    // we haven't completely correct pre-ES6 way for getting `new.target`, so use this
		    isCallable(NewTarget = dummy.constructor) &&
		    NewTarget !== Wrapper &&
		    isObject(NewTargetPrototype = NewTarget.prototype) &&
		    NewTargetPrototype !== Wrapper.prototype
		  ) setPrototypeOf($this, NewTargetPrototype);
		  return $this;
		};
		return inheritIfRequired;
	}

	var normalizeStringArgument;
	var hasRequiredNormalizeStringArgument;

	function requireNormalizeStringArgument () {
		if (hasRequiredNormalizeStringArgument) return normalizeStringArgument;
		hasRequiredNormalizeStringArgument = 1;
		var toString = requireToString();

		normalizeStringArgument = function (argument, $default) {
		  return argument === undefined ? arguments.length < 2 ? '' : $default : toString(argument);
		};
		return normalizeStringArgument;
	}

	var installErrorCause;
	var hasRequiredInstallErrorCause;

	function requireInstallErrorCause () {
		if (hasRequiredInstallErrorCause) return installErrorCause;
		hasRequiredInstallErrorCause = 1;
		var isObject = requireIsObject();
		var createNonEnumerableProperty = requireCreateNonEnumerableProperty();

		// `InstallErrorCause` abstract operation
		// https://tc39.es/ecma262/#sec-installerrorcause
		installErrorCause = function (O, options) {
		  if (isObject(options) && 'cause' in options) {
		    createNonEnumerableProperty(O, 'cause', options.cause);
		  }
		};
		return installErrorCause;
	}

	var errorStackClear = {exports: {}};

	var hasRequiredErrorStackClear;

	function requireErrorStackClear () {
		if (hasRequiredErrorStackClear) return errorStackClear.exports;
		hasRequiredErrorStackClear = 1;
		var uncurryThis = requireFunctionUncurryThis();

		var $Error = Error;
		var indexOf = uncurryThis(''.indexOf);
		var replace = uncurryThis(''.replace);
		var stringSlice = uncurryThis(''.slice);

		var TEST = (function (arg) { return String(new $Error(arg).stack); })('zxcasd');
		// eslint-disable-next-line redos/no-vulnerable -- safe
		var V8_OR_CHAKRA_STACK_ENTRY = /\n\s*at [^:]*:[^\n]*/;
		var IS_V8_OR_CHAKRA_STACK = V8_OR_CHAKRA_STACK_ENTRY.test(TEST);
		// Rhino has similar stack frames but no header.
		var HAS_STACK_HEADER = indexOf(TEST, 'zxcasd') !== -1;

		errorStackClear.exports = function (stack, dropEntries, header) {
		  if (IS_V8_OR_CHAKRA_STACK && typeof stack == 'string' && !$Error.prepareStackTrace) {
		    // Lines in the exception name or message can look like stack frames.
		    var index = -1;
		    var start = 0;
		    if (header && HAS_STACK_HEADER) while ((index = indexOf(header, '\n', index + 1)) !== -1) {
		      start = indexOf(stack, '\n', start) + 1;
		      if (!start) return stack;
		    }
		    var frames = start ? stringSlice(stack, start) : stack;
		    while (dropEntries--) frames = replace(frames, V8_OR_CHAKRA_STACK_ENTRY, '');
		    return start ? stringSlice(stack, 0, start) + frames : frames;
		  } return stack;
		};

		// Without captureStackTrace the cause wrapper formats the stack before DOMException can set the name.
		errorStackClear.exports.UnwrappedError = $Error.captureStackTrace ? undefined : $Error;
		return errorStackClear.exports;
	}

	var errorStackInstallable;
	var hasRequiredErrorStackInstallable;

	function requireErrorStackInstallable () {
		if (hasRequiredErrorStackInstallable) return errorStackInstallable;
		hasRequiredErrorStackInstallable = 1;
		var fails = requireFails();
		var createPropertyDescriptor = requireCreatePropertyDescriptor();

		errorStackInstallable = !fails(function () {
		  var error = new Error('a');
		  if (!('stack' in error)) return true;
		  // eslint-disable-next-line es/no-object-defineproperty -- safe
		  Object.defineProperty(error, 'stack', createPropertyDescriptor(1, 7));
		  return error.stack !== 7;
		});
		return errorStackInstallable;
	}

	var errorStackInstall;
	var hasRequiredErrorStackInstall;

	function requireErrorStackInstall () {
		if (hasRequiredErrorStackInstall) return errorStackInstall;
		hasRequiredErrorStackInstall = 1;
		var createNonEnumerableProperty = requireCreateNonEnumerableProperty();
		var clearErrorStack = requireErrorStackClear();
		var ERROR_STACK_INSTALLABLE = requireErrorStackInstallable();

		// non-standard V8
		// eslint-disable-next-line es/no-nonstandard-error-properties -- safe
		var captureStackTrace = Error.captureStackTrace;

		errorStackInstall = function (error, C, dropEntries) {
		  if (ERROR_STACK_INSTALLABLE) {
		    if (captureStackTrace) captureStackTrace(error, C);
		    else createNonEnumerableProperty(error, 'stack', clearErrorStack(error.stack, dropEntries));
		  }
		};
		return errorStackInstall;
	}

	var wrapErrorConstructorWithCause;
	var hasRequiredWrapErrorConstructorWithCause;

	function requireWrapErrorConstructorWithCause () {
		if (hasRequiredWrapErrorConstructorWithCause) return wrapErrorConstructorWithCause;
		hasRequiredWrapErrorConstructorWithCause = 1;
		var getBuiltIn = requireGetBuiltIn();
		var hasOwn = requireHasOwnProperty();
		var createNonEnumerableProperty = requireCreateNonEnumerableProperty();
		var isPrototypeOf = requireObjectIsPrototypeOf();
		var setPrototypeOf = requireObjectSetPrototypeOf();
		var copyConstructorProperties = requireCopyConstructorProperties();
		var proxyAccessor = requireProxyAccessor();
		var inheritIfRequired = requireInheritIfRequired();
		var normalizeStringArgument = requireNormalizeStringArgument();
		var installErrorCause = requireInstallErrorCause();
		var installErrorStack = requireErrorStackInstall();
		var DESCRIPTORS = requireDescriptors();
		var IS_PURE = requireIsPure();

		wrapErrorConstructorWithCause = function (FULL_NAME, wrapper, FORCED, IS_AGGREGATE_ERROR) {
		  var STACK_TRACE_LIMIT = 'stackTraceLimit';
		  var OPTIONS_POSITION = IS_AGGREGATE_ERROR ? 2 : 1;
		  var path = FULL_NAME.split('.');
		  var ERROR_NAME = path[path.length - 1];
		  var OriginalError = getBuiltIn.apply(null, path);

		  if (!OriginalError) return;

		  var OriginalErrorPrototype = OriginalError.prototype;

		  // V8 9.3- bug https://issues.chromium.org/issues/42201981
		  if (!IS_PURE && hasOwn(OriginalErrorPrototype, 'cause')) delete OriginalErrorPrototype.cause;

		  if (!FORCED) return OriginalError;

		  var BaseError = getBuiltIn('Error');

		  var WrappedError = wrapper(function (a, b) {
		    var message = normalizeStringArgument(IS_AGGREGATE_ERROR ? b : a, undefined);
		    var result = IS_AGGREGATE_ERROR ? new OriginalError(a) : new OriginalError();
		    if (message !== undefined) createNonEnumerableProperty(result, 'message', message);
		    installErrorStack(result, WrappedError, 2);
		    if (this && isPrototypeOf(OriginalErrorPrototype, this)) inheritIfRequired(result, this, WrappedError);
		    if (arguments.length > OPTIONS_POSITION) installErrorCause(result, arguments[OPTIONS_POSITION]);
		    return result;
		  });

		  WrappedError.prototype = OriginalErrorPrototype;

		  if (ERROR_NAME !== 'Error') {
		    if (setPrototypeOf) setPrototypeOf(WrappedError, BaseError);
		    else copyConstructorProperties(WrappedError, BaseError, { name: true });
		  } else if (DESCRIPTORS && STACK_TRACE_LIMIT in OriginalError) {
		    proxyAccessor(WrappedError, OriginalError, STACK_TRACE_LIMIT);
		    proxyAccessor(WrappedError, OriginalError, 'prepareStackTrace');
		  }

		  copyConstructorProperties(WrappedError, OriginalError);

		  if (!IS_PURE) try {
		    // Safari 13- bug: WebAssembly errors does not have a proper `.name`
		    if (OriginalErrorPrototype.name !== ERROR_NAME) {
		      createNonEnumerableProperty(OriginalErrorPrototype, 'name', ERROR_NAME);
		    }
		    OriginalErrorPrototype.constructor = WrappedError;
		  } catch (error) { /* empty */ }

		  return WrappedError;
		};
		return wrapErrorConstructorWithCause;
	}

	var hasRequiredEs_error_cause;

	function requireEs_error_cause () {
		if (hasRequiredEs_error_cause) return es_error_cause;
		hasRequiredEs_error_cause = 1;
		/* eslint-disable no-unused-vars -- required for functions `.length` */
		var $ = require_export();
		var globalThis = requireGlobalThis();
		var apply = requireFunctionApply();
		var wrapErrorConstructorWithCause = requireWrapErrorConstructorWithCause();

		var WEB_ASSEMBLY = 'WebAssembly';
		var WebAssembly = globalThis[WEB_ASSEMBLY];

		// eslint-disable-next-line es/no-error-cause -- feature detection
		var FORCED = new Error('e', { cause: 7 }).cause !== 7;

		var exportGlobalErrorCauseWrapper = function (ERROR_NAME, wrapper) {
		  var O = {};
		  // eslint-disable-next-line unicorn/no-immediate-mutation -- ES3 syntax limitation
		  O[ERROR_NAME] = wrapErrorConstructorWithCause(ERROR_NAME, wrapper, FORCED);
		  $({ global: true, constructor: true, arity: 1, forced: FORCED }, O);
		};

		var exportWebAssemblyErrorCauseWrapper = function (ERROR_NAME, wrapper) {
		  if (WebAssembly && WebAssembly[ERROR_NAME]) {
		    var O = {};
		    // eslint-disable-next-line unicorn/no-immediate-mutation -- ES3 syntax limitation
		    O[ERROR_NAME] = wrapErrorConstructorWithCause(WEB_ASSEMBLY + '.' + ERROR_NAME, wrapper, FORCED);
		    $({ target: WEB_ASSEMBLY, stat: true, constructor: true, arity: 1, forced: FORCED }, O);
		  }
		};

		// https://tc39.es/ecma262/#sec-nativeerror
		exportGlobalErrorCauseWrapper('Error', function (init) {
		  return function Error(message) { return apply(init, this, arguments); };
		});
		exportGlobalErrorCauseWrapper('EvalError', function (init) {
		  return function EvalError(message) { return apply(init, this, arguments); };
		});
		exportGlobalErrorCauseWrapper('RangeError', function (init) {
		  return function RangeError(message) { return apply(init, this, arguments); };
		});
		exportGlobalErrorCauseWrapper('ReferenceError', function (init) {
		  return function ReferenceError(message) { return apply(init, this, arguments); };
		});
		exportGlobalErrorCauseWrapper('SyntaxError', function (init) {
		  return function SyntaxError(message) { return apply(init, this, arguments); };
		});
		exportGlobalErrorCauseWrapper('TypeError', function (init) {
		  return function TypeError(message) { return apply(init, this, arguments); };
		});
		exportGlobalErrorCauseWrapper('URIError', function (init) {
		  return function URIError(message) { return apply(init, this, arguments); };
		});
		exportWebAssemblyErrorCauseWrapper('CompileError', function (init) {
		  return function CompileError(message) { return apply(init, this, arguments); };
		});
		exportWebAssemblyErrorCauseWrapper('LinkError', function (init) {
		  return function LinkError(message) { return apply(init, this, arguments); };
		});
		exportWebAssemblyErrorCauseWrapper('RuntimeError', function (init) {
		  return function RuntimeError(message) { return apply(init, this, arguments); };
		});
		return es_error_cause;
	}

	requireEs_error_cause();

	var addToUnscopables;
	var hasRequiredAddToUnscopables;

	function requireAddToUnscopables () {
		if (hasRequiredAddToUnscopables) return addToUnscopables;
		hasRequiredAddToUnscopables = 1;
		var wellKnownSymbol = requireWellKnownSymbol();
		var create = requireObjectCreate();
		var defineProperty = requireObjectDefineProperty().f;

		var UNSCOPABLES = wellKnownSymbol('unscopables');
		var ArrayPrototype = Array.prototype;

		var UNSCOPABLE = {
		  configurable: true,
		  enumerable: true,
		  writable: true,
		  value: true
		};

		// Array.prototype[@@unscopables]
		// https://tc39.es/ecma262/#sec-array.prototype-%symbol.unscopables%
		if (ArrayPrototype[UNSCOPABLES] === undefined) {
		  defineProperty(ArrayPrototype, UNSCOPABLES, {
		    configurable: true,
		    value: create(null)
		  });
		}

		// add a key to Array.prototype[@@unscopables]
		// defineProperty keeps it in V8 fast properties mode across repeated keyed writes
		addToUnscopables = function (key) {
		  defineProperty(ArrayPrototype[UNSCOPABLES], key, UNSCOPABLE);
		};
		return addToUnscopables;
	}

	var iterators;
	var hasRequiredIterators;

	function requireIterators () {
		if (hasRequiredIterators) return iterators;
		hasRequiredIterators = 1;
		iterators = Object.create ? Object.create(null) : {};
		return iterators;
	}

	var correctPrototypeGetter;
	var hasRequiredCorrectPrototypeGetter;

	function requireCorrectPrototypeGetter () {
		if (hasRequiredCorrectPrototypeGetter) return correctPrototypeGetter;
		hasRequiredCorrectPrototypeGetter = 1;
		var fails = requireFails();

		correctPrototypeGetter = !fails(function () {
		  var F = function () { /* empty */ };
		  F.prototype.constructor = null;
		  // eslint-disable-next-line es/no-object-getprototypeof -- required for testing
		  return Object.getPrototypeOf(new F()) !== F.prototype;
		});
		return correctPrototypeGetter;
	}

	var objectGetPrototypeOf;
	var hasRequiredObjectGetPrototypeOf;

	function requireObjectGetPrototypeOf () {
		if (hasRequiredObjectGetPrototypeOf) return objectGetPrototypeOf;
		hasRequiredObjectGetPrototypeOf = 1;
		var hasOwn = requireHasOwnProperty();
		var isCallable = requireIsCallable();
		var toObject = requireToObject();
		var sharedKey = requireSharedKey();
		var CORRECT_PROTOTYPE_GETTER = requireCorrectPrototypeGetter();

		var IE_PROTO = sharedKey('IE_PROTO');
		var $Object = Object;
		var ObjectPrototype = $Object.prototype;

		// `Object.getPrototypeOf` method
		// https://tc39.es/ecma262/#sec-object.getprototypeof
		// eslint-disable-next-line es/no-object-getprototypeof -- safe
		objectGetPrototypeOf = CORRECT_PROTOTYPE_GETTER ? $Object.getPrototypeOf : function (O) {
		  var object = toObject(O);
		  if (hasOwn(object, IE_PROTO)) return object[IE_PROTO];
		  var constructor = object.constructor;
		  if (isCallable(constructor) && object instanceof constructor) {
		    return constructor.prototype;
		  } return object instanceof $Object ? ObjectPrototype : null;
		};
		return objectGetPrototypeOf;
	}

	var iteratorsCore;
	var hasRequiredIteratorsCore;

	function requireIteratorsCore () {
		if (hasRequiredIteratorsCore) return iteratorsCore;
		hasRequiredIteratorsCore = 1;
		var fails = requireFails();
		var isCallable = requireIsCallable();
		var isObject = requireIsObject();
		var create = requireObjectCreate();
		var getPrototypeOf = requireObjectGetPrototypeOf();
		var defineBuiltIn = requireDefineBuiltIn();
		var wellKnownSymbol = requireWellKnownSymbol();
		var IS_PURE = requireIsPure();

		var ITERATOR = wellKnownSymbol('iterator');
		var BUGGY_SAFARI_ITERATORS = false;

		// `%IteratorPrototype%` object
		// https://tc39.es/ecma262/#sec-%iterator.prototype%-object
		var IteratorPrototype, PrototypeOfArrayIteratorPrototype, arrayIterator;

		/* eslint-disable es/no-array-prototype-keys -- safe */
		if ([].keys) {
		  arrayIterator = [].keys();
		  // Safari 8 has buggy iterators w/o `next`
		  if (!('next' in arrayIterator)) BUGGY_SAFARI_ITERATORS = true;
		  else {
		    PrototypeOfArrayIteratorPrototype = getPrototypeOf(getPrototypeOf(arrayIterator));
		    if (PrototypeOfArrayIteratorPrototype !== Object.prototype) IteratorPrototype = PrototypeOfArrayIteratorPrototype;
		  }
		}

		var NEW_ITERATOR_PROTOTYPE = !isObject(IteratorPrototype) || fails(function () {
		  var test = {};
		  // FF44- legacy iterators case
		  return IteratorPrototype[ITERATOR].call(test) !== test;
		});

		if (NEW_ITERATOR_PROTOTYPE) IteratorPrototype = {};
		else if (IS_PURE) IteratorPrototype = create(IteratorPrototype);

		// `%IteratorPrototype%[@@iterator]()` method
		// https://tc39.es/ecma262/#sec-iterator.prototype-%symbol.iterator%
		if (!isCallable(IteratorPrototype[ITERATOR])) {
		  defineBuiltIn(IteratorPrototype, ITERATOR, function () {
		    return this;
		  });
		}

		iteratorsCore = {
		  IteratorPrototype: IteratorPrototype,
		  BUGGY_SAFARI_ITERATORS: BUGGY_SAFARI_ITERATORS
		};
		return iteratorsCore;
	}

	var iteratorCreateConstructor;
	var hasRequiredIteratorCreateConstructor;

	function requireIteratorCreateConstructor () {
		if (hasRequiredIteratorCreateConstructor) return iteratorCreateConstructor;
		hasRequiredIteratorCreateConstructor = 1;
		var IteratorPrototype = requireIteratorsCore().IteratorPrototype;
		var create = requireObjectCreate();
		var createPropertyDescriptor = requireCreatePropertyDescriptor();
		var makeBuiltIn = requireMakeBuiltIn();
		var setToStringTag = requireSetToStringTag();
		var Iterators = requireIterators();

		var returnThis = function () { return this; };

		iteratorCreateConstructor = function (IteratorConstructor, NAME, next, ENUMERABLE_NEXT, TO_STRING_TAG) {
		  TO_STRING_TAG = TO_STRING_TAG || NAME + ' Iterator';
		  IteratorConstructor.prototype = create(IteratorPrototype, {
		    next: createPropertyDescriptor(+!ENUMERABLE_NEXT, makeBuiltIn(next, 'next'))
		  });
		  setToStringTag(IteratorConstructor, TO_STRING_TAG, false, true);
		  Iterators[TO_STRING_TAG] = returnThis;
		  return IteratorConstructor;
		};
		return iteratorCreateConstructor;
	}

	var iteratorDefine;
	var hasRequiredIteratorDefine;

	function requireIteratorDefine () {
		if (hasRequiredIteratorDefine) return iteratorDefine;
		hasRequiredIteratorDefine = 1;
		var $ = require_export();
		var call = requireFunctionCall();
		var IS_PURE = requireIsPure();
		var FunctionName = requireFunctionName();
		var isCallable = requireIsCallable();
		var createIteratorConstructor = requireIteratorCreateConstructor();
		var getPrototypeOf = requireObjectGetPrototypeOf();
		var setPrototypeOf = requireObjectSetPrototypeOf();
		var setToStringTag = requireSetToStringTag();
		var defineProperty = requireObjectDefineProperty().f;
		var defineBuiltIn = requireDefineBuiltIn();
		var wellKnownSymbol = requireWellKnownSymbol();
		var Iterators = requireIterators();
		var IteratorsCore = requireIteratorsCore();

		var PROPER_FUNCTION_NAME = FunctionName.PROPER;
		var CONFIGURABLE_FUNCTION_NAME = FunctionName.CONFIGURABLE;
		var IteratorPrototype = IteratorsCore.IteratorPrototype;
		var BUGGY_SAFARI_ITERATORS = IteratorsCore.BUGGY_SAFARI_ITERATORS;
		var ITERATOR = wellKnownSymbol('iterator');
		var KEYS = 'keys';
		var VALUES = 'values';
		var ENTRIES = 'entries';

		var returnThis = function () { return this; };

		iteratorDefine = function (Iterable, NAME, IteratorConstructor, next, DEFAULT, IS_SET, FORCED) {
		  createIteratorConstructor(IteratorConstructor, NAME, next);

		  var getIterationMethod = function (KIND) {
		    if (KIND === DEFAULT && defaultIterator) return defaultIterator;
		    if (!BUGGY_SAFARI_ITERATORS && KIND && KIND in IterablePrototype) return IterablePrototype[KIND];

		    switch (KIND) {
		      case KEYS: return function keys() { return new IteratorConstructor(this, KIND); };
		      case VALUES: return function values() { return new IteratorConstructor(this, KIND); };
		      case ENTRIES: return function entries() { return new IteratorConstructor(this, KIND); };
		    }

		    return function () { return new IteratorConstructor(this); };
		  };

		  var TO_STRING_TAG = NAME + ' Iterator';
		  var INCORRECT_VALUES_NAME = false;
		  var IterablePrototype = Iterable.prototype;
		  var nativeIterator = IterablePrototype[ITERATOR]
		    || IterablePrototype['@@iterator']
		    || DEFAULT && IterablePrototype[DEFAULT];
		  var defaultIterator = !BUGGY_SAFARI_ITERATORS && nativeIterator || getIterationMethod(DEFAULT);
		  var anyNativeIterator = NAME === 'Array' ? IterablePrototype.entries || nativeIterator : nativeIterator;
		  var CurrentIteratorPrototype, methods, KEY;

		  // fix native
		  if (anyNativeIterator) {
		    CurrentIteratorPrototype = getPrototypeOf(anyNativeIterator.call(new Iterable()));
		    if (CurrentIteratorPrototype !== Object.prototype && CurrentIteratorPrototype.next) {
		      if (!IS_PURE && getPrototypeOf(CurrentIteratorPrototype) !== IteratorPrototype) {
		        if (setPrototypeOf) {
		          setPrototypeOf(CurrentIteratorPrototype, IteratorPrototype);
		        } else if (!isCallable(CurrentIteratorPrototype[ITERATOR])) {
		          defineBuiltIn(CurrentIteratorPrototype, ITERATOR, returnThis);
		        }
		      }
		      // Set @@toStringTag to native iterators
		      setToStringTag(CurrentIteratorPrototype, TO_STRING_TAG, true, true);
		      if (IS_PURE) Iterators[TO_STRING_TAG] = returnThis;
		    }
		  }

		  // fix Array.prototype.{ values, @@iterator }.name in V8 / FF
		  if (PROPER_FUNCTION_NAME && DEFAULT === VALUES && nativeIterator && nativeIterator.name !== VALUES) {
		    if (!IS_PURE && CONFIGURABLE_FUNCTION_NAME) {
		      try {
		        defineProperty(nativeIterator, 'name', { value: VALUES });
		      } catch (error) { /* empty */ }
		    }
		    if (IS_PURE || nativeIterator.name !== VALUES) {
		      INCORRECT_VALUES_NAME = true;
		      defaultIterator = function values() { return call(nativeIterator, this); };
		    }
		  }

		  // export additional methods
		  if (DEFAULT) {
		    methods = {
		      values: getIterationMethod(VALUES),
		      keys: IS_SET ? defaultIterator : getIterationMethod(KEYS),
		      entries: getIterationMethod(ENTRIES)
		    };
		    if (FORCED) for (KEY in methods) {
		      if (BUGGY_SAFARI_ITERATORS || INCORRECT_VALUES_NAME || !(KEY in IterablePrototype)) {
		        defineBuiltIn(IterablePrototype, KEY, methods[KEY]);
		      }
		    } else $({ target: NAME, proto: true, forced: BUGGY_SAFARI_ITERATORS || INCORRECT_VALUES_NAME }, methods);
		  }

		  // define iterator
		  if ((!IS_PURE || FORCED) && IterablePrototype[ITERATOR] !== defaultIterator) {
		    defineBuiltIn(IterablePrototype, ITERATOR, defaultIterator, { name: DEFAULT });
		  }
		  Iterators[NAME] = defaultIterator;

		  return methods;
		};
		return iteratorDefine;
	}

	var createIterResultObject;
	var hasRequiredCreateIterResultObject;

	function requireCreateIterResultObject () {
		if (hasRequiredCreateIterResultObject) return createIterResultObject;
		hasRequiredCreateIterResultObject = 1;
		// `CreateIterResultObject` abstract operation
		// https://tc39.es/ecma262/#sec-createiterresultobject
		createIterResultObject = function (value, done) {
		  return { value: value, done: done };
		};
		return createIterResultObject;
	}

	var es_array_iterator;
	var hasRequiredEs_array_iterator;

	function requireEs_array_iterator () {
		if (hasRequiredEs_array_iterator) return es_array_iterator;
		hasRequiredEs_array_iterator = 1;
		var toIndexedObject = requireToIndexedObject();
		var lengthOfArrayLike = requireLengthOfArrayLike();
		var addToUnscopables = requireAddToUnscopables();
		var Iterators = requireIterators();
		var InternalStateModule = requireInternalState();
		var defineProperty = requireObjectDefineProperty().f;
		var defineIterator = requireIteratorDefine();
		var createIterResultObject = requireCreateIterResultObject();
		var IS_PURE = requireIsPure();
		var DESCRIPTORS = requireDescriptors();

		var ARRAY_ITERATOR = 'Array Iterator';
		var setInternalState = InternalStateModule.set;
		var getInternalState = InternalStateModule.getterFor(ARRAY_ITERATOR);

		// `Array.prototype.entries` method
		// https://tc39.es/ecma262/#sec-array.prototype.entries
		// `Array.prototype.keys` method
		// https://tc39.es/ecma262/#sec-array.prototype.keys
		// `Array.prototype.values` method
		// https://tc39.es/ecma262/#sec-array.prototype.values
		// `Array.prototype[@@iterator]` method
		// https://tc39.es/ecma262/#sec-array.prototype-%symbol.iterator%
		// `CreateArrayIterator` internal method
		// https://tc39.es/ecma262/#sec-createarrayiterator
		es_array_iterator = defineIterator(Array, 'Array', function (iterated, kind) {
		  setInternalState(this, {
		    type: ARRAY_ITERATOR,
		    target: toIndexedObject(iterated), // target
		    index: 0,                          // next index
		    kind: kind                         // kind
		  });
		// `%ArrayIteratorPrototype%.next` method
		// https://tc39.es/ecma262/#sec-%arrayiteratorprototype%.next
		}, function next() {
		  var state = getInternalState(this);
		  var target = state.target;
		  var index = state.index;
		  if (!target || index >= lengthOfArrayLike(target)) {
		    state.target = null;
		    return createIterResultObject(undefined, true);
		  }
		  state.index = index + 1;
		  switch (state.kind) {
		    case 'keys': return createIterResultObject(index, false);
		    case 'values': return createIterResultObject(target[index], false);
		  } return createIterResultObject([index, target[index]], false);
		}, 'values');

		var values = Iterators.Array;

		// https://tc39.es/ecma262/#sec-array.prototype-%symbol.unscopables%
		addToUnscopables('keys');
		addToUnscopables('values');
		addToUnscopables('entries');

		// V8 ~ Chrome 45- bug
		if (!IS_PURE && DESCRIPTORS && values.name !== 'values') try {
		  defineProperty(values, 'name', { value: 'values' });
		} catch (error) { /* empty */ }
		return es_array_iterator;
	}

	requireEs_array_iterator();

	var es_array_map = {};

	var environmentIsCloudflareOrGas;
	var hasRequiredEnvironmentIsCloudflareOrGas;

	function requireEnvironmentIsCloudflareOrGas () {
		if (hasRequiredEnvironmentIsCloudflareOrGas) return environmentIsCloudflareOrGas;
		hasRequiredEnvironmentIsCloudflareOrGas = 1;
		var ENVIRONMENT = requireEnvironment();

		environmentIsCloudflareOrGas = ENVIRONMENT === 'CLOUDFLARE' || ENVIRONMENT === 'GAS';
		return environmentIsCloudflareOrGas;
	}

	var arrayMethodHasSpeciesSupport;
	var hasRequiredArrayMethodHasSpeciesSupport;

	function requireArrayMethodHasSpeciesSupport () {
		if (hasRequiredArrayMethodHasSpeciesSupport) return arrayMethodHasSpeciesSupport;
		hasRequiredArrayMethodHasSpeciesSupport = 1;
		var fails = requireFails();
		var wellKnownSymbol = requireWellKnownSymbol();
		var IS_CLOUDFLARE_OR_GAS = requireEnvironmentIsCloudflareOrGas();
		var V8_VERSION = requireEnvironmentV8Version();

		var SPECIES = wellKnownSymbol('species');

		arrayMethodHasSpeciesSupport = function (METHOD_NAME) {
		  // We can't use this feature detection in V8 since it causes
		  // deoptimization and serious performance degradation
		  // https://github.com/zloirock/core-js/issues/677
		  return (V8_VERSION ? V8_VERSION >= 51 : IS_CLOUDFLARE_OR_GAS) || !fails(function () {
		    var array = [1];
		    var constructor = array.constructor = {};
		    constructor[SPECIES] = function (length) {
		      // Rhino 1.9.0 - 1.9.2 passes 0 to the species constructor even when slice copies or splice deletes elements.
		      // https://github.com/mozilla/rhino/blob/ae05f8160ee90d23e67e38fb5d4005771a2ace3f/rhino/src/main/java/org/mozilla/javascript/NativeArray.java#L1317-L1335
		      // https://github.com/mozilla/rhino/blob/ae05f8160ee90d23e67e38fb5d4005771a2ace3f/rhino/src/main/java/org/mozilla/javascript/NativeArray.java#L1560
		      // With no arguments, splice also discards the species result.
		      // https://github.com/mozilla/rhino/issues/2589
		      return { foo: METHOD_NAME === 'slice' || METHOD_NAME === 'splice' ? length : 1 };
		    };
		    return array[METHOD_NAME](Boolean).foo !== 1;
		  });
		};
		return arrayMethodHasSpeciesSupport;
	}

	var hasRequiredEs_array_map;

	function requireEs_array_map () {
		if (hasRequiredEs_array_map) return es_array_map;
		hasRequiredEs_array_map = 1;
		var $ = require_export();
		var $map = requireArrayIteration().map;
		var arrayMethodHasSpeciesSupport = requireArrayMethodHasSpeciesSupport();

		var HAS_SPECIES_SUPPORT = arrayMethodHasSpeciesSupport('map');

		// `Array.prototype.map` method
		// https://tc39.es/ecma262/#sec-array.prototype.map
		// with adding support of @@species
		$({ target: 'Array', proto: true, forced: !HAS_SPECIES_SUPPORT }, {
		  map: function map(callbackfn /* , thisArg */) {
		    return $map(this, callbackfn, arguments.length > 1 ? arguments[1] : undefined);
		  }
		});
		return es_array_map;
	}

	requireEs_array_map();

	var es_date_toPrimitive = {};

	var dateToPrimitive;
	var hasRequiredDateToPrimitive;

	function requireDateToPrimitive () {
		if (hasRequiredDateToPrimitive) return dateToPrimitive;
		hasRequiredDateToPrimitive = 1;
		var anObject = requireAnObject();
		var ordinaryToPrimitive = requireOrdinaryToPrimitive();

		var $TypeError = TypeError;

		// `Date.prototype[@@toPrimitive](hint)` method implementation
		// https://tc39.es/ecma262/#sec-date.prototype-%symbol.toprimitive%
		dateToPrimitive = function (hint) {
		  anObject(this);
		  if (hint === 'string' || hint === 'default') hint = 'string';
		  else if (hint !== 'number') throw new $TypeError('Incorrect hint');
		  return ordinaryToPrimitive(this, hint);
		};
		return dateToPrimitive;
	}

	var hasRequiredEs_date_toPrimitive;

	function requireEs_date_toPrimitive () {
		if (hasRequiredEs_date_toPrimitive) return es_date_toPrimitive;
		hasRequiredEs_date_toPrimitive = 1;
		var hasOwn = requireHasOwnProperty();
		var defineBuiltIn = requireDefineBuiltIn();
		var dateToPrimitive = requireDateToPrimitive();
		var wellKnownSymbol = requireWellKnownSymbol();

		var TO_PRIMITIVE = wellKnownSymbol('toPrimitive');
		var DatePrototype = Date.prototype;

		// `Date.prototype[@@toPrimitive]` method
		// https://tc39.es/ecma262/#sec-date.prototype-%symbol.toprimitive%
		if (!hasOwn(DatePrototype, TO_PRIMITIVE)) {
		  defineBuiltIn(DatePrototype, TO_PRIMITIVE, dateToPrimitive, { nonWritable: true });
		}
		return es_date_toPrimitive;
	}

	requireEs_date_toPrimitive();

	var es_object_getPrototypeOf = {};

	var hasRequiredEs_object_getPrototypeOf;

	function requireEs_object_getPrototypeOf () {
		if (hasRequiredEs_object_getPrototypeOf) return es_object_getPrototypeOf;
		hasRequiredEs_object_getPrototypeOf = 1;
		var $ = require_export();
		var fails = requireFails();
		var toObject = requireToObject();
		var nativeGetPrototypeOf = requireObjectGetPrototypeOf();
		var CORRECT_PROTOTYPE_GETTER = requireCorrectPrototypeGetter();

		var FAILS_ON_PRIMITIVES = fails(function () { nativeGetPrototypeOf(1); });

		// `Object.getPrototypeOf` method
		// https://tc39.es/ecma262/#sec-object.getprototypeof
		$({ target: 'Object', stat: true, forced: FAILS_ON_PRIMITIVES, sham: !CORRECT_PROTOTYPE_GETTER }, {
		  getPrototypeOf: function getPrototypeOf(it) {
		    return nativeGetPrototypeOf(toObject(it));
		  }
		});
		return es_object_getPrototypeOf;
	}

	requireEs_object_getPrototypeOf();

	var es_object_proto = {};

	var hasRequiredEs_object_proto;

	function requireEs_object_proto () {
		if (hasRequiredEs_object_proto) return es_object_proto;
		hasRequiredEs_object_proto = 1;
		var DESCRIPTORS = requireDescriptors();
		var defineBuiltInAccessor = requireDefineBuiltInAccessor();
		var isObject = requireIsObject();
		var isPossiblePrototype = requireIsPossiblePrototype();
		var toObject = requireToObject();
		var requireObjectCoercible = requireRequireObjectCoercible();

		// eslint-disable-next-line es/no-object-getprototypeof -- safe
		var getPrototypeOf = Object.getPrototypeOf;
		// eslint-disable-next-line es/no-object-setprototypeof -- safe
		var setPrototypeOf = Object.setPrototypeOf;
		var ObjectPrototype = Object.prototype;
		var PROTO = '__proto__';

		// `Object.prototype.__proto__` accessor
		// https://tc39.es/ecma262/#sec-object.prototype.__proto__
		// Deno 2.9+ patch this accessor, so we can't use `in` for feature detection,
		// and its getter throws under `node --disable-proto=throw`, so it's read inside `try`
		if (DESCRIPTORS && getPrototypeOf && setPrototypeOf) try {
		  if ({}[PROTO] !== ObjectPrototype) defineBuiltInAccessor(ObjectPrototype, PROTO, {
		    configurable: true,
		    get: function __proto__() {
		      return getPrototypeOf(toObject(this));
		    },
		    set: function __proto__(proto) {
		      var O = requireObjectCoercible(this);
		      if (isPossiblePrototype(proto) && isObject(O)) {
		        setPrototypeOf(O, proto);
		      }
		    }
		  });
		} catch (error) { /* empty */ }
		return es_object_proto;
	}

	requireEs_object_proto();

	var es_object_setPrototypeOf = {};

	var hasRequiredEs_object_setPrototypeOf;

	function requireEs_object_setPrototypeOf () {
		if (hasRequiredEs_object_setPrototypeOf) return es_object_setPrototypeOf;
		hasRequiredEs_object_setPrototypeOf = 1;
		var $ = require_export();
		var setPrototypeOf = requireObjectSetPrototypeOf();

		// `Object.setPrototypeOf` method
		// https://tc39.es/ecma262/#sec-object.setprototypeof
		if (setPrototypeOf) $({ target: 'Object', stat: true }, {
		  setPrototypeOf: setPrototypeOf
		});
		return es_object_setPrototypeOf;
	}

	requireEs_object_setPrototypeOf();

	var es_object_toString = {};

	var objectToString;
	var hasRequiredObjectToString;

	function requireObjectToString () {
		if (hasRequiredObjectToString) return objectToString;
		hasRequiredObjectToString = 1;
		var TO_STRING_TAG_SUPPORT = requireToStringTagSupport();
		var classof = requireClassof();

		// `Object.prototype.toString` method implementation
		// https://tc39.es/ecma262/#sec-object.prototype.tostring
		objectToString = TO_STRING_TAG_SUPPORT ? {}.toString : function toString() {
		  return '[object ' + classof(this) + ']';
		};
		return objectToString;
	}

	var hasRequiredEs_object_toString;

	function requireEs_object_toString () {
		if (hasRequiredEs_object_toString) return es_object_toString;
		hasRequiredEs_object_toString = 1;
		var TO_STRING_TAG_SUPPORT = requireToStringTagSupport();
		var defineBuiltIn = requireDefineBuiltIn();
		var toString = requireObjectToString();

		// `Object.prototype.toString` method
		// https://tc39.es/ecma262/#sec-object.prototype.tostring
		if (!TO_STRING_TAG_SUPPORT) {
		  defineBuiltIn(Object.prototype, 'toString', toString, { unsafe: true });
		}
		return es_object_toString;
	}

	requireEs_object_toString();

	var es_reflect_construct = {};

	var functionBind;
	var hasRequiredFunctionBind;

	function requireFunctionBind () {
		if (hasRequiredFunctionBind) return functionBind;
		hasRequiredFunctionBind = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var aCallable = requireACallable();
		var isObject = requireIsObject();
		var hasOwn = requireHasOwnProperty();
		var arraySlice = requireArraySlice();
		var NATIVE_BIND = requireFunctionBindNative();

		var $Function = Function;
		var concat = uncurryThis([].concat);
		var join = uncurryThis([].join);
		var factories = {};

		var construct = function (C, argsLength, args) {
		  if (!hasOwn(factories, argsLength)) {
		    var list = [];
		    var i = 0;
		    for (; i < argsLength; i++) list[i] = 'a[' + i + ']';
		    factories[argsLength] = $Function('C,a', 'return new C(' + join(list, ',') + ')');
		  } return factories[argsLength](C, args);
		};

		// `Function.prototype.bind` method implementation
		// https://tc39.es/ecma262/#sec-function.prototype.bind
		// eslint-disable-next-line es/no-function-prototype-bind -- detection
		functionBind = NATIVE_BIND ? $Function.bind : function bind(that /* , ...args */) {
		  var F = aCallable(this);
		  var Prototype = F.prototype;
		  var partArgs = arraySlice(arguments, 1);
		  var boundFunction = function bound(/* args... */) {
		    var args = concat(partArgs, arraySlice(arguments));
		    return this instanceof boundFunction ? construct(F, args.length, args) : F.apply(that, args);
		  };
		  if (isObject(Prototype)) boundFunction.prototype = Prototype;
		  return boundFunction;
		};
		return functionBind;
	}

	var arrayFromConstructorAndList;
	var hasRequiredArrayFromConstructorAndList;

	function requireArrayFromConstructorAndList () {
		if (hasRequiredArrayFromConstructorAndList) return arrayFromConstructorAndList;
		hasRequiredArrayFromConstructorAndList = 1;
		var lengthOfArrayLike = requireLengthOfArrayLike();

		arrayFromConstructorAndList = function (Constructor, list, $length) {
		  var index = 0;
		  var length = arguments.length > 2 ? $length : lengthOfArrayLike(list);
		  var result = new Constructor(length);
		  while (length > index) result[index] = list[index++];
		  return result;
		};
		return arrayFromConstructorAndList;
	}

	var aConstructor;
	var hasRequiredAConstructor;

	function requireAConstructor () {
		if (hasRequiredAConstructor) return aConstructor;
		hasRequiredAConstructor = 1;
		var isConstructor = requireIsConstructor();
		var tryToString = requireTryToString();

		var $TypeError = TypeError;

		// `Assert: IsConstructor(argument) is true`
		aConstructor = function (argument) {
		  if (isConstructor(argument)) return argument;
		  throw new $TypeError(tryToString(argument) + ' is not a constructor');
		};
		return aConstructor;
	}

	var hasRequiredEs_reflect_construct;

	function requireEs_reflect_construct () {
		if (hasRequiredEs_reflect_construct) return es_reflect_construct;
		hasRequiredEs_reflect_construct = 1;
		var $ = require_export();
		var getBuiltIn = requireGetBuiltIn();
		var apply = requireFunctionApply();
		var bind = requireFunctionBind();
		var arrayFromConstructorAndList = requireArrayFromConstructorAndList();
		var lengthOfArrayLike = requireLengthOfArrayLike();
		var aConstructor = requireAConstructor();
		var anObject = requireAnObject();
		var isObject = requireIsObject();
		var create = requireObjectCreate();
		var fails = requireFails();

		var nativeConstruct = getBuiltIn('Reflect', 'construct');
		var $Array = Array;
		var ObjectPrototype = Object.prototype;
		var push = [].push;

		// `Reflect.construct` method
		// https://tc39.es/ecma262/#sec-reflect.construct
		// MS Edge supports only 2 arguments and argumentsList argument is optional
		// FF Nightly sets third argument as `new.target`, but does not create `this` from it
		// Firefox < 45 ignores `newTarget` for built-in constructors
		// https://bugzilla.mozilla.org/show_bug.cgi?id=1055472
		// `Boolean` is checked only where `Object` fails, like in Rhino 1.9, where `Object` ignores `newTarget`:
		// in V8, the check on a constructor of a primitive wrapper switches its prototype to the slow dictionary mode
		var NEW_TARGET_BUG = fails(function () {
		  var F = function () { /* empty */ };
		  return !(nativeConstruct(function () { /* empty */ }, [], F) instanceof F)
		    || !(nativeConstruct(Object, [], F) instanceof F || nativeConstruct(Boolean, [], F) instanceof F);
		});

		var ARGS_BUG = !fails(function () {
		  nativeConstruct(function () { /* empty */ });
		});

		var FORCED = NEW_TARGET_BUG || ARGS_BUG;

		$({ target: 'Reflect', stat: true, forced: FORCED, sham: FORCED }, {
		  construct: function construct(Target, args /* , newTarget */) {
		    aConstructor(Target);
		    var newTarget = arguments.length < 3 ? Target : aConstructor(arguments[2]);
		    anObject(args);
		    if (ARGS_BUG && !NEW_TARGET_BUG) return nativeConstruct(Target, args, newTarget);
		    var length = lengthOfArrayLike(args);
		    if (Target === newTarget) {
		      // w/o altered newTarget, optimization for 0-4 arguments
		      switch (length) {
		        case 0: return new Target();
		        case 1: return new Target(args[0]);
		        case 2: return new Target(args[0], args[1]);
		        case 3: return new Target(args[0], args[1], args[2]);
		        case 4: return new Target(args[0], args[1], args[2], args[3]);
		      }
		      // w/o altered newTarget, lot of arguments case
		      args = arrayFromConstructorAndList($Array, args, length);
		      var $args = [null];
		      apply(push, $args, args);
		      return new (apply(bind, Target, $args))();
		    }
		    // with altered newTarget, not support built-in constructors
		    args = arrayFromConstructorAndList($Array, args, length);
		    var proto = newTarget.prototype;
		    var instance = create(isObject(proto) ? proto : ObjectPrototype);
		    var result = apply(Target, instance, args);
		    return isObject(result) ? result : instance;
		  }
		});
		return es_reflect_construct;
	}

	requireEs_reflect_construct();

	var es_regexp_toString = {};

	var regexpFlagsDetection;
	var hasRequiredRegexpFlagsDetection;

	function requireRegexpFlagsDetection () {
		if (hasRequiredRegexpFlagsDetection) return regexpFlagsDetection;
		hasRequiredRegexpFlagsDetection = 1;
		var globalThis = requireGlobalThis();
		var fails = requireFails();

		// babel-minify and Closure Compiler transpiles RegExp('.', 'd') -> /./d and it causes SyntaxError
		var RegExp = globalThis.RegExp;

		var FLAGS_GETTER_IS_CORRECT = !fails(function () {
		  var INDICES_SUPPORT = true;
		  try {
		    RegExp('.', 'd');
		  } catch (error) {
		    INDICES_SUPPORT = false;
		  }

		  var O = {};
		  // modern V8 bug
		  var calls = '';
		  var expected = INDICES_SUPPORT ? 'dgimsy' : 'gimsy';

		  var addGetter = function (key, chr) {
		    // eslint-disable-next-line es/no-object-defineproperty -- safe
		    Object.defineProperty(O, key, { get: function () {
		      calls += chr;
		      return true;
		    } });
		  };

		  var pairs = {
		    dotAll: 's',
		    global: 'g',
		    ignoreCase: 'i',
		    multiline: 'm',
		    sticky: 'y'
		  };

		  if (INDICES_SUPPORT) pairs.hasIndices = 'd';

		  for (var key in pairs) addGetter(key, pairs[key]);

		  // eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
		  var result = Object.getOwnPropertyDescriptor(RegExp.prototype, 'flags').get.call(O);

		  return result !== expected || calls !== expected;
		});

		regexpFlagsDetection = { correct: FLAGS_GETTER_IS_CORRECT };
		return regexpFlagsDetection;
	}

	var regexpFlags;
	var hasRequiredRegexpFlags;

	function requireRegexpFlags () {
		if (hasRequiredRegexpFlags) return regexpFlags;
		hasRequiredRegexpFlags = 1;
		var anObject = requireAnObject();

		// `RegExp.prototype.flags` getter implementation
		// https://tc39.es/ecma262/#sec-get-regexp.prototype.flags
		regexpFlags = function () {
		  var that = anObject(this);
		  var result = '';
		  if (that.hasIndices) result += 'd';
		  if (that.global) result += 'g';
		  if (that.ignoreCase) result += 'i';
		  if (that.multiline) result += 'm';
		  if (that.dotAll) result += 's';
		  if (that.unicode) result += 'u';
		  if (that.unicodeSets) result += 'v';
		  if (that.sticky) result += 'y';
		  return result;
		};
		return regexpFlags;
	}

	var regexpGetFlags;
	var hasRequiredRegexpGetFlags;

	function requireRegexpGetFlags () {
		if (hasRequiredRegexpGetFlags) return regexpGetFlags;
		hasRequiredRegexpGetFlags = 1;
		var call = requireFunctionCall();
		var hasOwn = requireHasOwnProperty();
		var isPrototypeOf = requireObjectIsPrototypeOf();
		var regExpFlagsDetection = requireRegexpFlagsDetection();
		var regExpFlagsGetterImplementation = requireRegexpFlags();

		var RegExpPrototype = RegExp.prototype;

		regexpGetFlags = regExpFlagsDetection.correct ? function (it) {
		  return it.flags;
		} : function (it) {
		  return (!regExpFlagsDetection.correct && isPrototypeOf(RegExpPrototype, it) && !hasOwn(it, 'flags'))
		    ? call(regExpFlagsGetterImplementation, it)
		    : it.flags;
		};
		return regexpGetFlags;
	}

	var regexpNativeSource;
	var hasRequiredRegexpNativeSource;

	function requireRegexpNativeSource () {
		if (hasRequiredRegexpNativeSource) return regexpNativeSource;
		hasRequiredRegexpNativeSource = 1;
		var DESCRIPTORS = requireDescriptors();
		var defineProperty = requireObjectDefineProperty().f;
		var fails = requireFails();
		var uncurryThis = requireFunctionUncurryThis();
		var uncurryThisAccessor = requireFunctionUncurryThisAccessor();

		var RegExpPrototype = RegExp.prototype;
		var getSource = uncurryThisAccessor(RegExpPrototype, 'source', 'get');
		var toSource;

		// Rhino accepts an own getter, and its native toSource still reads the current matcher after compile.
		if (!getSource && DESCRIPTORS && !fails(function () {
		  var re = /a/;
		  defineProperty(re, 'source', { configurable: true, get: function () { return 'b'; } });
		  // eslint-disable-next-line es/no-nonstandard-regexp-prototype-properties -- Rhino's native matcher
		  toSource = uncurryThis(RegExpPrototype.toSource);
		  return re.source !== 'b' || toSource(re) !== '/a/';
		})) {
		  var slice = uncurryThis(''.slice);
		  var lastIndexOf = uncurryThis(''.lastIndexOf);
		  getSource = function (re) {
		    var literal = toSource(re);
		    return slice(literal, 1, lastIndexOf(literal, '/'));
		  };
		}

		regexpNativeSource = getSource;
		return regexpNativeSource;
	}

	var regexpHasMatcher;
	var hasRequiredRegexpHasMatcher;

	function requireRegexpHasMatcher () {
		if (hasRequiredRegexpHasMatcher) return regexpHasMatcher;
		hasRequiredRegexpHasMatcher = 1;
		var call = requireFunctionCall();
		var isObject = requireIsObject();
		var getNativeSource = requireRegexpNativeSource();
		var shared = requireShared();

		var RegExpPrototype = RegExp.prototype;

		var legacyMatcher = function (method) {
		  var STOP = { toString: function () { throw STOP; } };
		  var check = function (it) {
		    try {
		      call(method, it, STOP);
		    } catch (error) {
		      if (error === STOP) return true;
		    }
		  };
		  var re = /./g;
		  re.lastIndex = 1;
		  // Old V8 compile converts the input on a non-RegExp. PhantomJS and Safari < 10 exec resets lastIndex on error.
		  if (method && !check({}) && check(re) && re.lastIndex === 1) return check;
		};

		var check = getNativeSource || legacyMatcher(shared('native-regexp-exec', RegExpPrototype.exec))
		  // eslint-disable-next-line es/no-regexp-prototype-compile -- fallback for legacy exec
		  || legacyMatcher(RegExpPrototype.compile);

		regexpHasMatcher = check && function (it) {
		  if (isObject(it) && it !== RegExpPrototype) try {
		    return check(it) !== undefined;
		  } catch (error) { /* incompatible receiver */ }
		  return false;
		};
		return regexpHasMatcher;
	}

	var regexpEscapePattern;
	var hasRequiredRegexpEscapePattern;

	function requireRegexpEscapePattern () {
		if (hasRequiredRegexpEscapePattern) return regexpEscapePattern;
		hasRequiredRegexpEscapePattern = 1;
		var uncurryThis = requireFunctionUncurryThis();

		var charAt = uncurryThis(''.charAt);

		// EscapeRegExpPattern, optionally replacing dots outside character classes with `dot` for the dotAll polyfill.
		regexpEscapePattern = function (pattern, dot) {
		  var result = '';
		  var brackets = false;
		  for (var i = 0; i < pattern.length; i++) {
		    var chr = charAt(pattern, i);
		    var escaped = chr === '\\';
		    if (escaped) chr = charAt(pattern, ++i);
		    switch (chr) {
		      case '\n': result += '\\n'; continue;
		      case '\r': result += '\\r'; continue;
		      case '\u2028': result += '\\u2028'; continue;
		      case '\u2029': result += '\\u2029'; continue;
		    }
		    if (escaped) result += '\\';
		    else if (chr === '[') brackets = true;
		    else if (chr === ']') brackets = false;
		    else if (!brackets && chr === '/') chr = '\\/';
		    else if (!brackets && dot && chr === '.') chr = dot;
		    result += chr;
		  } return result || '(?:)';
		};
		return regexpEscapePattern;
	}

	var regexpUnsupportedNcg;
	var hasRequiredRegexpUnsupportedNcg;

	function requireRegexpUnsupportedNcg () {
		if (hasRequiredRegexpUnsupportedNcg) return regexpUnsupportedNcg;
		hasRequiredRegexpUnsupportedNcg = 1;
		var fails = requireFails();
		var globalThis = requireGlobalThis();

		// babel-minify and Closure Compiler transpiles RegExp('(?<a>b)', 'g') -> /(?<a>b)/g and it causes SyntaxError
		var $RegExp = globalThis.RegExp;

		regexpUnsupportedNcg = fails(function () {
		  var re = $RegExp('(?<a>b)', 'g');
		  return re.exec('b').groups.a !== 'b' ||
		    'b'.replace(re, '$<a>c') !== 'bc';
		});
		return regexpUnsupportedNcg;
	}

	var regexpUnsupportedSource;
	var hasRequiredRegexpUnsupportedSource;

	function requireRegexpUnsupportedSource () {
		if (hasRequiredRegexpUnsupportedSource) return regexpUnsupportedSource;
		hasRequiredRegexpUnsupportedSource = 1;
		var globalThis = requireGlobalThis();

		// A bare RegExp alias can be inlined back to RegExp(...), which Closure Compiler
		// and babel-minify can turn into a literal with an already escaped source.
		var $RegExp = globalThis.RegExp;

		// Some engines escape a line terminator only when it does not follow a backslash.
		var source = $RegExp('/\n\r\u2028\u2029\\\n').source;
		regexpUnsupportedSource = source.charAt(0) === '/' || /[\n\r\u2028\u2029]/.test(source);
		return regexpUnsupportedSource;
	}

	var hasRequiredEs_regexp_toString;

	function requireEs_regexp_toString () {
		if (hasRequiredEs_regexp_toString) return es_regexp_toString;
		hasRequiredEs_regexp_toString = 1;
		var DESCRIPTORS = requireDescriptors();
		var PROPER_FUNCTION_NAME = requireFunctionName().PROPER;
		var defineBuiltIn = requireDefineBuiltIn();
		var anObject = requireAnObject();
		var $toString = requireToString();
		var fails = requireFails();
		var getRegExpFlags = requireRegexpGetFlags();
		var hasRegExpMatcher = requireRegexpHasMatcher();
		var escapeRegExpPattern = requireRegexpEscapePattern();
		var getInternalState = requireInternalState().get;
		var defineProperty = requireObjectDefineProperty().f;
		var getOwnPropertyDescriptor = requireObjectGetOwnPropertyDescriptor().f;
		var UNSUPPORTED_NCG = requireRegexpUnsupportedNcg();
		var UNSUPPORTED_SOURCE = requireRegexpUnsupportedSource();

		var TO_STRING = 'toString';
		var RegExpPrototype = RegExp.prototype;
		var nativeToString = RegExpPrototype[TO_STRING];

		var NOT_GENERIC = fails(function () { return nativeToString.call({ source: 'a', flags: 'b' }) !== '/a/b'; });
		// FF44- RegExp#toString has a wrong name
		var INCORRECT_NAME = PROPER_FUNCTION_NAME && nativeToString.name !== TO_STRING;
		// IE8- cannot report the attributes of a RegExp's own source.
		var LEGACY_READ_ONLY_SOURCE = !DESCRIPTORS && fails(function () {
		  var re = /a/;
		  re.source = 'b';
		  return re.source !== 'b';
		});
		var hasReadOnlySource = function (re) {
		  if (!DESCRIPTORS) return LEGACY_READ_ONLY_SOURCE;
		  var own = getOwnPropertyDescriptor(re, 'source');
		  return own && !own.configurable && own.writable === false;
		};
		var READ_ONLY_SOURCE = (UNSUPPORTED_NCG || UNSUPPORTED_SOURCE) && hasReadOnlySource(new RegExp());
		// V8 5.0 (Chrome 50, NodeJS 6.0 - 6.4) skips public `source` and `flags` on RegExp instances
		var IGNORES_REGEXP_PROPERTIES = DESCRIPTORS && !NOT_GENERIC && fails(function () {
		  var re = /a/;
		  if (hasReadOnlySource(re)) return false;
		  defineProperty(re, 'source', { value: 'b' });
		  defineProperty(re, 'flags', { value: 'i' });
		  return nativeToString.call(re) !== '/b/i';
		});

		// `RegExp.prototype.toString` method
		// https://tc39.es/ecma262/#sec-regexp.prototype.tostring
		if (NOT_GENERIC || INCORRECT_NAME || READ_ONLY_SOURCE || IGNORES_REGEXP_PROPERTIES) {
		  defineBuiltIn(RegExpPrototype, TO_STRING, function toString() {
		    var R = anObject(this);
		    var raw = READ_ONLY_SOURCE && getInternalState(R).rawSource;
		    var pattern = raw && hasReadOnlySource(R) ? escapeRegExpPattern(raw) : $toString(R.source);
		    if (READ_ONLY_SOURCE && !raw && hasRegExpMatcher) {
		      var escaped = escapeRegExpPattern(pattern);
		      if (escaped !== pattern && hasRegExpMatcher(R) && hasReadOnlySource(R)) pattern = escaped;
		    }
		    var flags = $toString(getRegExpFlags(R));
		    return '/' + pattern + '/' + flags;
		  }, { unsafe: true });
		}
		return es_regexp_toString;
	}

	requireEs_regexp_toString();

	var es_string_iterator = {};

	var stringMultibyte;
	var hasRequiredStringMultibyte;

	function requireStringMultibyte () {
		if (hasRequiredStringMultibyte) return stringMultibyte;
		hasRequiredStringMultibyte = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var toIntegerOrInfinity = requireToIntegerOrInfinity();
		var toString = requireToString();
		var requireObjectCoercible = requireRequireObjectCoercible();

		var charAt = uncurryThis(''.charAt);
		var charCodeAt = uncurryThis(''.charCodeAt);
		var stringSlice = uncurryThis(''.slice);

		var createMethod = function (CONVERT_TO_STRING) {
		  return function ($this, pos) {
		    var S = toString(requireObjectCoercible($this));
		    var position = toIntegerOrInfinity(pos);
		    var size = S.length;
		    var first, second;
		    if (position < 0 || position >= size) return CONVERT_TO_STRING ? '' : undefined;
		    first = charCodeAt(S, position);
		    return first < 0xD800 || first > 0xDBFF || position + 1 === size
		      || (second = charCodeAt(S, position + 1)) < 0xDC00 || second > 0xDFFF
		        ? CONVERT_TO_STRING
		          ? charAt(S, position)
		          : first
		        : CONVERT_TO_STRING
		          ? stringSlice(S, position, position + 2)
		          : (first - 0xD800 << 10) + (second - 0xDC00) + 0x10000;
		  };
		};

		stringMultibyte = {
		  // `String.prototype.codePointAt` method
		  // https://tc39.es/ecma262/#sec-string.prototype.codepointat
		  codeAt: createMethod(false),
		  // `String.prototype.at` method
		  // https://github.com/mathiasbynens/String.prototype.at
		  charAt: createMethod(true)
		};
		return stringMultibyte;
	}

	var hasRequiredEs_string_iterator;

	function requireEs_string_iterator () {
		if (hasRequiredEs_string_iterator) return es_string_iterator;
		hasRequiredEs_string_iterator = 1;
		var charAt = requireStringMultibyte().charAt;
		var toString = requireToString();
		var requireObjectCoercible = requireRequireObjectCoercible();
		var InternalStateModule = requireInternalState();
		var defineIterator = requireIteratorDefine();
		var createIterResultObject = requireCreateIterResultObject();

		var STRING_ITERATOR = 'String Iterator';
		var setInternalState = InternalStateModule.set;
		var getInternalState = InternalStateModule.getterFor(STRING_ITERATOR);

		// `String.prototype[@@iterator]` method
		// https://tc39.es/ecma262/#sec-string.prototype-%symbol.iterator%
		defineIterator(String, 'String', function (iterated) {
		  setInternalState(this, {
		    type: STRING_ITERATOR,
		    string: toString(requireObjectCoercible(iterated)),
		    index: 0
		  });
		// `%StringIteratorPrototype%.next` method
		// https://tc39.es/ecma262/#sec-%stringiteratorprototype%.next
		}, function next() {
		  var state = getInternalState(this);
		  var string = state.string;
		  var index = state.index;
		  var point;
		  if (index >= string.length) {
		    // don't keep the source string in memory
		    state.string = '';
		    return createIterResultObject(undefined, true);
		  }
		  point = charAt(string, index);
		  state.index += point.length;
		  return createIterResultObject(point, false);
		});
		return es_string_iterator;
	}

	requireEs_string_iterator();

	var web_domCollections_iterator = {};

	var domIterables;
	var hasRequiredDomIterables;

	function requireDomIterables () {
		if (hasRequiredDomIterables) return domIterables;
		hasRequiredDomIterables = 1;
		// iterable DOM collections
		// flag - `iterable` interface - 'entries', 'keys', 'values', 'forEach' methods
		domIterables = {
		  AudioTrackList: 0,
		  CSSRuleList: 0,
		  CSSStyleDeclaration: 0,
		  CSSValueList: 0,
		  ClientRectList: 0,
		  DOMRectList: 0,
		  DOMStringList: 0,
		  DOMTokenList: 1,
		  DataTransferItemList: 0,
		  FileList: 0,
		  HTMLAllCollection: 0,
		  HTMLCollection: 0,
		  HTMLFormElement: 0,
		  HTMLSelectElement: 0,
		  MediaList: 0,
		  MimeTypeArray: 0,
		  NamedNodeMap: 0,
		  NodeList: 1,
		  PaintRequestList: 0,
		  Plugin: 0,
		  PluginArray: 0,
		  SVGLengthList: 0,
		  SVGNumberList: 0,
		  SVGPathSegList: 0,
		  SVGPointList: 0,
		  SVGStringList: 0,
		  SVGTransformList: 0,
		  SourceBufferList: 0,
		  StyleSheetList: 0,
		  TextTrackCueList: 0,
		  TextTrackList: 0,
		  TouchList: 0,
		  VideoTrackList: 0
		};
		return domIterables;
	}

	var domTokenListPrototype;
	var hasRequiredDomTokenListPrototype;

	function requireDomTokenListPrototype () {
		if (hasRequiredDomTokenListPrototype) return domTokenListPrototype;
		hasRequiredDomTokenListPrototype = 1;
		// in old WebKit versions, `element.classList` is not an instance of global `DOMTokenList`
		var documentCreateElement = requireDocumentCreateElement();

		var classList = documentCreateElement('span').classList;
		var DOMTokenListPrototype = classList && classList.constructor && classList.constructor.prototype;

		domTokenListPrototype = DOMTokenListPrototype === Object.prototype ? undefined : DOMTokenListPrototype;
		return domTokenListPrototype;
	}

	var hasRequiredWeb_domCollections_iterator;

	function requireWeb_domCollections_iterator () {
		if (hasRequiredWeb_domCollections_iterator) return web_domCollections_iterator;
		hasRequiredWeb_domCollections_iterator = 1;
		var globalThis = requireGlobalThis();
		var DOMIterables = requireDomIterables();
		var DOMTokenListPrototype = requireDomTokenListPrototype();
		var ArrayIteratorMethods = requireEs_array_iterator();
		var createNonEnumerableProperty = requireCreateNonEnumerableProperty();
		var setToStringTag = requireSetToStringTag();
		var wellKnownSymbol = requireWellKnownSymbol();

		var ITERATOR = wellKnownSymbol('iterator');
		var ArrayValues = ArrayIteratorMethods.values;

		var handlePrototype = function (CollectionPrototype, COLLECTION_NAME) {
		  if (CollectionPrototype) {
		    // some Chrome versions have non-configurable methods on DOMTokenList
		    if (CollectionPrototype[ITERATOR] !== ArrayValues) try {
		      createNonEnumerableProperty(CollectionPrototype, ITERATOR, ArrayValues);
		    } catch (error) {
		      CollectionPrototype[ITERATOR] = ArrayValues;
		    }
		    setToStringTag(CollectionPrototype, COLLECTION_NAME, true);
		    if (DOMIterables[COLLECTION_NAME]) for (var METHOD_NAME in ArrayIteratorMethods) {
		      // some Chrome versions have non-configurable methods on DOMTokenList
		      if (CollectionPrototype[METHOD_NAME] !== ArrayIteratorMethods[METHOD_NAME]) try {
		        createNonEnumerableProperty(CollectionPrototype, METHOD_NAME, ArrayIteratorMethods[METHOD_NAME]);
		      } catch (error) {
		        CollectionPrototype[METHOD_NAME] = ArrayIteratorMethods[METHOD_NAME];
		      }
		    }
		  }
		};

		for (var COLLECTION_NAME in DOMIterables) {
		  handlePrototype(globalThis[COLLECTION_NAME] && globalThis[COLLECTION_NAME].prototype, COLLECTION_NAME);
		}

		handlePrototype(DOMTokenListPrototype, 'DOMTokenList');
		return web_domCollections_iterator;
	}

	requireWeb_domCollections_iterator();

	/*
	ie10 不支持 location.origin，以下是hack方法
	*/

	if (!window.location.origin) {
	  window.location.origin = window.location.protocol + "//" + window.location.hostname + (window.location.port ? ':' + window.location.port : '');
	}

	var es_array_concat = {};

	var doesNotExceedSafeInteger;
	var hasRequiredDoesNotExceedSafeInteger;

	function requireDoesNotExceedSafeInteger () {
		if (hasRequiredDoesNotExceedSafeInteger) return doesNotExceedSafeInteger;
		hasRequiredDoesNotExceedSafeInteger = 1;
		var $TypeError = TypeError;
		var MAX_SAFE_INTEGER = 0x1FFFFFFFFFFFFF; // 2 ** 53 - 1 == 9007199254740991

		doesNotExceedSafeInteger = function (it) {
		  if (it > MAX_SAFE_INTEGER) throw new $TypeError('Maximum allowed index exceeded');
		  return it;
		};
		return doesNotExceedSafeInteger;
	}

	var arraySetLength;
	var hasRequiredArraySetLength;

	function requireArraySetLength () {
		if (hasRequiredArraySetLength) return arraySetLength;
		hasRequiredArraySetLength = 1;
		var DESCRIPTORS = requireDescriptors();
		var isArray = requireIsArray();

		var $TypeError = TypeError;
		// eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
		var getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;

		// Safari < 13 does not throw an error in this case
		var SILENT_ON_NON_WRITABLE_LENGTH_SET = DESCRIPTORS && !function () {
		  // makes no sense without proper strict mode support
		  if (this !== undefined) return true;
		  try {
		    // eslint-disable-next-line es/no-object-defineproperty -- safe
		    Object.defineProperty([], 'length', { writable: false }).length = 1;
		  } catch (error) {
		    return error instanceof TypeError;
		  }
		}();

		arraySetLength = SILENT_ON_NON_WRITABLE_LENGTH_SET ? function (O, length) {
		  if (isArray(O) && !getOwnPropertyDescriptor(O, 'length').writable) {
		    throw new $TypeError('Cannot set read only .length');
		  } return O.length = length;
		} : function (O, length) {
		  return O.length = length;
		};
		return arraySetLength;
	}

	var arrayMethodSetsPositiveLength;
	var hasRequiredArrayMethodSetsPositiveLength;

	function requireArrayMethodSetsPositiveLength () {
		if (hasRequiredArrayMethodSetsPositiveLength) return arrayMethodSetsPositiveLength;
		hasRequiredArrayMethodSetsPositiveLength = 1;
		var apply = requireFunctionApply();
		var setPrototypeOf = requireObjectSetPrototypeOf();
		var wellKnownSymbol = requireWellKnownSymbol();

		var SPECIES = wellKnownSymbol('species');

		// whether a native array method gives the species constructor a count and its result a `length` that are +0 or
		// positive, not -0 and not skipped. The receiver has an element: some V8 versions keep -0 only while elements follow
		// the start. It gets `constructor` through its prototype when possible: an own one would reset the V8 species
		// protector, while IE <= 10 has no `setPrototypeOf`.
		arrayMethodSetsPositiveLength = function (method, args) {
		  var count;
		  var Constructor = function () { /* empty */ };
		  Constructor[SPECIES] = function (length) {
		    count = length;
		    return {};
		  };
		  var array = [1];
		  if (setPrototypeOf) setPrototypeOf(array, { constructor: Constructor });
		  else array.constructor = Constructor;
		  var result = apply(method, array, args);
		  return 1 / count > 0 && 1 / result.length > 0;
		};
		return arrayMethodSetsPositiveLength;
	}

	var hasRequiredEs_array_concat;

	function requireEs_array_concat () {
		if (hasRequiredEs_array_concat) return es_array_concat;
		hasRequiredEs_array_concat = 1;
		var $ = require_export();
		var apply = requireFunctionApply();
		var hasIndex = requireArrayHasIndex();
		var fails = requireFails();
		var hasOwn = requireHasOwnProperty();
		var isArray = requireIsArray();
		var isObject = requireIsObject();
		var toObject = requireToObject();
		var lengthOfArrayLike = requireLengthOfArrayLike();
		var getPrototypeOf = requireObjectGetPrototypeOf();
		var doesNotExceedSafeInteger = requireDoesNotExceedSafeInteger();
		var createProperty = requireCreateProperty();
		var setArrayLength = requireArraySetLength();
		var arraySpeciesCreate = requireArraySpeciesCreate();
		var arrayMethodHasSpeciesSupport = requireArrayMethodHasSpeciesSupport();
		var arrayMethodSetsPositiveLength = requireArrayMethodSetsPositiveLength();
		var wellKnownSymbol = requireWellKnownSymbol();
		var IS_CLOUDFLARE_OR_GAS = requireEnvironmentIsCloudflareOrGas();
		var V8_VERSION = requireEnvironmentV8Version();

		var IS_CONCAT_SPREADABLE = wellKnownSymbol('isConcatSpreadable');
		var ArrayPrototype = Array.prototype;
		var nativeConcat = ArrayPrototype.concat;

		// We can't use this feature detection in V8 since it causes
		// deoptimization and serious performance degradation
		// https://github.com/zloirock/core-js/issues/679
		var IS_CONCAT_SPREADABLE_SUPPORT = (V8_VERSION ? V8_VERSION >= 51 : IS_CLOUDFLARE_OR_GAS) || !fails(function () {
		  var array = [];
		  array[IS_CONCAT_SPREADABLE] = false;
		  return array.concat()[0] !== array;
		});

		var isConcatSpreadable = function (O) {
		  if (!isObject(O)) return false;
		  var spreadable = O[IS_CONCAT_SPREADABLE];
		  return spreadable !== undefined ? !!spreadable : isArray(O);
		};

		var FORCED = !IS_CONCAT_SPREADABLE_SUPPORT || !arrayMethodHasSpeciesSupport('concat');

		// V8 5.1 - 6.1 skip writing the `length` of a result made by a species other than `Array`, so an array subclass loses
		// trailing holes
		// https://github.com/v8/v8/commit/fafc3d5e6a4f950cb9bc5005cd76be3050255fa6
		var SKIPS_SPECIES_LENGTH = !FORCED && !arrayMethodSetsPositiveLength(nativeConcat, []);

		// `Array.prototype.concat` method
		// https://tc39.es/ecma262/#sec-array.prototype.concat
		// with adding support of @@isConcatSpreadable and @@species
		$({ target: 'Array', proto: true, arity: 1, forced: FORCED || SKIPS_SPECIES_LENGTH }, {
		  // eslint-disable-next-line no-unused-vars -- required for `.length`
		  concat: function concat(arg) {
		    // only an array with another prototype or an own `constructor` gets another species, unless `Array.prototype` or
		    // `Array` is changed; the check calls no `constructor` getter, a proxy sees its traps
		    if (SKIPS_SPECIES_LENGTH && !(isArray(this) && (getPrototypeOf(this) !== ArrayPrototype || hasOwn(this, 'constructor')))) {
		      return apply(nativeConcat, this, arguments);
		    }
		    var O = toObject(this);
		    var A = arraySpeciesCreate(O, 0);
		    var n = 0;
		    var i, k, length, len, E;
		    for (i = -1, length = arguments.length; i < length; i++) {
		      E = i === -1 ? O : arguments[i];
		      if (isConcatSpreadable(E)) {
		        len = lengthOfArrayLike(E);
		        doesNotExceedSafeInteger(n + len);
		        for (k = 0; k < len; k++, n++) if (hasIndex(E, k)) createProperty(A, n, E[k]);
		      } else {
		        doesNotExceedSafeInteger(n + 1);
		        createProperty(A, n++, E);
		      }
		    }
		    setArrayLength(A, n);
		    return A;
		  }
		});
		return es_array_concat;
	}

	requireEs_array_concat();

	var es_array_filter = {};

	var hasRequiredEs_array_filter;

	function requireEs_array_filter () {
		if (hasRequiredEs_array_filter) return es_array_filter;
		hasRequiredEs_array_filter = 1;
		var $ = require_export();
		var $filter = requireArrayIteration().filter;
		var arrayMethodHasSpeciesSupport = requireArrayMethodHasSpeciesSupport();

		var HAS_SPECIES_SUPPORT = arrayMethodHasSpeciesSupport('filter');

		// `Array.prototype.filter` method
		// https://tc39.es/ecma262/#sec-array.prototype.filter
		// with adding support of @@species
		$({ target: 'Array', proto: true, forced: !HAS_SPECIES_SUPPORT }, {
		  filter: function filter(callbackfn /* , thisArg */) {
		    return $filter(this, callbackfn, arguments.length > 1 ? arguments[1] : undefined);
		  }
		});
		return es_array_filter;
	}

	requireEs_array_filter();

	var es_array_includes = {};

	var hasRequiredEs_array_includes;

	function requireEs_array_includes () {
		if (hasRequiredEs_array_includes) return es_array_includes;
		hasRequiredEs_array_includes = 1;
		var $ = require_export();
		var $includes = requireArrayIncludes().includes;
		var fails = requireFails();
		var addToUnscopables = requireAddToUnscopables();

		var FORCED = fails(function () {
		  // FF99-101 bug
		  // eslint-disable-next-line no-useless-call -- keep SWC from rewriting `Array(1)` to `[,]`, which hides the Firefox bug
		  return !Array.call(null, 1).includes()
		    // Safari 26.4- bug
		    // eslint-disable-next-line no-sparse-arrays, es/no-array-prototype-includes -- detection
		    || [, 1].includes(undefined, 1)
		    // Third-party shims (e.g. `array-includes`) convert `fromIndex` on an empty array
		    // eslint-disable-next-line no-throw-literal, es/no-array-prototype-includes, unicorn/no-unnecessary-boolean-comparison -- expect false
		    || [].includes(0, { valueOf: function () { throw 1; } }) !== false;
		});

		// `Array.prototype.includes` method
		// https://tc39.es/ecma262/#sec-array.prototype.includes
		$({ target: 'Array', proto: true, forced: FORCED }, {
		  includes: function includes(el /* , fromIndex = 0 */) {
		    return $includes(this, el, arguments.length > 1 ? arguments[1] : undefined);
		  }
		});

		// https://tc39.es/ecma262/#sec-array.prototype-%symbol.unscopables%
		addToUnscopables('includes');
		return es_array_includes;
	}

	requireEs_array_includes();

	var es_array_join = {};

	var arrayMethodIsStrict;
	var hasRequiredArrayMethodIsStrict;

	function requireArrayMethodIsStrict () {
		if (hasRequiredArrayMethodIsStrict) return arrayMethodIsStrict;
		hasRequiredArrayMethodIsStrict = 1;
		var fails = requireFails();

		arrayMethodIsStrict = function (METHOD_NAME, argument) {
		  var method = [][METHOD_NAME];
		  return !!method && fails(function () {
		    // eslint-disable-next-line no-useless-call -- required for testing
		    method.call(null, argument || function () { return 1; }, 1);
		  });
		};
		return arrayMethodIsStrict;
	}

	var hasRequiredEs_array_join;

	function requireEs_array_join () {
		if (hasRequiredEs_array_join) return es_array_join;
		hasRequiredEs_array_join = 1;
		var $ = require_export();
		var uncurryThis = requireFunctionUncurryThis();
		var IndexedObject = requireIndexedObject();
		var toIndexedObject = requireToIndexedObject();
		var arrayMethodIsStrict = requireArrayMethodIsStrict();

		var nativeJoin = uncurryThis([].join);

		var ES3_STRINGS = IndexedObject !== Object;
		var FORCED = ES3_STRINGS || !arrayMethodIsStrict('join', ',');

		// `Array.prototype.join` method
		// https://tc39.es/ecma262/#sec-array.prototype.join
		$({ target: 'Array', proto: true, forced: FORCED }, {
		  join: function join(separator) {
		    return nativeJoin(toIndexedObject(this), separator === undefined ? ',' : separator);
		  }
		});
		return es_array_join;
	}

	requireEs_array_join();

	var es_array_push = {};

	var hasRequiredEs_array_push;

	function requireEs_array_push () {
		if (hasRequiredEs_array_push) return es_array_push;
		hasRequiredEs_array_push = 1;
		var $ = require_export();
		var toObject = requireToObject();
		var lengthOfArrayLike = requireLengthOfArrayLike();
		var setArrayLength = requireArraySetLength();
		var doesNotExceedSafeInteger = requireDoesNotExceedSafeInteger();
		var fails = requireFails();

		// V8 ~ Chrome < 48, FF < 55, IE and Rhino 1.7.13
		var INCORRECT_TO_LENGTH = fails(function () {
		  return [].push.call({ length: 0x100000000 }, 1) !== 4294967297;
		});

		// V8 <= 121, Safari 14.1 - 15.x and Rhino; FF < 23 throws InternalError
		// https://issues.chromium.org/issues/42202623
		// https://github.com/mozilla/rhino/issues/2591
		var properErrorOnNonWritableLength = function () {
		  try {
		    // eslint-disable-next-line es/no-object-defineproperty -- safe
		    Object.defineProperty([], 'length', { writable: false }).push();
		  } catch (error) {
		    return error instanceof TypeError;
		  }
		};

		var FORCED = INCORRECT_TO_LENGTH || !properErrorOnNonWritableLength();

		// `Array.prototype.push` method
		// https://tc39.es/ecma262/#sec-array.prototype.push
		$({ target: 'Array', proto: true, arity: 1, forced: FORCED }, {
		  // eslint-disable-next-line no-unused-vars -- required for `.length`
		  push: function push(item) {
		    var O = toObject(this);
		    var len = lengthOfArrayLike(O);
		    var argCount = arguments.length;
		    doesNotExceedSafeInteger(len + argCount);
		    for (var i = 0; i < argCount; i++) {
		      O[len] = arguments[i];
		      len++;
		    }
		    setArrayLength(O, len);
		    return len;
		  }
		});
		return es_array_push;
	}

	requireEs_array_push();

	var es_iterator_constructor = {};

	var anInstance;
	var hasRequiredAnInstance;

	function requireAnInstance () {
		if (hasRequiredAnInstance) return anInstance;
		hasRequiredAnInstance = 1;
		var isPrototypeOf = requireObjectIsPrototypeOf();

		var $TypeError = TypeError;

		anInstance = function (it, Prototype) {
		  if (isPrototypeOf(Prototype, it)) return it;
		  throw new $TypeError('Incorrect invocation');
		};
		return anInstance;
	}

	var hasRequiredEs_iterator_constructor;

	function requireEs_iterator_constructor () {
		if (hasRequiredEs_iterator_constructor) return es_iterator_constructor;
		hasRequiredEs_iterator_constructor = 1;
		var $ = require_export();
		var globalThis = requireGlobalThis();
		var anInstance = requireAnInstance();
		var anObject = requireAnObject();
		var isCallable = requireIsCallable();
		var getPrototypeOf = requireObjectGetPrototypeOf();
		var defineBuiltInAccessor = requireDefineBuiltInAccessor();
		var getOwnPropertyDescriptor = requireObjectGetOwnPropertyDescriptor().f;
		var createProperty = requireCreateProperty();
		var fails = requireFails();
		var hasOwn = requireHasOwnProperty();
		var wellKnownSymbol = requireWellKnownSymbol();
		var IteratorPrototype = requireIteratorsCore().IteratorPrototype;
		var DESCRIPTORS = requireDescriptors();
		var IS_PURE = requireIsPure();

		var CONSTRUCTOR = 'constructor';
		var ITERATOR = 'Iterator';
		var TO_STRING_TAG = wellKnownSymbol('toStringTag');

		var $TypeError = TypeError;
		var NativeIterator = globalThis[ITERATOR];

		// FF56- have non-standard global helper `Iterator`
		var FORCED = IS_PURE
		  || !isCallable(NativeIterator)
		  || NativeIterator.prototype !== IteratorPrototype
		  // FF44- non-standard `Iterator` passes previous tests
		  || !fails(function () { NativeIterator({}); });

		var IteratorConstructor = function Iterator() {
		  anInstance(this, IteratorPrototype);
		  if (getPrototypeOf(this) === IteratorPrototype) throw new $TypeError('Abstract class Iterator not directly constructable');
		};

		var defineIteratorPrototypeAccessor = function (key, value) {
		  if (DESCRIPTORS) {
		    defineBuiltInAccessor(IteratorPrototype, key, {
		      configurable: true,
		      get: function () {
		        return value;
		      },
		      set: function (replacement) {
		        anObject(this);
		        if (this === IteratorPrototype) throw new $TypeError("You can't redefine this property");
		        if (hasOwn(this, key)) this[key] = replacement;
		        else createProperty(this, key, replacement);
		      }
		    });
		  } else IteratorPrototype[key] = value;
		};

		// the first V8 iterator helpers (Chrome 117-118) have data properties instead of the accessors
		var HAS_ACCESSORS = (getOwnPropertyDescriptor(IteratorPrototype, TO_STRING_TAG) || {}).get;

		if (!HAS_ACCESSORS) defineIteratorPrototypeAccessor(TO_STRING_TAG, ITERATOR);

		if (FORCED || !HAS_ACCESSORS || !hasOwn(IteratorPrototype, CONSTRUCTOR) || IteratorPrototype[CONSTRUCTOR] === Object) {
		  defineIteratorPrototypeAccessor(CONSTRUCTOR, FORCED ? IteratorConstructor : NativeIterator);
		}

		IteratorConstructor.prototype = IteratorPrototype;

		// `Iterator` constructor
		// https://tc39.es/ecma262/#sec-iterator
		$({ global: true, constructor: true, forced: FORCED }, {
		  Iterator: IteratorConstructor
		});
		return es_iterator_constructor;
	}

	requireEs_iterator_constructor();

	var es_iterator_filter = {};

	var getIteratorDirect;
	var hasRequiredGetIteratorDirect;

	function requireGetIteratorDirect () {
		if (hasRequiredGetIteratorDirect) return getIteratorDirect;
		hasRequiredGetIteratorDirect = 1;
		// `GetIteratorDirect(obj)` abstract operation
		// https://tc39.es/ecma262/#sec-getiteratordirect
		getIteratorDirect = function (obj) {
		  return {
		    iterator: obj,
		    next: obj.next,
		    done: false
		  };
		};
		return getIteratorDirect;
	}

	var defineBuiltIns;
	var hasRequiredDefineBuiltIns;

	function requireDefineBuiltIns () {
		if (hasRequiredDefineBuiltIns) return defineBuiltIns;
		hasRequiredDefineBuiltIns = 1;
		var defineBuiltIn = requireDefineBuiltIn();

		defineBuiltIns = function (target, src, options) {
		  for (var key in src) defineBuiltIn(target, key, src[key], options);
		  return target;
		};
		return defineBuiltIns;
	}

	var iteratorClose;
	var hasRequiredIteratorClose;

	function requireIteratorClose () {
		if (hasRequiredIteratorClose) return iteratorClose;
		hasRequiredIteratorClose = 1;
		var call = requireFunctionCall();
		var anObject = requireAnObject();
		var getMethod = requireGetMethod();

		iteratorClose = function (iterator, kind, value) {
		  var innerResult, innerError;
		  anObject(iterator);
		  try {
		    innerResult = getMethod(iterator, 'return');
		    if (innerResult === undefined) {
		      if (kind === 'throw') throw value;
		      return value;
		    }
		    innerResult = call(innerResult, iterator);
		  } catch (error) {
		    innerError = true;
		    innerResult = error;
		  }
		  if (kind === 'throw') throw value;
		  if (innerError) throw innerResult;
		  anObject(innerResult);
		  return value;
		};
		return iteratorClose;
	}

	var iteratorCloseAll;
	var hasRequiredIteratorCloseAll;

	function requireIteratorCloseAll () {
		if (hasRequiredIteratorCloseAll) return iteratorCloseAll;
		hasRequiredIteratorCloseAll = 1;
		var iteratorClose = requireIteratorClose();

		iteratorCloseAll = function (iters, kind, value) {
		  for (var i = iters.length - 1; i >= 0; i--) {
		    if (iters[i] === undefined) continue;
		    try {
		      value = iteratorClose(iters[i].iterator, kind, value);
		    } catch (error) {
		      kind = 'throw';
		      value = error;
		    }
		  }
		  if (kind === 'throw') throw value;
		  return value;
		};
		return iteratorCloseAll;
	}

	var iteratorCleanupState;
	var hasRequiredIteratorCleanupState;

	function requireIteratorCleanupState () {
		if (hasRequiredIteratorCleanupState) return iteratorCleanupState;
		hasRequiredIteratorCleanupState = 1;
		// release references held by exhausted / closed iterator helpers to allow GC of the source chain
		iteratorCleanupState = function (state) {
		  state.iterator = state.next = state.nextHandler = state.mapper = state.predicate = state.inner =
		    state.iterables = state.iters = state.openIters = state.padding = state.finishResults = state.buffer = null;
		};
		return iteratorCleanupState;
	}

	var iteratorCreateProxy;
	var hasRequiredIteratorCreateProxy;

	function requireIteratorCreateProxy () {
		if (hasRequiredIteratorCreateProxy) return iteratorCreateProxy;
		hasRequiredIteratorCreateProxy = 1;
		var call = requireFunctionCall();
		var create = requireObjectCreate();
		var defineBuiltIns = requireDefineBuiltIns();
		var setToStringTag = requireSetToStringTag();
		var InternalStateModule = requireInternalState();
		var getMethod = requireGetMethod();
		var IteratorPrototype = requireIteratorsCore().IteratorPrototype;
		var createIterResultObject = requireCreateIterResultObject();
		var iteratorClose = requireIteratorClose();
		var iteratorCloseAll = requireIteratorCloseAll();
		var cleanupState = requireIteratorCleanupState();

		var $TypeError = TypeError;
		var ITERATOR_HELPER = 'IteratorHelper';
		var WRAP_FOR_VALID_ITERATOR = 'WrapForValidIterator';
		var NORMAL = 'normal';
		var THROW = 'throw';
		var GENERATOR_IS_RUNNING = 'Generator is already running';
		var setInternalState = InternalStateModule.set;

		var createIteratorProxyPrototype = function (IS_ITERATOR) {
		  var getInternalState = InternalStateModule.getterFor(IS_ITERATOR ? WRAP_FOR_VALID_ITERATOR : ITERATOR_HELPER);

		  return defineBuiltIns(create(IteratorPrototype), {
		    next: function next() {
		      var state = getInternalState(this);
		      // for simplification:
		      //   for `%WrapForValidIteratorPrototype%.next` or with `state.returnHandlerResult` our `nextHandler` returns `IterResultObject`
		      //   for `%IteratorHelperPrototype%.next` - just a value
		      if (IS_ITERATOR) return state.nextHandler();
		      if (state.running) throw new $TypeError(GENERATOR_IS_RUNNING);
		      if (state.done) return createIterResultObject(undefined, true);
		      state.running = state.started = true;
		      try {
		        var result = state.nextHandler();
		        if (state.done) cleanupState(state);
		        return state.returnHandlerResult ? result : createIterResultObject(result, state.done);
		      } catch (error) {
		        state.done = true;
		        cleanupState(state);
		        throw error;
		      } finally {
		        state.running = false;
		      }
		    },
		    'return': function () {
		      var state = getInternalState(this);
		      if (!IS_ITERATOR && state.running) throw new $TypeError(GENERATOR_IS_RUNNING);
		      var iterator = state.iterator;
		      var inner = state.inner;
		      var openIters = state.openIters;
		      var done = state.done;
		      state.done = true;
		      if (IS_ITERATOR) {
		        var returnMethod = getMethod(iterator, 'return');
		        return returnMethod !== undefined ? call(returnMethod, iterator) : createIterResultObject(undefined, true);
		      }
		      cleanupState(state);
		      if (done) return createIterResultObject(undefined, true);
		      // closing a started helper resumes it, so it can't be re-entered meanwhile
		      state.running = !!state.started;
		      try {
		        if (inner) try {
		          iteratorClose(inner.iterator, NORMAL);
		        } catch (error) {
		          return iteratorClose(iterator, THROW, error);
		        }
		        if (openIters) try {
		          iteratorCloseAll(openIters, NORMAL);
		        } catch (error) {
		          if (iterator) return iteratorClose(iterator, THROW, error);
		          throw error;
		        }
		        if (iterator) iteratorClose(iterator, NORMAL);
		      } finally {
		        state.running = false;
		      }
		      return createIterResultObject(undefined, true);
		    }
		  });
		};

		var WrapForValidIteratorPrototype = createIteratorProxyPrototype(true);
		var IteratorHelperPrototype = createIteratorProxyPrototype(false);

		setToStringTag(IteratorHelperPrototype, 'Iterator Helper', true);

		iteratorCreateProxy = function (nextHandler, IS_ITERATOR, RETURN_HANDLER_RESULT) {
		  var IteratorProxy = function Iterator(record, state) {
		    if (state) {
		      state.iterator = record.iterator;
		      state.next = record.next;
		    } else state = record;
		    state.type = IS_ITERATOR ? WRAP_FOR_VALID_ITERATOR : ITERATOR_HELPER;
		    state.returnHandlerResult = !!RETURN_HANDLER_RESULT;
		    state.nextHandler = nextHandler;
		    state.counter = 0;
		    state.done = false;
		    setInternalState(this, state);
		  };

		  IteratorProxy.prototype = IS_ITERATOR ? WrapForValidIteratorPrototype : IteratorHelperPrototype;

		  return IteratorProxy;
		};
		return iteratorCreateProxy;
	}

	var callWithSafeIterationClosing;
	var hasRequiredCallWithSafeIterationClosing;

	function requireCallWithSafeIterationClosing () {
		if (hasRequiredCallWithSafeIterationClosing) return callWithSafeIterationClosing;
		hasRequiredCallWithSafeIterationClosing = 1;
		var anObject = requireAnObject();
		var iteratorClose = requireIteratorClose();

		// call something on iterator step with safe closing on error
		callWithSafeIterationClosing = function (iterator, fn, value, ENTRIES) {
		  try {
		    return ENTRIES ? fn(anObject(value)[0], value[1]) : fn(value);
		  } catch (error) {
		    iteratorClose(iterator, 'throw', error);
		  }
		};
		return callWithSafeIterationClosing;
	}

	var iteratorHelperThrowsOnInvalidIterator;
	var hasRequiredIteratorHelperThrowsOnInvalidIterator;

	function requireIteratorHelperThrowsOnInvalidIterator () {
		if (hasRequiredIteratorHelperThrowsOnInvalidIterator) return iteratorHelperThrowsOnInvalidIterator;
		hasRequiredIteratorHelperThrowsOnInvalidIterator = 1;
		// Should throw an error on invalid iterator
		// https://issues.chromium.org/issues/336839115
		iteratorHelperThrowsOnInvalidIterator = function (methodName, argument) {
		  // eslint-disable-next-line es/no-iterator -- required for testing
		  var method = typeof Iterator == 'function' && Iterator.prototype[methodName];
		  if (method) try {
		    method.call({ next: null }, argument).next();
		  } catch (error) {
		    return true;
		  }
		};
		return iteratorHelperThrowsOnInvalidIterator;
	}

	var iteratorHelperWithoutClosingOnEarlyError;
	var hasRequiredIteratorHelperWithoutClosingOnEarlyError;

	function requireIteratorHelperWithoutClosingOnEarlyError () {
		if (hasRequiredIteratorHelperWithoutClosingOnEarlyError) return iteratorHelperWithoutClosingOnEarlyError;
		hasRequiredIteratorHelperWithoutClosingOnEarlyError = 1;
		var globalThis = requireGlobalThis();

		// https://github.com/tc39/ecma262/pull/3467
		iteratorHelperWithoutClosingOnEarlyError = function (METHOD_NAME, ExpectedError) {
		  var Iterator = globalThis.Iterator;
		  var IteratorPrototype = Iterator && Iterator.prototype;
		  var method = IteratorPrototype && IteratorPrototype[METHOD_NAME];

		  var CLOSED = false;

		  if (method) try {
		    method.call({
		      next: function () { return { done: true }; },
		      'return': function () { CLOSED = true; }
		    }, -1);
		  } catch (error) {
		    // https://bugs.webkit.org/show_bug.cgi?id=291195
		    if (!(error instanceof ExpectedError)) CLOSED = false;
		  }

		  if (!CLOSED) return method;
		};
		return iteratorHelperWithoutClosingOnEarlyError;
	}

	var hasRequiredEs_iterator_filter;

	function requireEs_iterator_filter () {
		if (hasRequiredEs_iterator_filter) return es_iterator_filter;
		hasRequiredEs_iterator_filter = 1;
		var $ = require_export();
		var call = requireFunctionCall();
		var aCallable = requireACallable();
		var anObject = requireAnObject();
		var getIteratorDirect = requireGetIteratorDirect();
		var createIteratorProxy = requireIteratorCreateProxy();
		var callWithSafeIterationClosing = requireCallWithSafeIterationClosing();
		var IS_PURE = requireIsPure();
		var iteratorClose = requireIteratorClose();
		var iteratorHelperThrowsOnInvalidIterator = requireIteratorHelperThrowsOnInvalidIterator();
		var iteratorHelperWithoutClosingOnEarlyError = requireIteratorHelperWithoutClosingOnEarlyError();

		var FILTER_WITHOUT_THROWING_ON_INVALID_ITERATOR = !IS_PURE && !iteratorHelperThrowsOnInvalidIterator('filter', function () { /* empty */ });
		var filterWithoutClosingOnEarlyError = !IS_PURE && !FILTER_WITHOUT_THROWING_ON_INVALID_ITERATOR
		  && iteratorHelperWithoutClosingOnEarlyError('filter', TypeError);

		var FORCED = IS_PURE || FILTER_WITHOUT_THROWING_ON_INVALID_ITERATOR || filterWithoutClosingOnEarlyError;

		var IteratorProxy = createIteratorProxy(function () {
		  var iterator = this.iterator;
		  var predicate = this.predicate;
		  var next = this.next;
		  var result, done, value;
		  while (true) {
		    result = anObject(call(next, iterator));
		    done = this.done = !!result.done;
		    if (done) return;
		    value = result.value;
		    if (callWithSafeIterationClosing(iterator, predicate, [value, this.counter++], true)) return value;
		  }
		});

		// `Iterator.prototype.filter` method
		// https://tc39.es/ecma262/#sec-iterator.prototype.filter
		$({ target: 'Iterator', proto: true, real: true, forced: FORCED }, {
		  filter: function filter(predicate) {
		    anObject(this);
		    try {
		      aCallable(predicate);
		    } catch (error) {
		      iteratorClose(this, 'throw', error);
		    }

		    if (filterWithoutClosingOnEarlyError) return call(filterWithoutClosingOnEarlyError, this, predicate);

		    return new IteratorProxy(getIteratorDirect(this), {
		      predicate: predicate
		    });
		  }
		});
		return es_iterator_filter;
	}

	requireEs_iterator_filter();

	var es_iterator_forEach = {};

	var isArrayIteratorMethod;
	var hasRequiredIsArrayIteratorMethod;

	function requireIsArrayIteratorMethod () {
		if (hasRequiredIsArrayIteratorMethod) return isArrayIteratorMethod;
		hasRequiredIsArrayIteratorMethod = 1;
		var wellKnownSymbol = requireWellKnownSymbol();
		var Iterators = requireIterators();

		var ITERATOR = wellKnownSymbol('iterator');
		var ArrayPrototype = Array.prototype;

		// check on default Array iterator
		isArrayIteratorMethod = function (it) {
		  return it !== undefined && (Iterators.Array === it || ArrayPrototype[ITERATOR] === it);
		};
		return isArrayIteratorMethod;
	}

	var getIteratorMethodInternal;
	var hasRequiredGetIteratorMethodInternal;

	function requireGetIteratorMethodInternal () {
		if (hasRequiredGetIteratorMethodInternal) return getIteratorMethodInternal;
		hasRequiredGetIteratorMethodInternal = 1;
		var classof = requireClassofRaw();
		var isNullOrUndefined = requireIsNullOrUndefined();
		var getMethod = requireGetMethod();
		var wellKnownSymbol = requireWellKnownSymbol();
		var USE_SYMBOL_AS_UID = requireUseSymbolAsUid();

		var ITERATOR = wellKnownSymbol('iterator');
		var ArrayPrototype = Array.prototype;

		getIteratorMethodInternal = function (it) {
		  if (!isNullOrUndefined(it)) {
		    var method = getMethod(it, ITERATOR);
		    if (method !== undefined) return method;
		    // the string key replaces the symbol only in engines without native symbols
		    if (!USE_SYMBOL_AS_UID) method = getMethod(it, '@@iterator');
		    return method !== undefined ? method : (classof(it) === 'Arguments' ? ArrayPrototype[ITERATOR] : undefined);
		  }
		};
		return getIteratorMethodInternal;
	}

	var getIteratorInternal;
	var hasRequiredGetIteratorInternal;

	function requireGetIteratorInternal () {
		if (hasRequiredGetIteratorInternal) return getIteratorInternal;
		hasRequiredGetIteratorInternal = 1;
		var call = requireFunctionCall();
		var isCallable = requireIsCallable();
		var anObject = requireAnObject();
		var tryToString = requireTryToString();
		var getIteratorMethod = requireGetIteratorMethodInternal();

		var $TypeError = TypeError;

		getIteratorInternal = function (argument, usingIterator) {
		  var iteratorMethod = arguments.length < 2 ? getIteratorMethod(argument) : usingIterator;
		  if (isCallable(iteratorMethod)) return anObject(call(iteratorMethod, argument));
		  throw new $TypeError(tryToString(argument) + ' is not iterable');
		};
		return getIteratorInternal;
	}

	var iterate;
	var hasRequiredIterate;

	function requireIterate () {
		if (hasRequiredIterate) return iterate;
		hasRequiredIterate = 1;
		var bind = requireFunctionBindContext();
		var call = requireFunctionCall();
		var anObject = requireAnObject();
		var tryToString = requireTryToString();
		var isArrayIteratorMethod = requireIsArrayIteratorMethod();
		var lengthOfArrayLike = requireLengthOfArrayLike();
		var isPrototypeOf = requireObjectIsPrototypeOf();
		var getIterator = requireGetIteratorInternal();
		var getIteratorMethod = requireGetIteratorMethodInternal();
		var iteratorClose = requireIteratorClose();

		var $TypeError = TypeError;

		var Result = function (stopped, result) {
		  this.stopped = stopped;
		  this.result = result;
		};

		var ResultPrototype = Result.prototype;

		iterate = function (iterable, unboundFunction, options) {
		  var that = options && options.that;
		  var AS_ENTRIES = !!(options && options.AS_ENTRIES);
		  var IS_RECORD = !!(options && options.IS_RECORD);
		  var IS_ITERATOR = !!(options && options.IS_ITERATOR);
		  var INTERRUPTED = !!(options && options.INTERRUPTED);
		  var fn = bind(unboundFunction, that);
		  var iterator, iterFn, index, result, next, step;

		  var stop = function (condition) {
		    var $iterator = iterator;
		    iterator = undefined;
		    if ($iterator) iteratorClose($iterator, 'normal');
		    return new Result(true, condition);
		  };

		  var callFn = function (value) {
		    if (AS_ENTRIES) {
		      anObject(value);
		      return INTERRUPTED ? fn(value[0], value[1], stop) : fn(value[0], value[1]);
		    } return INTERRUPTED ? fn(value, stop) : fn(value);
		  };

		  if (IS_RECORD) {
		    iterator = iterable.iterator;
		  } else if (IS_ITERATOR) {
		    iterator = iterable;
		  } else {
		    iterFn = getIteratorMethod(iterable);
		    if (iterFn === undefined) throw new $TypeError(tryToString(iterable) + ' is not iterable');
		    // optimisation for array iterators
		    if (isArrayIteratorMethod(iterFn)) {
		      for (index = 0; lengthOfArrayLike(iterable) > index; index++) {
		        result = callFn(iterable[index]);
		        if (result && isPrototypeOf(ResultPrototype, result)) return result;
		      } return new Result(false);
		    }
		    iterator = getIterator(iterable, iterFn);
		  }

		  next = IS_RECORD ? iterable.next : iterator.next;
		  while (!(step = anObject(call(next, iterator))).done) {
		    // `IteratorValue` errors should propagate without closing the iterator
		    var value = step.value;
		    try {
		      result = callFn(value);
		    } catch (error) {
		      if (iterator) iteratorClose(iterator, 'throw', error);
		      else throw error;
		    }
		    if (typeof result == 'object' && result && isPrototypeOf(ResultPrototype, result)) return result;
		  } return new Result(false);
		};
		return iterate;
	}

	var hasRequiredEs_iterator_forEach;

	function requireEs_iterator_forEach () {
		if (hasRequiredEs_iterator_forEach) return es_iterator_forEach;
		hasRequiredEs_iterator_forEach = 1;
		var $ = require_export();
		var call = requireFunctionCall();
		var iterate = requireIterate();
		var aCallable = requireACallable();
		var anObject = requireAnObject();
		var getIteratorDirect = requireGetIteratorDirect();
		var iteratorClose = requireIteratorClose();
		var iteratorHelperWithoutClosingOnEarlyError = requireIteratorHelperWithoutClosingOnEarlyError();

		var forEachWithoutClosingOnEarlyError = iteratorHelperWithoutClosingOnEarlyError('forEach', TypeError);

		// `Iterator.prototype.forEach` method
		// https://tc39.es/ecma262/#sec-iterator.prototype.foreach
		$({ target: 'Iterator', proto: true, real: true, forced: forEachWithoutClosingOnEarlyError }, {
		  forEach: function forEach(fn) {
		    anObject(this);
		    try {
		      aCallable(fn);
		    } catch (error) {
		      iteratorClose(this, 'throw', error);
		    }

		    if (forEachWithoutClosingOnEarlyError) return call(forEachWithoutClosingOnEarlyError, this, fn);

		    var record = getIteratorDirect(this);
		    var counter = 0;
		    iterate(record, function (value) {
		      fn(value, counter++);
		    }, { IS_RECORD: true });
		  }
		});
		return es_iterator_forEach;
	}

	requireEs_iterator_forEach();

	var es_iterator_map = {};

	var hasRequiredEs_iterator_map;

	function requireEs_iterator_map () {
		if (hasRequiredEs_iterator_map) return es_iterator_map;
		hasRequiredEs_iterator_map = 1;
		var $ = require_export();
		var call = requireFunctionCall();
		var aCallable = requireACallable();
		var anObject = requireAnObject();
		var getIteratorDirect = requireGetIteratorDirect();
		var createIteratorProxy = requireIteratorCreateProxy();
		var callWithSafeIterationClosing = requireCallWithSafeIterationClosing();
		var iteratorClose = requireIteratorClose();
		var iteratorHelperThrowsOnInvalidIterator = requireIteratorHelperThrowsOnInvalidIterator();
		var iteratorHelperWithoutClosingOnEarlyError = requireIteratorHelperWithoutClosingOnEarlyError();
		var IS_PURE = requireIsPure();

		var MAP_WITHOUT_THROWING_ON_INVALID_ITERATOR = !IS_PURE && !iteratorHelperThrowsOnInvalidIterator('map', function () { /* empty */ });
		var mapWithoutClosingOnEarlyError = !IS_PURE && !MAP_WITHOUT_THROWING_ON_INVALID_ITERATOR
		  && iteratorHelperWithoutClosingOnEarlyError('map', TypeError);

		var FORCED = IS_PURE || MAP_WITHOUT_THROWING_ON_INVALID_ITERATOR || mapWithoutClosingOnEarlyError;

		var IteratorProxy = createIteratorProxy(function () {
		  var iterator = this.iterator;
		  var result = anObject(call(this.next, iterator));
		  var done = this.done = !!result.done;
		  if (!done) return callWithSafeIterationClosing(iterator, this.mapper, [result.value, this.counter++], true);
		});

		// `Iterator.prototype.map` method
		// https://tc39.es/ecma262/#sec-iterator.prototype.map
		$({ target: 'Iterator', proto: true, real: true, forced: FORCED }, {
		  map: function map(mapper) {
		    anObject(this);
		    try {
		      aCallable(mapper);
		    } catch (error) {
		      iteratorClose(this, 'throw', error);
		    }

		    if (mapWithoutClosingOnEarlyError) return call(mapWithoutClosingOnEarlyError, this, mapper);

		    return new IteratorProxy(getIteratorDirect(this), {
		      mapper: mapper
		    });
		  }
		});
		return es_iterator_map;
	}

	requireEs_iterator_map();

	var es_object_getOwnPropertyDescriptor = {};

	var hasRequiredEs_object_getOwnPropertyDescriptor;

	function requireEs_object_getOwnPropertyDescriptor () {
		if (hasRequiredEs_object_getOwnPropertyDescriptor) return es_object_getOwnPropertyDescriptor;
		hasRequiredEs_object_getOwnPropertyDescriptor = 1;
		var $ = require_export();
		var fails = requireFails();
		var toIndexedObject = requireToIndexedObject();
		var toPropertyKey = requireToPropertyKey();
		var nativeGetOwnPropertyDescriptor = requireObjectGetOwnPropertyDescriptor().f;
		var DESCRIPTORS = requireDescriptors();

		var FORCED = !DESCRIPTORS || fails(function () {
		  nativeGetOwnPropertyDescriptor(1);
		  // Rhino 1.7.13-1.9.3 misses dense array indices when the key needs conversion.
		  // https://github.com/mozilla/rhino/issues/2600
		  return !nativeGetOwnPropertyDescriptor([1], [0]);
		});

		// `Object.getOwnPropertyDescriptor` method
		// https://tc39.es/ecma262/#sec-object.getownpropertydescriptor
		$({ target: 'Object', stat: true, forced: FORCED, sham: !DESCRIPTORS }, {
		  getOwnPropertyDescriptor: function getOwnPropertyDescriptor(it, key) {
		    return nativeGetOwnPropertyDescriptor(toIndexedObject(it), toPropertyKey(key));
		  }
		});
		return es_object_getOwnPropertyDescriptor;
	}

	requireEs_object_getOwnPropertyDescriptor();

	var es_object_getOwnPropertyDescriptors = {};

	var hasRequiredEs_object_getOwnPropertyDescriptors;

	function requireEs_object_getOwnPropertyDescriptors () {
		if (hasRequiredEs_object_getOwnPropertyDescriptors) return es_object_getOwnPropertyDescriptors;
		hasRequiredEs_object_getOwnPropertyDescriptors = 1;
		var $ = require_export();
		var DESCRIPTORS = requireDescriptors();
		var ownKeys = requireOwnKeys();
		var toIndexedObject = requireToIndexedObject();
		var getOwnPropertyDescriptorModule = requireObjectGetOwnPropertyDescriptor();
		var createProperty = requireCreateProperty();

		// `Object.getOwnPropertyDescriptors` method
		// https://tc39.es/ecma262/#sec-object.getownpropertydescriptors
		$({ target: 'Object', stat: true, sham: !DESCRIPTORS }, {
		  getOwnPropertyDescriptors: function getOwnPropertyDescriptors(object) {
		    var O = toIndexedObject(object);
		    var getOwnPropertyDescriptor = getOwnPropertyDescriptorModule.f;
		    var keys = ownKeys(O);
		    var result = {};
		    var index = 0;
		    var key, descriptor;
		    while (keys.length > index) {
		      descriptor = getOwnPropertyDescriptor(O, key = keys[index++]);
		      if (descriptor !== undefined) createProperty(result, key, descriptor);
		    }
		    return result;
		  }
		});
		return es_object_getOwnPropertyDescriptors;
	}

	requireEs_object_getOwnPropertyDescriptors();

	var es_object_keys = {};

	var hasRequiredEs_object_keys;

	function requireEs_object_keys () {
		if (hasRequiredEs_object_keys) return es_object_keys;
		hasRequiredEs_object_keys = 1;
		var $ = require_export();
		var DESCRIPTORS = requireDescriptors();
		var toObject = requireToObject();
		var nativeKeys = requireObjectKeys();
		var fails = requireFails();

		var FAILS_ON_PRIMITIVES = fails(function () { nativeKeys(1); });

		// `Object.keys` method
		// https://tc39.es/ecma262/#sec-object.keys
		// Without descriptors, force our wrapper so a pre-existing `Object.keys` does not expose this copy's enumerable hidden keys.
		$({ target: 'Object', stat: true, forced: !DESCRIPTORS || FAILS_ON_PRIMITIVES }, {
		  keys: function keys(it) {
		    return nativeKeys(toObject(it));
		  }
		});
		return es_object_keys;
	}

	requireEs_object_keys();

	var es_string_includes = {};

	var isRegexp;
	var hasRequiredIsRegexp;

	function requireIsRegexp () {
		if (hasRequiredIsRegexp) return isRegexp;
		hasRequiredIsRegexp = 1;
		var isObject = requireIsObject();
		var classof = requireClassofRaw();
		var wellKnownSymbol = requireWellKnownSymbol();

		var MATCH = wellKnownSymbol('match');

		// `IsRegExp` abstract operation
		// https://tc39.es/ecma262/#sec-isregexp
		isRegexp = function (it) {
		  var isRegExp;
		  return isObject(it) && ((isRegExp = it[MATCH]) !== undefined ? !!isRegExp : classof(it) === 'RegExp');
		};
		return isRegexp;
	}

	var notARegexp;
	var hasRequiredNotARegexp;

	function requireNotARegexp () {
		if (hasRequiredNotARegexp) return notARegexp;
		hasRequiredNotARegexp = 1;
		var isRegExp = requireIsRegexp();

		var $TypeError = TypeError;

		notARegexp = function (it) {
		  if (isRegExp(it)) {
		    throw new $TypeError("The method doesn't accept regular expressions");
		  } return it;
		};
		return notARegexp;
	}

	var correctIsRegexpLogic;
	var hasRequiredCorrectIsRegexpLogic;

	function requireCorrectIsRegexpLogic () {
		if (hasRequiredCorrectIsRegexpLogic) return correctIsRegexpLogic;
		hasRequiredCorrectIsRegexpLogic = 1;
		var wellKnownSymbol = requireWellKnownSymbol();

		var MATCH = wellKnownSymbol('match');

		correctIsRegexpLogic = function (METHOD_NAME) {
		  var regexp = /./;
		  var object = {};
		  try {
		    '/./'[METHOD_NAME](regexp);
		    return false;
		  } catch (error1) { /* empty */ }
		  try {
		    regexp[MATCH] = false;
		    if (!'/./'[METHOD_NAME](regexp)) return false;
		    // Rhino <= 1.9.3 ignores `Symbol.match` on ordinary objects.
		    object[MATCH] = true;
		  } catch (error2) {
		    return false;
		  }
		  try {
		    '/./'[METHOD_NAME](object);
		    return false;
		  } catch (error3) {
		    return true;
		  }
		};
		return correctIsRegexpLogic;
	}

	var hasRequiredEs_string_includes;

	function requireEs_string_includes () {
		if (hasRequiredEs_string_includes) return es_string_includes;
		hasRequiredEs_string_includes = 1;
		var $ = require_export();
		var uncurryThis = requireFunctionUncurryThis();
		var notARegExp = requireNotARegexp();
		var requireObjectCoercible = requireRequireObjectCoercible();
		var toString = requireToString();
		var correctIsRegExpLogic = requireCorrectIsRegexpLogic();

		var stringIndexOf = uncurryThis(''.indexOf);

		// `String.prototype.includes` method
		// https://tc39.es/ecma262/#sec-string.prototype.includes
		$({ target: 'String', proto: true, forced: !correctIsRegExpLogic('includes') }, {
		  includes: function includes(searchString /* , position = 0 */) {
		    return !!~stringIndexOf(
		      toString(requireObjectCoercible(this)),
		      toString(notARegExp(searchString)),
		      arguments.length > 1 ? arguments[1] : undefined
		    );
		  }
		});
		return es_string_includes;
	}

	requireEs_string_includes();

	var web_domCollections_forEach = {};

	var arrayForEach;
	var hasRequiredArrayForEach;

	function requireArrayForEach () {
		if (hasRequiredArrayForEach) return arrayForEach;
		hasRequiredArrayForEach = 1;
		var $forEach = requireArrayIteration().forEach;
		var arrayMethodIsStrict = requireArrayMethodIsStrict();

		var STRICT_METHOD = arrayMethodIsStrict('forEach');

		// `Array.prototype.forEach` method implementation
		// https://tc39.es/ecma262/#sec-array.prototype.foreach
		arrayForEach = !STRICT_METHOD ? function forEach(callbackfn /* , thisArg */) {
		  return $forEach(this, callbackfn, arguments.length > 1 ? arguments[1] : undefined);
		// eslint-disable-next-line es/no-array-prototype-foreach -- safe
		} : [].forEach;
		return arrayForEach;
	}

	var hasRequiredWeb_domCollections_forEach;

	function requireWeb_domCollections_forEach () {
		if (hasRequiredWeb_domCollections_forEach) return web_domCollections_forEach;
		hasRequiredWeb_domCollections_forEach = 1;
		var globalThis = requireGlobalThis();
		var DOMIterables = requireDomIterables();
		var DOMTokenListPrototype = requireDomTokenListPrototype();
		var forEach = requireArrayForEach();
		var createNonEnumerableProperty = requireCreateNonEnumerableProperty();

		var handlePrototype = function (CollectionPrototype) {
		  // some Chrome versions have non-configurable methods on DOMTokenList
		  if (CollectionPrototype && CollectionPrototype.forEach !== forEach) try {
		    createNonEnumerableProperty(CollectionPrototype, 'forEach', forEach);
		  } catch (error) {
		    CollectionPrototype.forEach = forEach;
		  }
		};

		for (var COLLECTION_NAME in DOMIterables) {
		  if (DOMIterables[COLLECTION_NAME]) {
		    handlePrototype(globalThis[COLLECTION_NAME] && globalThis[COLLECTION_NAME].prototype);
		  }
		}

		handlePrototype(DOMTokenListPrototype);
		return web_domCollections_forEach;
	}

	requireWeb_domCollections_forEach();

	var es_array_indexOf = {};

	var hasRequiredEs_array_indexOf;

	function requireEs_array_indexOf () {
		if (hasRequiredEs_array_indexOf) return es_array_indexOf;
		hasRequiredEs_array_indexOf = 1;
		/* eslint-disable es/no-array-prototype-indexof -- required for testing */
		var $ = require_export();
		var uncurryThis = requireFunctionUncurryThisClause();
		var isArray = requireIsArray();
		var $indexOf = requireArrayIncludes().indexOf;
		var arrayMethodIsStrict = requireArrayMethodIsStrict();
		var fails = requireFails();

		var nativeIndexOf = uncurryThis([].indexOf);

		var NEGATIVE_ZERO = !!nativeIndexOf && 1 / nativeIndexOf([1], 1, -0) < 0;
		var STRICT_METHOD = !!nativeIndexOf && arrayMethodIsStrict('indexOf');
		// Safari < 14, PhantomJS, Hermes < 0.9, Rhino and MuJS convert `fromIndex` even if the array is empty
		// https://bugs.webkit.org/show_bug.cgi?id=213715
		var CONVERTS_FROM_INDEX_OF_EMPTY = STRICT_METHOD && fails(function () {
		  // eslint-disable-next-line no-throw-literal -- required for testing
		  nativeIndexOf([], 0, { valueOf: function () { throw 1; } });
		});
		// V8 < 4.8, FF < 50, IE, Edge < 15, Safari < 14, Rhino < 1.8 and MuJS do not apply 53-bit `ToLength` to array-likes;
		// index `0` stops a `ToUint32` loop on the first iteration instead of scanning 2 ** 32 elements
		// https://bugs.webkit.org/show_bug.cgi?id=211205
		var INCORRECT_TO_LENGTH = STRICT_METHOD && fails(function () {
		  return nativeIndexOf({ 0: 0, length: -1 }, 0) !== -1
		    || nativeIndexOf({ 0: 0, 4294967296: 0, length: 4294967297 }, 0, 4294967296) !== 4294967296;
		});
		var FORCED = NEGATIVE_ZERO || CONVERTS_FROM_INDEX_OF_EMPTY || INCORRECT_TO_LENGTH || !STRICT_METHOD;

		// `Array.prototype.indexOf` method
		// https://tc39.es/ecma262/#sec-array.prototype.indexof
		$({ target: 'Array', proto: true, forced: FORCED }, {
		  indexOf: function indexOf(searchElement /* , fromIndex = 0 */) {
		    var fromIndex = arguments.length > 1 ? arguments[1] : undefined;
		    var type = typeof fromIndex;
		    return STRICT_METHOD
		      // Rhino 1.7.13 throws a Java exception in Array.isArray on an undefined receiver
		      && (!INCORRECT_TO_LENGTH || this !== undefined && isArray(this))
		      && (!CONVERTS_FROM_INDEX_OF_EMPTY
		        || fromIndex === undefined || fromIndex === null || type === 'number' || type === 'string' || type === 'boolean')
		      // convert -0 to +0, keep the native fast path when `this` and `fromIndex` avoid native bugs
		      ? nativeIndexOf(this, searchElement, fromIndex) || 0
		      : $indexOf(this, searchElement, fromIndex);
		  }
		});
		return es_array_indexOf;
	}

	requireEs_array_indexOf();

	var es_json_parse = {};

	var sameValue;
	var hasRequiredSameValue;

	function requireSameValue () {
		if (hasRequiredSameValue) return sameValue;
		hasRequiredSameValue = 1;
		// `SameValue` abstract operation
		// https://tc39.es/ecma262/#sec-samevalue
		// eslint-disable-next-line es/no-object-is -- safe
		sameValue = Object.is || function is(x, y) {
		  // eslint-disable-next-line no-self-compare -- NaN check
		  return x === y ? x !== 0 || 1 / x === 1 / y : x !== x && y !== y;
		};
		return sameValue;
	}

	var parseJsonString;
	var hasRequiredParseJsonString;

	function requireParseJsonString () {
		if (hasRequiredParseJsonString) return parseJsonString;
		hasRequiredParseJsonString = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var hasOwn = requireHasOwnProperty();

		var $SyntaxError = SyntaxError;
		var $parseInt = parseInt;
		var fromCharCode = String.fromCharCode;
		var at = uncurryThis(''.charAt);
		var slice = uncurryThis(''.slice);
		var exec = uncurryThis(/./.exec);

		var codePoints = {
		  '\\"': '"',
		  '\\\\': '\\',
		  '\\/': '/',
		  '\\b': '\b',
		  '\\f': '\f',
		  '\\n': '\n',
		  '\\r': '\r',
		  '\\t': '\t'
		};

		var IS_4_HEX_DIGITS = /^[\da-f]{4}$/i;
		// eslint-disable-next-line regexp/no-control-character -- safe
		var IS_C0_CONTROL_CODE = /^[\u0000-\u001F]$/;

		parseJsonString = function (source, i) {
		  var unterminated = true;
		  var value = '';
		  while (i < source.length) {
		    var chr = at(source, i);
		    if (chr === '\\') {
		      var twoChars = slice(source, i, i + 2);
		      if (hasOwn(codePoints, twoChars)) {
		        value += codePoints[twoChars];
		        i += 2;
		      } else if (twoChars === '\\u') {
		        i += 2;
		        var fourHexDigits = slice(source, i, i + 4);
		        if (!exec(IS_4_HEX_DIGITS, fourHexDigits)) throw new $SyntaxError('Bad Unicode escape at: ' + i);
		        value += fromCharCode($parseInt(fourHexDigits, 16));
		        i += 4;
		      } else throw new $SyntaxError('Unknown escape sequence: "' + twoChars + '"');
		    } else if (chr === '"') {
		      unterminated = false;
		      i++;
		      break;
		    } else {
		      if (exec(IS_C0_CONTROL_CODE, chr)) throw new $SyntaxError('Bad control character in string literal at: ' + i);
		      value += chr;
		      i++;
		    }
		  }
		  if (unterminated) throw new $SyntaxError('Unterminated string at: ' + i);
		  return { value: value, end: i };
		};
		return parseJsonString;
	}

	var hasRequiredEs_json_parse;

	function requireEs_json_parse () {
		if (hasRequiredEs_json_parse) return es_json_parse;
		hasRequiredEs_json_parse = 1;
		var $ = require_export();
		var DESCRIPTORS = requireDescriptors();
		var globalThis = requireGlobalThis();
		var getBuiltIn = requireGetBuiltIn();
		var uncurryThis = requireFunctionUncurryThis();
		var call = requireFunctionCall();
		var isCallable = requireIsCallable();
		var isObject = requireIsObject();
		var isArray = requireIsArray();
		var hasOwn = requireHasOwnProperty();
		var sameValue = requireSameValue();
		var toString = requireToString();
		var lengthOfArrayLike = requireLengthOfArrayLike();
		var createProperty = requireCreateProperty();
		var createPropertyDescriptor = requireCreatePropertyDescriptor();
		var fails = requireFails();
		var parseJSONString = requireParseJsonString();
		var V8_VERSION = requireEnvironmentV8Version();

		// In Chrome < 25 and NodeJS 0.10, only the descriptor exposes an own `__proto__` value.
		// Chrome 25-27 does not allow redefining this property.
		var V8_PROTO_READ_BUG = DESCRIPTORS && V8_VERSION && V8_VERSION < 25;
		// Safari <= 5.1 reports `__proto__` as own even before the first definition and ignores redefinitions.
		var SPECIAL_OWN_PROTO = DESCRIPTORS && hasOwn({}, '__proto__');

		var JSON = globalThis.JSON;
		var Reflect = globalThis.Reflect;
		var Number = globalThis.Number;
		var $String = String;
		var SyntaxError = globalThis.SyntaxError;
		var nativeParse = JSON && JSON.parse;
		var reflectDefineProperty = Reflect && Reflect.defineProperty;
		var reflectDeleteProperty = Reflect && Reflect.deleteProperty;
		// TODO: Remove the fallback in `core-js@4`
		// eslint-disable-next-line es/no-object-create -- safe
		var create = Object.create || Object;
		// eslint-disable-next-line es/no-object-getownpropertydescriptor -- safe
		var getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
		// eslint-disable-next-line es/no-object-isextensible -- safe
		var isExtensible = Object.isExtensible;
		var at = uncurryThis(''.charAt);
		var indexOf = uncurryThis(''.indexOf);
		var slice = uncurryThis(''.slice);
		var exec = uncurryThis(/./.exec);
		var push = uncurryThis([].push);
		var replace = uncurryThis(''.replace);

		var IS_DIGIT = /^\d$/;
		var IS_NON_ZERO_DIGIT = /^[1-9]$/;
		var IS_NUMBER_START = /^[\d-]$/;
		var IS_WHITESPACE = /^[\t\n\r ]$/;
		// eslint-disable-next-line regexp/no-control-character -- these characters must be escaped in JSON strings
		var MUST_ESCAPE = /[\u0000-\u001F"\\]/;

		// old Edge throws instead of returning false
		if (reflectDefineProperty && fails(function () {
		  reflectDefineProperty([], 'length', { configurable: true });
		})) reflectDefineProperty = undefined;

		var $parse = function (source, reviver) {
		  var context = new Context(source);
		  var root = context.parse();
		  var value = root.value;
		  var endIndex = context.skip(IS_WHITESPACE, root.end);
		  if (endIndex < source.length) {
		    throw new SyntaxError('Unexpected extra character: "' + at(source, endIndex) + '" after the parsed data at: ' + endIndex);
		  }
		  return isCallable(reviver) ? internalize({ '': value }, '', reviver, root) : value;
		};

		var internalize = function (holder, name, reviver, node) {
		  var descriptor = V8_PROTO_READ_BUG && name === '__proto__' && getOwnPropertyDescriptor(holder, name);
		  var val;
		  if (!descriptor) val = holder[name];
		  else if (hasOwn(descriptor, 'value')) val = descriptor.value;
		  else if (descriptor.get) val = call(descriptor.get, holder);
		  var unmodified = node && sameValue(val, node.value);
		  var context = unmodified && typeof node.source == 'string' ? { source: node.source } : {};
		  var elementRecordsLen, keys, len, i, P;
		  if (isObject(val)) {
		    var nodes = unmodified && node.nodes;
		    if (isArray(val)) {
		      elementRecordsLen = nodes ? nodes.length : 0;
		      len = lengthOfArrayLike(val);
		      for (i = 0; i < len; i++) {
		        // Rhino needs a flat string for descriptor operations in the reviver.
		        P = $String(i);
		        internalizeProperty(val, P, internalize(val, P, reviver, i < elementRecordsLen ? nodes[i] : undefined), unmodified);
		      }
		    } else {
		      keys = getBuiltIn('Object', 'keys')(val);
		      len = lengthOfArrayLike(keys);
		      for (i = 0; i < len; i++) {
		        P = keys[i];
		        var child;
		        if (!nodes) child = undefined;
		        else if (V8_PROTO_READ_BUG && P === '__proto__') {
		          var entry = getOwnPropertyDescriptor(nodes, P);
		          child = entry && entry.value;
		        } else child = hasOwn(nodes, P) ? nodes[P] : undefined;
		        internalizeProperty(val, P, internalize(val, P, reviver, child), unmodified);
		      }
		    }
		  }
		  return call(reviver, holder, name, val, context);
		};

		var setProperty = function (object, key, value, update) {
		  if (key === '__proto__') {
		    if (SPECIAL_OWN_PROTO) {
		      // Deleting and recreating the key in Safari <= 5.1 moves it to the end even if the value is unchanged.
		      var descriptor = getOwnPropertyDescriptor(object, key);
		      if (descriptor) {
		        if (update && sameValue(descriptor.value, value)) return;
		        if (isExtensible && !isExtensible(object)) return;
		        delete object[key];
		      }
		      update = false;
		    } else if (V8_PROTO_READ_BUG) update = false; // Assignment bypasses the own property in Chrome < 25 and NodeJS 0.10.
		  }
		  // Old WebKit moves an existing data property to the end when defineProperty changes its value.
		  if (update) object[key] = value;
		  else createProperty(object, key, value);
		};

		var internalizeProperty = function (object, key, value, original) {
		  // objects created by the parser cannot be proxies
		  var method = !original && (value === undefined ? reflectDeleteProperty : reflectDefineProperty);
		  // In Safari <= 5.1 the Reflect.defineProperty polyfill also ignores redefinitions of `__proto__`.
		  if (method && (!SPECIAL_OWN_PROTO || key !== '__proto__' || value === undefined)) {
		    if (value === undefined) method(object, key);
		    else method(object, key, createPropertyDescriptor(0, value));
		    return;
		  }
		  var update;
		  // exact Proxy semantics require correct Reflect operations
		  if (DESCRIPTORS) {
		    var descriptor = getOwnPropertyDescriptor(object, key);
		    if (descriptor) {
		      if (!descriptor.configurable) return;
		      update = original && descriptor.enumerable && hasOwn(descriptor, 'writable') && descriptor.writable;
		    } else if (value !== undefined) {
		      if (isExtensible && !isExtensible(object)) return;
		      if (isArray(object) && key >= object.length && !getOwnPropertyDescriptor(object, 'length').writable) return;
		    }
		  }
		  if (value === undefined) delete object[key];
		  else setProperty(object, key, value, update);
		};

		var Node = function (value, end, source, nodes) {
		  this.value = value;
		  this.end = end;
		  this.source = source;
		  this.nodes = nodes;
		};

		var Context = function (source) {
		  this.source = source;
		};

		// https://www.json.org/json-en.html
		Context.prototype = {
		  parse: function () {
		    var source = this.source;
		    var i = this.skip(IS_WHITESPACE, 0);
		    var frame, node, chr, array, key;
		    // Each frame holds an open container. Closing it produces a node for its parent.
		    while (true) {
		      if (node) {
		        if (!frame) return node;
		        if (frame.close === ']') {
		          push(frame.nodes, node);
		          push(frame.value, node.value);
		        } else {
		          // In Safari <= 5.1 redefining `__proto__` directly would keep the first occurrence's value and source.
		          setProperty(frame.nodes, frame.key, node, false);
		          setProperty(frame.value, frame.key, node.value, hasOwn(frame.value, frame.key));
		        }
		        i = this.until([',', frame.close], node.end);
		      } else {
		        chr = at(source, i);
		        if (chr !== '{' && chr !== '[') {
		          node = this.primitive(chr, i);
		          continue;
		        }
		        array = chr === '[';
		        frame = { parent: frame, close: array ? ']' : '}', value: array ? [] : {}, nodes: array ? [] : create(null), key: '' };
		        i = this.skip(IS_WHITESPACE, i + 1);
		      }
		      if (at(source, i) === frame.close) {
		        node = new Node(frame.value, i + 1, null, frame.nodes);
		        frame = frame.parent;
		        continue;
		      }
		      // A completed child is followed by a comma here. Require another key or element.
		      if (node) {
		        i = this.skip(IS_WHITESPACE, i + 1);
		        node = undefined;
		      }
		      if (i === source.length) throw new SyntaxError('Unterminated ' + (frame.close === ']' ? 'array' : 'object') + ' at: ' + i);
		      if (frame.close === '}') {
		        key = this.string(this.until(['"'], i));
		        frame.key = key.value;
		        i = this.skip(IS_WHITESPACE, this.until([':'], key.end) + 1);
		      }
		    }
		  },
		  primitive: function (chr, i) {
		    if (exec(IS_NUMBER_START, chr)) return this.number(i);
		    switch (chr) {
		      case '"':
		        return this.string(i);
		      case 't':
		        return this.keyword(true, i);
		      case 'f':
		        return this.keyword(false, i);
		      case 'n':
		        return this.keyword(null, i);
		    } throw new SyntaxError('Unexpected character: "' + chr + '" at: ' + i);
		  },
		  node: function (value, start, end) {
		    return new Node(value, end, slice(this.source, start, end));
		  },
		  string: function (index) {
		    var parsed = parseJSONString(this.source, index + 1);
		    return this.node(parsed.value, index, parsed.end);
		  },
		  number: function (startIndex) {
		    var source = this.source;
		    var i = startIndex;
		    if (at(source, i) === '-') i++;
		    if (at(source, i) === '0') i++;
		    else if (exec(IS_NON_ZERO_DIGIT, at(source, i))) i = this.skip(IS_DIGIT, i + 1);
		    else throw new SyntaxError('Failed to parse number at: ' + i);
		    if (at(source, i) === '.') {
		      var fractionStartIndex = i + 1;
		      i = this.skip(IS_DIGIT, fractionStartIndex);
		      if (fractionStartIndex === i) throw new SyntaxError("Failed to parse number's fraction at: " + i);
		    }
		    if (at(source, i) === 'e' || at(source, i) === 'E') {
		      i++;
		      if (at(source, i) === '+' || at(source, i) === '-') i++;
		      var exponentStartIndex = i;
		      i = this.skip(IS_DIGIT, i);
		      if (exponentStartIndex === i) throw new SyntaxError("Failed to parse number's exponent value at: " + i);
		    }
		    return this.node(Number(slice(source, startIndex, i)), startIndex, i);
		  },
		  keyword: function (value, index) {
		    var keyword = '' + value;
		    var endIndex = index + keyword.length;
		    if (slice(this.source, index, endIndex) !== keyword) throw new SyntaxError('Failed to parse value at: ' + index);
		    return this.node(value, index, endIndex);
		  },
		  skip: function (regex, i) {
		    var source = this.source;
		    for (; i < source.length; i++) if (!exec(regex, at(source, i))) break;
		    return i;
		  },
		  until: function (array, i) {
		    i = this.skip(IS_WHITESPACE, i);
		    var chr = at(this.source, i);
		    for (var j = 0; j < array.length; j++) if (array[j] === chr) return i;
		    throw new SyntaxError('Unexpected character: "' + chr + '" at: ' + i);
		  }
		};

		var NO_SOURCE_SUPPORT = fails(function () {
		  var unsafeInt = '9007199254740993';
		  var source;
		  nativeParse(unsafeInt, function (key, value, context) {
		    source = context.source;
		  });
		  return source !== unsafeInt;
		});

		// V8 ~ Chrome 114-130 can keep the source of a number replaced by the reviver, depending on the state of the engine,
		// https://issues.chromium.org/issues/367752279
		var STALE_NUMBER_SOURCE = V8_VERSION >= 114 && V8_VERSION < 131;

		var dropStaleNumberSource = function (reviver) {
		  return function (key, value, context) {
		    if (typeof value == 'number' && hasOwn(context, 'source') && !sameValue(Number(context.source), value)) context = {};
		    return call(reviver, this, key, value, context);
		  };
		};

		var PROPER_BASE_PARSE = !fails(function () {
		  // Safari 9 and old Rhino lose the sign of -0
		  return 1 / nativeParse('-0 \t') !== -Infinity;
		}) && fails(function () {
		  // IE accepts numbers with leading zeros
		  nativeParse('01');
		});

		// native parsers of Hermes and ChakraCore accept some malformed numbers, like `1.`, `-01` or `- 1`
		var STRICT_NUMBERS = fails(function () {
		  nativeParse('1.');
		}) && fails(function () {
		  nativeParse('- 1');
		});

		var STRINGS = /"[^"\\]*(?:\\[\S\s][^"\\]*)*"?/g;
		// the left boundary keeps a failed match from being retried at every digit of a long number
		var VALID_NUMBERS = /(^|[\s,:[])-?(?:0|[1-9]\d*)(?:\.\d+)?(?:e[+-]?\d+)?(?=[\s,\]}]|$)/gi;
		var NUMBER_PART = /[\d+\-.]/;

		// a text without strings and well-formed numbers has no characters of numbers left
		var hasMalformedNumber = function (source) {
		  try {
		    return exec(NUMBER_PART, replace(replace(source, STRINGS, ''), VALID_NUMBERS, '$1'));
		  } catch (error) { return true; } // a regular expression can overflow the stack on a huge string
		};

		// V8 ~ Chrome 128-155, NodeJS 23.0-24.22.0 and 25.0-26.12.0 can take the name of an escaped key
		// from an earlier object with the same preceding keys, https://issues.chromium.org/issues/521080746
		var SAFE_ESCAPED_KEYS = !fails(function () {
		  // the nested object is built first, and its rare first key keeps the shared shape free of other continuations
		  return !nativeParse('{"`":0,"\\t":{"`":0,"\\\\":0}}')['\t'];
		});

		var closingQuote = function (source, index) {
		  var start;
		  do {
		    index = indexOf(source, '"', index + 1);
		    if (index === -1) return -1;
		    start = index;
		    while (at(source, start - 1) === '\\') start--;
		  } while ((index - start) % 2);
		  return index;
		};

		var normalizeKeys = function (source) {
		  var backslash = indexOf(source, '\\');
		  if (backslash === -1 || indexOf(source, ':', backslash) === -1) return source;
		  var result = '';
		  var copied = 0;
		  var start, end, i, key;
		  do {
		    end = closingQuote(source, backslash);
		    if (end === -1) return;
		    i = end + 1;
		    while (exec(IS_WHITESPACE, at(source, i))) i++;
		    if (at(source, i) === ':') {
		      // Locate the opening quote before rewriting. A backslash outside a string must stay invalid.
		      i = copied;
		      do {
		        start = indexOf(source, '"', i);
		        if (start === -1 || start > backslash) return;
		        i = closingQuote(source, start) + 1;
		      } while (i <= backslash);
		      // V8 can decode the key as a standalone string. Only insert it if it can be written literally.
		      key = nativeParse(slice(source, start, end + 1));
		      if (exec(MUST_ESCAPE, key)) return;
		      result += slice(source, copied, start + 1) + key + '"';
		      copied = end + 1;
		    }
		    backslash = indexOf(source, '\\', end + 1);
		  } while (backslash !== -1);
		  return copied ? result + slice(source, copied) : source;
		};

		// `JSON.parse` method
		// https://tc39.es/ecma262/#sec-json.parse
		// https://github.com/tc39/proposal-json-parse-with-source
		var FORCED = NO_SOURCE_SUPPORT || STALE_NUMBER_SOURCE || !PROPER_BASE_PARSE || !STRICT_NUMBERS || !SAFE_ESCAPED_KEYS;

		$({ target: 'JSON', stat: true, forced: FORCED }, {
		  parse: function parse(text, reviver) {
		    text = toString(text);
		    if (PROPER_BASE_PARSE && (!NO_SOURCE_SUPPORT || !isCallable(reviver))) {
		      var source = SAFE_ESCAPED_KEYS ? text : normalizeKeys(text);
		      if (source !== undefined && (STRICT_NUMBERS || !hasMalformedNumber(source))) {
		        return nativeParse(source, STALE_NUMBER_SOURCE && isCallable(reviver) ? dropStaleNumberSource(reviver) : reviver);
		      }
		    }
		    return $parse(text, reviver);
		  }
		});
		return es_json_parse;
	}

	requireEs_json_parse();

	requireEs_json_stringify();

	var es_regexp_exec = {};

	var regexpGetSource;
	var hasRequiredRegexpGetSource;

	function requireRegexpGetSource () {
		if (hasRequiredRegexpGetSource) return regexpGetSource;
		hasRequiredRegexpGetSource = 1;
		var getInternalState = requireInternalState().get;
		var nativeSource = requireRegexpNativeSource();

		var RegExpPrototype = RegExp.prototype;

		// The native matcher only knows the translated pattern when named groups are emulated.
		regexpGetSource = function (it) {
		  var rawSource = getInternalState(it).rawSource;
		  if (rawSource) return rawSource;
		  if (nativeSource && it !== RegExpPrototype) try {
		    return nativeSource(it);
		  } catch (error) { /* RegExp-like object */ }
		  return it.source;
		};
		return regexpGetSource;
	}

	var regexpStickyHelpers;
	var hasRequiredRegexpStickyHelpers;

	function requireRegexpStickyHelpers () {
		if (hasRequiredRegexpStickyHelpers) return regexpStickyHelpers;
		hasRequiredRegexpStickyHelpers = 1;
		var fails = requireFails();
		var globalThis = requireGlobalThis();

		// babel-minify and Closure Compiler transpiles RegExp('a', 'y') -> /a/y and it causes SyntaxError
		var $RegExp = globalThis.RegExp;

		var UNSUPPORTED_Y = fails(function () {
		  var re = $RegExp('a', 'y');
		  re.lastIndex = 2;
		  return re.exec('abcd') !== null;
		});

		// UC Browser bug
		// https://github.com/zloirock/core-js/issues/1008
		var MISSED_STICKY = UNSUPPORTED_Y || fails(function () {
		  return !$RegExp('a', 'y').sticky;
		});

		var BROKEN_CARET = UNSUPPORTED_Y || fails(function () {
		  // https://bugzilla.mozilla.org/show_bug.cgi?id=773687
		  var re = $RegExp('^r', 'gy');
		  re.lastIndex = 2;
		  if (re.exec('str') !== null) return true;
		  // older core-js sticky emulation matched empty patterns past the end of the string
		  re = $RegExp('(?:)', 'gy');
		  re.lastIndex = 2;
		  return re.exec('a') !== null;
		});

		regexpStickyHelpers = {
		  BROKEN_CARET: BROKEN_CARET,
		  MISSED_STICKY: MISSED_STICKY,
		  UNSUPPORTED_Y: UNSUPPORTED_Y
		};
		return regexpStickyHelpers;
	}

	var regexpUnsupportedDotAll;
	var hasRequiredRegexpUnsupportedDotAll;

	function requireRegexpUnsupportedDotAll () {
		if (hasRequiredRegexpUnsupportedDotAll) return regexpUnsupportedDotAll;
		hasRequiredRegexpUnsupportedDotAll = 1;
		var fails = requireFails();
		var globalThis = requireGlobalThis();

		// babel-minify and Closure Compiler transpiles RegExp('.', 's') -> /./s and it causes SyntaxError
		var $RegExp = globalThis.RegExp;

		regexpUnsupportedDotAll = fails(function () {
		  var re = $RegExp('.', 's');
		  return !(re.dotAll && re.test('\n') && re.flags === 's');
		});
		return regexpUnsupportedDotAll;
	}

	var regexpExec;
	var hasRequiredRegexpExec;

	function requireRegexpExec () {
		if (hasRequiredRegexpExec) return regexpExec;
		hasRequiredRegexpExec = 1;
		/* eslint-disable regexp/no-empty-capturing-group, regexp/no-empty-group, regexp/no-lazy-ends -- testing */
		/* eslint-disable regexp/no-useless-quantifier -- testing */
		var globalThis = requireGlobalThis();
		var call = requireFunctionCall();
		var uncurryThis = requireFunctionUncurryThis();
		var classof = requireClassofRaw();
		var fails = requireFails();
		var toLength = requireToLength();
		var toString = requireToString();
		var regexpFlags = requireRegexpFlags();
		var getRegExpSource = requireRegexpGetSource();
		var stickyHelpers = requireRegexpStickyHelpers();
		var shared = requireShared();
		var create = requireObjectCreate();
		var createProperty = requireCreateProperty();
		var getOwnPropertyDescriptorModule = requireObjectGetOwnPropertyDescriptor();
		var InternalStateModule = requireInternalState();
		var UNSUPPORTED_DOT_ALL = requireRegexpUnsupportedDotAll();
		var UNSUPPORTED_NCG = requireRegexpUnsupportedNcg();

		var enforceInternalState = InternalStateModule.enforce;
		var getInternalState = InternalStateModule.get;
		var nativeReplace = shared('native-string-replace', String.prototype.replace);
		var nativeExec = RegExp.prototype.exec;
		var patchedExec = nativeExec;
		var charAt = uncurryThis(''.charAt);
		var indexOf = uncurryThis(''.indexOf);
		var replace = uncurryThis(''.replace);
		var stringSlice = uncurryThis(''.slice);

		var UPDATES_LAST_INDEX_WRONG = (function () {
		  var re1 = /a/;
		  var re2 = /b*/g;
		  call(nativeExec, re1, 'a');
		  call(nativeExec, re2, 'a');
		  return re1.lastIndex !== 0 || re2.lastIndex !== 0;
		})();

		var UNSUPPORTED_Y = stickyHelpers.BROKEN_CARET;

		// nonparticipating capturing group, copied from es5-shim's String#split patch.
		var NPCG_INCLUDED = /()??/.exec('')[1] !== undefined;

		var PATCH = UPDATES_LAST_INDEX_WRONG || NPCG_INCLUDED || UNSUPPORTED_Y || UNSUPPORTED_DOT_ALL || UNSUPPORTED_NCG;

		var setGroups = function (re, groups) {
		  var object = re.groups = create(null);
		  for (var i = 0; i < groups.length; i++) {
		    var group = groups[i];
		    var name = group[0];
		    // Assignment to `__proto__` loses the capture in Safari <= 5.1, Chrome < 28 and NodeJS 0.10.
		    // Chrome 25-27 also forbids redefining `__proto__`, so the capture is still lost there.
		    if (name !== '__proto__' || !getOwnPropertyDescriptorModule.f(object, name)) {
		      createProperty(object, name, re[group[1]]);
		    }
		  }
		};

		var nativeExecState = getInternalState(nativeExec);

		// reuse an already-installed compatible core-js wrapper; upgrade an older core-js wrapper even if feature probes pass
		if ((PATCH || nativeExecState.source) && !nativeExecState.patchedRegExpExec) {
		  // V8 4.9-5.6 and Rhino 1.7.15-1.8.1 can skip ahead with `$`, Safari 10-11.0 with alternatives of different lengths.
		  var BROKEN_STICKY_POSITION = !UNSUPPORTED_Y && fails(function () {
		    var $RegExp = globalThis.RegExp;
		    return call(nativeExec, $RegExp('$', 'y'), 'ab') !== null ||
		      call(nativeExec, $RegExp('a|bc', 'y'), 'xa') !== null;
		  });

		  // Keep the original RegExp receiver check across copies of core-js.
		  shared('native-regexp-exec', nativeExec);
		  // returns `false` (instead of `null`) when an unanchored search exhausted the remainder of the string
		  var execInternal = function (re, string) {
		    var state = getInternalState(re);
		    var str = toString(string);
		    var raw = state.raw;
		    var result, reCopy, lastIndex, source, prev;

		    if (raw) {
		      raw.lastIndex = re.lastIndex;
		      result = execInternal(raw, str);
		      // only a global or sticky regexp writes `lastIndex`, so a frozen one without these flags keeps working
		      // the state covers UC Browser, where a working native `y` flag is not observable via `.sticky`
		      if (raw.global || raw.sticky || state.sticky) re.lastIndex = raw.lastIndex;

		      if (result && state.groups) setGroups(result, state.groups);

		      return result;
		    }

		    var sticky = UNSUPPORTED_Y && re.sticky;
		    var flags = call(regexpFlags, re);
		    var strCopy = str;

		    if (sticky || NPCG_INCLUDED) source = getRegExpSource(re);
		    if (sticky) {
		      if (re.lastIndex > str.length) {
		        re.lastIndex = 0;
		        return null;
		      }
		      flags = replace(flags, 'y', '');
		      if (indexOf(flags, 'g') === -1) {
		        flags += 'g';
		      }

		      strCopy = stringSlice(str, re.lastIndex);
		      // the previous character keeps the left context of the position for `^`, `\b` and `\B`
		      if (re.lastIndex > 0) {
		        prev = charAt(str, re.lastIndex - 1);
		        source = '[\\s\\S](?:' + source + ')';
		        // replace a leading surrogate so it does not pair with a trailing one at `lastIndex` under the `u` flag
		        strCopy = (prev >= '\uD800' && prev <= '\uDBFF' ? ' ' : prev) + strCopy;
		      }
		      // ^(? + rx + ) is needed, in combination with some str slicing, to
		      // simulate the 'y' flag.
		      reCopy = new RegExp('^(?:' + source + ')', flags);
		    }

		    if (NPCG_INCLUDED) {
		      reCopy = new RegExp('^' + source + '$(?!\\s)', flags);
		    }
		    var checkPosition = BROKEN_STICKY_POSITION && indexOf(flags, 'y') !== -1;
		    if (checkPosition) {
		      // Convert an object only once, before the native exec reads lastIndex.
		      var rawLastIndex = re.lastIndex;
		      lastIndex = toLength(rawLastIndex);
		      if (lastIndex !== rawLastIndex && classof(re) === 'RegExp') re.lastIndex = lastIndex;
		    } else if (UPDATES_LAST_INDEX_WRONG) lastIndex = re.lastIndex;

		    var match = call(nativeExec, sticky ? reCopy : re, strCopy);

		    // Under `u`, a match can start before lastIndex if it points into a surrogate pair.
		    if (checkPosition && match && match.index > lastIndex) {
		      re.lastIndex = 0;
		      return null;
		    }
		    if (sticky) {
		      // with the `m` flag, the leading `^` matches also at the start of later lines
		      if (match && match.index > 0) match = null;
		      if (match) {
		        match.input = str;
		        match[0] = stringSlice(match[0], prev ? 1 : 0);
		        match.index = re.lastIndex;
		        re.lastIndex += match[0].length;
		      } else re.lastIndex = 0;
		    } else if (UPDATES_LAST_INDEX_WRONG && match) {
		      re.lastIndex = re.global ? match.index + match[0].length : lastIndex;
		    }
		    if (NPCG_INCLUDED && match && match.length > 1) {
		      // Fix browsers whose `exec` methods don't consistently return `undefined`
		      // for NPCG, like IE8. NOTE: This doesn't work for /(.?)?/
		      call(nativeReplace, match[0], reCopy, function () {
		        for (var i = 1; i < arguments.length - 2; i++) {
		          if (arguments[i] === undefined) match[i] = undefined;
		        }
		      });
		    }

		    if (match && state.groups) setGroups(match, state.groups);

		    return match || (UNSUPPORTED_Y && !sticky ? false : null);
		  };
		  patchedExec = function exec(string) {
		    return execInternal(this, string) || null;
		  };
		  var execState = enforceInternalState(patchedExec);
		  execState.patchedRegExpExec = execInternal;
		  execState.skipsLastIndex = BROKEN_STICKY_POSITION;
		}

		regexpExec = patchedExec;
		return regexpExec;
	}

	var hasRequiredEs_regexp_exec;

	function requireEs_regexp_exec () {
		if (hasRequiredEs_regexp_exec) return es_regexp_exec;
		hasRequiredEs_regexp_exec = 1;
		var $ = require_export();
		var exec = requireRegexpExec();
		var isCallable = requireIsCallable();
		var getInternalState = requireInternalState().get;

		var current = /./.exec;

		var FORCED = current !== exec && !(isCallable(current) && getInternalState(current).patchedRegExpExec);

		// `RegExp.prototype.exec` method
		// https://tc39.es/ecma262/#sec-regexp.prototype.exec
		// do not overwrite a compatible core-js wrapper installed after `internals/regexp-exec` was cached
		$({ target: 'RegExp', proto: true, forced: FORCED }, {
		  exec: exec
		});
		return es_regexp_exec;
	}

	requireEs_regexp_exec();

	var es_regexp_test = {};

	var regexpExecAbstract = {exports: {}};

	var hasRequiredRegexpExecAbstract;

	function requireRegexpExecAbstract () {
		if (hasRequiredRegexpExecAbstract) return regexpExecAbstract.exports;
		hasRequiredRegexpExecAbstract = 1;
		var call = requireFunctionCall();
		var uncurryThis = requireFunctionUncurryThis();
		var anObject = requireAnObject();
		var isCallable = requireIsCallable();
		var hasOwn = requireHasOwnProperty();
		var classof = requireClassofRaw();
		var getOwnPropertyDescriptor = requireObjectGetOwnPropertyDescriptor().f;
		var getInternalState = requireInternalState().get;
		var regexpExec = requireRegexpExec();

		var $TypeError = TypeError;
		var RegExpPrototype = RegExp.prototype;
		var IS_PATCHED = !!getInternalState(regexpExec).patchedRegExpExec;
		var indexOf = uncurryThis(''.indexOf);

		var isSharedLegacyExec = function (exec, state) {
		  if (!IS_PATCHED || !isCallable(exec)) return false;
		  state = state || getInternalState(exec);
		  return !state.patchedRegExpExec &&
		    typeof state.source == 'string' &&
		    indexOf(state.source, 'function exec(') !== -1 &&
		    (getOwnPropertyDescriptor(RegExpPrototype, 'exec') || {}).value === exec;
		};

		// `RegExpExec` abstract operation
		// https://tc39.es/ecma262/#sec-regexpexec
		// when `stopOnGlobalNull` is truthy, returns `false` if our built-in `exec` exhausted a non-sticky search
		var regExpExec = regexpExecAbstract.exports = function (R, S, stopOnGlobalNull) {
		  var exec = R.exec;
		  if (!isCallable(exec)) {
		    if (classof(R) !== 'RegExp') throw new $TypeError('RegExp#exec called on incompatible receiver');
		    exec = regexpExec;
		  } else if (exec !== regexpExec && isSharedLegacyExec(exec) && !hasOwn(R, 'exec')) {
		    // if an older core-js copy (>= 3.7.0, or without WeakMap) replaced `RegExp.prototype.exec`, run ours instead
		    exec = regexpExec;
		  }
		  var internal = stopOnGlobalNull && getInternalState(exec).patchedRegExpExec;
		  if (isCallable(internal)) return internal(R, S);
		  var result = call(exec, R, S);
		  if (result !== null) anObject(result);
		  return result;
		};

		regExpExec.isSharedLegacyExec = isSharedLegacyExec;
		return regexpExecAbstract.exports;
	}

	var hasRequiredEs_regexp_test;

	function requireEs_regexp_test () {
		if (hasRequiredEs_regexp_test) return es_regexp_test;
		hasRequiredEs_regexp_test = 1;
		// TODO: Remove from `core-js@4` since it's moved to entry points
		requireEs_regexp_exec();
		var $ = require_export();
		var anObject = requireAnObject();
		var toString = requireToString();
		var regExpExec = requireRegexpExecAbstract();
		var UNSUPPORTED_DOT_ALL = requireRegexpUnsupportedDotAll();

		var DELEGATES_TO_EXEC = function () {
		  var execCalled = false;
		  var re = /[ac]/;
		  re.exec = function () {
		    execCalled = true;
		    return /./.exec.apply(this, arguments);
		  };
		  return re.test('abc') === true && execCalled;
		}();

		// `RegExp.prototype.test` method
		// https://tc39.es/ecma262/#sec-regexp.prototype.test
		$({ target: 'RegExp', proto: true, forced: !DELEGATES_TO_EXEC || UNSUPPORTED_DOT_ALL }, {
		  test: function test(S) {
		    return regExpExec(anObject(this), toString(S)) !== null;
		  }
		});
		return es_regexp_test;
	}

	requireEs_regexp_test();

	var es_string_replace = {};

	var fixRegexpWellKnownSymbolLogic;
	var hasRequiredFixRegexpWellKnownSymbolLogic;

	function requireFixRegexpWellKnownSymbolLogic () {
		if (hasRequiredFixRegexpWellKnownSymbolLogic) return fixRegexpWellKnownSymbolLogic;
		hasRequiredFixRegexpWellKnownSymbolLogic = 1;
		// TODO: Remove from `core-js@4` since it's moved to entry points
		requireEs_regexp_exec();
		var call = requireFunctionCall();
		var defineBuiltIn = requireDefineBuiltIn();
		var getOwnPropertyDescriptor = requireObjectGetOwnPropertyDescriptor().f;
		var hasOwn = requireHasOwnProperty();
		var hasInternalState = requireInternalState().has;
		var isSharedLegacyExec = requireRegexpExecAbstract().isSharedLegacyExec;
		var UNSUPPORTED_Y = requireRegexpStickyHelpers().UNSUPPORTED_Y;
		var fails = requireFails();
		var wellKnownSymbol = requireWellKnownSymbol();

		var SPECIES = wellKnownSymbol('species');
		var RegExpPrototype = RegExp.prototype;
		// read the installed wrapper after `es.regexp.exec` so a pre-cached `internals/regexp-exec` does not diverge
		var regexpExec = RegExpPrototype.exec;

		// Firefox 49-52 accepts a symbol in the RegExpCreate fallback of match and search.
		// eslint-disable-next-line unicorn/consistent-function-style -- Babel reads the typeof directive on declarations
		function hasCorrectSymbolFallback(method, symbol) {
		  '@babel/helpers - typeof';
		  if (typeof symbol != 'symbol') return true;
		  try {
		    ''[method](symbol);
		  } catch (error) {
		    return error instanceof TypeError;
		  }
		  return false;
		}

		fixRegexpWellKnownSymbolLogic = function (KEY, exec, FORCED, STRING_FORCED, REGEXP_FORCED) {
		  var SYMBOL = wellKnownSymbol(KEY);

		  var DELEGATES_TO_SYMBOL = !fails(function () {
		    // String methods call symbol-named RegExp methods
		    var O = {};
		    // eslint-disable-next-line unicorn/no-immediate-mutation -- ES3 syntax limitation
		    O[SYMBOL] = function () { return 7; };
		    return ''[KEY](O) !== 7;
		  });

		  var DELEGATES_TO_EXEC = DELEGATES_TO_SYMBOL && !fails(function () {
		    // Symbol-named RegExp methods call .exec
		    var execCalled = false;
		    var re = /a/;

		    if (KEY === 'split') {
		      // We can't use real regex here since it causes deoptimization
		      // and serious performance degradation in V8
		      // https://github.com/zloirock/core-js/issues/306
		      // RegExp[@@split] doesn't call the regex's exec method, but first creates
		      // a new one. We need to return the patched regex when creating the new one.
		      var constructor = {};
		      // eslint-disable-next-line unicorn/no-immediate-mutation -- ES3 syntax limitation
		      constructor[SPECIES] = function () { return re; };
		      re = { constructor: constructor, flags: '' };
		      // eslint-disable-next-line unicorn/no-immediate-mutation -- ES3 syntax limitation
		      re[SYMBOL] = /./[SYMBOL];
		    }

		    re.exec = function () {
		      execCalled = true;
		      return null;
		    };

		    re[SYMBOL]('');
		    return !execCalled;
		  });

		  FORCED = !DELEGATES_TO_SYMBOL || !DELEGATES_TO_EXEC || FORCED;

		  // V8 5.0-6.3 (match, search), V8 5.0-5.9 (split, replace), Firefox 49 (search, split, replace),
		  // and Safari 10-13 (replace) call `null` well-known symbol methods instead of treating them as `undefined`.
		  var NULL_METHOD_BUG = !FORCED && fails(function () {
		    var O = {};
		    // eslint-disable-next-line unicorn/no-immediate-mutation -- ES3 syntax limitation
		    O[SYMBOL] = null;
		    ''[KEY](O);
		  });

		  var SYMBOL_FALLBACK_BUG = !FORCED && (KEY === 'match' || KEY === 'search') && !hasCorrectSymbolFallback(KEY, SYMBOL);

		  var REPLACE_STRING = FORCED || STRING_FORCED || NULL_METHOD_BUG || SYMBOL_FALLBACK_BUG;
		  var REPLACE_REGEXP = FORCED || REGEXP_FORCED;

		  if (REPLACE_STRING || REPLACE_REGEXP) {
		    var nativeRegExpMethod = /./[SYMBOL];
		    var methods = exec(SYMBOL, ''[KEY], function (nativeMethod, regexp, str, arg2) {
		      var $exec = regexp.exec;
		      if (DELEGATES_TO_EXEC) {
		        // The native String method would delegate back to this polyfill.
		        if ($exec === regexpExec || $exec === RegExpPrototype.exec) {
		          return { done: true, value: call(nativeRegExpMethod, regexp, str, arg2) };
		        }
		      } else if (
		        ($exec === regexpExec || (isSharedLegacyExec($exec) && !hasOwn(regexp, 'exec'))) &&
		        !hasInternalState(regexp) &&
		        (UNSUPPORTED_Y || !regexp.sticky)
		      ) {
		        // a native method that skips `exec` runs the engine matcher, so a regexp with the state of the emulated
		        // `dotAll`, `sticky` or named groups, a patched `RegExp.prototype.exec` and a native sticky regexp,
		        // whose `lastIndex` old engines ignore here, take the full path; an inherited older core-js wrapper
		        // with shared `internal-state` keeps the fast path for plain regexps
		        var value = DELEGATES_TO_SYMBOL ? call(nativeRegExpMethod, regexp, str, arg2) : call(nativeMethod, str, regexp, arg2);
		        return { done: true, value: value };
		      }
		      return { done: false };
		    }, !DELEGATES_TO_SYMBOL, !REPLACE_REGEXP && !NULL_METHOD_BUG && !SYMBOL_FALLBACK_BUG, DELEGATES_TO_EXEC);

		    // Keep the working half of the protocol when only one method is broken.
		    if (REPLACE_STRING) defineBuiltIn(String.prototype, KEY, methods[0]);
		    if (REPLACE_REGEXP) defineBuiltIn(RegExpPrototype, SYMBOL, methods[1], {
		      // In Rhino 1.7.13-1.9.3, redefining a symbol method with defineProperty can prevent later assignments.
		      unsafe: REGEXP_FORCED && (getOwnPropertyDescriptor(RegExpPrototype, SYMBOL) || {}).writable
		    });
		  }
		};
		return fixRegexpWellKnownSymbolLogic;
	}

	var advanceStringIndex;
	var hasRequiredAdvanceStringIndex;

	function requireAdvanceStringIndex () {
		if (hasRequiredAdvanceStringIndex) return advanceStringIndex;
		hasRequiredAdvanceStringIndex = 1;
		var charAt = requireStringMultibyte().charAt;

		// `AdvanceStringIndex` abstract operation
		// https://tc39.es/ecma262/#sec-advancestringindex
		advanceStringIndex = function (S, index, unicode) {
		  return index + (unicode ? charAt(S, index).length || 1 : 1);
		};
		return advanceStringIndex;
	}

	var getSubstitution;
	var hasRequiredGetSubstitution;

	function requireGetSubstitution () {
		if (hasRequiredGetSubstitution) return getSubstitution;
		hasRequiredGetSubstitution = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var toObject = requireToObject();
		var toString = requireToString();

		var charAt = uncurryThis(''.charAt);
		var indexOf = uncurryThis(''.indexOf);
		var stringSlice = uncurryThis(''.slice);

		// `GetSubstitution` abstract operation
		// https://tc39.es/ecma262/#sec-getsubstitution
		// the template is parsed without a regexp - it would be observable via a patched `RegExp.prototype.exec`
		// and the legacy static `RegExp` properties
		getSubstitution = function (matched, str, position, captures, namedCaptures, replacement) {
		  var m = captures.length;
		  var result = '';
		  var index = 0;
		  var start, ch, next, n, end, capture;
		  if (namedCaptures !== undefined) namedCaptures = toObject(namedCaptures);
		  while ((start = indexOf(replacement, '$', index)) !== -1) {
		    if (start > index) result += stringSlice(replacement, index, start);
		    ch = charAt(replacement, start + 1);
		    index = start + 2;
		    if (ch === '$') result += '$';
		    else if (ch === '&') result += matched;
		    else if (ch === '`') result += stringSlice(str, 0, position);
		    else if (ch === "'") result += stringSlice(str, position + matched.length);
		    else if (ch === '<' && namedCaptures !== undefined) {
		      end = indexOf(replacement, '>', index);
		      if (end === -1) {
		        // without a closing bracket, the rest of the template has no named references
		        namedCaptures = undefined;
		        result += '$<';
		      } else {
		        capture = namedCaptures[stringSlice(replacement, index, end)];
		        index = end + 1;
		        if (capture !== undefined) result += toString(capture);
		      }
		    } else if (ch >= '0' && ch <= '9') {
		      n = +ch;
		      // two digits exceeding the number of captures are one digit followed by a literal digit
		      if (n * 10 <= m) {
		        next = charAt(replacement, index);
		        if (next >= '0' && next <= '9' && n * 10 + +next <= m) {
		          n = n * 10 + +next;
		          ch += next;
		          index++;
		        }
		      }
		      if (n === 0 || n > m) result += '$' + ch;
		      else if (captures[n - 1] !== undefined) result += captures[n - 1];
		    } else {
		      result += '$';
		      index = start + 1;
		    }
		  }
		  if (index < replacement.length) result += index ? stringSlice(replacement, index) : replacement;
		  return result;
		};
		return getSubstitution;
	}

	var hasRequiredEs_string_replace;

	function requireEs_string_replace () {
		if (hasRequiredEs_string_replace) return es_string_replace;
		hasRequiredEs_string_replace = 1;
		var globalThis = requireGlobalThis();
		var apply = requireFunctionApply();
		var call = requireFunctionCall();
		var uncurryThis = requireFunctionUncurryThis();
		var uncurryThisAccessor = requireFunctionUncurryThisAccessor();
		var fixRegExpWellKnownSymbolLogic = requireFixRegexpWellKnownSymbolLogic();
		var fails = requireFails();
		var anObject = requireAnObject();
		var isCallable = requireIsCallable();
		var classof = requireClassofRaw();
		var hasRegExpMatcher = requireRegexpHasMatcher();
		var isObject = requireIsObject();
		var toIntegerOrInfinity = requireToIntegerOrInfinity();
		var toLength = requireToLength();
		var toString = requireToString();
		var requireObjectCoercible = requireRequireObjectCoercible();
		var advanceStringIndex = requireAdvanceStringIndex();
		var getMethod = requireGetMethod();
		var getPrototypeOf = requireObjectGetPrototypeOf();
		var getSubstitution = requireGetSubstitution();
		var getRegExpFlags = requireRegexpGetFlags();
		var regExpExec = requireRegexpExecAbstract();
		var wellKnownSymbol = requireWellKnownSymbol();

		var REPLACE = wellKnownSymbol('replace');
		// babel-minify and Closure Compiler can turn RegExp('(?=.)', 'gu') into /(?=.)/gu, a SyntaxError in engines without `u`.
		var $RegExp = globalThis.RegExp;
		var max = Math.max;
		var min = Math.min;
		var concat = uncurryThis([].concat);
		var push = uncurryThis([].push);
		var stringIndexOf = uncurryThis(''.indexOf);
		var stringLastIndexOf = uncurryThis(''.lastIndexOf);
		var stringSlice = uncurryThis(''.slice);

		var maybeToString = function (it) {
		  return it === undefined ? it : toString(it);
		};

		// IE <= 11 replaces $0 with the whole match, as if it was $&
		// https://stackoverflow.com/questions/6024666/getting-ie-to-replace-a-regex-with-the-literal-string-0
		var REPLACE_KEEPS_$0 = (function () {
		  // eslint-disable-next-line regexp/prefer-escape-replacement-dollar-char -- required for testing
		  return 'a'.replace(/./, '$0') === '$0';
		})();

		// Safari <= 13.0.3(?) substitutes nth capture where n>m with an empty string
		var REGEXP_REPLACE_SUBSTITUTES_UNDEFINED_CAPTURE = (function () {
		  if (/./[REPLACE]) {
		    return /./[REPLACE]('a', '$0') === '';
		  }
		  return false;
		})();

		// ChakraCore ignores the `u` flag in `AdvanceStringIndex` in both `String#replace` and `RegExp#@@replace`;
		// JSC ignores it in `String#replace` before Safari 16.5 / Bun 0.7.1 (https://commits.webkit.org/264365@main).
		// This probe misses empty replacements in Safari 16.5-17.6 and Bun 0.7.1-1.1.0 (WebKit 276031@main).
		// Avoid an empty match at the end of the string. Older core-js polyfills can loop there.
		var unicodeRe;
		try {
		  unicodeRe = $RegExp('(?=.)', 'gu');
		} catch (error) { /* no native u flag */ }
		var UNICODE_STRING_BUG = unicodeRe && fails(function () {
		  return '\uD83D\uDE00'.replace(unicodeRe, '-') !== '-\uD83D\uDE00';
		});
		var UNICODE_REPLACE_BUG = UNICODE_STRING_BUG && fails(function () {
		  return unicodeRe[REPLACE]('\uD83D\uDE00', '-') !== '-\uD83D\uDE00';
		});

		// Reuse the named groups probe to check that an empty Unicode match advances past the end.
		// core-js < 3.49 can loop here after another copy replaces `exec`. Stop on the second call
		// and avoid delegating back to the broken @@replace.
		var REPLACE_SUPPORTS_NAMED_GROUPS = !fails(function () {
		  var re = unicodeRe || /./;
		  var calls = 0;
		  re.exec = function () {
		    if (calls++) {
		      if (this.lastIndex === 0) UNICODE_REPLACE_BUG = true;
		      return null;
		    }
		    var result = [''];
		    result.groups = { a: '7' };
		    return result;
		  };
		  return ''.replace(re, '$<a>') !== '7';
		});

		// Safari and Bun < 1.4.0 ignore lastIndex for a non-global sticky RegExp in String#replace.
		// https://bugs.webkit.org/show_bug.cgi?id=297193
		var stickyRe, globalStickyRe;
		if (!UNICODE_REPLACE_BUG) try {
		  stickyRe = $RegExp('a', 'y');
		  globalStickyRe = $RegExp('a', 'gy');
		} catch (error) { /* no native y flag */ }
		var STICKY_STRING_BUG = stickyRe && fails(function () {
		  stickyRe.lastIndex = 1;
		  return 'aa'.replace(stickyRe, 'b') !== 'ab' || stickyRe.lastIndex !== 2;
		});
		var REPLACE_BUGS = !REPLACE_SUPPORTS_NAMED_GROUPS || !REPLACE_KEEPS_$0 ||
		  REGEXP_REPLACE_SUBSTITUTES_UNDEFINED_CAPTURE || UNICODE_REPLACE_BUG;
		// Rhino 1.9.1-1.9.3 starts a global sticky replacement at lastIndex instead of 0.
		var STICKY_REPLACE_BUG = !REPLACE_BUGS && globalStickyRe && fails(function () {
		  globalStickyRe.lastIndex = 1;
		  return globalStickyRe[REPLACE]('aa', 'b') !== 'bb' || globalStickyRe.lastIndex !== 0;
		});

		// @@replace logic
		fixRegExpWellKnownSymbolLogic('replace', function (_, nativeReplace, maybeCallNative, nonDelegating, onlyStringForced, delegatesToExec) {
		  // IE, EdgeHTML, V8 < 5.0, Firefox < 49 and Safari < 10 handle RegExp
		  // without `@@replace`, even when an older core-js adds symbol delegation.
		  var FALLBACK_TO_REGEXP = nonDelegating || !fails(function () {
		    var re = /a/;
		    re[REPLACE] = undefined;
		    return call(nativeReplace, 'a', re, 'b') !== 'b';
		  });
		  var UNSAFE_SUBSTITUTE = REGEXP_REPLACE_SUBSTITUTES_UNDEFINED_CAPTURE ? '$' : '$0';
		  var ObjectPrototype = Object.prototype;
		  var RegExpPrototype = $RegExp.prototype;
		  var nativeRegExpReplace = RegExpPrototype[REPLACE];
		  var toSource = RegExpPrototype.toSource;
		  var $nativeReplace = uncurryThis(nativeReplace);
		  var getGlobal = uncurryThisAccessor(RegExpPrototype, 'global', 'get');
		  var getSticky = uncurryThisAccessor(RegExpPrototype, 'sticky', 'get');

		  return [
		    // `String.prototype.replace` method
		    // https://tc39.es/ecma262/#sec-string.prototype.replace
		    function replace(searchValue, replaceValue) {
		      var O = requireObjectCoercible(this);
		      var isObjectSearch = isObject(searchValue);
		      // Older JSC also needs the Unicode workaround, even if coercion changes the flags.
		      if (onlyStringForced && !UNICODE_STRING_BUG && getGlobal && getSticky) {
		        var buggy = false;
		        if (isObjectSearch) try {
		          // Avoid throwing on plain objects, but include RegExp subclasses.
		          buggy = getPrototypeOf(searchValue) !== ObjectPrototype && getSticky(searchValue) && !getGlobal(searchValue);
		        } catch (error) { /* non-RegExp or Proxy without internal slot */ }
		        if (!buggy) return $nativeReplace(this, searchValue, replaceValue);
		      }
		      var replacer = isObjectSearch ? getMethod(searchValue, REPLACE) : undefined;
		      if (replacer !== undefined) return call(replacer, searchValue, O, replaceValue);
		      var S = toString(O);
		      // A foreign RegExp can lack `@@replace`. An explicit null disables it.
		      if (
		        FALLBACK_TO_REGEXP && isObjectSearch &&
		        (hasRegExpMatcher ? hasRegExpMatcher(searchValue) : classof(searchValue) === 'RegExp') &&
		        !(REPLACE in searchValue)
		      ) return call(nativeReplace, S, searchValue, replaceValue);
		      // Node 0.12 and 4 skip replacement coercion if the search fails.
		      return call(nativeReplace, S, toString(searchValue), isCallable(replaceValue) ? replaceValue : toString(replaceValue));
		    },
		    // `RegExp.prototype[@@replace]` method
		    // https://tc39.es/ecma262/#sec-regexp.prototype-%symbol.replace%
		    function (string, replaceValue) {
		      var rx = anObject(this);
		      var S = toString(string);

		      var functionalReplace = isCallable(replaceValue);
		      if (!functionalReplace) replaceValue = toString(replaceValue);
		      // Keep Rhino's native handling of negative lastIndex outside gy. Its toSource
		      // exposes the matcher's flags without invoking the flags getter twice.
		      if (STICKY_REPLACE_BUG && delegatesToExec && isCallable(toSource)) {
		        var literal;
		        try {
		          literal = call(toSource, rx);
		        } catch (error) { /* generic receiver */ }
		        var start = literal ? stringLastIndexOf(literal, '/') + 1 : 0;
		        if (!literal || !~stringIndexOf(literal, 'g', start) || !~stringIndexOf(literal, 'y', start)) {
		          return call(nativeRegExpReplace, rx, S, replaceValue);
		        }
		      }
		      var flags = toString(getRegExpFlags(rx));

		      if (
		        // On ChakraCore a previous core-js wrapper would read `exec` again, even without `u`.
		        !UNICODE_REPLACE_BUG && !STICKY_REPLACE_BUG &&
		        typeof replaceValue == 'string' &&
		        !~stringIndexOf(replaceValue, UNSAFE_SUBSTITUTE) &&
		        !~stringIndexOf(replaceValue, '$<') &&
		        !~stringIndexOf(flags, 'y')
		      ) {
		        var res = maybeCallNative(nativeReplace, rx, S, replaceValue);
		        if (res.done) return res.value;
		      }

		      var global = !!~stringIndexOf(flags, 'g');
		      var fullUnicode;
		      if (global) {
		        fullUnicode = !!~stringIndexOf(flags, 'u') || !!~stringIndexOf(flags, 'v');
		        rx.lastIndex = 0;
		      }

		      var results = [];
		      var result;
		      while (true) {
		        result = regExpExec(rx, S);
		        if (result === null) break;

		        push(results, result);
		        if (!global) break;

		        var matchStr = toString(result[0]);
		        if (matchStr === '') rx.lastIndex = advanceStringIndex(S, toLength(rx.lastIndex), fullUnicode);
		      }

		      var accumulatedResult = '';
		      var nextSourcePosition = 0;
		      for (var i = 0; i < results.length; i++) {
		        result = results[i];

		        var resultLength = toLength(result.length);
		        var matched = toString(result[0]);
		        var position = max(min(toIntegerOrInfinity(result.index), S.length), 0);
		        var captures = [];
		        var replacement;
		        // NOTE: This is equivalent to
		        //   captures = result.slice(1).map(maybeToString)
		        // but for some reason `nativeSlice.call(result, 1, result.length)` (called in
		        // the slice polyfill when slicing native arrays) "doesn't work" in safari 9 and
		        // causes a crash (https://pastebin.com/N21QzeQA) when trying to debug it.
		        for (var j = 1; j < resultLength; j++) push(captures, maybeToString(result[j]));
		        var namedCaptures = result.groups;
		        if (functionalReplace) {
		          var replacerArgs = concat([matched], captures, position, S);
		          if (namedCaptures !== undefined) push(replacerArgs, namedCaptures);
		          replacement = toString(apply(replaceValue, undefined, replacerArgs));
		        } else {
		          replacement = getSubstitution(matched, S, position, captures, namedCaptures, replaceValue);
		        }
		        if (position >= nextSourcePosition) {
		          accumulatedResult += stringSlice(S, nextSourcePosition, position) + replacement;
		          nextSourcePosition = position + matched.length;
		        }
		      }

		      return accumulatedResult + stringSlice(S, nextSourcePosition);
		    }
		  ];
		}, REPLACE_BUGS, UNICODE_STRING_BUG || STICKY_STRING_BUG, STICKY_REPLACE_BUG);
		return es_string_replace;
	}

	requireEs_string_replace();

	/*! js-cookie v3.0.8 | MIT */
	function assign (target) {
	  for (var i = 1; i < arguments.length; i++) {
	    var source = arguments[i];
	    for (var key in source) {
	      if (key === '__proto__') continue
	      target[key] = source[key];
	    }
	  }
	  return target
	}

	var defaultConverter = {
	  read: function (value) {
	    if (value[0] === '"') {
	      value = value.slice(1, -1);
	    }
	    return value.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent)
	  },
	  write: function (value) {
	    return encodeURIComponent(value).replace(
	      /%(2[346BF]|3[AC-F]|40|5[BDE]|60|7[BCD])/g,
	      decodeURIComponent
	    )
	  }
	};

	function init(converter, defaultAttributes) {
	  function set(name, value, attributes) {
	    if (typeof document === 'undefined') {
	      return
	    }

	    attributes = assign({}, defaultAttributes, attributes);

	    if (typeof attributes.expires === 'number') {
	      attributes.expires = new Date(Date.now() + attributes.expires * 864e5);
	    }
	    if (attributes.expires) {
	      attributes.expires = attributes.expires.toUTCString();
	    }

	    name = encodeURIComponent(name)
	      .replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent)
	      .replace(/[()]/g, escape);

	    var stringifiedAttributes = '';
	    for (var attributeName in attributes) {
	      if (!attributes[attributeName]) {
	        continue
	      }

	      stringifiedAttributes += '; ' + attributeName;

	      if (attributes[attributeName] === true) {
	        continue
	      }

	      // Considers RFC 6265 section 5.2:
	      // ...
	      // 3.  If the remaining unparsed-attributes contains a %x3B (";")
	      //     character:
	      // Consume the characters of the unparsed-attributes up to,
	      // not including, the first %x3B (";") character.
	      // ...
	      stringifiedAttributes += '=' + attributes[attributeName].split(';')[0];
	    }

	    return (document.cookie =
	      name + '=' + converter.write(value, name) + stringifiedAttributes)
	  }

	  function get(name) {
	    if (typeof document === 'undefined' || (arguments.length && !name)) {
	      return
	    }

	    // To prevent the for loop in the first place assign an empty array
	    // in case there are no cookies at all.
	    var cookies = document.cookie ? document.cookie.split('; ') : [];
	    var jar = {};
	    for (var i = 0; i < cookies.length; i++) {
	      var parts = cookies[i].split('=');
	      var value = parts.slice(1).join('=');

	      try {
	        var found = decodeURIComponent(parts[0]);
	        if (!(found in jar)) jar[found] = converter.read(value, found);
	        if (name === found) {
	          break
	        }
	      } catch (_e) {
	        // Do nothing...
	      }
	    }

	    return name ? jar[name] : jar
	  }

	  return Object.create(
	    {
	      set: set,
	      get: get,
	      remove: function (name, attributes) {
	        set(
	          name,
	          '',
	          assign({}, attributes, {
	            expires: -1
	          })
	        );
	      },
	      withAttributes: function (attributes) {
	        return init(this.converter, assign({}, this.attributes, attributes))
	      },
	      withConverter: function (converter) {
	        return init(assign({}, this.converter, converter), this.attributes)
	      }
	    },
	    {
	      attributes: { value: Object.freeze(defaultAttributes) },
	      converter: { value: Object.freeze(converter) }
	    }
	  )
	}

	var api = init(defaultConverter, { path: '/' });

	var namespace = "wza-assist";
	var domain = "";
	var url = "//dict.youdao.com/dictvoice";
	var config = {
		namespace: namespace,
		domain: domain,
		url: url
	};

	var __domain = config.domain;
	var cookie = {
	  set: function set(key, value, namespace) {
	    var memory = {
	      show: false,
	      // 是否展示无障碍
	      audio: false,
	      // 是否开启声音
	      speed: 'middle',
	      // 语速
	      zomm: 0.1,
	      // 缩放倍数
	      cursor: false,
	      // 是否替换鼠标样式
	      pointer: false,
	      // 是否开启十字线
	      bigtext: false,
	      // 是否开启大字幕
	      overead: false // 是否开启指读
	    };
	    if (api.get(namespace)) {
	      memory = JSON.parse(api.get(namespace));
	    }
	    memory[key] = value;
	    api.set(namespace, JSON.stringify(memory), {
	      domain: __domain
	    });
	  },
	  get: function get(key, namespace) {
	    var __key = '';
	    if (api.get(namespace)) {
	      __key = JSON.parse(api.get(namespace))[key];
	    }
	    return __key;
	  },
	  remove: function remove(namespace) {
	    api.remove(namespace, {
	      domain: __domain
	    });
	  },
	  setTag: function setTag(namespace) {
	    var __key = "".concat(namespace, "-ignore");
	    var __data = [];
	    if (api.get(__key)) {
	      __data = JSON.parse(api.get(__key));
	    }
	    var _location = location,
	      origin = _location.origin,
	      pathname = _location.pathname;
	    var __ignoreUrl = "".concat(origin).concat(pathname);
	    !__data.includes(__ignoreUrl) && __data.push("".concat(origin).concat(pathname));
	    api.set(__key, JSON.stringify(__data), {
	      domain: __domain
	    });
	  },
	  getTag: function getTag(namespace) {
	    var __key = "".concat(namespace, "-ignore");
	    var __data = [];
	    if (api.get(__key)) {
	      __data = JSON.parse(api.get(__key));
	    }
	    return __data;
	  }
	};
	var addEvent = function addEvent(element, type, callback) {
	  var ignore = ['DOMContentLoaded'];
	  var __type = ignore.includes(type) ? type : 'on' + type;
	  if (element.addEventListener) {
	    element.addEventListener(type, callback, false);
	  } else if (element.attachEvent) {
	    element.attachEvent(__type, callback);
	  } else {
	    element[__type] = callback;
	  }
	};
	var removeEvent = function removeEvent(element, type, callback) {
	  var ignore = ['DOMContentLoaded'];
	  var __type = ignore.includes(type) ? type : 'on' + type;
	  if (element.removeEventListener) {
	    element.removeEventListener(type, callback);
	  } else if (element.detachEvent) {
	    element.detachEvent(__type, callback);
	  } else {
	    element[__type] = null;
	  }
	};
	var ruleType = function ruleType(target) {
	  var __role = !!target.getAttribute('role') && target.getAttribute('role').toUpperCase() || target.tagName.toUpperCase();
	  var __roleName = {
	    IMG: '图片',
	    BUTTON: '按钮',
	    INPUT: '输入框',
	    CHECKBOX: '复选框',
	    RADIO: '单选框',
	    OPTION: '下拉框',
	    A: '链接'
	  };
	  if (__role == 'INPUT') {
	    if (target.type == 'radio') {
	      return '单选框';
	    } else if (target.type == 'checkbox') {
	      // button reset file
	      return '复选框';
	    } else if (target.type == 'text') {
	      // button reset file
	      return '文本框';
	    } else if (target.type == 'submit') {
	      return '提交按钮';
	    } else if (target.type == 'reset') {
	      return '重置按钮';
	    } else if (target.type == 'password') {
	      return '密码输入框';
	    } else {
	      return '输入框';
	    }
	  }
	  return __roleName[__role] || '文本';
	};
	var parseTagText = function parseTagText(target) {
	  var __name = ruleType(target);
	  var __role = !!target.getAttribute('role') && target.getAttribute('role').toUpperCase();
	  if (__role === 'A' || target.tagName === 'A') {
	    console.log('这是一个链接:' + target.alt || target.title || target.innerText);
	    return "\u94FE\u63A5 ".concat(target.alt || target.title || target.innerText);
	  }
	  if (target.children.length === 0) {
	    if (__role === 'IMG' || target.tagName === 'IMG') {
	      console.log('这是一张图片:' + target.alt || target.title);
	      return "\u56FE\u7247 ".concat(target.alt || target.title);
	    }
	    if (__role === 'BUTTON' || target.tagName === 'BUTTON') {
	      console.log('这是一个按钮:' + target.innerText);
	      return "\u6309\u94AE ".concat(target.alt || target.title || target.innerText);
	    }
	    if (__role === 'INPUT' || target.tagName === 'INPUT') {
	      console.log("\u8FD9\u662F\u4E00\u4E2A".concat(__name, ":") + target.alt || target.title || target.value);
	      return "".concat(__name, " ").concat(target.alt || target.title || target.value);
	    }
	    if (__role === 'LABEL' || target.tagName === 'LABEL') {
	      var __linkId = target.getAttribute('for');
	      var __linkDom = document.getElementById(__linkId);
	      if (!!__linkDom && !!__linkDom.type && __linkDom.type == 'radio') {
	        console.log("\u8FD9\u662F\u4E00\u4E2A\u5355\u9009:" + target.alt || target.title || target.innerText);
	        return "\u5355\u9009 ".concat(target.alt || target.title || target.innerText);
	      }
	    }
	    if (target.alt || target.title || target.innerText) {
	      console.log("".concat(__name, " ").concat(target.alt || target.title || target.innerText));
	      return "".concat(__name, " ").concat(target.alt || target.title || target.innerText);
	    }
	    return '';
	  }
	  if (target.children.length < 5 && (target.alt || target.title || target.innerText)) {
	    console.log("".concat(__name, " ").concat(target.alt || target.title || target.innerText));
	    return "".concat(__name, " ").concat(target.alt || target.title || target.innerText);
	  }
	  return '';
	};
	var trim = function trim(s) {
	  return s.replace(/(^\s*)|(\s*$)/g, "");
	};

	/**
	 * 判断是否是IE
	 */
	var isIE = function isIE() {
	  if (!!window.ActiveXobject || "ActiveXObject" in window) {
	    return true;
	  } else {
	    return false;
	  }
	};
	/**
	 * 判断是否是IE11
	 */
	var isIE11 = function isIE11() {
	  if (/Trident\/7\./.test(navigator.userAgent)) {
	    return true;
	  } else {
	    return false;
	  }
	};
	var isFirefox = function isFirefox() {
	  var ua = navigator.userAgent;
	  if (ua.indexOf('Firefox') > -1) {
	    return true;
	  }
	  return false;
	};
	var removeNode = function removeNode(item) {
	  if (isIE() || isIE11()) {
	    item.removeNode(true);
	  } else {
	    item.remove();
	  }
	};

	var es_array_from = {};

	var arrayFrom;
	var hasRequiredArrayFrom;

	function requireArrayFrom () {
		if (hasRequiredArrayFrom) return arrayFrom;
		hasRequiredArrayFrom = 1;
		var bind = requireFunctionBindContext();
		var call = requireFunctionCall();
		var anObject = requireAnObject();
		var toObject = requireToObject();
		var callWithSafeIterationClosing = requireCallWithSafeIterationClosing();
		var isArrayIteratorMethod = requireIsArrayIteratorMethod();
		var isConstructor = requireIsConstructor();
		var lengthOfArrayLike = requireLengthOfArrayLike();
		var createProperty = requireCreateProperty();
		var setArrayLength = requireArraySetLength();
		var getIterator = requireGetIteratorInternal();
		var getIteratorMethod = requireGetIteratorMethodInternal();
		var iteratorClose = requireIteratorClose();
		var doesNotExceedSafeInteger = requireDoesNotExceedSafeInteger();

		var $Array = Array;

		// `Array.from` method implementation
		// https://tc39.es/ecma262/#sec-array.from
		arrayFrom = function from(arrayLike /* , mapfn = undefined, thisArg = undefined */) {
		  var IS_CONSTRUCTOR = isConstructor(this);
		  var argumentsLength = arguments.length;
		  var mapfn = argumentsLength > 1 ? arguments[1] : undefined;
		  var mapping = mapfn !== undefined;
		  if (mapping) mapfn = bind(mapfn, argumentsLength > 2 ? arguments[2] : undefined);
		  var O = toObject(arrayLike);
		  var iteratorMethod = getIteratorMethod(arrayLike);
		  var index = 0;
		  var length, result, step, iterator, next, value;
		  // if the target is not iterable or it's an array with the default iterator - use a simple case
		  if (iteratorMethod !== undefined && !(this === $Array && isArrayIteratorMethod(iteratorMethod))) {
		    result = IS_CONSTRUCTOR ? new this() : [];
		    iterator = getIterator(arrayLike, iteratorMethod);
		    next = iterator.next;
		    while (!(step = anObject(call(next, iterator))).done) {
		      value = mapping ? callWithSafeIterationClosing(iterator, mapfn, [step.value, index], true) : step.value;
		      try {
		        createProperty(result, index++, value);
		        // the index of the next value should be checked before requesting it
		        doesNotExceedSafeInteger(index + 1);
		      } catch (error) {
		        iteratorClose(iterator, 'throw', error);
		      }
		    }
		  } else {
		    length = lengthOfArrayLike(O);
		    result = IS_CONSTRUCTOR ? new this(length) : $Array(length);
		    for (;length > index; index++) {
		      value = mapping ? mapfn(O[index], index) : O[index];
		      createProperty(result, index, value);
		      // array iterators check the length on each step
		      if (iteratorMethod !== undefined) length = lengthOfArrayLike(O);
		    }
		  }
		  setArrayLength(result, index);
		  return result;
		};
		return arrayFrom;
	}

	var checkCorrectnessOfIteration;
	var hasRequiredCheckCorrectnessOfIteration;

	function requireCheckCorrectnessOfIteration () {
		if (hasRequiredCheckCorrectnessOfIteration) return checkCorrectnessOfIteration;
		hasRequiredCheckCorrectnessOfIteration = 1;
		var defineProperty = requireObjectDefineProperty().f;
		var wellKnownSymbol = requireWellKnownSymbol();

		var ITERATOR = wellKnownSymbol('iterator');
		var SAFE_CLOSING = false;

		try {
		  var called = 0;
		  var iteratorWithReturn = {
		    next: function () {
		      return { done: !!called++ };
		    },
		    'return': function () {
		      SAFE_CLOSING = true;
		    }
		  };
		  // eslint-disable-next-line unicorn/no-immediate-mutation -- ES3 syntax limitation
		  iteratorWithReturn[ITERATOR] = function () {
		    return this;
		  };
		  // eslint-disable-next-line es/no-array-from, no-throw-literal -- required for testing
		  Array.from(iteratorWithReturn, function () { throw 2; });
		} catch (error) { /* empty */ }

		checkCorrectnessOfIteration = function (exec, SKIP_CLOSING) {
		  try {
		    if (!SKIP_CLOSING && !SAFE_CLOSING) return false;
		  } catch (error) { return false; } // workaround of old WebKit + `eval` bug
		  var ITERATION_SUPPORT = false;
		  var NEXT_REREAD = false;
		  var STEP_ERRORS_CLOSING = false;
		  var object = {};
		  // V8 ~ Chrome < 65, Firefox < 60, Safari < 11 and ChakraCore read `next` on each step instead of once.
		  // It also covers ChakraCore and Firefox < 45 calling `@@iterator` of a primitive with its wrapper object:
		  // a direct check of that needs a temporary method on a built-in prototype, which deoptimizes the prototype
		  try {
		    object[ITERATOR] = function () {
		      var iterator = {
		        next: function () {
		          var done = ITERATION_SUPPORT;
		          ITERATION_SUPPORT = true;
		          iterator.next = function () {
		            NEXT_REREAD = true;
		            return { done: true };
		          };
		          return { done: done, value: [{}, {}] };
		        }
		      };
		      return iterator;
		    };
		    exec(object);
		  } catch (error) { /* empty */ }
		  // V8 ~ Chrome 51-53 and Rhino, and for some consumers modern V8 and Hermes,
		  // incorrectly close the iterator on errors from IteratorStepValue
		  // https://github.com/mozilla/rhino/issues/2627
		  if (ITERATION_SUPPORT) try {
		    object[ITERATOR] = function () {
		      return {
		        next: function () {
		          // eslint-disable-next-line no-throw-literal -- required for testing
		          return defineProperty({}, 'value', { get: function () { throw 1; } });
		        },
		        'return': function () {
		          STEP_ERRORS_CLOSING = true;
		        }
		      };
		    };
		    exec(object);
		  } catch (error) { /* empty */ }
		  return ITERATION_SUPPORT && !NEXT_REREAD && !STEP_ERRORS_CLOSING;
		};
		return checkCorrectnessOfIteration;
	}

	var environmentWebkitVersion;
	var hasRequiredEnvironmentWebkitVersion;

	function requireEnvironmentWebkitVersion () {
		if (hasRequiredEnvironmentWebkitVersion) return environmentWebkitVersion;
		hasRequiredEnvironmentWebkitVersion = 1;
		var userAgent = requireEnvironmentUserAgent();

		var webkit = !/Ladybird\//.test(userAgent) && userAgent.match(/AppleWebKit\/(\d+)\./);

		environmentWebkitVersion = !!webkit && +webkit[1];
		return environmentWebkitVersion;
	}

	var iteratorResultWebkitBug;
	var hasRequiredIteratorResultWebkitBug;

	function requireIteratorResultWebkitBug () {
		if (hasRequiredIteratorResultWebkitBug) return iteratorResultWebkitBug;
		hasRequiredIteratorResultWebkitBug = 1;
		var fails = requireFails();
		var getOwnPropertyDescriptor = requireObjectGetOwnPropertyDescriptor().f;
		var WEBKIT_VERSION = requireEnvironmentWebkitVersion();

		// Safari 14 / iOS 14 JSC can accept primitive iterator results after warming up.
		// Both Array.from and %TypedArray%.from use the affected for-of implementation.
		// Exclude Blink's frozen AppleWebKit/537.36 UA, then detect the older JSC
		// generation by its shared throwing caller / arguments accessor.
		// Safari 15+ and Bun have separate accessors. Read descriptors without invoking them.
		iteratorResultWebkitBug = WEBKIT_VERSION > 537 && !fails(function () {
		  var prototype = Function.prototype;
		  var caller = getOwnPropertyDescriptor(prototype, 'caller');
		  var args = getOwnPropertyDescriptor(prototype, 'arguments');
		  return !caller || !args || typeof caller.get != 'function' || caller.get !== args.get;
		});
		return iteratorResultWebkitBug;
	}

	var hasRequiredEs_array_from;

	function requireEs_array_from () {
		if (hasRequiredEs_array_from) return es_array_from;
		hasRequiredEs_array_from = 1;
		var $ = require_export();
		var from = requireArrayFrom();
		var checkCorrectnessOfIteration = requireCheckCorrectnessOfIteration();
		var ITERATOR_RESULT_WEBKIT_BUG = requireIteratorResultWebkitBug();
		var fails = requireFails();
		var wellKnownSymbol = requireWellKnownSymbol();

		var ITERATOR = wellKnownSymbol('iterator');
		var STOP = {};

		// V8 ~ Chrome < 66 and Firefox < 77 lose an error of the callback when the iterator `return` is not callable.
		// It also covers V8 calling `@@iterator` of a primitive with its wrapper object: a direct check of that needs
		// a temporary method on a built-in prototype, which deoptimizes the prototype
		var LOSES_CALLBACK_ERROR = fails(function () {
		  var iterable = {};
		  // eslint-disable-next-line unicorn/no-immediate-mutation -- ES3 syntax limitation
		  iterable[ITERATOR] = function () {
		    return { next: function () { return { done: false, value: 1 }; }, 'return': 1 };
		  };
		  try {
		    // eslint-disable-next-line es/no-array-from -- required for testing
		    Array.from(iterable, function () { throw STOP; });
		  } catch (error) {
		    if (error !== STOP) throw error;
		  }
		});

		var INCORRECT_ITERATION = ITERATOR_RESULT_WEBKIT_BUG || LOSES_CALLBACK_ERROR || !checkCorrectnessOfIteration(function (iterable) {
		  // eslint-disable-next-line es/no-array-from -- required for testing
		  Array.from(iterable);
		});

		// `Array.from` method
		// https://tc39.es/ecma262/#sec-array.from
		$({ target: 'Array', stat: true, forced: INCORRECT_ITERATION }, {
		  from: from
		});
		return es_array_from;
	}

	requireEs_array_from();

	var es_array_slice = {};

	var mayTruncateToNegativeZero;
	var hasRequiredMayTruncateToNegativeZero;

	function requireMayTruncateToNegativeZero () {
		if (hasRequiredMayTruncateToNegativeZero) return mayTruncateToNegativeZero;
		hasRequiredMayTruncateToNegativeZero = 1;
		// -0, -0.5 and alike; anything but a number or `undefined` could turn into them only through its conversion
		mayTruncateToNegativeZero = function (argument) {
		  return typeof argument == 'number' ? argument > -1 && 1 / argument < 0 : argument !== undefined;
		};
		return mayTruncateToNegativeZero;
	}

	var hasRequiredEs_array_slice;

	function requireEs_array_slice () {
		if (hasRequiredEs_array_slice) return es_array_slice;
		hasRequiredEs_array_slice = 1;
		var $ = require_export();
		var globalThis = requireGlobalThis();
		var fails = requireFails();
		var hasIndex = requireArrayHasIndex();
		var hasOwn = requireHasOwnProperty();
		var isArray = requireIsArray();
		var toAbsoluteIndex = requireToAbsoluteIndex();
		var lengthOfArrayLike = requireLengthOfArrayLike();
		var toIndexedObject = requireToIndexedObject();
		var createProperty = requireCreateProperty();
		var getOwnPropertyNames = requireObjectGetOwnPropertyNames().f;
		var getPrototypeOf = requireObjectGetPrototypeOf();
		var setPrototypeOf = requireObjectSetPrototypeOf();
		var setArrayLength = requireArraySetLength();
		var arraySpeciesConstructor = requireArraySpeciesConstructor();
		var arrayMethodHasSpeciesSupport = requireArrayMethodHasSpeciesSupport();
		var arrayMethodSetsPositiveLength = requireArrayMethodSetsPositiveLength();
		var mayTruncateToNegativeZero = requireMayTruncateToNegativeZero();
		var nativeSlice = requireArraySlice();
		var V8_VERSION = requireEnvironmentV8Version();
		var wellKnownSymbol = requireWellKnownSymbol();

		// V8 3.15 - 3.29 can assign elements through inherited setters. Earlier versions can invoke
		// accessors just by listing the names on Object.prototype. In NodeJS, environment-v8-version returns 1 for V8 3.x.
		// https://github.com/v8/v8/commit/af824eab8f7910e75bb38ce915deb514e62a0be7
		var versions = V8_VERSION === 1 && globalThis.process && globalThis.process.versions;
		var CHECK_PROTOTYPES = V8_VERSION >= 25 && V8_VERSION < 40 || versions && /^3\.(?:1[5-9]|2\d)\./.test(versions.v8);
		var ObjectPrototype = Object.prototype;
		var $Array = Array;
		var ArrayPrototype = $Array.prototype;
		var SPECIES = wellKnownSymbol('species');
		var max = Math.max;
		var NO_PROXY = typeof globalThis.Proxy != 'function';

		var isSimpleBound = function (value) {
		  var type = typeof value;
		  return value === undefined || value === null || type === 'number' || type === 'string' || type === 'boolean';
		};

		var HAS_SPECIES_SUPPORT = !CHECK_PROTOTYPES && arrayMethodHasSpeciesSupport('slice');

		// An end that truncates to -0 is kept as -0: V8 5.1 - 6.3 set it as the `length` of the result,
		// V8 6.4 - 8.1 pass it to the species constructor while elements follow the start.
		// https://github.com/v8/v8/commit/b590679496e829fd2f88ba4494072f0196c979de
		// https://issues.chromium.org/issues/42200281
		var NEGATIVE_ZERO_END = HAS_SPECIES_SUPPORT && !arrayMethodSetsPositiveLength([].slice, [0, -0]);

		// V8 5.1 - 6.3 skip writing the `length` of a species result when the end falls before the start, ChakraCore - of any
		// empty one, so it fails the probe above too.
		// https://github.com/v8/v8/commit/b590679496e829fd2f88ba4494072f0196c979de
		// https://github.com/chakra-core/ChakraCore/blob/a75335bb5ab3905236902b2aede192ab64eed9df/lib/Runtime/Library/JavascriptArray.cpp#L6451-L6455
		var SKIPS_EMPTY_LENGTH = HAS_SPECIES_SUPPORT && !arrayMethodSetsPositiveLength([].slice, [1, 0]);

		// ChakraCore copies only up to the current length, so when the bounds conversion or the species lookup shrinks an array
		// with indices on its own prototype, the inherited elements of the dropped range are lost
		// https://github.com/chakra-core/ChakraCore/blob/a75335bb5ab3905236902b2aede192ab64eed9df/lib/Runtime/Library/JavascriptArray.cpp#L11318
		var LOSES_INHERITED_ELEMENTS = HAS_SPECIES_SUPPORT && !!setPrototypeOf && fails(function () {
		  var array = setPrototypeOf([0, 0], setPrototypeOf({ 1: 1 }, ArrayPrototype));
		  var start = { valueOf: function () {
		    array.length = 1;
		    return 0;
		  } };
		  return nativeSlice(array, start)[1] !== 1;
		});

		// ChakraCore truncates the start of an array-like to 32 bits and does not read index 2 ** 32 - 1, which is not an
		// array index; Firefox < 55 clamps array-like `length` to 32 bits and Safari < 14 converts it to a 32-bit unsigned integer
		// https://github.com/chakra-core/ChakraCore/blob/a75335bb5ab3905236902b2aede192ab64eed9df/lib/Runtime/Library/JavascriptArray.cpp#L6445-L6446
		// https://bugzilla.mozilla.org/show_bug.cgi?id=924058
		// https://bugs.webkit.org/show_bug.cgi?id=211205
		var LOSES_LARGE_INDICES = HAS_SPECIES_SUPPORT && fails(function () {
		  var result = nativeSlice({ length: 4294967298, 4294967295: 1, 4294967296: 2 }, 4294967295);
		  return result[0] !== 1 || result[1] !== 2;
		});

		var FORCED = !HAS_SPECIES_SUPPORT || NEGATIVE_ZERO_END || SKIPS_EMPTY_LENGTH || LOSES_INHERITED_ELEMENTS || LOSES_LARGE_INDICES;

		// `Array.prototype.slice` method
		// https://tc39.es/ecma262/#sec-array.prototype.slice
		// fallback for not array-like ES3 strings and DOM objects
		$({ target: 'Array', proto: true, forced: FORCED }, {
		  slice: function slice(start, end) {
		    var Species;
		    // only an array with another prototype or an own `constructor` gets another species (unless `Array.prototype` or
		    // `Array` is changed), so only there the native may keep -0 or skip writing `length`; the check calls no
		    // `constructor` getter, a proxy sees its traps; ChakraCore loses inherited elements only of an array with another
		    // prototype, large indices - of a non-array
		    if (HAS_SPECIES_SUPPORT
		      && !((SKIPS_EMPTY_LENGTH || NEGATIVE_ZERO_END && mayTruncateToNegativeZero(end)) && isArray(this)
		        && (hasOwn(this, 'constructor') || getPrototypeOf(this) !== ArrayPrototype))
		      && (!LOSES_INHERITED_ELEMENTS || !isArray(this) || getPrototypeOf(this) === ArrayPrototype)
		      && (!LOSES_LARGE_INDICES || isArray(this))) {
		      return nativeSlice(this, start, end);
		    }
		    // fast path for plain arrays on engines without proper `@@species` support (e.g. Hermes, Rhino, legacy engines);
		    // primitive bounds cannot shrink the array, and branching on `end === undefined` avoids IE <= 8 treating it as 0
		    // Rhino 1.7.13 throws a Java exception in Array.isArray on an undefined receiver
		    if (!CHECK_PROTOTYPES && !HAS_SPECIES_SUPPORT && this !== undefined && isArray(this)
		      && isSimpleBound(start) && isSimpleBound(end)
		      && ArrayPrototype.constructor === $Array
		      && !hasOwn(this, 'constructor') && getPrototypeOf(this) === ArrayPrototype
		      && ((Species = $Array[SPECIES]) === $Array || Species === undefined || Species === null)) {
		      return end === undefined ? nativeSlice(this, start) : nativeSlice(this, start, end);
		    }
		    var O = toIndexedObject(this);
		    var length = lengthOfArrayLike(O);
		    var k = toAbsoluteIndex(start, length);
		    var fin = end === undefined ? length : toAbsoluteIndex(end, length);
		    var Constructor = Species !== undefined ? Species : arraySpeciesConstructor(O);
		    // Bound or species conversion may have shortened the source.
		    // Keep sparse arrays fast. Old V8 lists indices first. Check after both conversions, which may add setters.
		    if ((NO_PROXY || CHECK_PROTOTYPES) && Constructor === $Array && isArray(O) && fin <= O.length
		      && (!CHECK_PROTOTYPES || !ArrayPrototype.length && getPrototypeOf(ArrayPrototype) === ObjectPrototype
		        && !(getOwnPropertyNames(ObjectPrototype)[0] >= 0))) {
		      return nativeSlice(O, k, fin);
		    }
		    var result = new Constructor(max(fin - k, 0));
		    var n;
		    for (n = 0; k < fin; k++, n++) if (hasIndex(O, k)) createProperty(result, n, O[k]);
		    setArrayLength(result, n);
		    return result;
		  }
		});
		return es_array_slice;
	}

	requireEs_array_slice();

	var es_array_splice = {};

	var deletePropertyOrThrow;
	var hasRequiredDeletePropertyOrThrow;

	function requireDeletePropertyOrThrow () {
		if (hasRequiredDeletePropertyOrThrow) return deletePropertyOrThrow;
		hasRequiredDeletePropertyOrThrow = 1;
		var tryToString = requireTryToString();

		var $TypeError = TypeError;

		deletePropertyOrThrow = function (O, P) {
		  if (!delete O[P]) throw new $TypeError('Cannot delete property ' + tryToString(P) + ' of ' + tryToString(O));
		};
		return deletePropertyOrThrow;
	}

	var arraySpliceTestObject;
	var hasRequiredArraySpliceTestObject;

	function requireArraySpliceTestObject () {
		if (hasRequiredArraySpliceTestObject) return arraySpliceTestObject;
		hasRequiredArraySpliceTestObject = 1;
		var call = requireFunctionCall();
		var defineProperty = requireObjectDefineProperty().f;

		var stop = function () { throw new Error('Unexpected index access'); };
		var guard = { get: stop, set: stop };

		arraySpliceTestObject = function (method, start) {
		  // Reject shims that copy skipped indices before trying a large length.
		  var O = {};
		  var length = 2;
		  var reads = 0;
		  O[1] = O;
		  defineProperty(O, 'length', {
		    get: function () { reads++; return length; },
		    set: function (value) { length = value; }
		  });
		  defineProperty(O, 0, guard);
		  var result = call(method, O, start, 1);
		  if (reads !== 1 || length !== 2 - start || result.length !== 1 || result[0] !== O) stop();
		  length = 0x1FFFFFFFFFFFFF;
		  return defineProperty(O, length - 3, guard);
		};
		return arraySpliceTestObject;
	}

	var hasRequiredEs_array_splice;

	function requireEs_array_splice () {
		if (hasRequiredEs_array_splice) return es_array_splice;
		hasRequiredEs_array_splice = 1;
		var $ = require_export();
		var apply = requireFunctionApply();
		var hasIndex = requireArrayHasIndex();
		var hasOwn = requireHasOwnProperty();
		var isArray = requireIsArray();
		var toObject = requireToObject();
		var toAbsoluteIndex = requireToAbsoluteIndex();
		var toIntegerOrInfinity = requireToIntegerOrInfinity();
		var lengthOfArrayLike = requireLengthOfArrayLike();
		var getPrototypeOf = requireObjectGetPrototypeOf();
		var setArrayLength = requireArraySetLength();
		var doesNotExceedSafeInteger = requireDoesNotExceedSafeInteger();
		var arraySpeciesCreate = requireArraySpeciesCreate();
		var createProperty = requireCreateProperty();
		var deletePropertyOrThrow = requireDeletePropertyOrThrow();
		var arrayMethodHasSpeciesSupport = requireArrayMethodHasSpeciesSupport();
		var arrayMethodSetsPositiveLength = requireArrayMethodSetsPositiveLength();
		var mayTruncateToNegativeZero = requireMayTruncateToNegativeZero();
		var createSpliceTestObject = requireArraySpliceTestObject();

		var ArrayPrototype = Array.prototype;
		var nativeSplice = ArrayPrototype.splice;
		var max = Math.max;
		var min = Math.min;
		var NATIVE_ON_ARRAYS;
		var NATIVE_WITH_FEW_ITEMS;
		var NEGATIVE_ZERO_COUNT;

		var rejectsOverflow = function () {
		  var O = createSpliceTestObject(nativeSplice, 1);
		  var length = O.length;
		  try {
		    apply(nativeSplice, O, arguments);
		  } catch (error) {
		    return error instanceof TypeError && O.length === length && !(length - 1 in O) && !(length in O);
		  }
		};

		// V8 < 6.8, Firefox < 55, Safari < 14, Chakra and Hermes 0.12 - 0.13 miss the length limit.
		// V8 7.1+ rounds length + insertCount before subtracting actualDeleteCount.
		// https://issues.chromium.org/issues/42210878
		// https://issues.chromium.org/issues/42210878#comment18
		var FORCED = function () {
		  if (typeof nativeSplice != 'function' || !arrayMethodHasSpeciesSupport('splice')) return true;
		  var keepsLimit = rejectsOverflow(-1, 1, 0, 0);
		  // A deletion count that truncates to -0 is kept as -0: V8 5.1 passes it to the species constructor,
		  // V8 5.1 - 7.0 set it as the `length` of the result, V8 7.1 - 8.1 do both while elements follow the start.
		  // https://issues.chromium.org/issues/42208335
		  // https://github.com/v8/v8/commit/fd334b3216488011b368ec4652819e08c38d0d36
		  // https://issues.chromium.org/issues/42200281
		  NEGATIVE_ZERO_COUNT = !arrayMethodSetsPositiveLength(nativeSplice, [0, -0]);
		  if (keepsLimit && !NEGATIVE_ZERO_COUNT) return false;
		  NATIVE_WITH_FEW_ITEMS = keepsLimit || rejectsOverflow(-1, 0, 0);
		  NATIVE_ON_ARRAYS = true;
		  return true;
		};

		// `Array.prototype.splice` method
		// https://tc39.es/ecma262/#sec-array.prototype.splice
		$({ target: 'Array', proto: true, forced: FORCED }, {
		  splice: function splice(start, deleteCount /* , ...items */) {
		    var argumentsLength = arguments.length;
		    // Keep native species lookup on arrays, unless the native keeps -0 from the deletion count on an array with
		    // another prototype or an own `constructor` (unless `Array.prototype` or `Array` is changed); the check calls no
		    // `constructor` getter, a proxy sees its traps. An array proxy can still report a length above 2^32 - 1.
		    if ((NATIVE_WITH_FEW_ITEMS && (argumentsLength < 4 || deleteCount === 0) || NATIVE_ON_ARRAYS && isArray(this))
		      && !(NEGATIVE_ZERO_COUNT && mayTruncateToNegativeZero(deleteCount) && isArray(this)
		        && (hasOwn(this, 'constructor') || getPrototypeOf(this) !== ArrayPrototype))) {
		      return apply(nativeSplice, this, arguments);
		    }
		    var O = toObject(this);
		    var len = lengthOfArrayLike(O);
		    var actualStart = toAbsoluteIndex(start, len);
		    var insertCount, actualDeleteCount, newLen, A, k, from, to;
		    if (argumentsLength === 0) {
		      insertCount = actualDeleteCount = 0;
		    } else if (argumentsLength === 1) {
		      insertCount = 0;
		      actualDeleteCount = len - actualStart;
		    } else {
		      insertCount = argumentsLength - 2;
		      actualDeleteCount = min(max(toIntegerOrInfinity(deleteCount), 0), len - actualStart);
		    }
		    newLen = doesNotExceedSafeInteger(len - actualDeleteCount + insertCount);
		    A = arraySpeciesCreate(O, actualDeleteCount);
		    for (k = 0; k < actualDeleteCount; k++) {
		      from = actualStart + k;
		      if (hasIndex(O, from)) createProperty(A, k, O[from]);
		    }
		    setArrayLength(A, actualDeleteCount);
		    if (insertCount < actualDeleteCount) {
		      for (k = actualStart; k < len - actualDeleteCount; k++) {
		        from = k + actualDeleteCount;
		        to = k + insertCount;
		        if (hasIndex(O, from)) O[to] = O[from];
		        else deletePropertyOrThrow(O, to);
		      }
		      for (k = len; k > newLen; k--) deletePropertyOrThrow(O, k - 1);
		    } else if (insertCount > actualDeleteCount) {
		      for (k = len - actualDeleteCount; k > actualStart; k--) {
		        from = k + actualDeleteCount - 1;
		        to = k + insertCount - 1;
		        if (hasIndex(O, from)) O[to] = O[from];
		        else deletePropertyOrThrow(O, to);
		      }
		    }
		    for (k = 0; k < insertCount; k++) {
		      O[k + actualStart] = arguments[k + 2];
		    }
		    setArrayLength(O, newLen);
		    return A;
		  }
		});
		return es_array_splice;
	}

	requireEs_array_splice();

	var es_function_name = {};

	var hasRequiredEs_function_name;

	function requireEs_function_name () {
		if (hasRequiredEs_function_name) return es_function_name;
		hasRequiredEs_function_name = 1;
		var DESCRIPTORS = requireDescriptors();
		var FUNCTION_NAME_EXISTS = requireFunctionName().EXISTS;
		var uncurryThis = requireFunctionUncurryThis();
		var defineBuiltInAccessor = requireDefineBuiltInAccessor();

		var FunctionPrototype = Function.prototype;
		var functionToString = uncurryThis(FunctionPrototype.toString);
		var nameRE = /function\b(?:\s|\/\*[\S\s]*?\*\/|\/\/[^\n\r\u2028\u2029]*[\n\r\u2028\u2029]+)*([^\s(/]*)/;
		var regExpExec = uncurryThis(nameRE.exec);
		var NAME = 'name';

		// Function instances `.name` property
		// https://tc39.es/ecma262/#sec-function-instances-name
		if (DESCRIPTORS && !FUNCTION_NAME_EXISTS) {
		  defineBuiltInAccessor(FunctionPrototype, NAME, {
		    configurable: true,
		    get: function () {
		      try {
		        return regExpExec(nameRE, functionToString(this))[1];
		      } catch (error) {
		        return '';
		      }
		    }
		  });
		}
		return es_function_name;
	}

	requireEs_function_name();

	function _createForOfIteratorHelper(e, t) { var _n = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"]; if (!_n) { if (Array.isArray(e) || (_n = _unsupportedIterableToArray(e)) || t) { _n && (e = _n); var o = 0, F = function F() {}; return { s: F, n: function n() { return o >= e.length ? { done: true } : { done: false, value: e[o++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var a, i, u = true; return { s: function s() { _n = _n.call(e); }, n: function n() { u = true; var r = _n.next(); return r.done ? { done: true } : { value: r.value, done: u = false }; }, e: function e(r) { a = true, i = r; }, f: function f() { try { if (!u) { var r = _n.return; if (null != r && (r = r.call(_n), Object(r) !== r)) throw TypeError("iterator result is not an object"); } } finally { if (a) throw i; } } }; }
	function _unsupportedIterableToArray(t, e) { if (t) { if ("string" == typeof t) return _arrayLikeToArray(t, e); var o = {}.toString.call(t).slice(8, -1); return "Object" === o && t.constructor && (o = t.constructor.name), "Map" === o || "Set" === o ? Array.from(t) : "Arguments" === o || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? _arrayLikeToArray(t, e) : void 0; } }
	function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
	var pubSub = {
	  list: {},
	  subscribe: function subscribe(key, fn) {
	    if (!this.list[key]) this.list[key] = [];
	    this.list[key].push(fn);
	  },
	  unsubscribe: function unsubscribe(key, fn) {
	    var fnList = this.list[key];
	    if (!fnList) return false;
	    if (!fn) {
	      // 不传入指定的方法，清空所用 key 下的订阅
	      fnList && (fnList.length = 0);
	    } else {
	      fnList.forEach(function (item, index) {
	        item === fn && fnList.splice(index, 1);
	      });
	    }
	  },
	  publish: function publish(key) {
	    var fnList = this.list[key];
	    if (!fnList) return false;
	    for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
	      args[_key - 1] = arguments[_key];
	    }
	    var _iterator = _createForOfIteratorHelper(this.list[key]),
	      _step;
	    try {
	      for (_iterator.s(); !(_step = _iterator.n()).done;) {
	        var fn = _step.value;
	        !!fn && fn.call.apply(fn, [this].concat(args));
	      }
	    } catch (err) {
	      _iterator.e(err);
	    } finally {
	      _iterator.f();
	    }
	  }
	};

	function _typeof$1(o) { "@babel/helpers - typeof"; return _typeof$1 = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof$1(o); }
	function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
	function _objectSpread(r) { for (var t = 1; t < arguments.length; t++) { var o = null != arguments[t] ? arguments[t] : {}; t % 2 ? ownKeys(Object(o), true).forEach(function (t) { _defineProperty(r, t, o[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(r, Object.getOwnPropertyDescriptors(o)) : ownKeys(Object(o)).forEach(function (e) { Object.defineProperty(r, e, Object.getOwnPropertyDescriptor(o, e)); }); } return r; }
	function _defineProperty(r, t, o) { return (t = _toPropertyKey$1(t)) in r ? Object.defineProperty(r, t, { value: o, enumerable: true, configurable: true, writable: true }) : r[t] = o, r; }
	function _classCallCheck$1(a, o) { if (!{}.isPrototypeOf.call(o.prototype, a)) throw new TypeError("Cannot call a class as a function"); }
	function _defineProperties$1(r, t) { for (var o = 0; o < t.length; o++) { var i = t[o]; i.enumerable = i.enumerable || false, i.configurable = true, "value" in i && (i.writable = true), Object.defineProperty(r, _toPropertyKey$1(i.key), i); } }
	function _createClass$1(e, r, t) { return r && _defineProperties$1(e.prototype, r), Object.defineProperty(e, "prototype", { writable: false }), e; }
	function _toPropertyKey$1(r) { var o = _toPrimitive$1(r, "string"); return "symbol" == _typeof$1(o) ? o : o + ""; }
	function _toPrimitive$1(t, e) { if ("object" != _typeof$1(t) && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive$1.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != _typeof$1(o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
	var Base = /*#__PURE__*/function () {
	  function Base() {
	    _classCallCheck$1(this, Base);
	    this.config = {
	      namespace: 'wza-assist',
	      domain: '.xxx.com',
	      url: ''
	    };
	    this.message = pubSub;
	    this.tmplStyle = [];
	    this.tmplHtml = [];
	    this.registeOpen();
	  }
	  return _createClass$1(Base, [{
	    key: "mergeConfig",
	    value: function mergeConfig(opts) {
	      this.config = _objectSpread(_objectSpread({}, this.config), opts);
	      this.creatContainer();
	    }
	  }, {
	    key: "use",
	    value: function use(plugin) {
	      for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
	        args[_key - 1] = arguments[_key];
	      }
	      plugin.init.apply(plugin, [this].concat(args));
	    }
	  }, {
	    key: "useEvent",
	    value: function useEvent(plugin) {
	      for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) {
	        args[_key2 - 1] = arguments[_key2];
	      }
	      plugin.setEvents.apply(plugin, [this].concat(args));
	    }
	  }, {
	    key: "creatContainer",
	    value: function creatContainer() {
	      var namespace = this.config.namespace;
	      if (document.getElementById(namespace)) {
	        return;
	      }
	      var Container = document.createElement("div");
	      Container.id = namespace;
	      document.body.appendChild(Container);
	    }
	  }, {
	    key: "registeOpen",
	    value: function registeOpen() {
	      var _this = this;
	      addEvent(document, 'click', function (event) {
	        var event = window.event || event;
	        var target = event.target || event.srcElement;
	        if (target.getAttribute('id') == 'assist-open') {
	          if (!_this.existIgnore()) {
	            _this.show();
	            _this.message.publish('openState', true);
	          } else {
	            var namespace = _this.config.namespace;
	            cookie.set('show', true, namespace);
	            var __href = document.getElementById('assist-open').getAttribute('assist-href');
	            window.location.href = __href;
	          }
	        }
	      });
	    }
	  }, {
	    key: "isShow",
	    value: function isShow() {
	      var _this2 = this;
	      var namespace = this.config.namespace;
	      addEvent(window, 'DOMContentLoaded', function () {
	        if (cookie.get('show', namespace) && !_this2.existIgnore()) {
	          _this2.isShowTopBar(true);
	          _this2.message.publish('openState', true);
	        } else {
	          _this2.message.publish('openState', false);
	        }
	      });
	    }
	  }, {
	    key: "existIgnore",
	    value: function existIgnore() {
	      var namespace = this.config.namespace;
	      var _location = location,
	        origin = _location.origin,
	        pathname = _location.pathname;
	      var __key = "".concat(origin).concat(pathname);
	      return cookie.getTag(namespace).includes(__key);
	    }
	  }, {
	    key: "show",
	    value: function show() {
	      this.isShowTopBar(true);
	    }
	  }, {
	    key: "close",
	    value: function close() {
	      this.isShowTopBar(false);
	    }
	  }, {
	    key: "showTag",
	    value: function showTag() {
	      var namespace = this.config.namespace;
	      cookie.setTag(namespace); // 设置忽略
	      this.resetAction(); // 重置插件状态
	    }
	  }, {
	    key: "isShowTopBar",
	    value: function isShowTopBar(isShow) {
	      var namespace = this.config.namespace;
	      var activeBtn = document.getElementById("".concat(namespace, "-topbar-html"));
	      if (isShow) {
	        document.body.style.marginTop = '100px';
	        activeBtn.style.display = 'block';
	        cookie.set('show', true, namespace);
	        this.hideModules();
	      } else {
	        document.body.style.cssText = '';
	        //activeBtn.style.display = 'none'
	        cookie.remove("".concat(namespace));
	        location.reload();
	      }
	    }
	  }, {
	    key: "hideModules",
	    value: function hideModules() {
	      var namespace = this.config.namespace;
	      var classList = document.getElementsByClassName("".concat(namespace, "-hide"));
	      for (var i = 0; i < classList.length; i++) {
	        classList[i].style.display = 'none';
	      }
	    }
	  }, {
	    key: "creatStyle",
	    value: function creatStyle(id, css) {
	      var flag = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : false;
	      if (!flag) {
	        this.tmplStyle.push(css);
	      } else {
	        var namespace = this.config.namespace;
	        var styleNode = document.createElement('style');
	        styleNode.type = 'text/css';
	        styleNode.id = "".concat(namespace, "-").concat(id);
	        styleNode.className = id;
	        if (styleNode.styleSheet) {
	          styleNode.styleSheet.cssText = css;
	        } else {
	          styleNode.innerHTML = css;
	        }
	        document.getElementsByTagName('head')[0].appendChild(styleNode);
	      }
	    }
	  }, {
	    key: "creatHtml",
	    value: function creatHtml(id, htmlFn) {
	      var namespace = this.config.namespace;
	      var DomContainer = document.createElement("div");
	      DomContainer.id = "".concat(namespace, "-").concat(id);
	      DomContainer.className = id;
	      DomContainer.style.display = 'none';
	      if (typeof htmlFn !== 'function') {
	        console.error('htmlFn不是一个函数');
	        return;
	      }
	      var __html = htmlFn(namespace);
	      DomContainer.innerHTML = __html;
	      this.tmplHtml.push(DomContainer.outerHTML);
	    }
	  }, {
	    key: "registeHtml",
	    value: function registeHtml() {
	      var namespace = this.config.namespace;
	      document.getElementById(namespace).innerHTML = this.tmplHtml.join('');
	    }
	  }, {
	    key: "registeStyle",
	    value: function registeStyle() {
	      var namespace = this.config.namespace;
	      var styleNode = document.createElement('style');
	      styleNode.type = 'text/css';
	      styleNode.id = "".concat(namespace, "-style");
	      var __css = this.tmplStyle.join('\n');
	      if (styleNode.styleSheet) {
	        styleNode.styleSheet.cssText = __css;
	      } else {
	        styleNode.innerHTML = __css;
	      }
	      document.getElementsByTagName('head')[0].appendChild(styleNode);
	    }
	  }, {
	    key: "formatLongText",
	    value: function formatLongText() {
	      var namespace = this.config.namespace;
	      var longText = document.getElementsByClassName("".concat(namespace, "-long-text")) || [];
	      [].forEach.call(longText, function (el) {
	        var __el = el.innerText.split('。');
	        var __elItem = [];
	        __el.map(function (item) {
	          __elItem.push("<label>".concat(item, "</label>"));
	        });
	        el.innerHTML = __elItem.join('。');
	      });
	    }
	  }]);
	}();

	var styles$4 = ".topbar-html {\n  width: 100%;\n  background: #797F8D;\n  overflow: hidden;\n  z-index: 2147483645;\n  position: fixed;\n  top: 0;\n  box-shadow: 0 0 10px 2px #999;\n  left: 0;\n  right: 0;\n}\n.topbar-html-mright {\n  margin-right: 50px !important;\n}\n.topbar-html-margin0 {\n  margin: 0 !important;\n}\n.topbar-html-content {\n  width: 100%;\n  height: 100px;\n  margin: 0 auto;\n  display: flex;\n  justify-content: center;\n}\n.topbar-html-content-item {\n  cursor: pointer;\n  margin: 0 6px;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n}\n.topbar-html-content-item span {\n  height: 30px;\n  line-height: 30px;\n  color: #FFFFFF;\n  font-size: 16px;\n  font-weight: 500;\n  font-family: PingFangSC-Medium;\n}\n.topbar-html-content-item img {\n  height: 52px;\n  width: 52px;\n  border-radius: 5px;\n  display: block;\n}";

	var img$n = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAkFBMVEUAAAD///////////////////////////////////////8zMzM5OTk8PDz8/PxcXFzu7u6zs7NHR0diYmJBQUG3t7eqqqqkpKSBgYHQ0NC+vr5MTEybm5v5+fnz8/Po6OjV1dWfn590dHRPT0/h4eHd3d3b29vLy8vFxcWvr6+WlpaHh4dmZmZXV1dubm6MjIwpqEHtAAAACnRSTlMAvfPZlHYzJgQRpdOjTAAAA69JREFUaN7t2mlTpDAQBuAZj1WbTkBuGOa+D/X//7sdDTHRWbTTzqRqq3w/7g4+SRMghPR07m7711dw1lxd92/veh/zpw8XSv+PxdzfwAVzc6+dhz5cNP2Htj9Uhy+pPt3AxXPzNg7AQ15HRB88pH+8fsBL7nq34CW3PiqnancNXnLduwIvueqBp/xCvxAbitZ1Pp0WeVZFoHNuSE6aUGAqMAgQhRCY7Cp5fmhSiiPxKUKU1VkhmQ2EDdjWPJNng7JYMR1UXJ8HWoSa6aTCFbQZzuIw50HNyZlBPP2nQtVvFLxmxoCig7CbjiLcN3meF2WSorClcATHlKoJE2doEaPVkdljZLehfrYsHIwBIFTtyVyhpbBG8k4rJsOtNRrTJcCT+u2jIzS22vvYMYg3ZkRixITG5k+UEroiC1PdMQsaxZpJ1/BVVnNNzTmQTNAMKJXvf4oMqBDakQBUiQEt9aHJEAiZtc1yh0LdH+UQ+sSD6raFT5KgRKvVapKyIBm3HVp9Y6j7WyqOQQ6UCXVEQSja4B1gQHN1REwo3Cb9AVS1HdrA95niD6BSHTAAQtbBKVQRIdl2aAuUnJwjpD34TOWQeAm9xGgnLoEK7VTZn4EZMpSoytVACx9C/RwjhQ9F6hSlQAsfqhR0AFr4UKagEjipy3JDhXJ1jgqOk7/NMIiQmm1g7miYeRNuaNA0YEO1auP0spApRkGDtuocNQzohX73No/xPQOaKaimQZV6lCUMKFGXekWDImTfGUTnzatH+Dk9i3YCCUQo1KfUNbmCDiTIvE3OnKHn4C0NFZowazdEPWVwmzPgzhEqWkiC4yxISCdHtjM86pzB1E5kTlDdHlVRITOFGtC7ZObGc9Chz71x7wC9oCmD+9vEmuxMUM/X6ZDpUpCOiI6cB9YNlfPGJ2mXUNh2KARHaIF0yX5bXrpC0Aj627IMtVOAMwQHcp9G4XujJAOK3ldO5qsvnXWKgUo8AgYEC2Gv+3VF7jUTiDGwIFha66abDiYbWGtOwIRgLAw12A5Pq7sT1i+W4AwZyWqvwOc6spXHGZr/xXgBP4BglHxcU02TssjzvNl/WlMVhwh+BIEsSKvEDQATMlkS1r0XwIbs1N+s5GcA54FAZnPRxQyo3yaIqf7xtQWFKCcAQIXIVpMgHjl8JVIUYTNx/X5ET1RleTGdbut193D+v77x/UL+IW/bDLxtnPC2FcTb5hZv23V8bUDytqXK1yYxb9vefG3k87U10etmS2/bR/8CfLm94E4nnEwAAAAASUVORK5CYII=";

	var img$m = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAjVBMVEUAAAD///////////////////////8zMzM4ODg+Pj719fWoqKg7OztGRkbg4OD39/d1dXVbW1vIyMj7+/tMTEzj4+OUlJSCgoJCQkLo6Oi9vb1RUVHs7Ozb29vX19fw8PDAwMC6urpwcHC0tLRVVVWlpaVpaWnQ0NCurq6enp6ZmZmLi4uIiIh7e3thYWGg660bAAAABnRSTlMA+uWnfzGozdCBAAADiklEQVRo3u3a7XKqMBAGYK3HJeFEUEHRgqj41dqP+7+805MNs5lhILF2memM758iJTwG1hDbDL4yHj0NgS3Dp9F4oPOHSyHrj3agh3xJ4yH0kOF4MIJeMho8QS95GgyhlwwH0FMe0AN6QA/ot0FRNhFikm3sfQxQnIlAR2S0kwGKP1VQJwcMBxTPyKE+3Q81HYGGkUoA4ICMQ/kA4IDC2hHvH7ghgQEiR80BKtzkgKg/ewD4K/Rm/PNQeCSHoPDHIXKegQdqOjxQ02mH4u29UJgbR2mnBXoXIp3fBW0bDkG2g5XvgDz70w4lASb6LhRfUro/HRDUR0U3QcXhnEqhowKM2EEnVBlpsvWHinc8PYacTig0PRdnb+giReBwCKKsV3QrvaBLkwkUOU2oWOO+SJoxPfSCyiYj5BxaoXAmRBCjZC7e0gcKJw1FZGtoh7ACCr33VWH/Qw/opMz502ypc9phsxZojUfn+qB4hdDVDQ0n2LDxwWuDFhIbvOndzwo76IY2eKTcgieU5PTY/conNr84oZOgVl5Q3aUg1fv3+CpzQssAT+APQWkuwou+SwKvnROa0nFekN5GaaZ/ccZ3WnBAiSkgfV8PUndvxwHVJz/ozyH+4pUF2uKNqfQLrIYpCwQzukm0zQFVpsCpGnIe6A2rwT4DD7S0oA8+iFrRpUv5i+GTsRhCu7zxSXFmgXAkVfZgt2SBcmt8m9Mo0Q5RoSa3QAccVI9W0cmN3/NIljdAG4nnPlkjkAIXNDet/KGinqEmVvvKCSWmWZV4QkmAkThtzPDF3glBhpJI33ZznXLbCRXoiJl+ZxtsrWI3VKjARJqI4z5ph9bKntrPUM3ADcFLLVHkcd0KwVEfsrBnWyJyQ3Tx7IhV1AptAylX+EZi80yfghsyE9tGZNQGQVKWMX01pA65Idil0iERRElm6KgluCDKoRKirgWSuqHKXIg0dkN2wmjzP/NXkjqhq7kKqvzut/JIktQBTQLMHr4LwYKkDggPEidwQDf2qQlNqRDckL/UhMJASXUFF+QvtZf3fL8AN+Qvcf0ZrVkRPBBJK5J4oKa0BrgilDBAtrQ74IYCDsiWBP48AzBAWhKGoqkBA6QlG8rxFt0Luftkao4FgnWuUJEpTSQ4IIhfUiWlSk8x7WOAdIqybPTmN/979AE9oF8C9bWkqrdFYr0te+ttIV9fSxP7W2zZ2/LRf1C1IJ35WNi4AAAAAElFTkSuQmCC";

	var img$l = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABqCAMAAABnCuSYAAAAw1BMVEUAAAD///////////////////////////////////////////////////////////8zMzP8/Px5eXk6Ojrj4+NBQUE3Nzf5+fn09PRISEjn5+fb29ubm5uWlpbGxsaoqKiDg4N+fn5zc3NtbW1kZGRUVFTf39/U1NTLy8tPT09MTEzw8PCxsbGPj49hYWHr6+u4uLiioqKSkpJpaWnY2NiLi4uHh4ddXV3l5eW7u7vDw8O1tbWsrKyfn5/t7e3Pz8+/v7+8gE6lAAAAD3RSTlMAyDfs3bdeSxoQ5K2klG8zW7abAAAEyUlEQVRo3u2aiW7iMBBAs9tu2z3HTiAOuSDhvinQAqXX/3/Vih0Tb9jER49IK/WpqlQ1ybM9kxknYFXJ11/fP70j3399Rc/lN3hnvl0ePBdQAReWdXUGFXB2Zf2ESvhpnUMlnFsUKoFaUBEfog/Rh4jDgl0zXN7eRA/3sQ/Im4v8fTIkf+NsljF7a9H8ukuKcNNn+oaiQdslpdSn8zcSxR0ix7n130BUaxM1TsheKaKhc7JQm7adJOmqe7KY3cGrRP6MCNxZNHgUQ+gtWrksjOjLRXd1kjG7H8M/BNMGyejMXypqkgx7DcXQvcj7Ue9loogcacuuQBeNLID9l4imhNN4Bjne1CWI0zcXPWRLPwYlcf04p8BUNCGcFgUNesPj9H0zUd/lKd0EPbwVQTbUROTxATox6EJbBJmaiGyCLEAf2ibInb7omSARmOB1eZiYroiN8IwUzKjx3FvqiiJeJz0wZOBiBgV6orGDidADY0JesPREkQiQKYxna09H5OFKjwpDSg8/EmIUJTqiezx2AkXMm81HqWmGy+5piDaYo7RoPtv6oZzJTHc4zHu1qIdHXkMRf7YpK5DRxTapFoWYofOiCfFBSKd0jcf4SlEHWx0UscSL3IIEn4dYJWJueSrQBuGhlk0JR5qoRAO81rbIc0c4TZAQYTKpRLjEI2lNJ12QwIf6qBC1SmsI9cSecSBZO4aHPClEuMKhZPelrOsjjLJC1ChveBshcn3JlFbYKxQiV8w7Dw3405ey4uLqt+Qiym/JrIbSbY1zi2m7EBWKwriWwYDmNoS2XDQ+ye4Hh+QZML64FChLicCd0lxtSeWiOZ415xOKyQkjClFWzBKSY5Lbeq7kIg/PqQFycyqKgPrH1e2RPHbujk21YrQWg8tTowApD3aL5LnJjS6Ri8DBSHDtuPHvtegA0y9wSY76lgcpwcqrEA2zvoWm0BYke0pFy2ngb5sT+fkmGypE7fy2lgKS+6uZz4DTQ3HPsVOIbng7kkA9XF/R8YsSN1CI7nG9KcjAe7ek4+/wP0whCvCwvnRKQZYAjJaMYqNs5XURSmkXLT1siFFWimx1awO6K+/pff7sohRNlGsndg83pfFzPKWIp1QLpIS8K5VtqG2NnarNW5t0RvQQpX35ti7WEMWi2khMbBI9Fez3Ga8XVCUSFcapgUD7sSIUt5datCC8OpizxQDXPS0RHcofydUP5iFoiMRDubMGQ5a8AHqaIuADGz2CEQuC7EBXVOPlecbAgD4/awW6ItFxEtBn3uCF1jcQgW3wbgvpdcUbGgORN5S8rZO+sZuCkQh6xxNHAWjQdAmSUiMRhhZxnkEFaxFOh4GpCAYO4di+YtmGhLPxwFwE/br4RMCDUtZiB95mYChCeiOxO1xuoQg6aJOMhIKxCBmnRNCZ+KeW/hKHonr9iiIp17l977DVjGseBWDj9S5M67n/reE1Igg65B+co13gLhmoRCr2DaJkFQC8WgSsOVJongB0RGroflVqqbf6ANoiNf7DzC2w2DsGYCZS48VR2nUzxyy5xkTTFZlBH2vrp37ge1DM//ZZ+YfoQ/R/ic6gEs6sL1AJX6xLqIRLy/oBFfDj8J3OChbvC36v8+Ic3pXzC+vI1ed35Mo68BtVKaeQ+hFKXwAAAABJRU5ErkJggg==";

	var img$k = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAmVBMVEX8/PwAAAD///////////////////8zMzM3Nzfg4OBERERRUVE+Pj6kpKTn5+fi4uKFhYVubm5YWFj4+Pj09PTAwMCbm5vs7OzZ2dmSkpKKiopNTU1BQUFra2vw8PDPz8+ysrKvr6/FxcWOjo54eHhiYmLLy8u4uLhwcHBmZmY7OzvS0tKVlZWAgIB9fX10dHSqqqpJSUleXl4uaMzTAAAABnRSTlP+AOWnfzGF0eAUAAAD5UlEQVRo3u3a2XqqMBAAYLpNIhakrCog7vtW3//hjoeJRhrwZNTynQvnplVC/jAJCWkxXl5ePt5e4Rfj9e3jiByhdwN+OYz3v9A71BDvL8aHATXEkXmDWuLNeIVa4tWAmuIJPaEn9ITuhFqB5YzTw2K+7fRXPn73cKg3GCeMcc6OgT/ddfZ4KJgzJC6Ds+/QfiRk9GPBlFib1sOgYVxGSKrrPwSKdsV6MQpfJbMHQG2TS4OZ6cgazPr7cOvyy2yO7oYCzs8pSgeXPe9NO+bZ4ql/HxSer2YZRurh6eR8PG7dA41lh/cqBkrzVOQzux0anTKzu9LcfiJKfbZuhfpMhAXXwnZR4k3/NijjoneGcD28ncje102QnYhebuBnnTHTuQXChPBEazJbCymgQ3uRuBVoxRyLmx4VipbYxD7ohd/EBHSoUBfPG4Fu2J+YgYgGRZiJpCwTQycsG8eWaBoN6uBZg7IKj98zo6Sib7ykHgUycGjHZSs6r2r3DKE9BRpWD9ZG3hdp6Q2Rn+RSoHGeuSZUQl9QeUmsQYDyynhIhLxlfpqlD7WxaTYRgk2eiLk+hCP1G6jQLD9vqQ1hy7hDhiKRCW3IxZuIDIGZQ0NtCGeTjA5NcDToQgZmoDBrBYemCJycTp++Cnly8pyvdaEeQp4yPErD/zlz8a4uZGMNSvKVUBaGMG/P5g6IVUdXhYipuzyyqIYyNXXEwVCY77fnTloWtxKBslzyji4EWGn7R0EMMXuLT15xZUxpwxuaefkZ/T7CtS/QhnY4nMiQL9YJbQgHj0uGhthvhjY0FbciFcJNwQS0IQNHQ58KmbheakLytplQIJmIFQESG5Y2DZqL9ZIA+fhYt4CqacMBNVY4FNb6kJwIpqCGW3WtBzzHJkFtVv2M1o1Lt0wBXtCY+JA/lwNPL7xY9CsFkpfE27rQjosLIkLQFTurSM8JRcNsMuSLLazr6TiB3L/TIHn78bmGNOVM3g9UCPZCcu1/OZYomUQ3QeCIdpqrq4zhMAFlcBtkTLioYX+lVANLyQ6iQ9CLT1IcVBSJHPmnNLN1KwT+gjMRh6zseMixgJToEEZXPu80rWI93nAsGFWiQzBgTFrm1grarchuZIPOhDPJmIpEhiAzL7PDi7+I3y3DUSQyBN4aa62Myd/KpUSGZLS2rIrizJ1hISnRIRl29zO3FGaHN7MikSFZLhgnxZ5hy9TC2UmRaJAajcEojRN+rMpNN5ZcqhTJJkDkQEmdxQkQSVK3pQSILHHl+8dCKKnPdr8CwcB1lfXi//2v5RN6Qk/oCT02antJrLbX3mp7ka+uVxPre9myttdH/wB03iKbr43v3gAAAABJRU5ErkJggg==";

	var img$j = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAllBMVEUAAAD///////////////////////8zMzM2NjY4ODj7+/tSUlLi4uJERESTk5OFhYX4+Pjn5+fAwMCkpKRYWFhBQUH09PSbm5vs7Ox2dnbZ2dlra2tiYmJNTU08PDzPz8+ysrKvr6+pqamJiYmOjo5/f3/w8PDLy8t7e3twcHDT09PGxsbk5ORmZmZeXl5JSUm3t7e6urrPoq9IAAAABnRSTlMA+uWnfzGozdCBAAADxklEQVRo3u3a7XaaQBCAYZM0M7sIyJcIgkHFbxOT3P/NNd3ZIoRod4zh9IfvjzanUR9YB8RTeh89PtzDD3b/8NhT/bqDH+7ul3Kggz6kxzvooLvH3gN00kPvHjrpvgcddYNu0A26Qd+E7CAcpNkh3y7d6S4GRgxoNUuHiFLgR/R35BbXh4ItElFP4uvIvyZkTSfEtBO4tK8G7SdtoE6V8VWgJG0ul5RCSNmghu9XgMaOrF5QoJMtwtnbdD7aRAJr2sL6LhRIUS1RNnuGY97adbD6ZRZ/DxpVe/M0SqDVOq9WdGJ/A7LSao7L1Yk97ldbUlwOLQRSqX1m9If6UcPnS6Ep6kI4lx+RJPrxZVAh9Jrs4Xxe+nciLoL8IT1bv8tGM+NeAkWSDkYfDHK1FPChuV64HRi1pYc7HhdKnlA1BbPivpKEy4VKWrgFmObTlomEByWSDg0PjAsFbRoPcmmHZmCe9UonkRUHsmi0JxYweqO1m3OgfTWsnCL1pIgDpULtEPB6R5XNgNQEiRET8tTT5NwcGqPKB2ZLtRBbcyhUM/cK3N4U9GQM0ZaJARtK9EoYQ5E+iNg5CtobQ3Q2KfhQTtNgClmoSqBWcOh/Wdb4/B6IP5BrCq0I8pofGqeKP5+5ZGkK+ahqLX6r1gfDSI3r0hR6bkN4urINMZfOgmMvp6Hi89KJkjkMq/o/bY5X4PQHJZon3pI3DEAvOv7Ef5XnQb1MjXdoDPXVxr4BO/rsC4yhFGkFuMWoso0hGp6IDe2VIyxjaF0dirwWagNzMIYsGqrpRedUOTKH9GGTMx29EDsGNMXmgHMui1+BAcV0WffCcnb63MeBQJ8I1hzoQO/sMwsaI3InPKAdSoEFwZY7eN5Ev69MSO+SNJ6HlE62G2BCUOpvVomZM9Ib5rOhWH+FjTyzN4gKgQtVh5/YGkhridXxwIZgrqXIB+qfjxwmfIgunuj5zu4sYw1QQwVcBlm51K8wt+Bkdi6abxAfgtVEaGkSwNclA5TaEY59KQTxi0Ddofjq9yNJD2hKfAis8njx0w+br+PtN8Q0JT5EzRCPlrMJg7Gd+HYxc3OBR8ZpSWwICqe+OrL5g/45tAYtiQ2B5wqB58ptAGhIfIiylyhPIAKjdwBoSXyI8hdDFG1GYroDqiXxIcoKNh+WqCNPWegDZSARZJY9W2SToUTpRNkyHFtAtSWfBfGrpByOMSCW1P5ayoDYkoR6DIglta/tfgSC2SEK4VP/7/9a3qAbdINu0HXr7Caxzm576+xGvq5uTezuZsvObh/9DX0gIQxCgyCMAAAAAElFTkSuQmCC";

	var img$i = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAmVBMVEUAAAD///////////////////////8zMzM5OTnT09M/Pz/7+/tGRkY1NTXv7+9OTk7c3Nx6enpYWFjo6OjFxcVfX1/39/fW1tbMzMy7u7usrKyNjY1oaGhTU1Pz8/Pk5OTQ0NC3t7eysrJzc3NKSkqjo6OdnZ2Tk5OAgIDr6+vg4OCXl5dvb29ra2tjY2O+vr6Dg4Onp6eJiYmMMDgYAAAABnRSTlMA+uWnfzGozdCBAAAC8UlEQVRo3u3ay3LiMBAFUAzhCmxjg23wA8wbwpsk//9xk4nUyC6YmgVqVRbcDVBenFJJ5W4JNb7TbjUdsMVpttqNn7zxKWS9/TiwkG+p7cBCnHajBStpNZqwkmbDgZU4DVjKC3pBL8gKNN+8LwPUwwDtT+I7boFKOCAvEjIfHigs0FZQTiNQOKCJuGVIE8UCuUInPECGA+qIStw5KEwQcZ0cFB4op7XX+wTACHWnt0UxBjgheAOSBiNWCHgn6RLwQih6SipjXggJLT4/5YWQ+kpyE14Is5CW+ZIXQjAUKkdeCKMVSTuPFQK+SDpPeSFsSIr2vBByWubrPi+EzKVlnvFC6K+pbix4IewjobLhhTA9k/TFC8HbkbQasULAUbdHvBCWVDfCGS+ExKW60eWFdN3oJLwQ4pLqRsELIbgIlXdeqNoeeawQMCZpMuWF8EnLPIp5IVx13eCFMHf1foMVwiFUkr/nhXR7NOCEnOAwX7hqSKahuJ/lxXa8Ow1DSVBGhqFI3IVnRPk/oA9j0MKTn+XjAQWmoI1YqrL3yIn6MARthQgd+TZdV4WeH11W48SDCYj6BNXLFZKYLJI0nhqtsLSPLdXGwpez4plvt6ggXGvdfmEa0huWoRqSK3sgzzC0E7cktTO2pVHIGQidi+qL5ZBKhpMTSlZdHCI3B3krqmyybJ9VcZCPI2NQdiYnVSNLa+swMQXd6mcffbWFUMVCPh+agrQDnOR39VL7oDkzCa0PANCtleyZnLPJ01CknXBWPTjuqV9qzrrPQjvtxJDJqhWO5uz0LDTrKKfcgzKUQ1LwiubsOQiLzt2xY1I7XU3lr+2zEGa70p8UDyauE1S71PNz0OPkekeUU+O4YoCoMXHjz1BQjhwQNSY9cYsbsEBeSAA5V7BAKOrO5ACAAar3Wr1BChkGCHOaH3ccg8IB4er/ZdabKXRYIIwWx23m4T6//w/fF/SCXtB/Yu1KlbVLYtauvVm7yGfraqK9y5bWro/+AdOIGl9J8J/ZAAAAAElFTkSuQmCC";

	var img$h = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAUVBMVEUAAAD///////////////////////8zMzPz8/NZWVnAwMA/Pz/a2tpzc3P4+Pi6urpOTk47Ozvu7u6qqqp6enphYWHS0tLHx8ebm5uTk5Nra2tiB1jKAAAABnRSTlMA++WnfzGVrfkxAAABBElEQVRo3u3aW46CQBCF4S6QU+04w8XLzOj+F6qCLZrYSSfaFSDn38CXEOCljrtUlYUgW1KUletbCTInq96BQRepEhgklSthUukKmFQ4gUniYBQhQoSWDYk3gbb7TtsGT+WA6lav7fBQFuhf+7oaY1mgkw79YiwLtNahL4wRAqEQIRAKEQKhECEQChHCkiEf7bAZanysOhna7jca7RtDPxpt3aRBvlVNguLtkqCjvg11PgU6vA/p36Sgjzy6Sb0MH3i9p/bBLvJfR4gQoVuEQChECIRChEDo3qyPIC/POrM+VL08vc37mHiNECFCS4esJlVmIzGz2ZvZkM9qmmg3tjSbj54BcxwE/PC391YAAAAASUVORK5CYII=";

	var img$g = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAjVBMVEUAAAD///////////////////////////8zMzOysrI3NzdgYGBcXFzOzs6VlZU1NTX8/Pz39/dmZmZFRUW8vLyrq6uenp6BgYFwcHBXV1dBQUH09PTh4eHZ2dnHx8eSkpJQUFBLS0s8PDzl5eXU1NR0dHTw8PDb29vAwMCvr6+mpqaMjIx6enrr6+tiYmIKA4ZdAAAAB3RSTlMA+uWnfzED0RzAUQAAAf1JREFUaN7t2tlSwjAUgOGyeQ6B0n2je9kFff/HUybRGUenSROaUSf/NeQbaHJBONZ7i9kURmw6W1j3nuYTGLnJ/OkdmoOG5pa1mICGJgtrBlqaWVPQ0tQCTRnIQAb6J9DODpcDO5f5UKioW5TJ8S/eACi/OihdGwpDRYtKJa4YtA9QsdQTgV4CVC4RgFwfH9CSD12QFVyj5cDiA0HaNudBboO0jQsSFSukxTwoRNozyOUxKXA50I2+bgWylewI2hyIbbk9SJewr74fKhQ+EOtEl/D7IZu+qgaFtngv64dCla3AyugG74eWH+dNIbrviIH+IxSla07+Jn8AdEN+pM2VoT2KRDbKUOQISakyVAk55KoMuRnhOw7ZKUNwTLb4ra9455ePP0f2x8P/moEMZCADGchABjKQgQz0c3u6TDw65BG8V40OQYQOOimMD0GVpNHf/rFsoCHQZXSoolCsAjX0UrUfKimUKDjsRK/7oePnHa90Z7rEoR+CTPUK0mUrRByoZjfxR1koQtqOA52Q5ntyjt3R978CB4IDk5pQ4jm91ARpFRcqCbK6bDWwxkHWK3AhiFG97U4AglTZcc4gAnkHRYeEwINYtaPitDaIQnDypZlu44EQxCpiv+nIwIL1Lfxkft9/5QYy0DhpGxLTNvambZBP12iivmFLbeOjbzu6QQG065M4AAAAAElFTkSuQmCC";

	var img$f = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAk1BMVEUAAAD///////////////////////////8zMzM8PDyQkJDv7++pqal0dHRJSUlZWVk4ODj8/PyxsbH39/ejo6Nvb2/5+fnOzs6fn5+3t7ebm5uXl5fi4uKHh4d+fn5nZ2dMTExERETo6Ojd3d2/v7+Dg4N5eXnIyMiVlZVTU1Pz8/PU1NTQ0NCMjIzY2NhgYGCtra3alU/RAAAAB3RSTlMA+uWnfzED0RzAUQAAAoNJREFUaN7t2ttu4jAQgGFO7UwwFDvHpuRAIMBCgfb9n27JxNpuF21jSMcqUv47JOCLIyLI4N65h+EAGBsMH3pVj6M+MNcfPZ6hEVhodD5vfbBQ/6E3BCsNewOw0qAHluqgDuqgDvqBkIj98fX5sbgOes3x1vKDOaSO2KZUmUIBtitQZtAY23Y0glbYvpMJtEGddK5Noi4wgDz97HQJ17c86mPcN0MRUhnc1hqpbTMUI/V6I3RCym2GJkiJG6E9Uj475HVQB1mHwMGqmB/K8Jwj+CGRIxYlsEK6VeQBO6S7fyicbNaRBcib4bkjPzRHKvC4oRzrZktmaIa64tUShLLkh3Q+O5RLpNaKGXK3DlK5YIZgtUBqlzBDIN6QKiJmCMINUjJmharmWDfnhiCWSG1CZgiiAqk3wQxBskNqsWKGYJ8j5WyZIVBrpOSBEUrK9+dx5iA144JCAFEbOsUDJQEAvOBHBbBApwJjAO/pA3r+3ntYDR0cxEUI4KJOjpX5Xbk5tJF6Dap6GLjlwfvyOgodpNYJ/JuqC8PQqwo/QTpHAGyrq1VdMTnR4f/alZcQHvXUym2EVhKNO1xCMgFY6SV933Qr+wwV1TFO9fzEbYRgagwFQGVILZIUz0X1J2rWDCnjNU3+Ptu7JSwlfT+M6bEwmakG8qpR43aHMqvemJakX+uZTYlL/xc1p150z3V+1SSCj/Zk0pJ0Ae/cO8XLH/wskFjUTNxwwbYvmTrFJoJP/Yi/DKxD5XraWDZRraEUjXpTLaETGua2hN5NobQltDWF/JYQ5GbOYt8W8sazp8Z2qbij66iDOgg6qIP+dMeQrU1i1ra9WdvIZ2tror3Nlta2j/4GQjRJ2VA0dAoAAAAASUVORK5CYII=";

	var img$e = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAllBMVEUAAAD///////////////////////8zMzNDQ0OlpaX7+/vq6upQUFDk5OTf3983Nzfx8fHDw8OSkpLS0tKDg4N+fn5bW1v39/fZ2dmYmJiLi4tVVVV5eXljY2M6OjrKysqioqKdnZ1zc3NnZ2dfX19LS0tHR0e/v7+7u7u0tLSurq5sbGw/Pz+qqqpZWVmIiIjs7OzFxcURI+eeAAAABnRSTlMA+uWnfzGozdCBAAADWUlEQVRo3u3aaXOiQBAGYI+1wRkuRRRFUeMZjxz//89tVnnH1JaQbqywtbv0tyTdPjJMzwwVGh/RabfoG6PV7jQu8aNJ3xzNHxeHKogPqdOkCqLZabSpkmg3WlRJtBpUUdRQDdXQPw6p2BVkl4fOqWXNxJQc2lm/YqiEZXJoZV1iLiyTQ/YV6tKnqKH/BQpUJVDPsdIoKIT2yWn9/iCk+pdPnRVBi8vP/YegYGWhPXOhIL3+4hiUh7RjZXHOh0LkJFoOGQfxng+5JsnR5aC3m5OofIiebtJbGUjNLMRQUwE0GprEmSoBDUx5NCruo9HUpA7k0LMpXny9MixN8rMU0ieUdjlLUBfZJy2Enm7Xw4FogfwnGdS7DToPoggVPRH0gvmmuJAaokQC7bKi1OVvE16aFe0EEC5oLNmPxrgkPhSj05UEUlhJYjb0mlUcZDvsISubcCGVfdZWySDU2YoJzc0dkkHmLs2ZEPJdKeThGzKhdbY3yE9BSbaI8yDlX9P7cqh//ZuvWJCHxpND+6zUY0E93CI55GK940BY8k90P5yijSfFt2BAGGgnB4owOvdig9vLgSaFqzBpGx+Vv0hOOBAWoBXlSa/DY96OnR1oXlnQAM0gD0ADydC9yAj50OFIs5EzZjIsWdAB7S13FPYXUcN6csgTNazGWVAO4dSpWRAWmYHYQTPbxIOOmA1l58KRCeHUGUodPJMtmZBnlRy7AaYRE8ICnWqZo1Msx1xojEsqd0FjNqT9rGc9UROhSrMhmhY/gxQ/6UyJD4XFzyDFTzqhADLf7uSxB+5kRkECuT7O+QHPCXDC910RRH0MxEpxHLVCfp9k0ChB5VQxnCmyk5EQothH7Vp/5eg1cv2YpBCdLcQ2LHbCrUk9kxyiiSn3z6pg2Lq+SZyQFELbIpx9XtLeQQ5aVQ6po3WL9fxeynxo3eKoxBCkyPoUydL9rUeXyee/R3DkENrJxCZa7GI3CNx4t5hiChQ0EB+inm2xwu7RYxDpFcdZaSoPIfbbr5gt5uRjEI2WduGojUf0MASq6+QxThfMgxAinGzujNkEqxMD4od7iNY2DHsdHdBXPEgYgRvPw9gt3A//un/41lAN1dAfgip7Sayy194qe5GvqlcTq3vZsrLXR38CNzUbwKsmamQAAAAASUVORK5CYII=";

	var img$d = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAolBMVEUAAAAAvssAv8wAvswAv8sAv8sAvssAvs0AxNEAv8wAw9IAv8sAvsv////x+/z3/P38/v71/Pz4/f0Fv8xe1t7u+/vK8vTz+/waxNASw8/g9/jl+PosydTF8PNz2+JS09ye5us2zNY8zdfA7/Jp2OBZ1d0kx9KY5Op53ONu2uJ93uTa9vez6++C3+VK0Nrp+ftCz9jQ8/Wq6e5k2N8JwM2P4uiT7n99AAAADHRSTlMA2b69u5R2MybzEfI7x2vHAAAEAElEQVRo3u3a2XLaMBQGYNKkadIeS5aM9x2D2ZdC+v6v1gTJxqkHcqSAZjqT/yqJTT50LAlbaNDk6fHh7hmumue7h8enwfv8uIcb5f5H1/kON8z3lvn5DW6abz8ldENHSjp106/eDzCQtx5xDwZy/zp+wEieBo9gJI+DBzCSh8EdGMnd4BmM5HkAhvIFfUHaULjLx7NZNp+UASCiBTnlwiPcJcy2OSUuo+l6dAOoLHzCrfexCSlG14UmkW93hK61HDpXg4Yxsc6HbPPrQLVHrMvxvQRkXvaxN9aDFtT+p1qU9f7EMtkprbcjew0orPxulbjrTRfj8TwrKpd2G8rSEF4zpcffSmWo3lKrCeWrYXfwBPmqY/Ho7Zh3/NmdqEIJaWtEyDroD61D5Lfl2yYAv8W5Q0UoOFUmOteJNzFrJBZoQjVpnen5seJkp64RaEFhLP8BdXeXC7yksk1LLSjl0vFCuBwnZfJUpgHNfVk2z/l4vq247HvqUNK8yQo1la3k6eqQJy4Q914AlZTrQbkonP0b054wSZLStXUgJ5YXKEEwlu2S11AdaEKEkyE+eKOmKTrQUrwiRhRu41r60Eg0yN/Ax5n5n4AKUY0IENlZfWiEhYg4/wCY9K4RXwESkpWjDqDyJ6bdxFPAQmsx+FagGTSUisrlgIs+xESpA0BFHwoE5AIu+lAphmAFuOhDcv6Zgk42RbHBQnN6nLgzHWds2RYvkFDGj6NoruEEohttcNDsONTZWAPK2fE9zm4NyWLwDAcd2PEaLTSgP2LWR87euX6v28s5BQeNxDhKNaBUDPURDgq59swgp/0AB8nTeajs1M3khYS85gNZNWMBVVhoIWq3V4ZWohRrLFS2pVbLC5O3DFjIETc2bK06XCUEoHgXRBw1aCtuows8VPo63SEnsnJ4CCLrmEilSY580RIAlO+9pyrzHJNlUIGgeZrYoZ1SPk1sHSVINslyQ8XC+WJCVX7io56DG0KeaJDtgSJUU0tBctLm9EQVah9HWPXyseMxefIclCGo0G0KmxU9noIGFG5t+fJlctHZuc3KSRzqQFC77VJgdmEtaMosGVKDFgSJ1cSPN2eYYdQ6VgCaEATEbqno4PSPrwk5rRcnoA1BHfFTq+gqD7rKcE9PreFxDZ+AIEzfralStyqy+Xi8mKYuJ50jfhWCLiQzZ/1V4v6fFgCfhSDxfOtyiFeDBtRPfnklPx4CXAcCZ7IkZ76b8KMJgD7Uz6ggvW9bOGFFCYCG0NY6ZcwllNs2Iy4n3qJ0ANCQWoJyMs9ms0O+O9+d/6/v+L4g85CpbQa/jG2cMLYVxNjmFmPbdUxtQDK2pcrUJjFT296MbeQztDXR7GZLY9tH/wJaqhlff2pFzgAAAABJRU5ErkJggg==";

	var img$c = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAnFBMVEUAAAAAv8wAvswAv8sAv80AwdAAvsv////3/P35/f0Mwc39/v70/Pxt2eHw+/zu+vvl+PoGv8ys6u5R09spyNPX9fff9/gjx9Imx9KF4OYdxdEPws7p+frL8vQZxNDQ8/VX1Nwyy9UvydQTw8983uRe1t687vGy6++d5utH0NlFz9lx2+LH8POa5eqT4+k/ztil6OyO4uhm2OA6zddz/xLXAAAABnRSTlMA++WnfzGVrfkxAAADxUlEQVRo3u3abXeaMBQHcNuuNwnJglFB6wNK1epmrW33/b/bXC7bZeMAmdvlnJ7j/00hgj8DIb226Z1zf3d7A2y5ub277/l84lLI+uQd6CBn6Z6zP9Sn+94ddJK73i10ktveDXSSmx50lCt0ha7QFfpo0OjYV6q/H5XbGCC3l0qco+WeGhkg92xEEZ0UbRxQhA5GHbGRAYoWUpRi8nMbA0SO1vjjFYABIke+vOJGDBxQtCwc8xVgp32XOCByVue9z35HRaHQZQ4nNPvlDIETmiWFI9HhgNBR1J9ayK3boXCnHnqRMj39E7SuOASVHRz5l0NRyamHnMCMLoWiU5+cBgiK0aJGfwVl26fUyh9RRpDTBO1Q0v11OJS9SCMo5DRBs1Rhl56CoW9WlgR6fpohmMaaPlII9A2Pr/SnFsqm2DayeLCdBUF5lVH2C9RC0cIo4VDCC24eQqCo/4ciY7mfQj0ktBB6nvnWTSHNAqDPpnj/dP/gcxhGAPXQFPuc+IPcHKFNADRHRkyA0gSNDZ7w5puHuDdvhx7xSLuGQMglWgiafJ7x9FMrdDB0VhAE42Kspb595ff0sRV6w0s+C4cgLy7Cux9L+NT2W6EBHRcG0fhZ+Bee8JZlHJDr42Xw93VrffeG/x+iN9/6KU/5FzYs0BpvzMDvWNxmgWBJN4m2OaBdMcBpNCQ8ED4UpvwOPNADjmm//coH0Vl06VIeaFEMAJrtlixQMe/sStP/EwuEM6nxk53DL04PLFCCU5Cf377SLNEIveA57m+grSk9Oq/aQ49t0EH54/JQiIofeyjNQBaaIOq5tuFQpjT++vZX4YTQrhVyRnhp4AIhJ34rG/d45VatEBxlUQS9Db/45OtGKCtKv6XzJYdE1bVDmREYbWMfK5OVq4emplzaL7Rv3odUqu+mWhAvp7UQYBU0LldbchICwVFVJBVPaqG1sHaOHySa49EDCICosC1Hk1QZ3i7P3W9fDc0kEIJhalskgijuWVKN3wxRtjuprE+sSGqGdsWTkboQiDIbPf7IaSM1SQ3QJi5GzuOl38pH8U9p1AT1BWYFl0IwJqkBsjiyD3A5BBOS6qGBxoEQBIVLVSgSxpoNtEHhUv3w/roaQwgULrH+BXJMEi9Ekh0xQVVpCrDRHnIcEEnxcCuKapsDQgkBJahMZIBQwlBpwAHBeF6SdOJvEQPkJfXLETNsY4Fgmhh0TEqFBAcE7j01NjbpIaI2Bsgny/NKbz7yv0ev0BX6IFBXS6o6WyTW2bK3zhbydbU0sbvFlp0tH/0OpJspgKLrZusAAAAASUVORK5CYII=";

	var img$b = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAsVBMVEUAAAAAv8wAvswAv8sAv80AwdAAvsv///8Fv8x53eRR09zu+/z6/v79//8kx9J/3uUrydT3/f70/P1Ez9kextEMwc4JwM237PCs6u5p2eFX1N0ZxNAQws7f9/kxytXa9vjE8POd5uuE4OY+ztiN4uhu2+JJ0Nrl+fo3zNYVw8/i+PnU9PbI8fSY5erA7/K67vGx6++I4ed13ONj19/p+vum6e2i5+xd1t5N0tvN8/aT4+lAZSgTAAAABnRSTlMA++WnfzGVrfkxAAAEnklEQVRo3u2a6VbaQBSAQeudQEIIZiGQEPZd2bSgvv+DtYc7k2k0mQVoTnuO378eQ79Z7iam8puH+7sq/DWqd/cPlTM/dC36rh9nD5TAb9NDFUqg+lC5h1K4r9xBKdxVqlAK1QqUxLfoW/SviwKnPq3tPz5Gh47rAXJzkXc69hrkD1pPeze4tSg6rEkeVlg3bigatxukEHMS3Ug0GxAxrWfvBiK7TeS0asaVIqPZ+nRQT+1weNxt+xbJ0HevEnlPf178YOQu+RLs7rBHOI3RFaI3k6Q8dWL4QjKZ8yc20aWiTiNdbpgUne2Jx/3KuUw0Ioy2AwK66a7MxSWiSbrQOojxJ2zrjwt9UY15BkuFVDPZnhxd0QvzDJVKjN1n2/f0RIlFo2AKasRbFp2Gjiju0Yx3QZlnaproiEKCdEEDVqve1EVvBBmBDv6aXlOgKgrowe1AD5vG3l5JxDN17YMmLoaQ5aiJlo8YCDZo08Ql/lQTjdgF6WP0MSlsFVGMJ90L4AJmNMtVRB189gUuYoDHHiuIsNfNjdxEbv6cGipb6shFNj55yL2CDSEkBCGYTAO5qInXGQFAwamOhaIDLtSTijbY6iCPd0KkW4oaeMUyUWAVh4JDh5RIIRyOMpFLdy7quU2FpJ3LRAdMotxQeKWiuTDwxvjQUiIaYg0R1HRZ9wjwksYS0aD4cMJUNAARPbxliei1cMlLi6Q4ItEWe4VEZBWmypRwnuU9/VksMopX/I63h/ObqFVN8EGxKP4U3bFbp3SoARvBFMvVW53h+p/ieycWRSiK+GCYZUhPsE//R445zo6eW7HIx0/ZPHOyjMHH/uvScOeseONU2BHghxJeyTP00rve4aVx+DF8YA2SiOh66Y5aJEstrXiNyCVZTKAcz//8kIh6mb71kv1t/D3gOT3aZj3WKds5mxJROzvWOtMap2uci1wX44+gj/6sYwPDxJyXiCa0HQkw5ugoeDCi1ywR0XQx5I0gr4TwDTcCkYg3t4WwiVrM81RYgd6lrfxV3tt4Ha8XFu+JVBSyzJf3NrKGryzwRzOp6IWdnXymIqfCk3v0pSK/lTfU5obMKidkfJPWbqkIsBFYnkjkn2+yUzzWzWQiPtR+iG+plb/p4JXNQHIRrFV+PVrWF4IUOyiJuizp9fHwgk1fSQR9FlPatNmEqSaq0y92El3Png6YvpKIL2y11PN0+XypKLJpwxsYOp4F/dQW5CKekMhRwxPR7mF66iJeNp9xTxrfbzXeQEcU96lpo3hPrsm/c9IRgc0mrZ6j4pmy4SIETREkjwR5rEs1wZBQNoa2CFxmImEk9sz6aceNQV8EC5OwTTVjKCTZ8VElgEtE4PRIqtp7Bftuk5SjAZeJIN6RlMbm5YtrsV/xB6wpgK6Ic7Ayf+kYTmd2DADGMuk2d2ZmLE/gGhE4G/KFFrNzrH0AMpGM05xI2ToAV4sg6KwkmjGAikiOcdo0iizmMAFQFsnxagMrxxJ2AwA9kRx/NgrXVuoYDKd8L9oiOUs7GS8cT1Aq/qu/lX+LvkX/l6isV6pKe0mstNfeSnuRr6xXE8t72bK010d/AQQIN3f3lf4mAAAAAElFTkSuQmCC";

	var img$a = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAApVBMVEUAAAAAvssAv8wAvswAv8sAv80AwdAAvsv////5/f37/v79/v73/f0HwMwlx9K17PDx+/zo+fqY5eofxtHX9PaH4OY7zdft+vtQ0tsOwc7d9vgTw8+T4+ly2+IYxNDS8/bG8POg5+uN4uhs2eFk199g1t4xytXN8vXA7/K67fFI0NoqydP0/Pzh9/mv6++q6e193uRZ1d1Cz9ik6OyB3+V23OPZ9feaBTLJAAAAB3RSTlMA/Prlp38x8V/kKgAABD5JREFUaN7t2mlz2jAQBmByNJJWMtQ4Prnv+4b8/5/WoDUZE9up1qGeTsv7pVPa+BHr1QFx5T0vz08P7I/l4en5paLz45H94Tz+0A4rIe/SyyMrIY8vlWdWSp4rT6yUPFUeWCl5qLCScofu0B36V6FqcKpvZt3puueOvJARQoAaw43PpRL8PfpPOXG920NBDQTwT1F8dXRuCo0iCTwzAnrVm0HzCCTPjZDN8CZQY80heV2lQCh19ZK/uwE0tgWPA4Lbs35ruBsNtoeOkIrHkbL/bShQ8FGi2TB55629a8vLIGAWfg/aShkzy22bpbLvXppERNXvQJvLZaDZyGmUt7hRxE+vONSPHbn+YrgjP57DP52i0EjGt7rFvorTQUm8hcUgD+K7M2dfx1rH/7NWCHJ8MLjLmCO+d3CLQFgQ8I0WMxewygEdGsTlMFyga0JDtkWF2ksc4oiZJXzVknCpUBN/rs9M4/zECrRpUEPp9+NnVWJeP2b1cQtwaDTIxU4YZl2QS8UzBmCtdOupBgny9RuK8t4rZI17pyExoEBzmdusC30vapkTAs4/NKFAG125KPMglA/tcEZUCZC+mDgRIWuJtTOHxlzHIUKsJ861q5lDLd3cK0aFsHZLc6gH5xLUyVA7roQxNNG1HpKheFbMjSFcTTw6NNVTdmAMcZ2rVSvovmIiPGTFf3urXdWpDmfoaAo1ELKSm4bg2QEeJlcuda550xRycIdIvmRnKqmNYXuGoEeDIPkS5EKy+RmSvW+Ubspz4xUvncV1GldTSwGG49YLGMGD1HapXFOIYWONP/EYXL1n1iXXJwfd3i1j6FWPeUefRyvcXYyhjcQKUKEQj3cLUwibh0/IEO6XwjKG9ti4IRXq6+7uMmPIwqPJiAjhtFZHc4hNJQ6NBu3jiUWARqBrN6ZBa4H7JQEKdTeIGctZNmTWpujhlxwuBWIHXK33WYcqmdPBXTznOyRooRsVOpnH8lWU5QTY2xtGgi4fQ0bMNFYkceEiQmOpITU2hfDMKQ6MCMWfW8BumzlbwFZok6HQx5pPLBMnwLpBi5EhtgeupbWBtFc4qmmhj/8DiVLH+Z0zAHT8diGI1QVKvvd1v9VxRFJ4Rb+imaIEYsDyU+0KjmmxolAjEhypKGDZadfh4gi7WhRi4RQuX/1NvKx/PypkEhIZwjQlxwB/O11fx5ofPhiZkqgQGwJ8jJjbh1MwrradhTd0uyA1g/MaUhIVYp6dqA4oGaMqUTJxYvWURIaY5YLg+QHoVhm7lugQptrLpQSf4PkvJVEhjNP3JaQUqeQamzFDokMYKzj4XIjE3eLLWgtXp1yJDmEWw/5s5Suu7M6sd8KtKlNyCBA9KKVWcQJEl2RyayFAZEmxZAgQScr8tvj2EBtOOqn94u/9reUdukN36H+BynqkqrSHxEp77K20B/nKejSxvIctS3t89BeexFWlWRwk5gAAAABJRU5ErkJggg==";

	var img$9 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAApVBMVEUAAAAAv8wAvswAv8sAv80AwdAAvsv////8/v74/f36/f4Hv8zX9fckx9Lp+fofxtGY5Ok7zdft+/tQ0tsRws8Lwc1z2+IYxNDE8POI4efz/Py87vF/3uUxytXl+Pm17PCh5+yT4+ls2eFDz9nd9viN4uhh1t7S8/av6++q6e3K8vSF4ObP8vVj198oyNPg9/im6Ox43eNl2N9b1d5Y1N1K0dqc5ut7OHYxAAAABnRSTlMA++WnfzGVrfkxAAAD9UlEQVRo3u3aaVPbMBAG4ATKaldO4tjxlfu+CVeh//+nlchL7YBJtSH1dNq8X5iBcR55tY5so8prbq6vqvDHUr26vqmYfJMqcuubcaCEvEo3VSgh1ZvKNZSS68oVlJKrShVKSbUCJeUCXaAL9K9C9VbUXHc3yWrUXnghCCKAgt3aV0havcb8xNutd36oNUSN6l1IDXruOSFnMUOtCkP4o342aHqPxQpT4+AsULxSeYeIkIgOfuU/nwHqD0hxUKtGdx49PX+f9EZLrSiz5l+GWvQ2ORq7Ozc/cdN2Q739EbvB16Ce4lCnFxfMXvJWVprVvwKt8XcT/lJDPuGOdzo0Ry7M6shwFz5fw379VGjBDEZwLO6S0nOqhadBHnJNpnA84QrTAg9Pglwf7WY56xlsnwLdUlp5FyyyxZRqyaEJF84DqwzTYQ1CKRR3lMkC7BLWtBlXWwqNyRw3B9u4nbQCsQyKjaMaglU0MqdEcxnUNhA+gX2cgTJSIIEc3zgzkOQ7mtpNJNBL1qyCLI10K4HWpt4zkOXZQOpOAJkOokch5KSHTeyhvjJxQZjRvhA4tIci03P3UofboWMPjfYHUFMMxVwJa2hjav0E4jQMNLWG0m8TTw4l3A2WkKNM4oO7oU2tMMODOjX1HtraQkEKhflFQ6vioAref3PR2BZy04+AXAaFyoeFobeH8McXIPwUwvz4Hw00EpbOgSxd9Wm896XTY2EzBAeXFmFR9OEX79g0Q9sWAjJQ/x1fnMM7B9PekTVUM8X/DuLcmwNb1tAauQLChLxOWEM94hVMFl4vybGGpmnjBlJobgaYgDXkkIEWMoYva+rZQ9DFPZQIHY8vLAG0QG5wUVamEAMQQGF6n9o94YRoK4HggXgJEyTRZmZdEdQ3Di4FTis9oTWIIBhqYeOFM55XIdRPDyPbfuB7TnoAIcTPLdiI7ZweDywWQwE/wm4c+wlSGIEYgik/W64spCkpvh7kUPYUu3R/50wwfWLxYznEN0/7kO8dZZwmpnUjD06DnIT49dnkSPnuEq3SRCCGOMGMeJJnLShO3ERiRzfqUiiTupol3BTVJewRMyxJoSxjxdGqFtUPK/vyQDpjWJJDnB1i7u3z6LHVr8funbdrJ1r9YrCBmSSGON4gN2wkZnW+ZPToNDNJDnHCLZL6PIjJ/sPzkhzi1EefUlrd8rvoA0kOcdy5j/qDgoQrbsYPkhziOK0HXxHlENUZRi5wCiU5xLl7mg/vfVLUWHZHES9VRZIrgeTJpASyCCC5hCFkEUBiiSAfASSUcAsHEUCC7DbLD+vF3/tfywt0gS7Q/wKVtaWqtE1ipW17K20jX1lbE8vbbFna9tGfpbEkz2i9HpUAAAAASUVORK5CYII=";

	var img$8 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAn1BMVEUAAAAAv8wAvswAv8sAv80AwdAAvsv////4/f04zNYFv8zt+vv8/v7Z9ff0/Pzn+frf9/gsydQVw88bxdBp2eBY1N1T09w8ztc0y9Ulx9IPws7O8vWr6e5K0dogxtEJwc3S9Pa97vG47fCx6+/H8PPC7/Kk6Oyf5+uO4uiI4OZy2+JCztnx+/ya5eqB3+Ve1t7j+PmT4+h83uR33ONk199wOre6AAAABnRSTlMA++WnfzGVrfkxAAAC80lEQVRo3u3aSXfaMBQFYIZyBTKTR2wz2oEwhiQk//+3NUV6WLTp6cJ6Ol1wV4EsvmOkk/sU1PhKp91qgi3NVrvTuOYHn0LWj6sDB/mSOk04SLPTaMNJ2o0WnKTVaMJJmg04ygN6QA/ICTQ57F8D3IcBCkvxFS+CEQ5IToXKiwSFBfoQlHIJCge0EbdMaaFYoJOoMs6gwgF1hRFvAgoTNNRSNwGFB0pWWuofADBCvbwQOjuAE4J8Jmm2ZIWAPUmbnBdC1NfSYMELYU6bb5TyQkhHWhrOeSEsBrTNP3khBGuhc+aFsJyRtJWsEPBOUpnzQlVFTUNeCHGXesPnhTDxqt5gheCPqTdiXgjhVOgceCHkJUnvvBDklqSnJSsEnElaB7wQPm+9kfFCZm/wQmZvsEJmb0S8EPLbzLznhSBnJD1LVgjYkVTkvBAOtM1XIS+EhHrjzeeFqt44TXghZNQbo5AXQjClvccKBVkv9vQj2YZC/5hEl932aT1QBGVpGVqJ38P0RPFfoBdr0KvENYNvHS+wBR3Epwa/c1Y+6kM0pg7UT3JsCt3RajPbzSVsQDQn6FkuUkQRH9NFbrlh9+rz0QeLkdpm0v64RYWQ0HJdE1mHXoTOVD+Sp0Z9aRnailv0KHJRr17tQs+iykYPDCc11lmEaDSgTMzNIWJ7kHyiZlO1XeKaYEhrZgk6ltrxUv1k6d2Bdm4LGpPjw9dHCF0W6vdrSxBl5APQH6IPc8sfrUJvGQD07io7U2tW1IZWlTNeqLcKNWz/Uqtd36sLbYmp/nl2NBuuWrOaUDYkJwRlrYpBv0FrVhNCrKSN0Zzzu1Nyql5d6kJYbAdeEcGMmuGGgTmllvWg75NUJ6JkLVRmDBANJqcwqur8zAHRYNI3px8OiAaTKsMELBCie6fIALBA5iP1ZylUGCBMaH2GuwUoHBCSt+vf2Y8cVVggLOPz5SjxZ/7/L3wf0AN6QP+IsytVzi6JObv25uwin6urie4uWzq7PvoTA1gcp9niWMsAAAAASUVORK5CYII=";

	var img$7 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAWlBMVEUAAAAAv8wAvswAv8sAv80AwdAAvsv///8Pws7Q8/VP0tuw6u4vydTw+/vv+vv1/P3e9vjG8POD3+VV09w/ztgWw88IwMzs+vu57fCq6e2i5+xt2eFp2eBa1N0bVuUsAAAABnRSTlMA+uWnfzGozdCBAAABDElEQVRo3u3aC66CMBCF4Q7Iab1Xxffb/W9TBZtqYpWoHcGcfwNfQlqSZsacKvJMkCzJ8sJU9QSJk17lQKGTVAgUksLkUCk3GVTKjEAlMVCKECFCPw45RPootNiUdnzATSkgN7bn9rgqCTS1VeUSoSTQ2tbNEUoC9S/QH0KEQMhHCIR8hEDIRwiEfITwy5CLNhnVzVysZWNosV3ZaAPU/dto/dkzKLwXXoJCu0bQ1L4Nla4JNHkfsvNWQR/5dK06DArHu9GFHdY9uLCt/AURIkToEiEQ8hECIR8hEPJ1G7o7BOn0WOfuoKrTo7fYMLHb41FChAh9CxKoJGpLYmprb2qLfFqriXrLlmrro0c+CAVx4/q+RAAAAABJRU5ErkJggg==";

	var img$6 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAkFBMVEUAAAAAvssAv8wAvswAv8sAv80AwdAA2/8Avsv///9h1t75/f3H8PP9/v7L8fSF3+Y+zdf7/v4JwM3j+Plo2OAQws7u+vu/7vJR0tsix9L0/P3R8/ae5uswytTb9vez6++u6u7q+fqI4OZ73eRY1N02zNYqydSn6O2Q4uh23ONu2uFI0NpDz9nD7/IZxNCK4efrtanHAAAACHRSTlMA/Prlp38xA5BBKAUAAAIJSURBVGje7drZjtowFIDhsM4xwWQn+8IOhZm+/9uV6rjVVKpyHJtYXfxfR/6I5FzYHOfZcj6bwGhNZvOl8723xRRGbrp4e0ILMNDCcZZTMNB06czBSHNnBkaaORMw0sQBQ1nIQhYaF8r942pgWZ0Mhc77iKnE0zgcACXXgCkXZdLQOWJaVZLQacs0a0MZ6GPHtKtkoJS9oCMNrZgousargd06l2HbhIQasU+9EBTK10I6UNCRYV9ArVBIOwq64HNrUK3muIJPQLjl+AmUqxDy+qGceiG6My6R9kM+PrUHjfB7L/uhjNwKdCVu8H5ohdBKB8J951roX4TidkOUeskLoEvAGZUbJdrQicnkHrShOJCBeKsN3eXe6KoNQenSTlDk+lBSbfnncBn+uSKtX/8d+biMB79mIQtZyEIWspCFLGQhC/2+kzg9jA6FLnvGH6NDELOAB62JM+yj6uK/+7BsIWPQRga6I3TTgRq8ZO6HaoQqoKK+aLbphxIufo564m6x64eg1L6CFCvEBLT/eROvWMywnIDOHJ97D9Ucv/hxz0xA0DGsyRSYj33AsDsJ1QETFeV6YE3ARO9AQnBj+m1zCQhabYdnIAOFnabjZkBC2NdAx4keIAtBnSozhReCHITlh7Qp3IHtNpejYP7E/8ot9L9BpkaqjA2JGRt7MzbIZ2o00dywpbHx0W/4CGtodLp8vQAAAABJRU5ErkJggg==";

	var img$5 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAn1BMVEUAAAAAvssAv8wAvswAv8sAv80AwdAAvsv////0/PyL4ecSws5s2eGu6u7k+frQ8/Vh1t4Lwc0HwMz6/v502+L4/f4Vw889zth33OOo6e2b5uuW5OmF4OZ73eRa1d05zdckx9IcxdHr+vuC3+VR09wsydTh9/nZ9fey6++h5+x/3uUzy9XJ8fTA7/K37fBF0Nm97vGQ4+ln2ODU9PaS4+iKiZWvAAAAB3RSTlMA/Prlp38x8V/kKgAAApBJREFUaN7t2mmPokAQgGGvsQqP4RJQVC7xGs9x5v//tpWyk87uzoZWrM6a8HzSL74B1Ja2GlfdTrsJbJrtTrdB3lrArPVGHdDgWuq2QINWt9EBLTqNNmjRbjRBi2YDNKlDdagO1SH1kB+NevcbR/59ofiMjzrEd4Q+sYqpcmiD1RwVQz2s6lsptMTqdiqhCQqecS8PhY1CyDHEJU3hfuk3Es8uDwVItvCYEMmpPBQhiR8M7ZBY5aEBEv/BkI1kpBzq16E69DIhMLAQsYbkV6WR8of8A2KWA19IWgY28Iak1w85g0kYaAjZJl598oc+xAJuc4cOeGOmzCEThfedphAaOXNIGrOHzi6S0GEOWScDybnPHILlCsk6YQ6Bv0eSBcwhcCZIvIg1VFjgzYI7BJGHZOIwhyDIkOx95hAkaySrJXMI+mckxok5BE6IxI0ZQ0l+GfdCA4nJFXIA/FtDcHhCyQYA5ihlz7zjk6FdhhGA/S5D8yfew8pQbCCuHAALBbf3xLtyGZoYtO6Jp0crj22lfYYwgR84gn3l/LTCGj7AqVgq7tg5cT3PLeC/rPM/Q+LX3bE4k6WhpYvK4r9DbnJ7iXVpCGaKFXkl93iTeYg4FPsnVmkIhsqhDZAtklUyxavg9o4yy0PqO3YDcbY9umQppMWDfX9GZ98vD8Hu6KodkBB8obctvkzokDwkdlmI9PPRjCwKH4U5GZPR1SAAyYYCHZJw5N33nqKwT0FiCPkrypgWSCwhSIZGNgngN//FXwbaQ3k4LLW9VA9NUcmhamiHiqyKoYtqaFoxdFINjSqG4KDWWfWrhuye+V7qa+q/0OeoDtUhqEN1iI+2kSptQ2Laxt60DfLpGk3UN2ypbXz0F72CSzMm2iCFAAAAAElFTkSuQmCC";

	var img$4 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAqFBMVEUAAAAAv8wAvswAv8sAv80AwdAAvsv////t+vtx2uIbxdAFv8wjx9L4/f1M0drZ9ffP8/UTw8+e5uuS4+k2zNYHwMzl+PrV9PbD7/KI4OZ93uUpyNPq+frL8vS+7vKv6++p6e2i5+yY5epr2eFR0ttCz9j8/v7d9vi57fBm2OBf1t4vytQnyNMJwM3z/Pzg9/iD3+V43eNW1N3H8PM8zdcNws6M4ed13OOQ5B26AAAABnRSTlMA+uWnfzGozdCBAAADfUlEQVRo3u3a+VPiMBQHcI7lBZIe9KKclVoQkEMB0f//P1vFHO4ObfLqbJ2d6fc3xzw/mPYlqbbxnk671YR/lmar3Wlc8wur4K1fVwcqyLvUaUIFaXYabagk7UYLKkmr0YRK0mxARamhGqqhn4GikCJGl4eyAyFDC1uFhxbkI32GLMNDCblmiSzDQ9NPKEOW4aHuJ9SDL6mhH4a8qBLIcYmdeoXQKe6ene9CI/KRYRHUu349+hbkJYS3Zz50sck1a688RF3Ck+VDL2JMTHWQ3iFOPmTJQS4tB3nK6bN8CO6U5JWB2JCIzCgUQJeZHDhkJaB7WZ7ui/toP5dD7/HQoyx+068MRzn4EQvRrijtgR6CnhjdpUjoTjkmELyJ8Xc4yBF1vumi6stOQEF9cb9FplAkSvoYaMGLbMt8m9jZvGiBgMSnG2P2o2fxK5lDIS9ZRRgoWvGy0BgKeMUGt8NueFlgCjH+s6YMB0VT3kvMEFrKK4SDYCx2LyNIXVULC+144bMhdOYbGWAhiPkibgYx3hAjPDTi7ceMoIloPCykGn1nBDniEuEhS6x3ekgt+Qe4nVXRxnPI/RSN3Ile5UCpmJ1beVKXVw8Fhasw0Gtbvhau+oEeUoeFBPKk+/46b8ceqqODHvJFM2CjIB83dYjgp06tWE9oRd0MYz2kVvsHhnfYA99fUA07wUMTVMNSeRZERp06qREEU3HroOPzHRPMoDW/G0rfC2sjSJ2kX3CKeiY7GkI7zaOB9gFkYgiBy/cvinMo3zFdMIWeSanbwRdHBmOIPvCenaCaSFRRYwjmhc8gmiedOZhDYeEziOZJJ0RA8tMdJsYTd5CzgIEsW5zzPTPHW8knHRQEr4QnYSYOS8T4V8BB+1hUziO9E83F6HiPhGBrqz9n6Bw6E2PtLWAhyIjIICx2woEcmgEegkCW21kBwzJbDgwABam2lXFPeYNOrho1h3IQWxOV2fLWkOWMqKwZElJSSr4kPv7VIrtx/PX7KYNSkDqHqwzSt8XW8jxruzim8hZQ5+3yEDhdYpSuA9+DgCYmTkJBC2lzGuiYwQlAD+lzGU8LZ218AQRUmH3PzWPc3h4AAWkTBoMbcxaEAICE9LE2/rkrJ+zsb3hfISBEPGu7fNlaRfvh//cP3xqqoRr6M5W9UlXZS2KVvfZW2Yt8Vb2aWN3LlpW9PvobhVMftSFfeGQAAAAASUVORK5CYII=";

	var img$3 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAyVBMVEUAAAD///////////////////////////////8zMzM/Pz/c3NzCwsI6Ojo2Njb8/Pw4ODg8PDxCQkLt7e2ampqwsLD4+Pj09PSMjIyJiYlnZ2dhYWFTU1NPT09ISEioqKilpaVvb29sbGzS0tK5ubmmpqaFhYV8fHxKSkrx8fHq6urW1tbOzs7Ly8vExMStra2rq6uWlpZycnJLS0vm5ubGxsaSkpLIyMi/v7+ysrKioqKPj494eHh1dXVtbW1eXl7g4OCfn59bW1uBhrKlAAAACHRSTlMA+uWnfzED/pS6TTQAAAL/SURBVGje7dprU+IwFIBhbupJJW1apNwsXkBYUFAQ1ivr5f//qC1puidsZ+KgPZlhhvcTExyeSaikDCnEHZRLRSCrWCofFNYdVqgUtCqHMVQBC1XidSuChYoHhTJYqVwogZVKhSJYqVgAS+2hPbSH9tBOQaPH84/6eHOMAKoNhCNcR3R6OEYBXQeCqZagooB6PsMecTw/CB2MLyCOAupxpicG8RgFdKPm4wqRiAEABXTDlXM/Dj9dOaURAYROdwRQlZNzjgkgdMYQQw4VNNEcOggd0a0BJfSQzudXDSgh3aGElppDCU00hxLqaw4B9D6tn6+bdXx0cocaL13f4WIdU7n36OQGXfmcYejkDQ19ZnDyg+Yi4zgROrlBz25mOnzVgNyhmp/OgieK6LbilzNCYSuI+rDRojmsmqGBWrjT/sKTqXET1GJxVxt7/vrpuhFyJOM3ceRrKGDrzrR7MvlsZIJ68k/cDmwDRUx2989J5MAE9ZMXmG4F1VnS7YbDWgZIXXOithUEMyXJd+VYOe3QBJ0klxpsB8HvVEKn04DcIZTcJ80hgeBFSegQQdBkWm8NoIBQQocQglbqfI6AGsKr3MrSuY8kEDooVemgF6YnUCL6h60PlTSlgfAjyEulpRn6cCUUfv9D1XtNHvMHI/SUfJO7+f42gdK7CVoGct7Nn2x83orJBiYoFExW/clW7s3lwNAEwaWbvJfPIwNjujlBqWqEjrlaYdE9lXWG1fALKGwGp33Q82ZB9ARGCC6UhDlBHSD/O9Uwctn/+TMvfwgaTGSluZc/BGGbZyR+4eUHYZOI86xEAAEs7prz9ro3n6NEAGm1UKKF4BYlWgjOUaKF4CqV/ni0kC7RQrpEC8FZKl16tJAu0UFZaUoIobQ6UvsjH5NAKHUd9cADEgjupIRdxmMEUEbi1xBHAsGtjw7eT+UIocRTxseFo4Bgcu+4MeP4JzhGAsHRdNDuvPYboLfbP4/uoT20O5CtI1XWDolZO/Zm7SCfraOJ9g5bWjs++hf/oHqtqKJk0gAAAABJRU5ErkJggg==";

	var img$2 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAA3lBMVEUAAAD///////////////////////8zMzPb29s3NzdYWFg6Ojr9/f329vb8/Pz4+PhPT0/v7+89PT3o6Ohubm7s7Ozk5OTT09ODg4NSUlLz8/Pf39+bm5uOjo54eHhra2tBQUHX19erq6t9fX1mZmZMTExJSUnCwsK4uLizs7Ourq6Hh4eAgIBhYWHGxsaTk5Nzc3NjY2Px8fHh4eHa2trPz8/MzMy7u7uoqKiRkZFeXl5DQ0M/Pz/JycnExMSfn5+Xl5eVlZVpaWm/v7+hoaGYmJhGRkakpKRwcHCLi4tOBDJdAAAABnRSTlMA++WnfzGVrfkxAAAFBklEQVRo3u2aaVfiMBSGi44JpRtQ9h2FUWQVUFldcET9/39oHG5iSkuSFpiemXN8P3lOYh56c7ekVT51dnoSQX9NkZPTM2WjHzLK4awfGw4KQZ+kswgKQZEz5RSFolPlBIWiEyWCQlFEQSHpG/QN+tdBVvR+Upq2P54fz5c2Ah0dZLc6ceyUNuv3jGOD0m8xvEvq4MU8IugupWKuauX0kUC9GyyW1raPAMqksFxayToQZJY0vKXFrFrpXAxWeZcx83cHgeyuc+O7T0u2HeboKrflhc/6/qDLGlunez5EHo3Lazajkd4XNGGLVMY827bymKpZ3A/0hKlSohX0q5903jy7D6iMiX6+ILGMMvWMZDY46JFybhI+Qm1Bo7cYFNSinJyvFFPM08e3g4HqxBjqBPnTsEpIMzMIqEAiROshv9JzhFQOAqpg0BXyL53mqkv/oBca7CiICnmyTYZfkNGE/xigYMqQRDL1C3qG+TFjRyK4vBYE750KHlT0B0okwRFGO4Zin8s88kklkrAEIG/qeUJetTcj/GeyiLeO/IAKEOVNa8c6Sf4egB4A1PEDOoe518ire5KUEF9dMPvQB2gGPmryw0szBSUMppzLQSOY+WuX29OyXkd8QTB15SBwHHVXtbzCROcC0C+YYktBjc28KtqhAQVdCEA2TGnJQJbKdYWCRkFxJNAN/BYZaAlLZXglCiSqha/gTDIQmLiJdijFQJei/pn8Fgkox80hQ5WB+gKQBVNuJSCw8KvYcriBBGrCLktAa27Bg1oN4ZzUBSCY2JeAVO9zgxIw8gDpbiwAgfVzYpAJpokij66hRTRX0pAtg3+LQQmudwOgTYpIR+rf72JQGkBpyo1S3YLl7kghyNP0F2XKbLWeVTGo4CxcQ88ZbK2jhCNMjA7gieJZRycwEIN0Z3q+wG61IT3TkH13Df/cFMsPyR6BNGKhP6phJhaFna9Cv/SMZ9nva0tAcYg28rdLeVaBVxDcLhVZkS1JQCnS1rIlmbRNeI1pyN55OCmHIe4loLLTZa5SMaZZrgjbmCShtgJijOrm1XI47lgCuob/Fp1VGmDdLCz4xulgDAkoSneVrz6ELBh5buzu/WLSUj4nWylrdIhLetvWOOyyFFQh/sVXAjMtCu5RYtEHKagltJ3b7V85XbNmiEGsBckJQCxjJD0dqVHj9EkKpx1VbT6IxVef19b1ZCDWp3/wQXXK0RKehmENSU8Xg0AxWCTDBZka91xc4jbUCrfzrcpCFmuevjmjgesbvkB6XHYkn9Ki4ZJexdwoVPiHcq3ODVmOv/QFx3JF0JM2wTS8Z55ybA6JWw5ipsZdi0PKNLBW1t05QRNtrsKLFEmzY3jye5pc29XsACBUCXC3BRrl2QEgAKhA81kDYtL/jd004H3daI5BzagfzoT2XQM9IAjVkzRxvkgxVg4TNazgd6pLSsIVW8x5+Kobs8I+t8TZ+Vc1KA0FKXbAuiBjv3vvYpMVnn5md+guHW3zhbnvTX7C2fM2rm03JdtvsnF1cshLkLftLj436WUKOkJWYnxfel9sjdUPe60TvcEeaZTOpE6Ng19UtdZYqlURoYNByJo0xZjqLTrSOz6z1eBSFjnYnMNBIPuxq3op88q9hdDxQCCj9zzIf9Fq3c4bnBiODQLp6Uz9Nhu1Xbnmv31X/g36Bv1foLA+qQrtI7HQPnsL7UO+sD5NDO9jy9A+H/0NycNHk3RuOUIAAAAASUVORK5CYII=";

	var img$1 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAolBMVEUAAAAAv8wAvswAv8sAv80AwdAAvsv////v+/v1/P1N0dosydP8/v4Ev8z5/f33/f3x+/x+3uTs+vsWw88Pws6z6++U4+lh1t5l2ODh9/m37PCP4uhy2+Ju2uFq2eFI0Nrk+PnF8PO97vFDz9g1zNbe9vit6u6k6OxX1N08zdcKwM3W9PaF4OYYxNDK8fSZ5eocxdHZ9fcqyNOK4ecjx9LQ8/U2dbEYAAAABnRSTlMA++WnfzGVrfkxAAAC0klEQVRo3u3aa2/aMBiGYSjjMabOoSEQBrThfFpbKN3+/19bY9geOkup6PxGqsT9KRIoF7EgNoprbzUbN3WIVb9pNGu2b1IKrW/WQQW9Sc06KqjerDVQSY3aDSrpplZHJdVrqKgrdIWu0BX6UlC6Ht1le7xLAOrsolYUxnqyAROA5kmkbEblYN6heaxYG8wbRIfpn2BeoY1W50U7MJ/Q5nQ9RkdHMQH8Q7yecLHfPhs7dh0BiM44Bdr24loHAYjOE96gloVu/UOzM0cGch1BiM536whAriMJ5X+dDiShmePIQOszRwA65P1R0ePEcTxC6es4bumoyCg63qH7WCtGxze0ilWJ4w/qRo4Tv9DxBo3Mv4zRyxTeoY4+nT3WxhaNewegFNr2kpc13rXvrdrl0O40cL/W+8AGWynUK47vcda8eDkrhVqWiYdgH0KJokRHLUqg01vMBJdAC2V7eH8SlZRB6+MUnV8EZepYH7bbRNl6ZdAotOuozkUQHinRmW7LoDtVZHARRCmjM6HjEcKrspns8MdJIQJheJLoeIcosWc63iH0HEcCokRHHsrARIcubIOJfBkoiUF0KMn+YFfKFuVgMrcgSuWQsVDw6ZsqpVkplB2nic1/TBPB0v3P7kK5PUE0/PzER6lXBgWRsrU/PZVTWpVBGBhVFI5SsEsXJ0HXfthS6FYrmw7HP2yTVTv4ANoOT8stSo/JIkMphO5RYqaV9AH/K9XtwrhL4jsBCKkKXakrAGE71Y6kux4hNnuJtCMFHiG2fxgup0XPWlPyCbkNKclC6FOShXBPSQpyJVmI0iCQglxJFsIDJSnIlYQgVwKQx3IQpSUwCO3RkwhEadxStiiAd4gSMwMwXxDvRkzPwfxBrrQD8wa5UsyBk4AwW7RMwTjrCF8Qy3fTyXKd4ryv/Xj0Cl2hrwNVtaWqsk1ilW17q2wjX1VbE6vbbFnZ9tHfnZ0j0oLHnMYAAAAASUVORK5CYII=";

	var img = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGgAAABoCAMAAAAqwkWTAAAAq1BMVEUAAAAAv8wAvswAv8sAv80AwdAAvsv///8uytQMwc4HwMzR8/YTw8/6/f39/v7d9vg2zNYjx9L3/P3r+vvC7/K47fCD3+a07O+I4OZY1N1H0NkexdEZxNCt6u6d5uuX5Op+3uX1/Pzl+PrY9ffH8POi5+xm2OApyNPz+/zh9/l33ONM0drv+/uN4udr2eE9zte97vFf1t5x2+JCz9in6O1R09yQ4+jK8fTO8vXaeG6JAAAABnRSTlMA++WnfzGVrfkxAAAExklEQVRo3u2aa3OiMBSGtd2eAAUBL4iCiPda71rb/f+/bLtNSOjG5IB1md2Zvh86nTHyJOfkXIipvevh/q4Of031u/uH2od+YJSvs358cKACvZMe6lCB6g+1e6hE97U7qER3tTpUonoNKtI36Bv0r4Ms43xMw+Fr8DzvR0B1c1B0mLkNklPzLeybtwbFx0dySc7gbN0QtOs2iFKtTXwjUL9N9GoOoxuA/C7B1UytL4KstEk+af3WGSSzwX7ikE+anL4EiqZ5x0+DU5xbai9xiVAj+AJotSZc060NkozNWIxox9eCtg0+3YEBCh0mnLRcXAcK+BM6C9Cox1fV8q4BbfhEz6CXucmWPvLKg5656e0CobbO1rQoCzpknKRQillMsuVH5UCew3bBEYrJ7mS70yoDMl0W8X0orCEjbcqABoSqByWU5apVcdCZUAVQRuaEucksCjKX9BsDKCe/Rb8XakFypD6aIMlazTXBe3JoUlwUA9kjuhH8Cx/9fH/Ms5qU0im+oKD8ggLVzmqo12S5NCj8IiBzTV1qXXjOE/OBUn0W5UVAWzp2rt6NbVBrSs1uIyAxdGypw2ukK2FsmjjIpyMvedzMyrqnIdFgmuKglLozBlk9wrRVUUTWj1BQm5Y6XWIiMw0oprXpgIEsh9pYZzniqihipjMMdKKP8hUliskGrAMYY6Bn9ZS7ArTS9c9sLggoUeYQ2xGgUAOyqJN2CIhaONVbjuxBoyX1MgIaKwserdVvH3+fVBAxMERADl230nJ9mu4MtKYP9SCLqJ4zp+0U7NGQ3VA360G2Iq6BAYYQsDDBilJXD4opKM64RqYd3UsnljUnWRAvDC7/U4R09CBTxKvo1YTGfM32x+jEITm5Xi5iB8hmyPtoRv7UkKfn1R8hnKstr9S4CGjELPRbLQm04/iAl9O8PDG/IQJyabSJ//OaiO2358Gd10JUzhQBUWtseFHPa/QRXkYWsjuJ080ZooeAXvNbptd5FHpLFnnrGrCnRD6gHVi5jWsgoDmaYhhg7tEHHi/X4YaJgAy8KwhpR0WN3DIvZ6CfgICYhVO00VmrmhiXehkFvbD9pZZNhNbSgphFVyjogNvOFaBAkbtHJgLiLUiiAYmM8WQrGuoXQEDcdk6kBon4ClVtXR8DicTyqgYZPIKlBVnjLPniIHiUX4+khKiaTKpsqGvKzreD9YikGUuNe1MEFw4CF3slD3nRkPsSEYU46Mw8YOhD1okUExibWpDcky5jbSSFCptzU+Agv6k/bgG/TUZSkvGaknMxEGzR9xNTmkM8ZgdcEQ6SX4WGFhSUP2HHVCsoAzJdxWkdemK3AQUIOW4hrlGEc2yw4YPSJ5DeU5Y4zyjGSvhxpVUaBKcRYXqJEbPxujE1rzkl9lq8GqQaTxmijeyY1517L5ai8ISRYt0CQ2bWtSf5du4pjfZcYnnhUgxwtl/5EeT4uYtPjn3f/O192+il3bXU4V8PAqNNJDU5ncsJTcBAmA5jgmq/AEBBqKztUo/p7AAKgXDUYd9QUdaJcA4OwhU9Tx2Z0hr0LIByIFxmPxhMHM6YJkckDSIgRLFv7DwjklLFf/pb+TfoG/R/gaq6UlXZJbHKrr1VdpGvqquJ1V22rOz66C+wOzeLd8XkIgAAAABJRU5ErkJggg==";

	var topBarHtml = function topBarHtml(namespace) {
	  return "<div class='topbar-html-content' id='".concat(namespace, "-topbar-html-content'>\n        <div id='").concat(namespace, "-reset' class='topbar-html-content-item'>\n          <span>\u91CD\u7F6E</span>\n          <img src='").concat(img$n, "' source-src='").concat(img$n, "'  hover-src='").concat(img$d, "'></img>\n        </div>\n        <div id='").concat(namespace, "-audio' class='topbar-html-content-item topbar-html-margin0'>\n          <span>\u58F0\u97F3\u5F00\u5173</span>\n          <img src='").concat(img$m, "' name='audio' source-src='").concat(img$m, "'  hover-src='").concat(img$c, "'    selected-src='").concat(img$3, "'   selected-hover-src='").concat(img$1, "'></img>\n        </div>\n        <div id='").concat(namespace, "-audio-speed' class='topbar-html-content-item topbar-html-mright'>\n          <span>\u8BED\u901F</span>\n          <img src='").concat(img$l, "' name='speed' source-src='").concat(img$l, "'  hover-src='").concat(img$b, "'  selected-src='").concat(img$2, "'   selected-hover-src='").concat(img, "'></img>\n        </div>\n        <div id='").concat(namespace, "-zoom-out' class='topbar-html-content-item'>\n          <span>\u653E\u5927</span>\n          <img src='").concat(img$k, "' source-src='").concat(img$k, "'  hover-src='").concat(img$a, "'></img>\n        </div>\n        <div id='").concat(namespace, "-zoom-min' class='topbar-html-content-item topbar-html-mright'>\n          <span>\u7F29\u5C0F</span>\n          <img src='").concat(img$j, "' source-src='").concat(img$j, "'  hover-src='").concat(img$9, "'></img>\n        </div>\n        <div id='").concat(namespace, "-cursor-auto' class='topbar-html-content-item topbar-html-margin0'>\n          <span>\u9F20\u6807\u6837\u5F0F</span>\n          <img src='").concat(img$i, "' source-src='").concat(img$i, "'  hover-src='").concat(img$8, "'></img>\n        </div>\n        <div id='").concat(namespace, "-pointer-follow' class='topbar-html-content-item'>\n          <span>\u5341\u5B57\u7EBF</span>\n          <img src='").concat(img$h, "' source-src='").concat(img$h, "'  hover-src='").concat(img$7, "'></img>\n        </div>\n        <div id='").concat(namespace, "-bigtext' class='topbar-html-content-item topbar-html-mright'>\n          <span>\u5927\u5B57\u5E55</span>\n          <img src='").concat(img$g, "' source-src='").concat(img$g, "'  hover-src='").concat(img$6, "'></img>\n        </div>\n        <div id='").concat(namespace, "-pointeread' class='topbar-html-content-item topbar-html-mright'>\n          <span>\u6307\u8BFB</span>\n          <img src='").concat(img$f, "' source-src='").concat(img$f, "'  hover-src='").concat(img$5, "'></img>\n        </div>\n        <div id='").concat(namespace, "-close' class='topbar-html-content-item'>\n          <span>\u9000\u51FA\u670D\u52A1</span>\n          <img src='").concat(img$e, "' source-src='").concat(img$e, "'  hover-src='").concat(img$4, "'></img>\n        </div>\n      </div>");
	};

	var TopBar = {
	  init: function init(core) {
	    var namespace = core.config.namespace;
	    this.namespace = namespace;
	    core.creatStyle('topbar-style', styles$4);
	    core.creatHtml('topbar-html', topBarHtml);
	  },
	  setEvents: function setEvents(core) {
	    var _this = this;
	    var namespace = core.config.namespace;
	    var BtnClose = document.getElementById("".concat(namespace, "-close"));
	    var BtnReset = document.getElementById("".concat(namespace, "-reset"));
	    var HoverItem = document.getElementById("".concat(namespace, "-topbar-html-content"));
	    BtnClose.onclick = function () {
	      core.close();
	    };
	    BtnReset.onclick = function () {
	      core.resetAction();
	    };
	    if (isFirefox()) {
	      document.getElementById("".concat(namespace, "-zoom-out")).style.display = 'none';
	      document.getElementById("".concat(namespace, "-zoom-min")).style.display = 'none';
	    }
	    [].forEach.call(HoverItem.children, function (el) {
	      addEvent(el, 'mouseover', _this.mouseOver);
	      addEvent(el, 'mouseout', _this.mouseOut);
	    });
	  },
	  mouseOver: function mouseOver(event) {
	    var event = window.event || event;
	    var target = event.target || event.srcElement;
	    if (target.tagName !== 'IMG') {
	      return;
	    }
	    var __name = target.getAttribute('name');
	    var __hover = target.getAttribute('hover-src');
	    if (__name == 'audio') {
	      if (cookie.get('audio', TopBar.namespace)) {
	        target.src = __hover;
	      } else {
	        target.src = target.getAttribute('selected-hover-src');
	      }
	    } else if (__name == 'speed') {
	      if (cookie.get('speed', TopBar.namespace) == 'fast') {
	        target.src = target.getAttribute('selected-hover-src');
	      } else {
	        target.src = __hover;
	      }
	    } else {
	      target.src = __hover;
	    }
	  },
	  mouseOut: function mouseOut(event) {
	    var event = window.event || event;
	    var target = event.target || event.srcElement;
	    if (target.tagName !== 'IMG') {
	      return;
	    }
	    var __name = target.getAttribute('name');
	    var __source = target.getAttribute('source-src');
	    if (__name == 'audio') {
	      if (cookie.get('audio', TopBar.namespace)) {
	        target.src = __source;
	      } else {
	        target.src = target.getAttribute('selected-src');
	      }
	    } else if (__name == 'speed') {
	      if (cookie.get('speed', TopBar.namespace) == 'fast') {
	        target.src = target.getAttribute('selected-src');
	      } else {
	        target.src = __source;
	      }
	    } else {
	      target.src = __source;
	    }
	  }
	};

	var es_array_find = {};

	var hasRequiredEs_array_find;

	function requireEs_array_find () {
		if (hasRequiredEs_array_find) return es_array_find;
		hasRequiredEs_array_find = 1;
		var $ = require_export();
		var $find = requireArrayIteration().find;
		var addToUnscopables = requireAddToUnscopables();

		var FIND = 'find';
		var SKIPS_HOLES = true;

		// Shouldn't skip holes
		// eslint-disable-next-line es/no-array-prototype-find, unicorn/no-unused-builtin-method-return -- testing
		if (FIND in []) Array(1)[FIND](function () { SKIPS_HOLES = false; });

		// `Array.prototype.find` method
		// https://tc39.es/ecma262/#sec-array.prototype.find
		$({ target: 'Array', proto: true, forced: SKIPS_HOLES }, {
		  find: function find(callbackfn /* , that = undefined */) {
		    return $find(this, callbackfn, arguments.length > 1 ? arguments[1] : undefined);
		  }
		});

		// https://tc39.es/ecma262/#sec-array.prototype-%symbol.unscopables%
		addToUnscopables(FIND);
		return es_array_find;
	}

	requireEs_array_find();

	var es_iterator_find = {};

	var hasRequiredEs_iterator_find;

	function requireEs_iterator_find () {
		if (hasRequiredEs_iterator_find) return es_iterator_find;
		hasRequiredEs_iterator_find = 1;
		var $ = require_export();
		var call = requireFunctionCall();
		var iterate = requireIterate();
		var aCallable = requireACallable();
		var anObject = requireAnObject();
		var getIteratorDirect = requireGetIteratorDirect();
		var iteratorClose = requireIteratorClose();
		var iteratorHelperWithoutClosingOnEarlyError = requireIteratorHelperWithoutClosingOnEarlyError();

		var findWithoutClosingOnEarlyError = iteratorHelperWithoutClosingOnEarlyError('find', TypeError);

		// `Iterator.prototype.find` method
		// https://tc39.es/ecma262/#sec-iterator.prototype.find
		$({ target: 'Iterator', proto: true, real: true, forced: findWithoutClosingOnEarlyError }, {
		  find: function find(predicate) {
		    anObject(this);
		    try {
		      aCallable(predicate);
		    } catch (error) {
		      iteratorClose(this, 'throw', error);
		    }

		    if (findWithoutClosingOnEarlyError) return call(findWithoutClosingOnEarlyError, this, predicate);

		    var record = getIteratorDirect(this);
		    var counter = 0;
		    return iterate(record, function (value, stop) {
		      if (predicate(value, counter++)) return stop(value);
		    }, { IS_RECORD: true, INTERRUPTED: true }).result;
		  }
		});
		return es_iterator_find;
	}

	requireEs_iterator_find();

	var es_regexp_constructor = {};

	var setSpecies;
	var hasRequiredSetSpecies;

	function requireSetSpecies () {
		if (hasRequiredSetSpecies) return setSpecies;
		hasRequiredSetSpecies = 1;
		var getBuiltIn = requireGetBuiltIn();
		var defineBuiltInAccessor = requireDefineBuiltInAccessor();
		var wellKnownSymbol = requireWellKnownSymbol();
		var DESCRIPTORS = requireDescriptors();

		var SPECIES = wellKnownSymbol('species');

		setSpecies = function (CONSTRUCTOR_NAME) {
		  var Constructor = getBuiltIn(CONSTRUCTOR_NAME);

		  if (DESCRIPTORS && Constructor && !Constructor[SPECIES]) {
		    defineBuiltInAccessor(Constructor, SPECIES, {
		      configurable: true,
		      get: function () { return this; }
		    });
		  }
		};
		return setSpecies;
	}

	var hasRequiredEs_regexp_constructor;

	function requireEs_regexp_constructor () {
		if (hasRequiredEs_regexp_constructor) return es_regexp_constructor;
		hasRequiredEs_regexp_constructor = 1;
		var DESCRIPTORS = requireDescriptors();
		var globalThis = requireGlobalThis();
		var call = requireFunctionCall();
		var uncurryThis = requireFunctionUncurryThis();
		var isForced = requireIsForced();
		var inheritIfRequired = requireInheritIfRequired();
		var create = requireObjectCreate();
		var getOwnPropertyNames = requireObjectGetOwnPropertyNames().f;
		var getOwnPropertyDescriptor = requireObjectGetOwnPropertyDescriptor().f;
		var defineProperty = requireObjectDefineProperty().f;
		var isPrototypeOf = requireObjectIsPrototypeOf();
		var isCallable = requireIsCallable();
		var isObject = requireIsObject();
		var classof = requireClassofRaw();
		var hasRegExpMatcher = requireRegexpHasMatcher();
		var isRegExp = requireIsRegexp();
		var toPrimitive = requireToPrimitive();
		var toString = requireToString();
		var getRegExpFlags = requireRegexpGetFlags();
		var getRegExpSource = requireRegexpGetSource();
		var getNativeSource = requireRegexpNativeSource();
		var escapeRegExpPattern = requireRegexpEscapePattern();
		var stickyHelpers = requireRegexpStickyHelpers();
		var proxyAccessor = requireProxyAccessor();
		var defineBuiltIn = requireDefineBuiltIn();
		var defineBuiltInAccessor = requireDefineBuiltInAccessor();
		var fails = requireFails();
		var hasOwn = requireHasOwnProperty();
		var InternalStateModule = requireInternalState();
		var setSpecies = requireSetSpecies();
		var wellKnownSymbol = requireWellKnownSymbol();
		var UNSUPPORTED_DOT_ALL = requireRegexpUnsupportedDotAll();
		var UNSUPPORTED_NCG = requireRegexpUnsupportedNcg();
		var UNSUPPORTED_SOURCE = requireRegexpUnsupportedSource();

		var enforceInternalState = InternalStateModule.enforce;
		var getInternalState = InternalStateModule.get;
		var hasInternalState = InternalStateModule.has;
		var MATCH = wellKnownSymbol('match');
		var SPECIES = wellKnownSymbol('species');
		var NativeRegExp = globalThis.RegExp;
		var RegExpPrototype = NativeRegExp.prototype;
		var SyntaxError = globalThis.SyntaxError;
		var TypeError = globalThis.TypeError;
		var exec = uncurryThis(RegExpPrototype.exec);
		var charAt = uncurryThis(''.charAt);
		var replace = uncurryThis(''.replace);
		var stringIndexOf = uncurryThis(''.indexOf);
		var stringSlice = uncurryThis(''.slice);
		var fromCharCode = String.fromCharCode;
		var $parseInt = parseInt;
		// group name characters and escapes: `$`, `\w`, `\`, `{`, `}` and non-ASCII except whitespace
		var IS_NCG = /^\?<(?!\d)([^\s\0-\u0023\u0025-\u002F\u003A-\u0040[\]^`|~\u007F]+)>/;
		// TODO: check non-ASCII code points by ID_Start / ID_Continue
		var GROUP_NAME = /^(?!\d)(?:[\w$]|[^\s\0-\u007F\uD800-\uDFFF]|[\uD800-\uDBFF][\uDC00-\uDFFF])+$/;
		// sources of global regexes created for each use: `exec` may run user code that constructs another regex
		var UNICODE_ESCAPE = '\\\\u(?:([Dd][89ABab][\\dA-Fa-f]{2})\\\\u([Dd][C-Fc-f][\\dA-Fa-f]{2})|([\\dA-Fa-f]{4})|\\{([\\dA-Fa-f]+)\\})';
		var BACKREFERENCE = '\\\\k<([^<>]*)>';
		// a dot of the dotAll polyfill; under `u`, ChakraCore matches `[\s\S]` with one code unit of an astral symbol,
		// so astral code points are listed explicitly
		var DOT_ALL = '[\\s\\S]';
		var DOT_ALL_UNICODE = '[\\s\\S\\u{10000}-\\u{10FFFF}]';
		var re1 = /a/g;
		var re2 = /a/g;

		// "new" should create a new object, old webkit bug
		var CORRECT_NEW = new NativeRegExp(re1) !== re1;

		var MISSED_STICKY = stickyHelpers.MISSED_STICKY;
		var UNSUPPORTED_Y = stickyHelpers.UNSUPPORTED_Y;
		var sourceDescriptor = DESCRIPTORS && getOwnPropertyDescriptor(RegExpPrototype, 'source');
		var nativeSource = sourceDescriptor && sourceDescriptor.get;
		var FIX_SOURCE = UNSUPPORTED_NCG || UNSUPPORTED_SOURCE;
		var PATCH_SOURCE = FIX_SOURCE && nativeSource && sourceDescriptor.configurable;
		// Without a prototype getter, regexp-native-source already checks whether Rhino accepts an own getter.
		var USE_OWN_SOURCE = FIX_SOURCE && !PATCH_SOURCE && getNativeSource && (!nativeSource || !fails(function () {
		  var re = new NativeRegExp();
		  defineBuiltInAccessor(re, 'source', { configurable: true, get: function () { return 'a'; } });
		  return re.source !== 'a';
		}));

		var BASE_FORCED = DESCRIPTORS && (!CORRECT_NEW || MISSED_STICKY || UNSUPPORTED_DOT_ALL || FIX_SOURCE || fails(function () {
		  re2[MATCH] = false;
		  // RegExp constructor can alter flags and IsRegExp works correct with @@match
		  // eslint-disable-next-line sonarjs/inconsistent-function-call -- required for testing
		  return NativeRegExp(re1) !== re1 || NativeRegExp(re2) === re2 || String(NativeRegExp(re1, 'i')) !== '/a/i';
		}));

		// https://tc39.es/ecma262/#prod-RegExpIdentifierName
		var decodeGroupName = function (name) {
		  if (stringIndexOf(name, '\\') === -1) return name;
		  var escapes = new NativeRegExp(UNICODE_ESCAPE, 'g');
		  var decoded = '';
		  var start = 0;
		  var escape, code, chars;
		  while (escape = exec(escapes, name)) {
		    if (escape[1]) chars = fromCharCode($parseInt(escape[1], 16), $parseInt(escape[2], 16));
		    else {
		      code = $parseInt(escape[3] || escape[4], 16);
		      // an escaped surrogate is valid only as a part of an escaped pair
		      if (code > 0x10FFFF || code >= 0xD800 && code < 0xE000) throw new SyntaxError('Invalid capture group name');
		      chars = code < 0x10000 ? fromCharCode(code) : fromCharCode(((code -= 0x10000) >> 10) + 0xD800, code % 0x400 + 0xDC00);
		    }
		    decoded += stringSlice(name, start, escape.index) + chars;
		    start = escapes.lastIndex;
		  }
		  return decoded + stringSlice(name, start);
		};

		var handleNCG = function (string) {
		  var length = string.length;
		  var index = 0;
		  var result = '';
		  var converted = '';
		  var start = 0;
		  var named = [];
		  // Prefix group names since even on `create(null)` Safari <= 5.1 reports `__proto__` as own
		  // and Chrome < 28 and NodeJS 0.10 do not store the group index on assignment.
		  var names = create(null);
		  var brackets = false;
		  var groupid = 0;
		  var references = 0;
		  var classReference = false;
		  var chr, next, end, ncg, name, nameKey, backreferences, backreference;
		  for (; index < length; index++) {
		    chr = charAt(string, index);
		    if (chr === '\\') {
		      chr += charAt(string, ++index);
		      // use `\x5c` for escaped backslash to avoid corruption by `\k<name>` to `\N` replacement below
		      if (charAt(chr, 1) === '\\') {
		        result += '\\x5c';
		        continue;
		      }
		      // with named groups, `\k` is a backreference: not allowed in a class, checked by names after the scan
		      if (charAt(chr, 1) === 'k') {
		        if (brackets) classReference = true;
		        else references++;
		      }
		    } else if (chr === ']') {
		      brackets = false;
		    } else if (!brackets) switch (true) {
		      case chr === '[':
		        brackets = true;
		        break;
		      case chr === '(':
		        result += chr;
		        if (charAt(string, index + 1) !== '?') {
		          groupid++;
		        } else if (charAt(string, index + 2) === '<' && (next = charAt(string, index + 3)) !== '=' && next !== '!') {
		          // slice up to the next `>`, empty without it: a slice of the whole tail is copied in Rhino 1.7.x
		          end = stringIndexOf(string, '>', index + 3);
		          ncg = exec(IS_NCG, stringSlice(string, index + 1, end + 1));
		          // `(?<` without a valid name is a syntax error: leave it to the engine
		          if (!ncg) return [string, []];
		          name = decodeGroupName(ncg[1]);
		          nameKey = '$' + name;
		          if (!exec(GROUP_NAME, name) || hasOwn(names, nameKey)) throw new SyntaxError('Invalid capture group name');
		          index = end;
		          names[nameKey] = ++groupid;
		          named[named.length] = [name, groupid];
		        }
		        continue;
		    }
		    result += chr;
		  }
		  if (!named.length) return [string, named];
		  if (classReference) throw new SyntaxError('Invalid named reference');
		  if (!references) return [result, named];
		  // convert `\k<name>` backreferences to numbered ones; `replace` with a regex would call `@@replace` and be slow
		  backreferences = new NativeRegExp(BACKREFERENCE, 'g');
		  while (backreference = exec(backreferences, result)) {
		    name = decodeGroupName(backreference[1]);
		    nameKey = '$' + name;
		    // not only `names[nameKey]`: in Rhino 1.7.x - 1.8.x, `Object` in `hasOwn` gives the dictionary `Object.prototype`
		    if (!hasOwn(names, nameKey)) throw new SyntaxError('Invalid named capture referenced');
		    references--;
		    // the group separates the number from a following digit
		    converted += stringSlice(result, start, backreference.index) + '(?:\\' + names[nameKey] + ')';
		    start = backreferences.lastIndex;
		  }
		  // `\k` without `<name>`
		  if (references) throw new SyntaxError('Invalid named reference');
		  return [converted + stringSlice(result, start), named];
		};

		// https://tc39.es/ecma262/#sec-get-regexp.prototype.source
		var sourceAccessor = { configurable: true, get: function source() {
		  return escapeRegExpPattern(getInternalState(this).rawSource || getNativeSource(this));
		} };

		var setSource = function (re, state, pattern) {
		  state.rawSource = pattern;
		  if (!USE_OWN_SOURCE) return;
		  var own = getOwnPropertyDescriptor(re, 'source');
		  if (!pattern) {
		    // Rhino keeps the own getter after compile, even when it is configurable.
		    if (nativeSource && own && own.configurable && own.get === sourceAccessor.get) delete re.source;
		  } else if (!own || !nativeSource && !own.configurable && own.writable === false) try {
		    defineBuiltInAccessor(re, 'source', sourceAccessor);
		  } catch (error) { /* non-extensible RegExp */ }
		};

		var toRegExpString = function (value) {
		  return value === undefined ? '' : toString(toPrimitive(value, 'string'));
		};

		var removeFlag = function (flags, flag) {
		  var rest = replace(flags, flag, '');
		  if (stringIndexOf(rest, flag) !== -1) throw new SyntaxError('Duplicate RegExp flag');
		  return rest;
		};

		// `RegExp` constructor
		// https://tc39.es/ecma262/#sec-regexp-constructor
		if (isForced('RegExp', BASE_FORCED)) {
		  var nativeCompile = isCallable(RegExpPrototype.compile) && RegExpPrototype.compile;
		  // An earlier core-js may have replaced exec without saving the native method.
		  var hasMatcher = hasRegExpMatcher || function (it) {
		    return isObject(it) && it !== RegExpPrototype && hasOwn(it, 'lastIndex') && classof(it) === 'RegExp';
		  };

		  var cloneMatcher = function (pattern) {
		    if (!nativeCompile) return new NativeRegExp(pattern);
		    var copy = new NativeRegExp();
		    call(nativeCompile, copy, pattern);
		    // Rhino 1.7.x copies lastIndex from a RegExp argument.
		    copy.lastIndex = 0;
		    return copy;
		  };

		  var copyState = function (target, source) {
		    var from = getInternalState(source);
		    var state = enforceInternalState(target);
		    setSource(target, state, from.rawSource);
		    state.groups = from.groups;
		    state.dotAll = from.dotAll;
		    state.sticky = from.sticky;
		    state.raw = from.raw && cloneRegExp(from.raw);
		  };

		  var cloneRegExp = function (pattern) {
		    var copy = cloneMatcher(pattern);
		    if (hasInternalState(pattern) && !hasInternalState(copy)) copyState(copy, pattern);
		    return copy;
		  };

		  var RegExpWrapper = function RegExp(pattern, flags) {
		    var thisIsRegExp = isPrototypeOf(RegExpPrototype, this);
		    var patternIsRegExp = isRegExp(pattern);
		    var flagsAreUndefined = flags === undefined;
		    var groups = [];
		    var rawPattern = pattern;
		    var rawFlags, dotAll, dot, sticky, handled, result, state, keepSource;

		    if (!thisIsRegExp && patternIsRegExp && flagsAreUndefined && pattern.constructor === RegExpWrapper) {
		      return pattern;
		    }

		    if (hasMatcher(pattern)) {
		      if (flagsAreUndefined) {
		        return inheritIfRequired(cloneRegExp(pattern), thisIsRegExp ? this : RegExpPrototype, RegExpWrapper);
		      }
		      pattern = getRegExpSource(pattern);
		    } else if (patternIsRegExp) {
		      pattern = pattern.source;
		      if (flagsAreUndefined) flags = getRegExpFlags(rawPattern);
		    }

		    pattern = toRegExpString(pattern);
		    flags = toRegExpString(flags);
		    rawPattern = pattern;

		    if (UNSUPPORTED_DOT_ALL && 'dotAll' in re1) {
		      dotAll = !!flags && stringIndexOf(flags, 's') > -1;
		      if (dotAll) flags = removeFlag(flags, 's');
		    }

		    rawFlags = flags;

		    if (MISSED_STICKY && (!UNSUPPORTED_Y || 'sticky' in re1)) {
		      sticky = !!flags && stringIndexOf(flags, 'y') > -1;
		      if (sticky && UNSUPPORTED_Y) flags = removeFlag(flags, 'y');
		    }

		    if (UNSUPPORTED_NCG && stringIndexOf(pattern, '(?<') !== -1) {
		      handled = handleNCG(pattern);
		      pattern = handled[0];
		      groups = handled[1];
		    }

		    result = inheritIfRequired(NativeRegExp(pattern, flags), thisIsRegExp ? this : RegExpPrototype, RegExpWrapper);

		    // avoid a native RegExp exec here so ordinary patterns preserve legacy static properties like `RegExp.$1`
		    keepSource = groups.length || UNSUPPORTED_SOURCE && (
		      stringIndexOf(rawPattern, '/') !== -1 ||
		      stringIndexOf(rawPattern, '\n') !== -1 ||
		      stringIndexOf(rawPattern, '\r') !== -1 ||
		      stringIndexOf(rawPattern, '\u2028') !== -1 ||
		      stringIndexOf(rawPattern, '\u2029') !== -1
		    ) && escapeRegExpPattern(rawPattern) !== getRegExpSource(result);
		    if (dotAll || sticky || keepSource) {
		      state = enforceInternalState(result);
		      if (dotAll) {
		        state.dotAll = true;
		        dot = stringIndexOf(rawFlags, 'u') === -1 ? DOT_ALL : DOT_ALL_UNICODE;
		        state.raw = new RegExpWrapper(escapeRegExpPattern(pattern, dot), rawFlags);
		      }
		      if (sticky) state.sticky = true;
		      if (groups.length) state.groups = groups;
		      if (keepSource) setSource(result, state, rawPattern);
		    }

		    return result;
		  };

		  // the `@@species` getter returns its receiver, so it is copied - proxied, it would return the replaced constructor
		  var speciesDescriptor = getOwnPropertyDescriptor(NativeRegExp, SPECIES);
		  if (speciesDescriptor) defineProperty(RegExpWrapper, SPECIES, speciesDescriptor);

		  for (var keys = getOwnPropertyNames(NativeRegExp), index = 0; keys.length > index;) {
		    var key = keys[index++];
		    var descriptor = getOwnPropertyDescriptor(NativeRegExp, key);
		    // live legacy statics like `RegExp.$1` can be data properties, but never methods like `RegExp.escape`
		    if (!isCallable(descriptor.value)) proxyAccessor(RegExpWrapper, NativeRegExp, key);
		    else if (!(key in RegExpWrapper)) defineProperty(RegExpWrapper, key, descriptor);
		  }

		  RegExpPrototype.constructor = RegExpWrapper;
		  RegExpWrapper.prototype = RegExpPrototype;
		  defineBuiltIn(globalThis, 'RegExp', RegExpWrapper, { constructor: true });

		  var PATCH_COMPILE = nativeCompile && (FIX_SOURCE || UNSUPPORTED_DOT_ALL || MISSED_STICKY);

		  // https://tc39.es/ecma262/#sec-regexp.prototype.compile
		  if (PATCH_COMPILE) defineBuiltIn(RegExpPrototype, 'compile', function compile(pattern, flags) {
		    if (!hasMatcher(this)) throw new TypeError('RegExp expected');
		    var compiled;
		    if (hasMatcher(pattern)) {
		      if (flags !== undefined) throw new TypeError('RegExp flags cannot be specified');
		      compiled = cloneMatcher(pattern);
		    } else {
		      pattern = compiled = new RegExpWrapper(toRegExpString(pattern), flags);
		    }
		    // Coercion can recompile this RegExp. Resetting lastIndex can still throw after its matcher changes.
		    if (hasInternalState(pattern) || hasInternalState(this)) {
		      copyState(this, pattern);
		    }
		    call(nativeCompile, this, compiled);
		    return this;
		  });
		}

		if (PATCH_SOURCE) defineBuiltInAccessor(RegExpPrototype, 'source', sourceAccessor);

		// https://tc39.es/ecma262/#sec-get-regexp-%symbol.species%
		setSpecies('RegExp');
		return es_regexp_constructor;
	}

	requireEs_regexp_constructor();

	var es_regexp_dotAll = {};

	var hasRequiredEs_regexp_dotAll;

	function requireEs_regexp_dotAll () {
		if (hasRequiredEs_regexp_dotAll) return es_regexp_dotAll;
		hasRequiredEs_regexp_dotAll = 1;
		var DESCRIPTORS = requireDescriptors();
		var UNSUPPORTED_DOT_ALL = requireRegexpUnsupportedDotAll();
		var classof = requireClassofRaw();
		var defineBuiltInAccessor = requireDefineBuiltInAccessor();
		var getInternalState = requireInternalState().get;

		var RegExpPrototype = RegExp.prototype;
		var $TypeError = TypeError;

		// `RegExp.prototype.dotAll` getter
		// https://tc39.es/ecma262/#sec-get-regexp.prototype.dotAll
		if (DESCRIPTORS && UNSUPPORTED_DOT_ALL) {
		  defineBuiltInAccessor(RegExpPrototype, 'dotAll', {
		    configurable: true,
		    get: function dotAll() {
		      if (this === RegExpPrototype) return;
		      // We can't use InternalStateModule.getterFor because
		      // we don't add metadata for regexps created by a literal.
		      if (classof(this) === 'RegExp') {
		        return !!getInternalState(this).dotAll;
		      }
		      throw new $TypeError('Incompatible receiver, RegExp required');
		    }
		  });
		}
		return es_regexp_dotAll;
	}

	requireEs_regexp_dotAll();

	var es_regexp_sticky = {};

	var hasRequiredEs_regexp_sticky;

	function requireEs_regexp_sticky () {
		if (hasRequiredEs_regexp_sticky) return es_regexp_sticky;
		hasRequiredEs_regexp_sticky = 1;
		var DESCRIPTORS = requireDescriptors();
		var MISSED_STICKY = requireRegexpStickyHelpers().MISSED_STICKY;
		var classof = requireClassofRaw();
		var defineBuiltInAccessor = requireDefineBuiltInAccessor();
		var getInternalState = requireInternalState().get;

		var RegExpPrototype = RegExp.prototype;
		var $TypeError = TypeError;

		// `RegExp.prototype.sticky` getter
		// https://tc39.es/ecma262/#sec-get-regexp.prototype.sticky
		if (DESCRIPTORS && MISSED_STICKY) {
		  defineBuiltInAccessor(RegExpPrototype, 'sticky', {
		    configurable: true,
		    get: function sticky() {
		      if (this === RegExpPrototype) return;
		      // We can't use InternalStateModule.getterFor because
		      // we don't add metadata for regexps created by a literal.
		      if (classof(this) === 'RegExp') {
		        return !!getInternalState(this).sticky;
		      }
		      throw new $TypeError('Incompatible receiver, RegExp required');
		    }
		  });
		}
		return es_regexp_sticky;
	}

	requireEs_regexp_sticky();

	var audioTabText = {
	  pointeread: '已开启指读模式',
	  bigtextOpen: '大字幕已开启',
	  bigtextClose: '大字幕已关闭',
	  pointerFollowOpen: '十字线已开启',
	  pointerFollowClose: '十字线已关闭',
	  cursorAutoOpen: '大鼠标已开启',
	  cursorAutoClose: '大鼠标已关闭',
	  zoomOut: '页面已放大',
	  zoomOutEnd: '页面已放到最大',
	  zoomMin: '页面已缩小',
	  zoomMinEnd: '页面已缩至最小',
	  speedQuick: '语速已加快',
	  speedMiddle: '语速已正常',
	  audioOpen: '声音已开启'};
	var symbolsReg = new RegExp("[]");

	var styles$3 = ".bigtext-html {\n  z-index: 99999999999;\n  height: 150px;\n  text-align: center;\n  position: fixed;\n  bottom: 0;\n  right: 0;\n  left: 0;\n  border-top: 1px solid #505050;\n}\n.bigtext-html-content {\n  height: 100%;\n  background-color: #FFFFFF;\n  font-size: 53px;\n  color: #333 !important;\n  text-align: center;\n  font-weight: bold;\n}";

	var BigTextHtml$1 = function BigTextHtml(namespace) {
	  return "<audio autoplay id='".concat(namespace, "-audio-media'>\n               <source src='' id='").concat(namespace, "-audio-source'>\n               <embed height=\"0\" width=\"0\"  src='' id='").concat(namespace, "-audio-embed'>\n        </audio>\n        ");
	};

	var Audio = {
	  init: function init(core) {
	    var _core$config = core.config,
	      namespace = _core$config.namespace,
	      url = _core$config.url;
	    this.body = document.body;
	    this.namespace = namespace;
	    this.AudioApi = url;
	    core.creatStyle('audio-style', styles$3);
	    core.creatHtml('audio-html', BigTextHtml$1);
	    this.isAudio = cookie.get('audio', namespace);
	    this.isOveread = cookie.get('overead', namespace);
	  },
	  setEvents: function setEvents(core) {
	    var namespace = core.config.namespace;
	    this.registeDom(namespace);
	    this.toggleAudio();
	    if (this.isAudio) {
	      this.addEventMove();
	      addEvent(document, 'click', this.forceSafariPlayAudio); // 苹果浏览器需要用户跟浏览器有个交互才可以播放语音
	    } else {
	      this.audioTabImg.src = this.audioTabImg.getAttribute('selected-src');
	    }
	    if (this.isOveread) {
	      this.pointeReadTabIcon.src = this.pointeReadTabIcon.getAttribute('selected-src');
	    } else {
	      this.pointeReadTabIcon.src = this.pointeReadTabIcon.getAttribute('source-src');
	    }
	    if (this.speed == 'fast') {
	      this.speedTabImg.src = this.speedTabImg.getAttribute('selected-src');
	    } else {
	      this.speedTabImg.src = this.speedTabImg.getAttribute('source-src');
	    }
	  },
	  registeDom: function registeDom(namespace) {
	    this.audio = document.getElementById("".concat(namespace, "-audio-media")) || '';
	    this.audioTab = document.getElementById("".concat(namespace, "-audio")) || '';
	    this.audioTabImg = this.audioTab.getElementsByTagName('img')[0];
	    this.speed = cookie.get('speed', namespace);
	    this.speedTab = document.getElementById("".concat(namespace, "-audio-speed")) || '';
	    this.speedTabImg = this.speedTab.getElementsByTagName('img')[0];
	    this.pointeReadTab = document.getElementById("".concat(namespace, "-pointeread")) || '';
	    this.pointeReadTabIcon = document.querySelector("#".concat(namespace, "-pointeread img"));
	  },
	  toggleAudio: function toggleAudio() {
	    var _this = this;
	    var namespace = Audio.namespace;
	    this.audioTab.onclick = function () {
	      if (_this.isAudio) {
	        _this.closeAudio();
	      } else {
	        _this.showAudio();
	        Audio.playAudio(audioTabText.audioOpen);
	      }
	    };
	    this.speedTab.onclick = function () {
	      if (_this.speed == 'middle') {
	        _this.speed = 'fast';
	        _this.speedTabImg.src = _this.speedTabImg.getAttribute('selected-src');
	        Audio.playAudio(audioTabText.speedQuick);
	      } else {
	        _this.speed = 'middle';
	        _this.speedTabImg.src = _this.speedTabImg.getAttribute('source-src');
	        Audio.playAudio(audioTabText.speedMiddle);
	      }
	      cookie.set('speed', _this.speed, namespace);
	    };
	    this.pointeReadTab.onclick = function () {
	      if (_this.isAudio) {
	        Audio.playAudio(audioTabText.pointereadClose);
	        _this.closeAudio();
	      } else {
	        _this.showAudio();
	        Audio.playAudio(audioTabText.pointeread);
	      }
	    };
	  },
	  showAudio: function showAudio() {
	    var namespace = Audio.namespace;
	    this.isAudio = true;
	    this.addEventMove();
	    cookie.set('audio', true, namespace);
	    cookie.set('overead', true, namespace);
	    this.audioTabImg.src = this.audioTabImg.getAttribute('source-src');
	    this.pointeReadTabIcon.src = this.pointeReadTabIcon.getAttribute('selected-src');
	  },
	  closeAudio: function closeAudio() {
	    var namespace = Audio.namespace;
	    this.isAudio = false;
	    this.stopAudio();
	    this.removeEventMove();
	    cookie.set('audio', false, namespace);
	    cookie.set('overead', false, namespace);
	    this.audioTabImg.src = this.audioTabImg.getAttribute('selected-src');
	    this.pointeReadTabIcon.src = this.pointeReadTabIcon.getAttribute('source-src');
	  },
	  addEventMove: function addEventMove() {
	    addEvent(this.body, 'mouseover', this.mouseOver);
	  },
	  removeEventMove: function removeEventMove() {
	    removeEvent(this.body, 'mouseover', this.mouseOver);
	  },
	  forceSafariPlayAudio: function forceSafariPlayAudio() {
	    var audio = Audio.audio;
	    try {
	      audio.load();
	      audio.play();
	    } catch (err) {}
	  },
	  mouseOver: function mouseOver(event) {
	    var event = window.event || event;
	    var target = event.target || event.srcElement;
	    var __text = parseTagText(target).replace(symbolsReg, '');
	    var __parentNodeId = target.parentNode.id;
	    var __isAssist = __parentNodeId.indexOf(Audio.namespace) > -1;
	    if (__text == '' || trim(__text) == '文本' || __isAssist) {
	      return;
	    }
	    Audio.playAudio(__text);
	  },
	  playAudio: function playAudio(text) {
	    if (window.speechSynthesis) {
	      this.systemAudioAction(text);
	    } else {
	      this.degradationAudioAction(text);
	    }
	  },
	  stopAudio: function stopAudio() {
	    if (window.speechSynthesis) {
	      window.speechSynthesis.cancel();
	    } else {
	      this.audio.pause();
	    }
	  },
	  getWindowVoice: function getWindowVoice() {
	    // 获取浏览器中语音 (中文 + 本地服务)
	    return window.speechSynthesis.getVoices().find(function (item) {
	      return item.localService && item.lang === 'zh-CN';
	    });
	  },
	  systemAudioAction: function systemAudioAction(text) {
	    var isAudio = Audio.isAudio,
	      speed = Audio.speed;
	    if (!isAudio) {
	      return;
	    }
	    var __speed = speed == 'middle' ? 1 : 1.5;
	    var synth = window.speechSynthesis;
	    synth.cancel();
	    var msg = new SpeechSynthesisUtterance();
	    msg.text = text; // 文字内容
	    msg.lang = "zh-CN"; // 使用的语言:中文
	    msg.volume = 1; // 声音音量：1
	    msg.rate = __speed; // 语速：1
	    msg.pitch = 1; // 音高：1
	    msg.voice = this.getWindowVoice(); // 使用本地服务合成语音(若是获取不到 请异步获取, 加一个setTimeout)
	    synth.speak(msg); // 播放
	  },
	  degradationAudioAction: function degradationAudioAction(text) {
	    var namespace = Audio.namespace,
	      AudioApi = Audio.AudioApi,
	      isAudio = Audio.isAudio,
	      audio = Audio.audio;
	      Audio.speed;
	      var forceSafariPlayAudio = Audio.forceSafariPlayAudio;
	    if (!isAudio) {
	      return;
	    }
	    var AudioParam = "le=zh&audio=".concat(encodeURI(text));
	    var AudioUrl = "".concat(AudioApi, "?").concat(AudioParam);
	    audio.src = AudioUrl;
	    document.getElementById("".concat(namespace, "-audio-source")).src = AudioUrl;
	    document.getElementById("".concat(namespace, "-audio-embed")).src = AudioUrl;
	    var playPromise = audio.play();
	    if (playPromise) {
	      playPromise.then(function (_) {
	        // audio.pause();
	        removeEvent(document, 'click', forceSafariPlayAudio);
	      }).catch(function (error) {
	        console.log(error);
	      });
	    }
	  },
	  reset: function reset() {
	    var namespace = Audio.namespace;
	    this.closeAudio();
	    this.speedTabImg.src = this.speedTabImg.getAttribute('source-src');
	    this.speed = 'middle';
	    cookie.set('speed', 'middle', namespace);
	  }
	};

	var es_number_toFixed = {};

	var mathLog10;
	var hasRequiredMathLog10;

	function requireMathLog10 () {
		if (hasRequiredMathLog10) return mathLog10;
		hasRequiredMathLog10 = 1;
		// eslint-disable-next-line es/no-math-log10 -- safe
		var $log10 = Math.log10;
		var abs = Math.abs;
		var log = Math.log;
		var LOG10E = Math.LOG10E;
		var round = Math.round;

		var MIN_NORMAL = 2.2250738585072014e-308; // 2 ** -1022

		// `Math.log10` method
		// https://tc39.es/ecma262/#sec-math.log10
		mathLog10 = (!$log10
		  // V8 ~ Chrome < 41 bug, inexact on powers of ten: https://issues.chromium.org/issues/42206893
		  || $log10(1e15) !== 15
		  // V8 ~ Chrome 41-43 bug, imprecise on arguments slightly less than 1
		  || $log10(0.9999999999999999) === 0
		) ? function log10(x) {
		  var n = +x;
		  var result = log(n) * LOG10E;
		  var k = round(result);
		  // the change of the base is a few ulps off on powers of ten, and `Math.pow(10, k)` is inexact in many engines,
		  // so the power is parsed; subnormals are too far from powers of ten for an integer logarithm
		  return abs(result - k) < 1e-12 && n >= MIN_NORMAL && +('1e' + k) === n ? k : result;
		} : $log10;
		return mathLog10;
	}

	var numberDecimalDigits;
	var hasRequiredNumberDecimalDigits;

	function requireNumberDecimalDigits () {
		if (hasRequiredNumberDecimalDigits) return numberDecimalDigits;
		hasRequiredNumberDecimalDigits = 1;
		var log10 = requireMathLog10();

		var $String = String;
		var abs = Math.abs;
		var floor = Math.floor;

		// big integers are little-endian arrays of base 1e4 digits, so their arithmetic fits int32:
		// FF9-14 miscompile it with bigger intermediate values
		var BASE = 1e4;
		var LOG10_2 = 0.3010299956639812;
		// 2 ** -52
		var EPSILON = 2.220446049250313e-16;
		// exact powers of ten
		var POW10 = [1];
		while (POW10.length <= 22) POW10[POW10.length] = POW10[POW10.length - 1] * 10;

		// x * 10 ** k by exact powers of ten, each step is rounded once
		var scale = function (x, k) {
		  for (; k > 22; k -= 22) x *= POW10[22];
		  for (; k < -22; k += 22) x /= POW10[22];
		  return k < 0 ? x / POW10[-k] : x * POW10[k];
		};

		var toData = function (n) {
		  var data = [];
		  do {
		    data[data.length] = n % BASE;
		    n = floor(n / BASE);
		  } while (n);
		  return data;
		};

		// n <= 1e4, so the carry always fits one digit
		var multiply = function (data, n) {
		  var c = 0;
		  for (var i = 0; i < data.length; i++) {
		    c += n * data[i];
		    data[i] = c % BASE;
		    c = floor(c / BASE);
		  }
		  if (c) data[data.length] = c;
		  return data;
		};

		var multiplyPow2 = function (data, exponent) {
		  for (; exponent >= 13; exponent -= 13) multiply(data, 0x2000);
		  return multiply(data, 1 << exponent);
		};

		var multiplyPow10 = function (data, exponent) {
		  for (; exponent >= 4; exponent -= 4) multiply(data, BASE);
		  return multiply(data, POW10[exponent]);
		};

		var compare = function (a, b) {
		  if (a.length !== b.length) return a.length - b.length;
		  for (var i = a.length - 1; i >= 0; i--) if (a[i] !== b[i]) return a[i] - b[i];
		  return 0;
		};

		// a >= b
		var subtract = function (a, b) {
		  var borrow = 0;
		  for (var i = 0; i < a.length; i++) {
		    var digit = a[i] - borrow - (i < b.length ? b[i] : 0);
		    borrow = digit < 0 ? 1 : 0;
		    a[i] = digit + borrow * BASE;
		  }
		  while (a.length > 1 && !a[a.length - 1]) a.length--;
		};

		// the exact digits and exponent by big integers
		var exactDigits = function (x, f, fixed, digits) {
		  var q = 0;
		  var count = f + 1;
		  var numerator, denominator, e, digit, i;
		  // x = significand * 2 ** q with an integer significand
		  while (x >= 0x20000000000000) {
		    x /= 2;
		    q++;
		  }
		  while (x < 0x10000000000000) {
		    x *= 2;
		    q--;
		  }
		  // x = numerator / denominator * 10 ** e exactly, the estimated e is the exact exponent or 1 more
		  numerator = toData(x);
		  denominator = [1];
		  if (q > 0) multiplyPow2(numerator, q);
		  else multiplyPow2(denominator, -q);
		  e = floor((q + 53) * LOG10_2);
		  if (e > 0) multiplyPow10(denominator, e);
		  else multiplyPow10(numerator, -e);
		  if (compare(numerator, denominator) < 0) {
		    multiply(numerator, 10);
		    e--;
		  }
		  if (fixed) {
		    count += e;
		    // no digits before the rounding position, the remainder is compared with a half of its unit
		    if (count < 1) multiplyPow10(denominator, 1 - count);
		  }
		  for (i = 0; i < count; i++) {
		    if (i) multiply(numerator, 10);
		    digit = 0;
		    while (compare(numerator, denominator) >= 0) {
		      subtract(numerator, denominator);
		      digit++;
		    }
		    digits[i] = digit;
		  }
		  // round half up by the exact remainder
		  if (compare(multiply(numerator, 2), denominator) >= 0) {
		    for (i = count - 1; digits[i] === 9; i--) digits[i] = 0;
		    if (i < 0) {
		      digits[0] = 1;
		      // the carry adds an integer digit
		      if (fixed && count > 0) digits[count] = 0;
		      e++;
		    } else digits[i]++;
		  }
		  return e;
		};

		// fills `digits` with decimal digits of x > 0 rounded half up
		// fixed: the digits of the integer closest to x * 10 ** f, for zero - nothing or 0
		// otherwise: f + 1 significant digits, their decimal exponent is returned
		numberDecimalDigits = function (x, f, fixed, digits) {
		  var e = 0;
		  var lower = -1;
		  var upper = Infinity;
		  var scaled, margin, n, delta;
		  // doubles represent only a small scaled value exactly enough
		  if (fixed || f < 15) {
		    if (fixed) scaled = scale(x, f);
		    else {
		      lower = POW10[f];
		      upper = POW10[f + 1];
		      // the estimated exponent can be off by one
		      e = floor(log10(x));
		      scaled = scale(x, f - e);
		      if (scaled < lower) {
		        e--;
		        scaled = scale(x, f - e);
		      } else if (scaled >= upper) {
		        e++;
		        scaled = scale(x, f - e);
		      }
		    }
		    // the error of the scaled value is at most steps * scaled * 2 ** -53, a small margin also limits the scaled value
		    margin = scaled * EPSILON * (1 + abs(f - e) / 22);
		    n = floor(scaled);
		    delta = scaled - n - 0.5;
		    if (margin < 0.03) {
		      // next to a power of ten, both possible exponents give the same result: the true value is within 1.5 * margin < 0.05 of it
		      if (abs(scaled - lower) <= margin) n = lower;
		      // otherwise doubles are enough in the range of the exponent when the scaled value is not close to a rounding half
		      else if (scaled < lower || scaled > upper || abs(delta) <= margin) n = -1;
		      else if (delta > 0) n++;
		      if (n === upper) {
		        n = lower;
		        e++;
		      }
		      if (n >= 0) {
		        digits[0] = $String(n);
		        return e;
		      }
		    }
		  }
		  return exactDigits(x, f, fixed, digits);
		};
		return numberDecimalDigits;
	}

	var stringRepeat;
	var hasRequiredStringRepeat;

	function requireStringRepeat () {
		if (hasRequiredStringRepeat) return stringRepeat;
		hasRequiredStringRepeat = 1;
		var toIntegerOrInfinity = requireToIntegerOrInfinity();
		var toString = requireToString();
		var requireObjectCoercible = requireRequireObjectCoercible();

		var $RangeError = RangeError;
		var floor = Math.floor;

		// `String.prototype.repeat` method implementation
		// https://tc39.es/ecma262/#sec-string.prototype.repeat
		stringRepeat = function repeat(count) {
		  var str = toString(requireObjectCoercible(this));
		  var result = '';
		  var n = toIntegerOrInfinity(count);
		  if (n < 0 || n === Infinity) throw new $RangeError('Wrong number of repetitions');
		  for (;n > 0; (n = floor(n / 2)) && (str += str)) if (n % 2) result += str;
		  return result;
		};
		return stringRepeat;
	}

	var hasRequiredEs_number_toFixed;

	function requireEs_number_toFixed () {
		if (hasRequiredEs_number_toFixed) return es_number_toFixed;
		hasRequiredEs_number_toFixed = 1;
		var $ = require_export();
		var uncurryThis = requireFunctionUncurryThis();
		var toIntegerOrInfinity = requireToIntegerOrInfinity();
		var thisNumberValue = requireThisNumberValue();
		var decimalDigits = requireNumberDecimalDigits();
		var $repeat = requireStringRepeat();
		var fails = requireFails();

		var $RangeError = RangeError;
		var $String = String;
		var SUBNORMAL = 1023 * Number.MIN_VALUE; // 5.054e-321, Bun 0.1.1 parses subnormal literals as zero
		var repeat = uncurryThis($repeat);
		var join = uncurryThis([].join);
		var stringSlice = uncurryThis(''.slice);
		var nativeToFixed = uncurryThis(1.1.toFixed);

		var ROUNDS_PROPERLY = !fails(function () {
		  return nativeToFixed(0.00008, 3) !== '0.000' ||
		    nativeToFixed(0.9, 0) !== '1' ||
		    nativeToFixed(1.255, 2) !== '1.25' ||
		    nativeToFixed(1000000000000000128.0, 0) !== '1000000000000000128' ||
		    // Rhino 1.8.0-: garbage and hangs on subnormals
		    nativeToFixed(SUBNORMAL, 0) !== '0';
		});

		// engines before ES2018 accept up to 20 digits
		var ACCEPTS_100_DIGITS = !fails(function () {
		  nativeToFixed(1, 100);
		});

		var FORCED = !ROUNDS_PROPERLY || !ACCEPTS_100_DIGITS || !fails(function () {
		  // V8 ~ Android 4.3-
		  nativeToFixed({});
		});

		// `Number.prototype.toFixed` method
		// https://tc39.es/ecma262/#sec-number.prototype.tofixed
		$({ target: 'Number', proto: true, forced: FORCED }, {
		  toFixed: function toFixed(fractionDigits) {
		    var number = thisNumberValue(this);
		    var fractDigits = toIntegerOrInfinity(fractionDigits);
		    var digits = [];
		    var sign = '';
		    var result, k;

		    if (fractDigits < 0 || fractDigits > 100) throw new $RangeError('Incorrect fraction digits');
		    // eslint-disable-next-line no-self-compare -- NaN check
		    if (number !== number) return 'NaN';
		    if (number <= -1e21 || number >= 1e21) return $String(number);
		    if (ROUNDS_PROPERLY && (fractDigits <= 20 || ACCEPTS_100_DIGITS)) return nativeToFixed(number, fractDigits);
		    if (number < 0) {
		      sign = '-';
		      number = -number;
		    }
		    if (number) decimalDigits(number, fractDigits, true, digits);
		    result = join(digits, '') || '0';
		    if (fractDigits > 0) {
		      k = result.length;
		      result = sign + (k <= fractDigits
		        ? '0.' + repeat('0', fractDigits - k) + result
		        : stringSlice(result, 0, k - fractDigits) + '.' + stringSlice(result, k - fractDigits));
		    } else {
		      result = sign + result;
		    } return result;
		  }
		});
		return es_number_toFixed;
	}

	requireEs_number_toFixed();

	var es_parseFloat = {};

	var whitespaces;
	var hasRequiredWhitespaces;

	function requireWhitespaces () {
		if (hasRequiredWhitespaces) return whitespaces;
		hasRequiredWhitespaces = 1;
		// a string of all valid unicode whitespaces
		whitespaces = '\u0009\u000A\u000B\u000C\u000D\u0020\u00A0\u1680\u2000\u2001\u2002' +
		  '\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200A\u202F\u205F\u3000\u2028\u2029\uFEFF';
		return whitespaces;
	}

	var stringTrim;
	var hasRequiredStringTrim;

	function requireStringTrim () {
		if (hasRequiredStringTrim) return stringTrim;
		hasRequiredStringTrim = 1;
		var uncurryThis = requireFunctionUncurryThis();
		var requireObjectCoercible = requireRequireObjectCoercible();
		var toString = requireToString();
		var whitespaces = requireWhitespaces();

		var charAt = uncurryThis(''.charAt);
		var indexOf = uncurryThis(''.indexOf);
		var stringSlice = uncurryThis(''.slice);

		// `String.prototype.{ trim, trimStart, trimEnd, trimLeft, trimRight }` methods implementation
		var createMethod = function (TYPE) {
		  return function ($this) {
		    var string = toString(requireObjectCoercible($this));
		    var start = 0;
		    var end = string.length;
		    // without regular expressions since they change legacy static properties like `RegExp.$1`
		    if (TYPE & 1) while (start < end && indexOf(whitespaces, charAt(string, start)) !== -1) start++;
		    if (TYPE & 2) while (start < end && indexOf(whitespaces, charAt(string, end - 1)) !== -1) end--;
		    return stringSlice(string, start, end);
		  };
		};

		stringTrim = {
		  // `String.prototype.{ trimLeft, trimStart }` methods
		  // https://tc39.es/ecma262/#sec-string.prototype.trimstart
		  start: createMethod(1),
		  // `String.prototype.{ trimRight, trimEnd }` methods
		  // https://tc39.es/ecma262/#sec-string.prototype.trimend
		  end: createMethod(2),
		  // `String.prototype.trim` method
		  // https://tc39.es/ecma262/#sec-string.prototype.trim
		  trim: createMethod(3)
		};
		return stringTrim;
	}

	var numberParseFloat;
	var hasRequiredNumberParseFloat;

	function requireNumberParseFloat () {
		if (hasRequiredNumberParseFloat) return numberParseFloat;
		hasRequiredNumberParseFloat = 1;
		var globalThis = requireGlobalThis();
		var fails = requireFails();
		var uncurryThis = requireFunctionUncurryThis();
		var toString = requireToString();
		var trimStart = requireStringTrim().start;
		var whitespaces = requireWhitespaces();

		var charAt = uncurryThis(''.charAt);
		var $parseFloat = globalThis.parseFloat;
		var Symbol = globalThis.Symbol;
		var ITERATOR = Symbol && Symbol.iterator;
		var FORCED = 1 / $parseFloat(whitespaces + '-0') !== -Infinity
		  // Chrome 58-, Edge 14-, FF51-, IE, Safari 7.1-12.0 and Rhino 1.7 on Java 8 skip U+180E as a whitespace
		  || $parseFloat('\u180E1') === 1
		  // MS Edge 18- broken with boxed symbols
		  || (ITERATOR && !fails(function () { $parseFloat(Object(ITERATOR)); }));

		// `parseFloat` method
		// https://tc39.es/ecma262/#sec-parsefloat-string
		numberParseFloat = FORCED ? function parseFloat(string) {
		  var trimmedString = trimStart(toString(string));
		  // a number can't start with a non-ASCII character, but native methods can skip U+0085 and U+180E as whitespaces
		  var result = $parseFloat(trimmedString > '~' ? '' : trimmedString);
		  return result === 0 && charAt(trimmedString, 0) === '-' ? -0 : result;
		} : $parseFloat;
		return numberParseFloat;
	}

	var hasRequiredEs_parseFloat;

	function requireEs_parseFloat () {
		if (hasRequiredEs_parseFloat) return es_parseFloat;
		hasRequiredEs_parseFloat = 1;
		var $ = require_export();
		var $parseFloat = requireNumberParseFloat();

		// `parseFloat` method
		// https://tc39.es/ecma262/#sec-parsefloat-string
		$({ global: true, forced: parseFloat !== $parseFloat }, {
		  parseFloat: $parseFloat
		});
		return es_parseFloat;
	}

	requireEs_parseFloat();

	var ZoomPage = {
	  init: function init(core) {
	    var namespace = core.config.namespace;
	    this.size = cookie.get('zomm', namespace) || 1.0;
	    this.ignore = ['LINK', 'SCRIPT'];
	    this.namespace = namespace;
	    this.set();
	  },
	  setEvents: function setEvents(core) {
	    var _this = this;
	    var namespace = core.config.namespace;
	    document.getElementById("".concat(namespace, "-zoom-out")).onclick = function () {
	      _this.zoomOut(core);
	    };
	    document.getElementById("".concat(namespace, "-zoom-min")).onclick = function () {
	      _this.zoomMin(core);
	    };
	    addEvent(window, 'DOMContentLoaded', function () {
	      _this.updateZoomState(core);
	    });
	  },
	  updateZoomState: function updateZoomState(core) {
	    var message = core.message;
	    message.publish('zoomState', this.size);
	  },
	  zoomOut: function zoomOut(core) {
	    if (this.size >= 1.3) {
	      console.log('已最大');
	      Audio.playAudio(audioTabText.zoomOutEnd);
	      this.updateZoomState(core);
	      return;
	    }
	    this.size = parseFloat((this.size + 0.1).toFixed(10));
	    this.updateZoomState(core);
	    this.set();
	    Audio.playAudio(audioTabText.zoomOut);
	  },
	  zoomMin: function zoomMin(core) {
	    if (this.size <= 1.0) {
	      console.log('已最小');
	      Audio.playAudio(audioTabText.zoomMinEnd);
	      this.updateZoomState(core);
	      return;
	    }
	    this.size = parseFloat((this.size - 0.1).toFixed(10));
	    this.updateZoomState(core);
	    this.set();
	    Audio.playAudio(audioTabText.zoomMin);
	  },
	  set: function set() {
	    var _this2 = this;
	    [].forEach.call(document.body.children, function (el) {
	      var __el = el.tagName.toUpperCase();
	      if (_this2.ignore.indexOf(__el) > -1 || el.id == _this2.namespace) {
	        return;
	      }
	      el.style.zoom = _this2.size;
	      //  el.style.transform = `scale(${this.size})`
	      //el.style.transformOrigin = '0px 0px'
	    });
	    cookie.set('zomm', this.size, this.namespace);
	  },
	  reset: function reset() {
	    this.size = 1.0;
	    this.set();
	  }
	};

	var styles$2 = ".pointer-follow-html-x, .pointer-follow-html-y {\n  z-index: 99999999999;\n  transform: none;\n  transform-origin: 0px 0px;\n  position: fixed;\n  top: 0;\n  left: 0;\n  background-color: #ff0000 !important;\n  width: 100%;\n  height: 4px;\n}\n.pointer-follow-html-y {\n  height: 100%;\n  width: 4px;\n}";

	var PointerFllowHtml = function PointerFllowHtml() {
	  return "<div class='pointer-follow-html'>\n        <div  class=\"pointer-follow-html-x\" id=\"pointer-follow-html-x\"></div>\n        <div class=\"pointer-follow-html-y\" id=\"pointer-follow-html-y\"></div>\n      </div>";
	};

	var PointerFllow = {
	  init: function init(core) {
	    core.config.namespace;
	    this.body = document.body;
	    core.creatStyle('pointer-follow-style', styles$2);
	    core.creatHtml('pointer-follow-html', PointerFllowHtml);
	  },
	  setEvents: function setEvents(core) {
	    var namespace = core.config.namespace;
	    if (cookie.get('pointer', namespace)) {
	      this.show(core);
	    }
	    this.togglePointer(core, namespace);
	  },
	  addEventMove: function addEventMove() {
	    addEvent(this.body, 'mousemove', this.mouseMove);
	  },
	  removeEventMove: function removeEventMove() {
	    removeEvent(this.body, 'mousemove', this.mouseMove);
	  },
	  togglePointer: function togglePointer(core, namespace) {
	    var _this = this;
	    var tabBarBtn = document.getElementById("".concat(namespace, "-pointer-follow"));
	    var activeBtn = document.getElementById("".concat(namespace, "-pointer-follow-html"));
	    tabBarBtn.onclick = function () {
	      if (activeBtn.style.display == 'block') {
	        _this.reset(core);
	        Audio.playAudio(audioTabText.pointerFollowClose);
	      } else {
	        _this.show(core);
	        Audio.playAudio(audioTabText.pointerFollowOpen);
	      }
	    };
	  },
	  mouseMove: function mouseMove(event) {
	    var event = window.event || event;
	    var pointerX = document.getElementById("pointer-follow-html-x"),
	      pointerY = document.getElementById("pointer-follow-html-y");
	    pointerX.style.top = event.clientY - 10 + "px";
	    pointerY.style.left = event.clientX - 10 + "px";
	  },
	  show: function show(core) {
	    var namespace = core.config.namespace;
	    var activeBtn = document.getElementById("".concat(namespace, "-pointer-follow-html"));
	    activeBtn.style.display = 'block';
	    this.addEventMove();
	    cookie.set('pointer', true, namespace);
	  },
	  reset: function reset(core) {
	    var namespace = core.config.namespace;
	    var activeBtn = document.getElementById("".concat(namespace, "-pointer-follow-html"));
	    activeBtn.style.display = 'none';
	    this.removeEventMove();
	    cookie.set('pointer', false, namespace);
	  }
	};

	var styles$1 = "* {\n  cursor: url(\"./allaw.cur\"), auto !important;\n}\n\na {\n  cursor: url(\"./linkaw.cur\"), auto !important;\n}";

	var CursorAuto = {
	  init: function init(core) {
	    core.config.namespace;
	  },
	  setEvents: function setEvents(core) {
	    var namespace = core.config.namespace;
	    if (cookie.get('cursor', namespace)) {
	      core.creatStyle('cursor-auto-style', styles$1, true);
	    }
	    var tabBarBtn = document.getElementById("".concat(namespace, "-cursor-auto"));
	    tabBarBtn.onclick = function () {
	      var activeBtn = document.getElementById("".concat(namespace, "-cursor-auto-style"));
	      if (activeBtn) {
	        removeNode(activeBtn);
	        cookie.set('cursor', false, namespace);
	        Audio.playAudio(audioTabText.cursorAutoClose);
	      } else {
	        cookie.set('cursor', true, namespace);
	        core.creatStyle('cursor-auto-style', styles$1, true);
	        Audio.playAudio(audioTabText.cursorAutoOpen);
	      }
	    };
	  },
	  reset: function reset(core) {
	    var namespace = core.config.namespace;
	    var activeBtn = document.getElementById("".concat(namespace, "-cursor-auto-style"));
	    activeBtn && removeNode(activeBtn);
	  }
	};

	var styles = ".bigtext-html {\n  z-index: 99999999999;\n  height: 150px;\n  text-align: center;\n  position: fixed;\n  bottom: 0;\n  right: 0;\n  left: 0;\n  border-top: 1px solid #797F8D;\n  background-color: #FFFFFF;\n}\n.bigtext-html-content {\n  height: 100%;\n  background-color: #FFFFFF;\n  font-size: 53px;\n  color: #333 !important;\n  text-align: center;\n  font-weight: bold;\n  width: 93%;\n  margin: 0 auto;\n}\n.bigtext-html-btn {\n  width: 20px;\n  height: 20px;\n  background-color: red;\n  position: absolute;\n  right: 20px;\n  top: 20px;\n  border-radius: 10px;\n  color: #FFFFFF;\n  cursor: pointer;\n}\n.bigtext-html-bone {\n  width: 100%;\n  height: 151px;\n}";

	var BigTextHtml = function BigTextHtml(namespace) {
	  return "<div id='".concat(namespace, "-bigtext-html' class='bigtext-html'>\n           <div id='").concat(namespace, "-bigtext-content' class='bigtext-html-content'></div>\n           <div class='bigtext-html-btn' id='").concat(namespace, "-bigtext-close'>\n              <i class='bigtext-html-close' role='button' title='\u5173\u95ED\u5927\u5B57\u5E55\u6A21\u5F0F'>X</i>\n           </div>\n        </div>");
	};
	var BigTextBone = function BigTextBone() {
	  return "<div class='bigtext-html-bone'></div>";
	};

	var BigText = {
	  init: function init(core) {
	    var namespace = core.config.namespace;
	    this.body = document.body;
	    this.namespace = namespace;
	    core.creatStyle('bigtext-style', styles);
	    core.creatHtml('bigtext-html', BigTextHtml);
	    core.creatHtml('bigtext-bone', BigTextBone);
	  },
	  setEvents: function setEvents(core) {
	    var _this = this;
	    var namespace = core.config.namespace;
	    addEvent(window, 'DOMContentLoaded', function () {
	      if (cookie.get('bigtext', namespace)) {
	        _this.show(core);
	      }
	    });
	    this.toggleBigText(core, namespace);
	  },
	  addEventMove: function addEventMove() {
	    addEvent(this.body, 'mouseover', this.mouseOver);
	  },
	  removeEventMove: function removeEventMove() {
	    removeEvent(this.body, 'mouseover', this.mouseOver);
	  },
	  toggleBigText: function toggleBigText(core, namespace) {
	    var _this2 = this;
	    var tabBarBtn = document.getElementById("".concat(namespace, "-bigtext"));
	    var tabBarBtnClose = document.getElementById("".concat(namespace, "-bigtext-close"));
	    tabBarBtn.onclick = function () {
	      var activeBtn = document.getElementById("".concat(namespace, "-bigtext-html"));
	      if (activeBtn.style.display == 'block') {
	        _this2.reset(core);
	        Audio.playAudio(audioTabText.bigtextClose);
	      } else {
	        _this2.show(core);
	        Audio.playAudio(audioTabText.bigtextOpen);
	      }
	    };
	    tabBarBtnClose.onclick = function () {
	      _this2.reset(core);
	      Audio.playAudio(audioTabText.bigtextClose);
	    };
	  },
	  mouseOver: function mouseOver(event) {
	    var event = window.event || event;
	    var target = event.target || event.srcElement;
	    var namespace = BigText.namespace;
	    var __parentNodeId = target.parentNode.id;
	    var __isAssist = __parentNodeId.indexOf(namespace) > -1;
	    var activeBtn = document.getElementById("".concat(namespace, "-bigtext-content"));
	    activeBtn.innerText = parseTagText(target).replace(symbolsReg, '');
	    if (__isAssist || activeBtn.innerText == '文本') {
	      activeBtn.innerText = '';
	      return;
	    }
	  },
	  show: function show(core) {
	    var namespace = core.config.namespace;
	    var activeBtn = document.getElementById("".concat(namespace, "-bigtext-html"));
	    var tabBar = document.getElementById("".concat(namespace, "-bigtext-bone"));
	    activeBtn.style.display = 'block';
	    tabBar.style.display = 'block';
	    this.addEventMove();
	    cookie.set('bigtext', true, namespace);
	    core.message.publish('bigTextState', true);
	  },
	  reset: function reset(core) {
	    var namespace = core.config.namespace;
	    var activeBtn = document.getElementById("".concat(namespace, "-bigtext-html"));
	    var tabBar = document.getElementById("".concat(namespace, "-bigtext-bone"));
	    activeBtn.style.display = 'none';
	    tabBar.style.display = 'none';
	    this.removeEventMove();
	    cookie.set('bigtext', false, namespace);
	    core.message.publish('bigTextState', false);
	  }
	};

	function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
	function _classCallCheck(a, o) { if (!{}.isPrototypeOf.call(o.prototype, a)) throw new TypeError("Cannot call a class as a function"); }
	function _defineProperties(r, t) { for (var o = 0; o < t.length; o++) { var i = t[o]; i.enumerable = i.enumerable || false, i.configurable = true, "value" in i && (i.writable = true), Object.defineProperty(r, _toPropertyKey(i.key), i); } }
	function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), Object.defineProperty(e, "prototype", { writable: false }), e; }
	function _toPropertyKey(r) { var o = _toPrimitive(r, "string"); return "symbol" == _typeof(o) ? o : o + ""; }
	function _toPrimitive(t, e) { if ("object" != _typeof(t) && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != _typeof(o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
	function _inherits(t, r) { if ("function" != typeof r && null !== r) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(r && r.prototype, { constructor: { value: t, writable: true, configurable: true } }), Object.defineProperty(t, "prototype", { writable: false }), r && _setPrototypeOf(t, r); }
	function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
	function _callSuper(e, c, p) { return c = _getPrototypeOf(c), _possibleConstructorReturn(e, _isNativeReflectConstruct() ? Reflect.construct(c, p || [], _getPrototypeOf(e).constructor) : c.apply(e, p)); }
	function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
	function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
	function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
	function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
	var InitModules = [TopBar, Audio, ZoomPage, PointerFllow, CursorAuto, BigText];
	var Assist = /*#__PURE__*/function (_Base) {
	  function Assist() {
	    var _this;
	    var opts = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
	    _classCallCheck(this, Assist);
	    _this = _callSuper(this, Assist, [opts]);
	    // 合并参数
	    _this.mergeConfig(opts);
	    // 初始化插件
	    _this.init();
	    _this.isShow();
	    _this.resetAction = _this.reset;
	    return _this;
	  }
	  _inherits(Assist, _Base);
	  return _createClass(Assist, [{
	    key: "init",
	    value: function init() {
	      var _this2 = this;
	      // 初始化dom
	      InitModules.map(function (item) {
	        return _this2.use(item);
	      });
	      this.registeStyle();
	      this.registeHtml();
	      // 初始化事件
	      InitModules.map(function (item) {
	        return _this2.useEvent(item);
	      });
	      // 格式化大段文本
	      this.formatLongText();
	    }
	  }, {
	    key: "reset",
	    value: function reset() {
	      Audio.reset();
	      ZoomPage.reset();
	      CursorAuto.reset(this);
	      PointerFllow.reset(this);
	      BigText.reset(this);
	    }
	  }]);
	}(Base);

	var AssistEntry = new Assist(config);

	return AssistEntry;

}));
