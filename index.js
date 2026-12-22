// src/host.ts
import os from "node:os";
import path2 from "node:path";

// src/core.ts
import { promises as fs } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

// node_modules/js-yaml/dist/js-yaml.mjs
function getDefaultExportFromCjs(x) {
  return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
}
var jsYaml = {};
var loader = {};
var common = {};
var hasRequiredCommon;
function requireCommon() {
  if (hasRequiredCommon) return common;
  hasRequiredCommon = 1;
  function isNothing(subject) {
    return typeof subject === "undefined" || subject === null;
  }
  function isObject(subject) {
    return typeof subject === "object" && subject !== null;
  }
  function toArray(sequence) {
    if (Array.isArray(sequence)) return sequence;
    else if (isNothing(sequence)) return [];
    return [sequence];
  }
  function extend(target, source) {
    if (source) {
      const sourceKeys = Object.keys(source);
      for (let index = 0, length = sourceKeys.length; index < length; index += 1) {
        const key = sourceKeys[index];
        target[key] = source[key];
      }
    }
    return target;
  }
  function repeat(string, count) {
    let result = "";
    for (let cycle = 0; cycle < count; cycle += 1) {
      result += string;
    }
    return result;
  }
  function isNegativeZero(number) {
    return number === 0 && Number.NEGATIVE_INFINITY === 1 / number;
  }
  common.isNothing = isNothing;
  common.isObject = isObject;
  common.toArray = toArray;
  common.repeat = repeat;
  common.isNegativeZero = isNegativeZero;
  common.extend = extend;
  return common;
}
var exception;
var hasRequiredException;
function requireException() {
  if (hasRequiredException) return exception;
  hasRequiredException = 1;
  function formatError(exception2, compact) {
    let where = "";
    const message = exception2.reason || "(unknown reason)";
    if (!exception2.mark) return message;
    if (exception2.mark.name) {
      where += 'in "' + exception2.mark.name + '" ';
    }
    where += "(" + (exception2.mark.line + 1) + ":" + (exception2.mark.column + 1) + ")";
    if (!compact && exception2.mark.snippet) {
      where += "\n\n" + exception2.mark.snippet;
    }
    return message + " " + where;
  }
  function YAMLException2(reason, mark) {
    Error.call(this);
    this.name = "YAMLException";
    this.reason = reason;
    this.mark = mark;
    this.message = formatError(this, false);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    } else {
      this.stack = new Error().stack || "";
    }
  }
  YAMLException2.prototype = Object.create(Error.prototype);
  YAMLException2.prototype.constructor = YAMLException2;
  YAMLException2.prototype.toString = function toString(compact) {
    return this.name + ": " + formatError(this, compact);
  };
  exception = YAMLException2;
  return exception;
}
var snippet;
var hasRequiredSnippet;
function requireSnippet() {
  if (hasRequiredSnippet) return snippet;
  hasRequiredSnippet = 1;
  const common2 = requireCommon();
  function getLine(buffer, lineStart, lineEnd, position, maxLineLength) {
    let head = "";
    let tail = "";
    const maxHalfLength = Math.floor(maxLineLength / 2) - 1;
    if (position - lineStart > maxHalfLength) {
      head = " ... ";
      lineStart = position - maxHalfLength + head.length;
    }
    if (lineEnd - position > maxHalfLength) {
      tail = " ...";
      lineEnd = position + maxHalfLength - tail.length;
    }
    return {
      str: head + buffer.slice(lineStart, lineEnd).replace(/\t/g, "\u2192") + tail,
      pos: position - lineStart + head.length
      // relative position
    };
  }
  function padStart(string, max) {
    return common2.repeat(" ", max - string.length) + string;
  }
  function makeSnippet(mark, options) {
    options = Object.create(options || null);
    if (!mark.buffer) return null;
    if (!options.maxLength) options.maxLength = 79;
    if (typeof options.indent !== "number") options.indent = 1;
    if (typeof options.linesBefore !== "number") options.linesBefore = 3;
    if (typeof options.linesAfter !== "number") options.linesAfter = 2;
    const re = /\r?\n|\r|\0/g;
    const lineStarts = [0];
    const lineEnds = [];
    let match;
    let foundLineNo = -1;
    while (match = re.exec(mark.buffer)) {
      lineEnds.push(match.index);
      lineStarts.push(match.index + match[0].length);
      if (mark.position <= match.index && foundLineNo < 0) {
        foundLineNo = lineStarts.length - 2;
      }
    }
    if (foundLineNo < 0) foundLineNo = lineStarts.length - 1;
    let result = "";
    const lineNoLength = Math.min(mark.line + options.linesAfter, lineEnds.length).toString().length;
    const maxLineLength = options.maxLength - (options.indent + lineNoLength + 3);
    for (let i = 1; i <= options.linesBefore; i++) {
      if (foundLineNo - i < 0) break;
      const line2 = getLine(
        mark.buffer,
        lineStarts[foundLineNo - i],
        lineEnds[foundLineNo - i],
        mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo - i]),
        maxLineLength
      );
      result = common2.repeat(" ", options.indent) + padStart((mark.line - i + 1).toString(), lineNoLength) + " | " + line2.str + "\n" + result;
    }
    const line = getLine(mark.buffer, lineStarts[foundLineNo], lineEnds[foundLineNo], mark.position, maxLineLength);
    result += common2.repeat(" ", options.indent) + padStart((mark.line + 1).toString(), lineNoLength) + " | " + line.str + "\n";
    result += common2.repeat("-", options.indent + lineNoLength + 3 + line.pos) + "^\n";
    for (let i = 1; i <= options.linesAfter; i++) {
      if (foundLineNo + i >= lineEnds.length) break;
      const line2 = getLine(
        mark.buffer,
        lineStarts[foundLineNo + i],
        lineEnds[foundLineNo + i],
        mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo + i]),
        maxLineLength
      );
      result += common2.repeat(" ", options.indent) + padStart((mark.line + i + 1).toString(), lineNoLength) + " | " + line2.str + "\n";
    }
    return result.replace(/\n$/, "");
  }
  snippet = makeSnippet;
  return snippet;
}
var type;
var hasRequiredType;
function requireType() {
  if (hasRequiredType) return type;
  hasRequiredType = 1;
  const YAMLException2 = requireException();
  const TYPE_CONSTRUCTOR_OPTIONS = [
    "kind",
    "multi",
    "resolve",
    "construct",
    "instanceOf",
    "predicate",
    "represent",
    "representName",
    "defaultStyle",
    "styleAliases"
  ];
  const YAML_NODE_KINDS = [
    "scalar",
    "sequence",
    "mapping"
  ];
  function compileStyleAliases(map2) {
    const result = {};
    if (map2 !== null) {
      Object.keys(map2).forEach(function(style) {
        map2[style].forEach(function(alias) {
          result[String(alias)] = style;
        });
      });
    }
    return result;
  }
  function Type2(tag, options) {
    options = options || {};
    Object.keys(options).forEach(function(name) {
      if (TYPE_CONSTRUCTOR_OPTIONS.indexOf(name) === -1) {
        throw new YAMLException2('Unknown option "' + name + '" is met in definition of "' + tag + '" YAML type.');
      }
    });
    this.options = options;
    this.tag = tag;
    this.kind = options["kind"] || null;
    this.resolve = options["resolve"] || function() {
      return true;
    };
    this.construct = options["construct"] || function(data) {
      return data;
    };
    this.instanceOf = options["instanceOf"] || null;
    this.predicate = options["predicate"] || null;
    this.represent = options["represent"] || null;
    this.representName = options["representName"] || null;
    this.defaultStyle = options["defaultStyle"] || null;
    this.multi = options["multi"] || false;
    this.styleAliases = compileStyleAliases(options["styleAliases"] || null);
    if (YAML_NODE_KINDS.indexOf(this.kind) === -1) {
      throw new YAMLException2('Unknown kind "' + this.kind + '" is specified for "' + tag + '" YAML type.');
    }
  }
  type = Type2;
  return type;
}
var schema;
var hasRequiredSchema;
function requireSchema() {
  if (hasRequiredSchema) return schema;
  hasRequiredSchema = 1;
  const YAMLException2 = requireException();
  const Type2 = requireType();
  function compileList(schema2, name) {
    const result = [];
    schema2[name].forEach(function(currentType) {
      let newIndex = result.length;
      result.forEach(function(previousType, previousIndex) {
        if (previousType.tag === currentType.tag && previousType.kind === currentType.kind && previousType.multi === currentType.multi) {
          newIndex = previousIndex;
        }
      });
      result[newIndex] = currentType;
    });
    return result;
  }
  function compileMap() {
    const result = {
      scalar: {},
      sequence: {},
      mapping: {},
      fallback: {},
      multi: {
        scalar: [],
        sequence: [],
        mapping: [],
        fallback: []
      }
    };
    function collectType(type2) {
      if (type2.multi) {
        result.multi[type2.kind].push(type2);
        result.multi["fallback"].push(type2);
      } else {
        result[type2.kind][type2.tag] = result["fallback"][type2.tag] = type2;
      }
    }
    for (let index = 0, length = arguments.length; index < length; index += 1) {
      arguments[index].forEach(collectType);
    }
    return result;
  }
  function Schema2(definition) {
    return this.extend(definition);
  }
  Schema2.prototype.extend = function extend(definition) {
    let implicit = [];
    let explicit = [];
    if (definition instanceof Type2) {
      explicit.push(definition);
    } else if (Array.isArray(definition)) {
      explicit = explicit.concat(definition);
    } else if (definition && (Array.isArray(definition.implicit) || Array.isArray(definition.explicit))) {
      if (definition.implicit) implicit = implicit.concat(definition.implicit);
      if (definition.explicit) explicit = explicit.concat(definition.explicit);
    } else {
      throw new YAMLException2("Schema.extend argument should be a Type, [ Type ], or a schema definition ({ implicit: [...], explicit: [...] })");
    }
    implicit.forEach(function(type2) {
      if (!(type2 instanceof Type2)) {
        throw new YAMLException2("Specified list of YAML types (or a single Type object) contains a non-Type object.");
      }
      if (type2.loadKind && type2.loadKind !== "scalar") {
        throw new YAMLException2("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");
      }
      if (type2.multi) {
        throw new YAMLException2("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.");
      }
    });
    explicit.forEach(function(type2) {
      if (!(type2 instanceof Type2)) {
        throw new YAMLException2("Specified list of YAML types (or a single Type object) contains a non-Type object.");
      }
    });
    const result = Object.create(Schema2.prototype);
    result.implicit = (this.implicit || []).concat(implicit);
    result.explicit = (this.explicit || []).concat(explicit);
    result.compiledImplicit = compileList(result, "implicit");
    result.compiledExplicit = compileList(result, "explicit");
    result.compiledTypeMap = compileMap(result.compiledImplicit, result.compiledExplicit);
    return result;
  };
  schema = Schema2;
  return schema;
}
var str;
var hasRequiredStr;
function requireStr() {
  if (hasRequiredStr) return str;
  hasRequiredStr = 1;
  const Type2 = requireType();
  str = new Type2("tag:yaml.org,2002:str", {
    kind: "scalar",
    construct: function(data) {
      return data !== null ? data : "";
    }
  });
  return str;
}
var seq;
var hasRequiredSeq;
function requireSeq() {
  if (hasRequiredSeq) return seq;
  hasRequiredSeq = 1;
  const Type2 = requireType();
  seq = new Type2("tag:yaml.org,2002:seq", {
    kind: "sequence",
    construct: function(data) {
      return data !== null ? data : [];
    }
  });
  return seq;
}
var map;
var hasRequiredMap;
function requireMap() {
  if (hasRequiredMap) return map;
  hasRequiredMap = 1;
  const Type2 = requireType();
  map = new Type2("tag:yaml.org,2002:map", {
    kind: "mapping",
    construct: function(data) {
      return data !== null ? data : {};
    }
  });
  return map;
}
var failsafe;
var hasRequiredFailsafe;
function requireFailsafe() {
  if (hasRequiredFailsafe) return failsafe;
  hasRequiredFailsafe = 1;
  const Schema2 = requireSchema();
  failsafe = new Schema2({
    explicit: [
      requireStr(),
      requireSeq(),
      requireMap()
    ]
  });
  return failsafe;
}
var _null;
var hasRequired_null;
function require_null() {
  if (hasRequired_null) return _null;
  hasRequired_null = 1;
  const Type2 = requireType();
  function resolveYamlNull(data) {
    if (data === null) return true;
    const max = data.length;
    return max === 1 && data === "~" || max === 4 && (data === "null" || data === "Null" || data === "NULL");
  }
  function constructYamlNull() {
    return null;
  }
  function isNull(object) {
    return object === null;
  }
  _null = new Type2("tag:yaml.org,2002:null", {
    kind: "scalar",
    resolve: resolveYamlNull,
    construct: constructYamlNull,
    predicate: isNull,
    represent: {
      canonical: function() {
        return "~";
      },
      lowercase: function() {
        return "null";
      },
      uppercase: function() {
        return "NULL";
      },
      camelcase: function() {
        return "Null";
      },
      empty: function() {
        return "";
      }
    },
    defaultStyle: "lowercase"
  });
  return _null;
}
var bool;
var hasRequiredBool;
function requireBool() {
  if (hasRequiredBool) return bool;
  hasRequiredBool = 1;
  const Type2 = requireType();
  function resolveYamlBoolean(data) {
    if (data === null) return false;
    const max = data.length;
    return max === 4 && (data === "true" || data === "True" || data === "TRUE") || max === 5 && (data === "false" || data === "False" || data === "FALSE");
  }
  function constructYamlBoolean(data) {
    return data === "true" || data === "True" || data === "TRUE";
  }
  function isBoolean(object) {
    return Object.prototype.toString.call(object) === "[object Boolean]";
  }
  bool = new Type2("tag:yaml.org,2002:bool", {
    kind: "scalar",
    resolve: resolveYamlBoolean,
    construct: constructYamlBoolean,
    predicate: isBoolean,
    represent: {
      lowercase: function(object) {
        return object ? "true" : "false";
      },
      uppercase: function(object) {
        return object ? "TRUE" : "FALSE";
      },
      camelcase: function(object) {
        return object ? "True" : "False";
      }
    },
    defaultStyle: "lowercase"
  });
  return bool;
}
var int;
var hasRequiredInt;
function requireInt() {
  if (hasRequiredInt) return int;
  hasRequiredInt = 1;
  const common2 = requireCommon();
  const Type2 = requireType();
  function isHexCode(c) {
    return c >= 48 && c <= 57 || c >= 65 && c <= 70 || c >= 97 && c <= 102;
  }
  function isOctCode(c) {
    return c >= 48 && c <= 55;
  }
  function isDecCode(c) {
    return c >= 48 && c <= 57;
  }
  function resolveYamlInteger(data) {
    if (data === null) return false;
    const max = data.length;
    let index = 0;
    let hasDigits = false;
    if (!max) return false;
    let ch = data[index];
    if (ch === "-" || ch === "+") {
      ch = data[++index];
    }
    if (ch === "0") {
      if (index + 1 === max) return true;
      ch = data[++index];
      if (ch === "b") {
        index++;
        for (; index < max; index++) {
          ch = data[index];
          if (ch !== "0" && ch !== "1") return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
      if (ch === "x") {
        index++;
        for (; index < max; index++) {
          if (!isHexCode(data.charCodeAt(index))) return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
      if (ch === "o") {
        index++;
        for (; index < max; index++) {
          if (!isOctCode(data.charCodeAt(index))) return false;
          hasDigits = true;
        }
        return hasDigits && isFinite(parseYamlInteger(data));
      }
    }
    for (; index < max; index++) {
      if (!isDecCode(data.charCodeAt(index))) {
        return false;
      }
      hasDigits = true;
    }
    if (!hasDigits) return false;
    return isFinite(parseYamlInteger(data));
  }
  function parseYamlInteger(data) {
    let value = data;
    let sign = 1;
    let ch = value[0];
    if (ch === "-" || ch === "+") {
      if (ch === "-") sign = -1;
      value = value.slice(1);
      ch = value[0];
    }
    if (value === "0") return 0;
    if (ch === "0") {
      if (value[1] === "b") return sign * parseInt(value.slice(2), 2);
      if (value[1] === "x") return sign * parseInt(value.slice(2), 16);
      if (value[1] === "o") return sign * parseInt(value.slice(2), 8);
    }
    return sign * parseInt(value, 10);
  }
  function constructYamlInteger(data) {
    return parseYamlInteger(data);
  }
  function isInteger(object) {
    return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 === 0 && !common2.isNegativeZero(object));
  }
  int = new Type2("tag:yaml.org,2002:int", {
    kind: "scalar",
    resolve: resolveYamlInteger,
    construct: constructYamlInteger,
    predicate: isInteger,
    represent: {
      binary: function(obj) {
        return obj >= 0 ? "0b" + obj.toString(2) : "-0b" + obj.toString(2).slice(1);
      },
      octal: function(obj) {
        return obj >= 0 ? "0o" + obj.toString(8) : "-0o" + obj.toString(8).slice(1);
      },
      decimal: function(obj) {
        return obj.toString(10);
      },
      hexadecimal: function(obj) {
        return obj >= 0 ? "0x" + obj.toString(16).toUpperCase() : "-0x" + obj.toString(16).toUpperCase().slice(1);
      }
    },
    defaultStyle: "decimal",
    styleAliases: {
      binary: [2, "bin"],
      octal: [8, "oct"],
      decimal: [10, "dec"],
      hexadecimal: [16, "hex"]
    }
  });
  return int;
}
var float;
var hasRequiredFloat;
function requireFloat() {
  if (hasRequiredFloat) return float;
  hasRequiredFloat = 1;
  const common2 = requireCommon();
  const Type2 = requireType();
  const YAML_FLOAT_PATTERN = new RegExp(
    // 2.5e4, 2.5 and integers
    "^(?:[-+]?(?:[0-9]+)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
  );
  const YAML_FLOAT_SPECIAL_PATTERN = new RegExp(
    "^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
  );
  function resolveYamlFloat(data) {
    if (data === null) return false;
    if (!YAML_FLOAT_PATTERN.test(data)) {
      return false;
    }
    if (isFinite(parseFloat(data, 10))) {
      return true;
    }
    return YAML_FLOAT_SPECIAL_PATTERN.test(data);
  }
  function constructYamlFloat(data) {
    let value = data.toLowerCase();
    const sign = value[0] === "-" ? -1 : 1;
    if ("+-".indexOf(value[0]) >= 0) {
      value = value.slice(1);
    }
    if (value === ".inf") {
      return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
    } else if (value === ".nan") {
      return NaN;
    }
    return sign * parseFloat(value, 10);
  }
  const SCIENTIFIC_WITHOUT_DOT = /^[-+]?[0-9]+e/;
  function representYamlFloat(object, style) {
    if (isNaN(object)) {
      switch (style) {
        case "lowercase":
          return ".nan";
        case "uppercase":
          return ".NAN";
        case "camelcase":
          return ".NaN";
      }
    } else if (Number.POSITIVE_INFINITY === object) {
      switch (style) {
        case "lowercase":
          return ".inf";
        case "uppercase":
          return ".INF";
        case "camelcase":
          return ".Inf";
      }
    } else if (Number.NEGATIVE_INFINITY === object) {
      switch (style) {
        case "lowercase":
          return "-.inf";
        case "uppercase":
          return "-.INF";
        case "camelcase":
          return "-.Inf";
      }
    } else if (common2.isNegativeZero(object)) {
      return "-0.0";
    }
    const res = object.toString(10);
    return SCIENTIFIC_WITHOUT_DOT.test(res) ? res.replace("e", ".e") : res;
  }
  function isFloat(object) {
    return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 !== 0 || common2.isNegativeZero(object));
  }
  float = new Type2("tag:yaml.org,2002:float", {
    kind: "scalar",
    resolve: resolveYamlFloat,
    construct: constructYamlFloat,
    predicate: isFloat,
    represent: representYamlFloat,
    defaultStyle: "lowercase"
  });
  return float;
}
var json;
var hasRequiredJson;
function requireJson() {
  if (hasRequiredJson) return json;
  hasRequiredJson = 1;
  json = requireFailsafe().extend({
    implicit: [
      require_null(),
      requireBool(),
      requireInt(),
      requireFloat()
    ]
  });
  return json;
}
var core;
var hasRequiredCore;
function requireCore() {
  if (hasRequiredCore) return core;
  hasRequiredCore = 1;
  core = requireJson();
  return core;
}
var timestamp;
var hasRequiredTimestamp;
function requireTimestamp() {
  if (hasRequiredTimestamp) return timestamp;
  hasRequiredTimestamp = 1;
  const Type2 = requireType();
  const YAML_DATE_REGEXP = new RegExp(
    "^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$"
  );
  const YAML_TIMESTAMP_REGEXP = new RegExp(
    "^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$"
  );
  function resolveYamlTimestamp(data) {
    if (data === null) return false;
    if (YAML_DATE_REGEXP.exec(data) !== null) return true;
    if (YAML_TIMESTAMP_REGEXP.exec(data) !== null) return true;
    return false;
  }
  function constructYamlTimestamp(data) {
    let fraction = 0;
    let delta = null;
    let match = YAML_DATE_REGEXP.exec(data);
    if (match === null) match = YAML_TIMESTAMP_REGEXP.exec(data);
    if (match === null) throw new Error("Date resolve error");
    const year = +match[1];
    const month = +match[2] - 1;
    const day = +match[3];
    if (!match[4]) {
      return new Date(Date.UTC(year, month, day));
    }
    const hour = +match[4];
    const minute = +match[5];
    const second = +match[6];
    if (match[7]) {
      fraction = match[7].slice(0, 3);
      while (fraction.length < 3) {
        fraction += "0";
      }
      fraction = +fraction;
    }
    if (match[9]) {
      const tzHour = +match[10];
      const tzMinute = +(match[11] || 0);
      delta = (tzHour * 60 + tzMinute) * 6e4;
      if (match[9] === "-") delta = -delta;
    }
    const date = new Date(Date.UTC(year, month, day, hour, minute, second, fraction));
    if (delta) date.setTime(date.getTime() - delta);
    return date;
  }
  function representYamlTimestamp(object) {
    return object.toISOString();
  }
  timestamp = new Type2("tag:yaml.org,2002:timestamp", {
    kind: "scalar",
    resolve: resolveYamlTimestamp,
    construct: constructYamlTimestamp,
    instanceOf: Date,
    represent: representYamlTimestamp
  });
  return timestamp;
}
var merge;
var hasRequiredMerge;
function requireMerge() {
  if (hasRequiredMerge) return merge;
  hasRequiredMerge = 1;
  const Type2 = requireType();
  function resolveYamlMerge(data) {
    return data === "<<" || data === null;
  }
  merge = new Type2("tag:yaml.org,2002:merge", {
    kind: "scalar",
    resolve: resolveYamlMerge
  });
  return merge;
}
var binary;
var hasRequiredBinary;
function requireBinary() {
  if (hasRequiredBinary) return binary;
  hasRequiredBinary = 1;
  const Type2 = requireType();
  const BASE64_MAP = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=\n\r";
  function resolveYamlBinary(data) {
    if (data === null) return false;
    let bitlen = 0;
    const max = data.length;
    const map2 = BASE64_MAP;
    for (let idx = 0; idx < max; idx++) {
      const code = map2.indexOf(data.charAt(idx));
      if (code > 64) continue;
      if (code < 0) return false;
      bitlen += 6;
    }
    return bitlen % 8 === 0;
  }
  function constructYamlBinary(data) {
    const input = data.replace(/[\r\n=]/g, "");
    const max = input.length;
    const map2 = BASE64_MAP;
    let bits = 0;
    const result = [];
    for (let idx = 0; idx < max; idx++) {
      if (idx % 4 === 0 && idx) {
        result.push(bits >> 16 & 255);
        result.push(bits >> 8 & 255);
        result.push(bits & 255);
      }
      bits = bits << 6 | map2.indexOf(input.charAt(idx));
    }
    const tailbits = max % 4 * 6;
    if (tailbits === 0) {
      result.push(bits >> 16 & 255);
      result.push(bits >> 8 & 255);
      result.push(bits & 255);
    } else if (tailbits === 18) {
      result.push(bits >> 10 & 255);
      result.push(bits >> 2 & 255);
    } else if (tailbits === 12) {
      result.push(bits >> 4 & 255);
    }
    return new Uint8Array(result);
  }
  function representYamlBinary(object) {
    let result = "";
    let bits = 0;
    const max = object.length;
    const map2 = BASE64_MAP;
    for (let idx = 0; idx < max; idx++) {
      if (idx % 3 === 0 && idx) {
        result += map2[bits >> 18 & 63];
        result += map2[bits >> 12 & 63];
        result += map2[bits >> 6 & 63];
        result += map2[bits & 63];
      }
      bits = (bits << 8) + object[idx];
    }
    const tail = max % 3;
    if (tail === 0) {
      result += map2[bits >> 18 & 63];
      result += map2[bits >> 12 & 63];
      result += map2[bits >> 6 & 63];
      result += map2[bits & 63];
    } else if (tail === 2) {
      result += map2[bits >> 10 & 63];
      result += map2[bits >> 4 & 63];
      result += map2[bits << 2 & 63];
      result += map2[64];
    } else if (tail === 1) {
      result += map2[bits >> 2 & 63];
      result += map2[bits << 4 & 63];
      result += map2[64];
      result += map2[64];
    }
    return result;
  }
  function isBinary(obj) {
    return Object.prototype.toString.call(obj) === "[object Uint8Array]";
  }
  binary = new Type2("tag:yaml.org,2002:binary", {
    kind: "scalar",
    resolve: resolveYamlBinary,
    construct: constructYamlBinary,
    predicate: isBinary,
    represent: representYamlBinary
  });
  return binary;
}
var omap;
var hasRequiredOmap;
function requireOmap() {
  if (hasRequiredOmap) return omap;
  hasRequiredOmap = 1;
  const Type2 = requireType();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const _toString = Object.prototype.toString;
  function resolveYamlOmap(data) {
    if (data === null) return true;
    const objectKeys = {};
    const object = data;
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      let pairHasKey = false;
      if (_toString.call(pair) !== "[object Object]") return false;
      let pairKey;
      for (pairKey in pair) {
        if (_hasOwnProperty.call(pair, pairKey)) {
          if (!pairHasKey) pairHasKey = true;
          else return false;
        }
      }
      if (!pairHasKey) return false;
      if (_hasOwnProperty.call(objectKeys, pairKey)) return false;
      Object.defineProperty(objectKeys, pairKey, { value: true });
    }
    return true;
  }
  function constructYamlOmap(data) {
    return data !== null ? data : [];
  }
  omap = new Type2("tag:yaml.org,2002:omap", {
    kind: "sequence",
    resolve: resolveYamlOmap,
    construct: constructYamlOmap
  });
  return omap;
}
var pairs;
var hasRequiredPairs;
function requirePairs() {
  if (hasRequiredPairs) return pairs;
  hasRequiredPairs = 1;
  const Type2 = requireType();
  const _toString = Object.prototype.toString;
  function resolveYamlPairs(data) {
    if (data === null) return true;
    const object = data;
    const result = new Array(object.length);
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      if (_toString.call(pair) !== "[object Object]") return false;
      const keys = Object.keys(pair);
      if (keys.length !== 1) return false;
      result[index] = [keys[0], pair[keys[0]]];
    }
    return true;
  }
  function constructYamlPairs(data) {
    if (data === null) return [];
    const object = data;
    const result = new Array(object.length);
    for (let index = 0, length = object.length; index < length; index += 1) {
      const pair = object[index];
      const keys = Object.keys(pair);
      result[index] = [keys[0], pair[keys[0]]];
    }
    return result;
  }
  pairs = new Type2("tag:yaml.org,2002:pairs", {
    kind: "sequence",
    resolve: resolveYamlPairs,
    construct: constructYamlPairs
  });
  return pairs;
}
var set;
var hasRequiredSet;
function requireSet() {
  if (hasRequiredSet) return set;
  hasRequiredSet = 1;
  const Type2 = requireType();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  function resolveYamlSet(data) {
    if (data === null) return true;
    const object = data;
    for (const key in object) {
      if (_hasOwnProperty.call(object, key)) {
        if (object[key] !== null) return false;
      }
    }
    return true;
  }
  function constructYamlSet(data) {
    return data !== null ? data : {};
  }
  set = new Type2("tag:yaml.org,2002:set", {
    kind: "mapping",
    resolve: resolveYamlSet,
    construct: constructYamlSet
  });
  return set;
}
var _default;
var hasRequired_default;
function require_default() {
  if (hasRequired_default) return _default;
  hasRequired_default = 1;
  _default = requireCore().extend({
    implicit: [
      requireTimestamp(),
      requireMerge()
    ],
    explicit: [
      requireBinary(),
      requireOmap(),
      requirePairs(),
      requireSet()
    ]
  });
  return _default;
}
var hasRequiredLoader;
function requireLoader() {
  if (hasRequiredLoader) return loader;
  hasRequiredLoader = 1;
  const common2 = requireCommon();
  const YAMLException2 = requireException();
  const makeSnippet = requireSnippet();
  const DEFAULT_SCHEMA2 = require_default();
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const CONTEXT_FLOW_IN = 1;
  const CONTEXT_FLOW_OUT = 2;
  const CONTEXT_BLOCK_IN = 3;
  const CONTEXT_BLOCK_OUT = 4;
  const CHOMPING_CLIP = 1;
  const CHOMPING_STRIP = 2;
  const CHOMPING_KEEP = 3;
  const MAX_SEQ_KEY_ITEMS = 20;
  const MAX_SEQ_KEY_LENGTH = 256;
  const PATTERN_NON_PRINTABLE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;
  const PATTERN_NON_ASCII_LINE_BREAKS = /[\x85\u2028\u2029]/;
  const PATTERN_FLOW_INDICATORS = /[,\[\]{}]/;
  const PATTERN_TAG_HANDLE = /^(?:!|!!|![0-9A-Za-z-]+!)$/;
  const PATTERN_TAG_URI = /^(?:!|[^,\[\]{}])(?:%[0-9a-f]{2}|[0-9a-z\-#;/?:@&=+$,_.!~*'()\[\]])*$/i;
  function _class(obj) {
    return Object.prototype.toString.call(obj);
  }
  function isEol(c) {
    return c === 10 || c === 13;
  }
  function isWhiteSpace(c) {
    return c === 9 || c === 32;
  }
  function isWsOrEol(c) {
    return c === 9 || c === 32 || c === 10 || c === 13;
  }
  function isFlowIndicator(c) {
    return c === 44 || c === 91 || c === 93 || c === 123 || c === 125;
  }
  function fromHexCode(c) {
    if (c >= 48 && c <= 57) {
      return c - 48;
    }
    const lc = c | 32;
    if (lc >= 97 && lc <= 102) {
      return lc - 97 + 10;
    }
    return -1;
  }
  function escapedHexLen(c) {
    if (c === 120) {
      return 2;
    }
    if (c === 117) {
      return 4;
    }
    if (c === 85) {
      return 8;
    }
    return 0;
  }
  function fromDecimalCode(c) {
    if (c >= 48 && c <= 57) {
      return c - 48;
    }
    return -1;
  }
  function simpleEscapeSequence(c) {
    switch (c) {
      case 48:
        return "\0";
      case 97:
        return "\x07";
      case 98:
        return "\b";
      case 116:
        return "	";
      case 9:
        return "	";
      case 110:
        return "\n";
      case 118:
        return "\v";
      case 102:
        return "\f";
      case 114:
        return "\r";
      case 101:
        return "\x1B";
      case 32:
        return " ";
      case 34:
        return '"';
      case 47:
        return "/";
      case 92:
        return "\\";
      case 78:
        return "\x85";
      case 95:
        return "\xA0";
      case 76:
        return "\u2028";
      case 80:
        return "\u2029";
      default:
        return "";
    }
  }
  function charFromCodepoint(c) {
    if (c <= 65535) {
      return String.fromCharCode(c);
    }
    return String.fromCharCode(
      (c - 65536 >> 10) + 55296,
      (c - 65536 & 1023) + 56320
    );
  }
  function setProperty(object, key, value) {
    if (key === "__proto__") {
      Object.defineProperty(object, key, {
        configurable: true,
        enumerable: true,
        writable: true,
        value
      });
    } else {
      object[key] = value;
    }
  }
  const simpleEscapeCheck = new Array(256);
  const simpleEscapeMap = new Array(256);
  for (let i = 0; i < 256; i++) {
    simpleEscapeCheck[i] = simpleEscapeSequence(i) ? 1 : 0;
    simpleEscapeMap[i] = simpleEscapeSequence(i);
  }
  function State(input, options) {
    this.input = input;
    this.filename = options["filename"] || null;
    this.schema = options["schema"] || DEFAULT_SCHEMA2;
    this.onWarning = options["onWarning"] || null;
    this.legacy = options["legacy"] || false;
    this.json = options["json"] || false;
    this.listener = options["listener"] || null;
    this.maxDepth = typeof options["maxDepth"] === "number" ? options["maxDepth"] : 100;
    this.maxTotalMergeKeys = typeof options["maxTotalMergeKeys"] === "number" ? options["maxTotalMergeKeys"] : 1e4;
    this.implicitTypes = this.schema.compiledImplicit;
    this.typeMap = this.schema.compiledTypeMap;
    this.length = input.length;
    this.position = 0;
    this.line = 0;
    this.lineStart = 0;
    this.lineIndent = 0;
    this.depth = 0;
    this.totalMergeKeys = 0;
    this.firstTabInLine = -1;
    this.documents = [];
    this.anchorMapTransactions = [];
  }
  function generateError(state, message) {
    const mark = {
      name: state.filename,
      buffer: state.input.slice(0, -1),
      // omit trailing \0
      position: state.position,
      line: state.line,
      column: state.position - state.lineStart
    };
    mark.snippet = makeSnippet(mark);
    return new YAMLException2(message, mark);
  }
  function throwError(state, message) {
    throw generateError(state, message);
  }
  function throwWarning(state, message) {
    if (state.onWarning) {
      state.onWarning.call(null, generateError(state, message));
    }
  }
  function storeAnchor(state, name, value) {
    const transactions = state.anchorMapTransactions;
    if (transactions.length !== 0) {
      const transaction = transactions[transactions.length - 1];
      if (!_hasOwnProperty.call(transaction, name)) {
        transaction[name] = {
          existed: _hasOwnProperty.call(state.anchorMap, name),
          value: state.anchorMap[name]
        };
      }
    }
    state.anchorMap[name] = value;
  }
  function beginAnchorTransaction(state) {
    state.anchorMapTransactions.push(/* @__PURE__ */ Object.create(null));
  }
  function commitAnchorTransaction(state) {
    const transaction = state.anchorMapTransactions.pop();
    const transactions = state.anchorMapTransactions;
    if (transactions.length === 0) return;
    const parent = transactions[transactions.length - 1];
    const names = Object.keys(transaction);
    for (let index = 0, length = names.length; index < length; index += 1) {
      const name = names[index];
      if (!_hasOwnProperty.call(parent, name)) {
        parent[name] = transaction[name];
      }
    }
  }
  function rollbackAnchorTransaction(state) {
    const transaction = state.anchorMapTransactions.pop();
    const names = Object.keys(transaction);
    for (let index = names.length - 1; index >= 0; index -= 1) {
      const entry = transaction[names[index]];
      if (entry.existed) {
        state.anchorMap[names[index]] = entry.value;
      } else {
        delete state.anchorMap[names[index]];
      }
    }
  }
  function snapshotState(state) {
    return {
      position: state.position,
      line: state.line,
      lineStart: state.lineStart,
      lineIndent: state.lineIndent,
      firstTabInLine: state.firstTabInLine,
      tag: state.tag,
      anchor: state.anchor,
      kind: state.kind,
      result: state.result
    };
  }
  function restoreState(state, snapshot) {
    state.position = snapshot.position;
    state.line = snapshot.line;
    state.lineStart = snapshot.lineStart;
    state.lineIndent = snapshot.lineIndent;
    state.firstTabInLine = snapshot.firstTabInLine;
    state.tag = snapshot.tag;
    state.anchor = snapshot.anchor;
    state.kind = snapshot.kind;
    state.result = snapshot.result;
  }
  const directiveHandlers = {
    YAML: function handleYamlDirective(state, name, args) {
      if (state.version !== null) {
        throwError(state, "duplication of %YAML directive");
      }
      if (args.length !== 1) {
        throwError(state, "YAML directive accepts exactly one argument");
      }
      const match = /^([0-9]+)\.([0-9]+)$/.exec(args[0]);
      if (match === null) {
        throwError(state, "ill-formed argument of the YAML directive");
      }
      const major = parseInt(match[1], 10);
      const minor = parseInt(match[2], 10);
      if (major !== 1) {
        throwError(state, "unacceptable YAML version of the document");
      }
      state.version = args[0];
      state.checkLineBreaks = minor < 2;
      if (minor !== 1 && minor !== 2) {
        throwWarning(state, "unsupported YAML version of the document");
      }
    },
    TAG: function handleTagDirective(state, name, args) {
      let prefix;
      if (args.length !== 2) {
        throwError(state, "TAG directive accepts exactly two arguments");
      }
      const handle = args[0];
      prefix = args[1];
      if (!PATTERN_TAG_HANDLE.test(handle)) {
        throwError(state, "ill-formed tag handle (first argument) of the TAG directive");
      }
      if (_hasOwnProperty.call(state.tagMap, handle)) {
        throwError(state, 'there is a previously declared suffix for "' + handle + '" tag handle');
      }
      if (!PATTERN_TAG_URI.test(prefix)) {
        throwError(state, "ill-formed tag prefix (second argument) of the TAG directive");
      }
      try {
        prefix = decodeURIComponent(prefix);
      } catch (err) {
        throwError(state, "tag prefix is malformed: " + prefix);
      }
      state.tagMap[handle] = prefix;
    }
  };
  function captureSegment(state, start, end, checkJson) {
    if (start < end) {
      const _result = state.input.slice(start, end);
      if (checkJson) {
        for (let _position = 0, _length = _result.length; _position < _length; _position += 1) {
          const _character = _result.charCodeAt(_position);
          if (!(_character === 9 || _character >= 32 && _character <= 1114111)) {
            throwError(state, "expected valid JSON character");
          }
        }
      } else if (PATTERN_NON_PRINTABLE.test(_result)) {
        throwError(state, "the stream contains non-printable characters");
      }
      state.result += _result;
    }
  }
  function chargeMergeWork(state) {
    state.totalMergeKeys++;
    if (state.maxTotalMergeKeys !== -1 && state.totalMergeKeys > state.maxTotalMergeKeys) {
      throwError(state, "merge keys exceeded maxTotalMergeKeys (" + state.maxTotalMergeKeys + ")");
    }
  }
  function mergeMappings(state, destination, source, overridableKeys) {
    if (!common2.isObject(source)) {
      throwError(state, "cannot merge mappings; the provided source object is unacceptable");
    }
    chargeMergeWork(state);
    const sourceKeys = Object.keys(source);
    for (let index = 0, quantity = sourceKeys.length; index < quantity; index += 1) {
      const key = sourceKeys[index];
      chargeMergeWork(state);
      if (!_hasOwnProperty.call(destination, key)) {
        setProperty(destination, key, source[key]);
        overridableKeys[key] = true;
      }
    }
  }
  function normalizeKey(key) {
    if (Array.isArray(key)) {
      let result = "";
      for (let index = 0; index < key.length; index++) {
        if (index === MAX_SEQ_KEY_ITEMS || result.length === MAX_SEQ_KEY_LENGTH) return result + "...";
        let item = key[index];
        if (Array.isArray(item)) return null;
        if (index > 0) result += ",";
        const remaining = MAX_SEQ_KEY_LENGTH - result.length;
        if (item === null || item === void 0) {
          item = "";
        } else if (typeof item === "object") {
          const cls = _class(item);
          if (cls === "[object Object]") item = "[object Object]";
          else if (cls === "[object Uint8Array]") item = "[Binary]";
        }
        const part = String(item);
        if (part.length > remaining) return result + part.slice(0, remaining) + "...";
        result += part;
      }
      return result;
    }
    if (typeof key === "object" && key !== null) {
      const cls = _class(key);
      if (cls === "[object Object]") return "[object Object]";
      if (cls === "[object Uint8Array]") return null;
    }
    return String(key);
  }
  function storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, startLine, startLineStart, startPos) {
    const normalizedKey = normalizeKey(keyNode);
    if (normalizedKey === null) {
      throwError(state, Array.isArray(keyNode) ? "nested arrays are not supported inside keys" : "binary keys are not supported");
    }
    keyNode = normalizedKey;
    if (_result === null) {
      _result = {};
    }
    if (keyTag === "tag:yaml.org,2002:merge") {
      if (Array.isArray(valueNode)) {
        if (valueNode.length > 100) {
          throwError(state, "abnormal merge sequence size");
        }
        for (let index = 0, quantity = valueNode.length; index < quantity; index += 1) {
          mergeMappings(state, _result, valueNode[index], overridableKeys);
        }
      } else {
        mergeMappings(state, _result, valueNode, overridableKeys);
      }
    } else {
      if (!state.json && !_hasOwnProperty.call(overridableKeys, keyNode) && _hasOwnProperty.call(_result, keyNode)) {
        state.line = startLine || state.line;
        state.lineStart = startLineStart || state.lineStart;
        state.position = startPos || state.position;
        throwError(state, "duplicated mapping key");
      }
      setProperty(_result, keyNode, valueNode);
      delete overridableKeys[keyNode];
    }
    return _result;
  }
  function readLineBreak(state) {
    const ch = state.input.charCodeAt(state.position);
    if (ch === 10) {
      state.position++;
    } else if (ch === 13) {
      state.position++;
      if (state.input.charCodeAt(state.position) === 10) {
        state.position++;
      }
    } else {
      throwError(state, "a line break is expected");
    }
    state.line += 1;
    state.lineStart = state.position;
    state.firstTabInLine = -1;
  }
  function skipSeparationSpace(state, allowComments, checkIndent) {
    let lineBreaks = 0;
    let ch = state.input.charCodeAt(state.position);
    while (ch !== 0) {
      while (isWhiteSpace(ch)) {
        if (ch === 9 && state.firstTabInLine === -1) {
          state.firstTabInLine = state.position;
        }
        ch = state.input.charCodeAt(++state.position);
      }
      if (allowComments && ch === 35) {
        do {
          ch = state.input.charCodeAt(++state.position);
        } while (ch !== 10 && ch !== 13 && ch !== 0);
      }
      if (isEol(ch)) {
        readLineBreak(state);
        ch = state.input.charCodeAt(state.position);
        lineBreaks++;
        state.lineIndent = 0;
        while (ch === 32) {
          state.lineIndent++;
          ch = state.input.charCodeAt(++state.position);
        }
      } else {
        break;
      }
    }
    if (checkIndent !== -1 && lineBreaks !== 0 && state.lineIndent < checkIndent) {
      throwWarning(state, "deficient indentation");
    }
    return lineBreaks;
  }
  function testDocumentSeparator(state) {
    let _position = state.position;
    let ch = state.input.charCodeAt(_position);
    if ((ch === 45 || ch === 46) && ch === state.input.charCodeAt(_position + 1) && ch === state.input.charCodeAt(_position + 2)) {
      _position += 3;
      ch = state.input.charCodeAt(_position);
      if (ch === 0 || isWsOrEol(ch)) {
        return true;
      }
    }
    return false;
  }
  function writeFoldedLines(state, count) {
    if (count === 1) {
      state.result += " ";
    } else if (count > 1) {
      state.result += common2.repeat("\n", count - 1);
    }
  }
  function readPlainScalar(state, nodeIndent, withinFlowCollection) {
    let captureStart;
    let captureEnd;
    let hasPendingContent;
    let _line;
    let _lineStart;
    let _lineIndent;
    const _kind = state.kind;
    const _result = state.result;
    let ch = state.input.charCodeAt(state.position);
    if (isWsOrEol(ch) || isFlowIndicator(ch) || ch === 35 || ch === 38 || ch === 42 || ch === 33 || ch === 124 || ch === 62 || ch === 39 || ch === 34 || ch === 37 || ch === 64 || ch === 96) {
      return false;
    }
    if (ch === 63 || ch === 45) {
      const following = state.input.charCodeAt(state.position + 1);
      if (isWsOrEol(following) || withinFlowCollection && isFlowIndicator(following)) {
        return false;
      }
    }
    state.kind = "scalar";
    state.result = "";
    captureStart = captureEnd = state.position;
    hasPendingContent = false;
    while (ch !== 0) {
      if (ch === 58) {
        const following = state.input.charCodeAt(state.position + 1);
        if (isWsOrEol(following) || withinFlowCollection && isFlowIndicator(following)) {
          break;
        }
      } else if (ch === 35) {
        const preceding = state.input.charCodeAt(state.position - 1);
        if (isWsOrEol(preceding)) {
          break;
        }
      } else if (state.position === state.lineStart && testDocumentSeparator(state) || withinFlowCollection && isFlowIndicator(ch)) {
        break;
      } else if (isEol(ch)) {
        _line = state.line;
        _lineStart = state.lineStart;
        _lineIndent = state.lineIndent;
        skipSeparationSpace(state, false, -1);
        if (state.lineIndent >= nodeIndent) {
          hasPendingContent = true;
          ch = state.input.charCodeAt(state.position);
          continue;
        } else {
          state.position = captureEnd;
          state.line = _line;
          state.lineStart = _lineStart;
          state.lineIndent = _lineIndent;
          break;
        }
      }
      if (hasPendingContent) {
        captureSegment(state, captureStart, captureEnd, false);
        writeFoldedLines(state, state.line - _line);
        captureStart = captureEnd = state.position;
        hasPendingContent = false;
      }
      if (!isWhiteSpace(ch)) {
        captureEnd = state.position + 1;
      }
      ch = state.input.charCodeAt(++state.position);
    }
    captureSegment(state, captureStart, captureEnd, false);
    if (state.result) {
      return true;
    }
    state.kind = _kind;
    state.result = _result;
    return false;
  }
  function readSingleQuotedScalar(state, nodeIndent) {
    let captureStart;
    let captureEnd;
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 39) {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    state.position++;
    captureStart = captureEnd = state.position;
    while ((ch = state.input.charCodeAt(state.position)) !== 0) {
      if (ch === 39) {
        captureSegment(state, captureStart, state.position, true);
        ch = state.input.charCodeAt(++state.position);
        if (ch === 39) {
          captureStart = state.position;
          state.position++;
          captureEnd = state.position;
        } else {
          return true;
        }
      } else if (isEol(ch)) {
        captureSegment(state, captureStart, captureEnd, true);
        writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
        captureStart = captureEnd = state.position;
      } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
        throwError(state, "unexpected end of the document within a single quoted scalar");
      } else {
        state.position++;
        if (!isWhiteSpace(ch)) {
          captureEnd = state.position;
        }
      }
    }
    throwError(state, "unexpected end of the stream within a single quoted scalar");
  }
  function readDoubleQuotedScalar(state, nodeIndent) {
    let captureStart;
    let captureEnd;
    let tmp;
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 34) {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    state.position++;
    captureStart = captureEnd = state.position;
    while ((ch = state.input.charCodeAt(state.position)) !== 0) {
      if (ch === 34) {
        captureSegment(state, captureStart, state.position, true);
        state.position++;
        return true;
      } else if (ch === 92) {
        captureSegment(state, captureStart, state.position, true);
        ch = state.input.charCodeAt(++state.position);
        if (isEol(ch)) {
          skipSeparationSpace(state, false, nodeIndent);
        } else if (ch < 256 && simpleEscapeCheck[ch]) {
          state.result += simpleEscapeMap[ch];
          state.position++;
        } else if ((tmp = escapedHexLen(ch)) > 0) {
          let hexLength = tmp;
          let hexResult = 0;
          for (; hexLength > 0; hexLength--) {
            ch = state.input.charCodeAt(++state.position);
            if ((tmp = fromHexCode(ch)) >= 0) {
              hexResult = (hexResult << 4) + tmp;
            } else {
              throwError(state, "expected hexadecimal character");
            }
          }
          state.result += charFromCodepoint(hexResult);
          state.position++;
        } else {
          throwError(state, "unknown escape sequence");
        }
        captureStart = captureEnd = state.position;
      } else if (isEol(ch)) {
        captureSegment(state, captureStart, captureEnd, true);
        writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
        captureStart = captureEnd = state.position;
      } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
        throwError(state, "unexpected end of the document within a double quoted scalar");
      } else {
        state.position++;
        if (!isWhiteSpace(ch)) {
          captureEnd = state.position;
        }
      }
    }
    throwError(state, "unexpected end of the stream within a double quoted scalar");
  }
  function readFlowCollection(state, nodeIndent) {
    let readNext = true;
    let _line;
    let _lineStart;
    let _pos;
    const _tag = state.tag;
    let _result;
    const _anchor = state.anchor;
    let terminator;
    let isPair;
    let isExplicitPair;
    let isMapping;
    const overridableKeys = /* @__PURE__ */ Object.create(null);
    let keyNode;
    let keyTag;
    let valueNode;
    let ch = state.input.charCodeAt(state.position);
    if (ch === 91) {
      terminator = 93;
      isMapping = false;
      _result = [];
    } else if (ch === 123) {
      terminator = 125;
      isMapping = true;
      _result = {};
    } else {
      return false;
    }
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    ch = state.input.charCodeAt(++state.position);
    while (ch !== 0) {
      skipSeparationSpace(state, true, nodeIndent);
      ch = state.input.charCodeAt(state.position);
      if (ch === terminator) {
        state.position++;
        state.tag = _tag;
        state.anchor = _anchor;
        state.kind = isMapping ? "mapping" : "sequence";
        state.result = _result;
        return true;
      } else if (!readNext) {
        throwError(state, "missed comma between flow collection entries");
      } else if (ch === 44) {
        throwError(state, "expected the node content, but found ','");
      }
      keyTag = keyNode = valueNode = null;
      isPair = isExplicitPair = false;
      if (ch === 63) {
        const following = state.input.charCodeAt(state.position + 1);
        if (isWsOrEol(following)) {
          isPair = isExplicitPair = true;
          state.position++;
          skipSeparationSpace(state, true, nodeIndent);
        }
      }
      _line = state.line;
      _lineStart = state.lineStart;
      _pos = state.position;
      composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
      keyTag = state.tag;
      keyNode = state.result;
      skipSeparationSpace(state, true, nodeIndent);
      ch = state.input.charCodeAt(state.position);
      if ((isExplicitPair || state.line === _line) && ch === 58) {
        isPair = true;
        ch = state.input.charCodeAt(++state.position);
        skipSeparationSpace(state, true, nodeIndent);
        composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
        valueNode = state.result;
      }
      if (isMapping) {
        storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos);
      } else if (isPair) {
        _result.push(storeMappingPair(state, null, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos));
      } else {
        _result.push(keyNode);
      }
      skipSeparationSpace(state, true, nodeIndent);
      ch = state.input.charCodeAt(state.position);
      if (ch === 44) {
        readNext = true;
        ch = state.input.charCodeAt(++state.position);
      } else {
        readNext = false;
      }
    }
    throwError(state, "unexpected end of the stream within a flow collection");
  }
  function readBlockScalar(state, nodeIndent) {
    let folding;
    let chomping = CHOMPING_CLIP;
    let didReadContent = false;
    let detectedIndent = false;
    let textIndent = nodeIndent;
    let emptyLines = 0;
    let atMoreIndented = false;
    let tmp;
    let ch = state.input.charCodeAt(state.position);
    if (ch === 124) {
      folding = false;
    } else if (ch === 62) {
      folding = true;
    } else {
      return false;
    }
    state.kind = "scalar";
    state.result = "";
    while (ch !== 0) {
      ch = state.input.charCodeAt(++state.position);
      if (ch === 43 || ch === 45) {
        if (CHOMPING_CLIP === chomping) {
          chomping = ch === 43 ? CHOMPING_KEEP : CHOMPING_STRIP;
        } else {
          throwError(state, "repeat of a chomping mode identifier");
        }
      } else if ((tmp = fromDecimalCode(ch)) >= 0) {
        if (tmp === 0) {
          throwError(state, "bad explicit indentation width of a block scalar; it cannot be less than one");
        } else if (!detectedIndent) {
          textIndent = nodeIndent + tmp - 1;
          detectedIndent = true;
        } else {
          throwError(state, "repeat of an indentation width identifier");
        }
      } else {
        break;
      }
    }
    if (isWhiteSpace(ch)) {
      do {
        ch = state.input.charCodeAt(++state.position);
      } while (isWhiteSpace(ch));
      if (ch === 35) {
        do {
          ch = state.input.charCodeAt(++state.position);
        } while (!isEol(ch) && ch !== 0);
      }
    }
    while (ch !== 0) {
      readLineBreak(state);
      state.lineIndent = 0;
      ch = state.input.charCodeAt(state.position);
      while ((!detectedIndent || state.lineIndent < textIndent) && ch === 32) {
        state.lineIndent++;
        ch = state.input.charCodeAt(++state.position);
      }
      if (!detectedIndent && state.lineIndent > textIndent) {
        textIndent = state.lineIndent;
      }
      if (isEol(ch)) {
        emptyLines++;
        continue;
      }
      if (!detectedIndent && textIndent === 0) {
        throwError(state, "missing indentation for block scalar");
      }
      if (state.lineIndent < textIndent) {
        if (chomping === CHOMPING_KEEP) {
          state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
        } else if (chomping === CHOMPING_CLIP) {
          if (didReadContent) {
            state.result += "\n";
          }
        }
        break;
      }
      if (folding) {
        if (isWhiteSpace(ch)) {
          atMoreIndented = true;
          state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
        } else if (atMoreIndented) {
          atMoreIndented = false;
          state.result += common2.repeat("\n", emptyLines + 1);
        } else if (emptyLines === 0) {
          if (didReadContent) {
            state.result += " ";
          }
        } else {
          state.result += common2.repeat("\n", emptyLines);
        }
      } else {
        state.result += common2.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
      }
      didReadContent = true;
      detectedIndent = true;
      emptyLines = 0;
      const captureStart = state.position;
      while (!isEol(ch) && ch !== 0) {
        ch = state.input.charCodeAt(++state.position);
      }
      captureSegment(state, captureStart, state.position, false);
    }
    return true;
  }
  function readBlockSequence(state, nodeIndent) {
    const _tag = state.tag;
    const _anchor = state.anchor;
    const _result = [];
    let detected = false;
    if (state.firstTabInLine !== -1) return false;
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    let ch = state.input.charCodeAt(state.position);
    while (ch !== 0) {
      if (state.firstTabInLine !== -1) {
        state.position = state.firstTabInLine;
        throwError(state, "tab characters must not be used in indentation");
      }
      if (ch !== 45) {
        break;
      }
      const following = state.input.charCodeAt(state.position + 1);
      if (!isWsOrEol(following)) {
        break;
      }
      detected = true;
      state.position++;
      if (skipSeparationSpace(state, true, -1)) {
        if (state.lineIndent <= nodeIndent) {
          _result.push(null);
          ch = state.input.charCodeAt(state.position);
          continue;
        }
      }
      const _line = state.line;
      composeNode(state, nodeIndent, CONTEXT_BLOCK_IN, false, true);
      _result.push(state.result);
      skipSeparationSpace(state, true, -1);
      ch = state.input.charCodeAt(state.position);
      if ((state.line === _line || state.lineIndent > nodeIndent) && ch !== 0) {
        throwError(state, "bad indentation of a sequence entry");
      } else if (state.lineIndent < nodeIndent) {
        break;
      }
    }
    if (detected) {
      state.tag = _tag;
      state.anchor = _anchor;
      state.kind = "sequence";
      state.result = _result;
      return true;
    }
    return false;
  }
  function readBlockMapping(state, nodeIndent, flowIndent) {
    let allowCompact;
    let _keyLine;
    let _keyLineStart;
    let _keyPos;
    const _tag = state.tag;
    const _anchor = state.anchor;
    const _result = {};
    const overridableKeys = /* @__PURE__ */ Object.create(null);
    let keyTag = null;
    let keyNode = null;
    let valueNode = null;
    let atExplicitKey = false;
    let detected = false;
    if (state.firstTabInLine !== -1) return false;
    if (state.anchor !== null) {
      storeAnchor(state, state.anchor, _result);
    }
    let ch = state.input.charCodeAt(state.position);
    while (ch !== 0) {
      if (!atExplicitKey && state.firstTabInLine !== -1) {
        state.position = state.firstTabInLine;
        throwError(state, "tab characters must not be used in indentation");
      }
      const following = state.input.charCodeAt(state.position + 1);
      const _line = state.line;
      if ((ch === 63 || ch === 58) && isWsOrEol(following)) {
        if (ch === 63) {
          if (atExplicitKey) {
            storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
            keyTag = keyNode = valueNode = null;
          }
          detected = true;
          atExplicitKey = true;
          allowCompact = true;
        } else if (atExplicitKey) {
          atExplicitKey = false;
          allowCompact = true;
        } else {
          throwError(state, "incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line");
        }
        state.position += 1;
        ch = following;
      } else {
        _keyLine = state.line;
        _keyLineStart = state.lineStart;
        _keyPos = state.position;
        if (!composeNode(state, flowIndent, CONTEXT_FLOW_OUT, false, true)) {
          break;
        }
        if (state.line === _line) {
          ch = state.input.charCodeAt(state.position);
          while (isWhiteSpace(ch)) {
            ch = state.input.charCodeAt(++state.position);
          }
          if (ch === 58) {
            ch = state.input.charCodeAt(++state.position);
            if (!isWsOrEol(ch)) {
              throwError(state, "a whitespace character is expected after the key-value separator within a block mapping");
            }
            if (atExplicitKey) {
              storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
              keyTag = keyNode = valueNode = null;
            }
            detected = true;
            atExplicitKey = false;
            allowCompact = false;
            keyTag = state.tag;
            keyNode = state.result;
          } else if (detected) {
            throwError(state, "can not read an implicit mapping pair; a colon is missed");
          } else {
            state.tag = _tag;
            state.anchor = _anchor;
            return true;
          }
        } else if (detected) {
          throwError(state, "can not read a block mapping entry; a multiline key may not be an implicit key");
        } else {
          state.tag = _tag;
          state.anchor = _anchor;
          return true;
        }
      }
      if (state.line === _line || state.lineIndent > nodeIndent) {
        if (atExplicitKey) {
          _keyLine = state.line;
          _keyLineStart = state.lineStart;
          _keyPos = state.position;
        }
        if (composeNode(state, nodeIndent, CONTEXT_BLOCK_OUT, true, allowCompact)) {
          if (atExplicitKey) {
            keyNode = state.result;
          } else {
            valueNode = state.result;
          }
        }
        if (!atExplicitKey) {
          storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _keyLine, _keyLineStart, _keyPos);
          keyTag = keyNode = valueNode = null;
        }
        skipSeparationSpace(state, true, -1);
        ch = state.input.charCodeAt(state.position);
      }
      if ((state.line === _line || state.lineIndent > nodeIndent) && ch !== 0) {
        throwError(state, "bad indentation of a mapping entry");
      } else if (state.lineIndent < nodeIndent) {
        break;
      }
    }
    if (atExplicitKey) {
      storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
    }
    if (detected) {
      state.tag = _tag;
      state.anchor = _anchor;
      state.kind = "mapping";
      state.result = _result;
    }
    return detected;
  }
  function readTagProperty(state) {
    let isVerbatim = false;
    let isNamed = false;
    let tagHandle;
    let tagName;
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 33) return false;
    if (state.tag !== null) {
      throwError(state, "duplication of a tag property");
    }
    ch = state.input.charCodeAt(++state.position);
    if (ch === 60) {
      isVerbatim = true;
      ch = state.input.charCodeAt(++state.position);
    } else if (ch === 33) {
      isNamed = true;
      tagHandle = "!!";
      ch = state.input.charCodeAt(++state.position);
    } else {
      tagHandle = "!";
    }
    let _position = state.position;
    if (isVerbatim) {
      do {
        ch = state.input.charCodeAt(++state.position);
      } while (ch !== 0 && ch !== 62);
      if (state.position < state.length) {
        tagName = state.input.slice(_position, state.position);
        ch = state.input.charCodeAt(++state.position);
      } else {
        throwError(state, "unexpected end of the stream within a verbatim tag");
      }
    } else {
      while (ch !== 0 && !isWsOrEol(ch)) {
        if (ch === 33) {
          if (!isNamed) {
            tagHandle = state.input.slice(_position - 1, state.position + 1);
            if (!PATTERN_TAG_HANDLE.test(tagHandle)) {
              throwError(state, "named tag handle cannot contain such characters");
            }
            isNamed = true;
            _position = state.position + 1;
          } else {
            throwError(state, "tag suffix cannot contain exclamation marks");
          }
        }
        ch = state.input.charCodeAt(++state.position);
      }
      tagName = state.input.slice(_position, state.position);
      if (PATTERN_FLOW_INDICATORS.test(tagName)) {
        throwError(state, "tag suffix cannot contain flow indicator characters");
      }
    }
    if (tagName && !PATTERN_TAG_URI.test(tagName)) {
      throwError(state, "tag name cannot contain such characters: " + tagName);
    }
    try {
      tagName = decodeURIComponent(tagName);
    } catch (err) {
      throwError(state, "tag name is malformed: " + tagName);
    }
    if (isVerbatim) {
      state.tag = tagName;
    } else if (_hasOwnProperty.call(state.tagMap, tagHandle)) {
      state.tag = state.tagMap[tagHandle] + tagName;
    } else if (tagHandle === "!") {
      state.tag = "!" + tagName;
    } else if (tagHandle === "!!") {
      state.tag = "tag:yaml.org,2002:" + tagName;
    } else {
      throwError(state, 'undeclared tag handle "' + tagHandle + '"');
    }
    return true;
  }
  function readAnchorProperty(state) {
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 38) return false;
    if (state.anchor !== null) {
      throwError(state, "duplication of an anchor property");
    }
    ch = state.input.charCodeAt(++state.position);
    const _position = state.position;
    while (ch !== 0 && !isWsOrEol(ch) && !isFlowIndicator(ch)) {
      ch = state.input.charCodeAt(++state.position);
    }
    if (state.position === _position) {
      throwError(state, "name of an anchor node must contain at least one character");
    }
    state.anchor = state.input.slice(_position, state.position);
    return true;
  }
  function readAlias(state) {
    let ch = state.input.charCodeAt(state.position);
    if (ch !== 42) return false;
    ch = state.input.charCodeAt(++state.position);
    const _position = state.position;
    while (ch !== 0 && !isWsOrEol(ch) && !isFlowIndicator(ch)) {
      ch = state.input.charCodeAt(++state.position);
    }
    if (state.position === _position) {
      throwError(state, "name of an alias node must contain at least one character");
    }
    const alias = state.input.slice(_position, state.position);
    if (!_hasOwnProperty.call(state.anchorMap, alias)) {
      throwError(state, 'unidentified alias "' + alias + '"');
    }
    state.result = state.anchorMap[alias];
    skipSeparationSpace(state, true, -1);
    return true;
  }
  function tryReadBlockMappingFromProperty(state, propertyStart, nodeIndent, flowIndent) {
    const fallbackState = snapshotState(state);
    beginAnchorTransaction(state);
    restoreState(state, propertyStart);
    state.tag = null;
    state.anchor = null;
    state.kind = null;
    state.result = null;
    if (readBlockMapping(state, nodeIndent, flowIndent) && state.kind === "mapping") {
      commitAnchorTransaction(state);
      return true;
    }
    rollbackAnchorTransaction(state);
    restoreState(state, fallbackState);
    return false;
  }
  function composeNode(state, parentIndent, nodeContext, allowToSeek, allowCompact) {
    let allowBlockScalars;
    let allowBlockCollections;
    let indentStatus = 1;
    let atNewLine = false;
    let hasContent = false;
    let propertyStart = null;
    let type2;
    let flowIndent;
    let blockIndent;
    if (state.depth >= state.maxDepth) {
      throwError(state, "nesting exceeded maxDepth (" + state.maxDepth + ")");
    }
    state.depth += 1;
    if (state.listener !== null) {
      state.listener("open", state);
    }
    state.tag = null;
    state.anchor = null;
    state.kind = null;
    state.result = null;
    const allowBlockStyles = allowBlockScalars = allowBlockCollections = CONTEXT_BLOCK_OUT === nodeContext || CONTEXT_BLOCK_IN === nodeContext;
    if (allowToSeek) {
      if (skipSeparationSpace(state, true, -1)) {
        atNewLine = true;
        if (state.lineIndent > parentIndent) {
          indentStatus = 1;
        } else if (state.lineIndent === parentIndent) {
          indentStatus = 0;
        } else if (state.lineIndent < parentIndent) {
          indentStatus = -1;
        }
      }
    }
    if (indentStatus === 1) {
      while (true) {
        const ch = state.input.charCodeAt(state.position);
        const propertyState = snapshotState(state);
        if (atNewLine && (ch === 33 && state.tag !== null || ch === 38 && state.anchor !== null)) {
          break;
        }
        if (!readTagProperty(state) && !readAnchorProperty(state)) {
          break;
        }
        if (propertyStart === null) {
          propertyStart = propertyState;
        }
        if (skipSeparationSpace(state, true, -1)) {
          atNewLine = true;
          allowBlockCollections = allowBlockStyles;
          if (state.lineIndent > parentIndent) {
            indentStatus = 1;
          } else if (state.lineIndent === parentIndent) {
            indentStatus = 0;
          } else if (state.lineIndent < parentIndent) {
            indentStatus = -1;
          }
        } else {
          allowBlockCollections = false;
        }
      }
    }
    if (allowBlockCollections) {
      allowBlockCollections = atNewLine || allowCompact;
    }
    if (indentStatus === 1 || CONTEXT_BLOCK_OUT === nodeContext) {
      if (CONTEXT_FLOW_IN === nodeContext || CONTEXT_FLOW_OUT === nodeContext) {
        flowIndent = parentIndent;
      } else {
        flowIndent = parentIndent + 1;
      }
      blockIndent = state.position - state.lineStart;
      if (indentStatus === 1) {
        if (allowBlockCollections && (readBlockSequence(state, blockIndent) || readBlockMapping(state, blockIndent, flowIndent)) || readFlowCollection(state, flowIndent)) {
          hasContent = true;
        } else {
          const ch = state.input.charCodeAt(state.position);
          if (propertyStart !== null && allowBlockStyles && !allowBlockCollections && ch !== 124 && ch !== 62 && tryReadBlockMappingFromProperty(
            state,
            propertyStart,
            propertyStart.position - propertyStart.lineStart,
            flowIndent
          )) {
            hasContent = true;
          } else if (allowBlockScalars && readBlockScalar(state, flowIndent) || readSingleQuotedScalar(state, flowIndent) || readDoubleQuotedScalar(state, flowIndent)) {
            hasContent = true;
          } else if (readAlias(state)) {
            hasContent = true;
            if (state.tag !== null || state.anchor !== null) {
              throwError(state, "alias node should not have any properties");
            }
          } else if (readPlainScalar(state, flowIndent, CONTEXT_FLOW_IN === nodeContext)) {
            hasContent = true;
            if (state.tag === null) {
              state.tag = "?";
            }
          }
          if (state.anchor !== null) {
            storeAnchor(state, state.anchor, state.result);
          }
        }
      } else if (indentStatus === 0) {
        hasContent = allowBlockCollections && readBlockSequence(state, blockIndent);
      }
    }
    if (state.tag === null) {
      if (state.anchor !== null) {
        storeAnchor(state, state.anchor, state.result);
      }
    } else if (state.tag === "?") {
      if (state.result !== null && state.kind !== "scalar") {
        throwError(state, 'unacceptable node kind for !<?> tag; it should be "scalar", not "' + state.kind + '"');
      }
      for (let typeIndex = 0, typeQuantity = state.implicitTypes.length; typeIndex < typeQuantity; typeIndex += 1) {
        type2 = state.implicitTypes[typeIndex];
        if (type2.resolve(state.result)) {
          state.result = type2.construct(state.result);
          state.tag = type2.tag;
          if (state.anchor !== null) {
            storeAnchor(state, state.anchor, state.result);
          }
          break;
        }
      }
    } else if (state.tag !== "!") {
      if (_hasOwnProperty.call(state.typeMap[state.kind || "fallback"], state.tag)) {
        type2 = state.typeMap[state.kind || "fallback"][state.tag];
      } else {
        type2 = null;
        const typeList = state.typeMap.multi[state.kind || "fallback"];
        for (let typeIndex = 0, typeQuantity = typeList.length; typeIndex < typeQuantity; typeIndex += 1) {
          if (state.tag.slice(0, typeList[typeIndex].tag.length) === typeList[typeIndex].tag) {
            type2 = typeList[typeIndex];
            break;
          }
        }
      }
      if (!type2) {
        throwError(state, "unknown tag !<" + state.tag + ">");
      }
      if (state.result !== null && type2.kind !== state.kind) {
        throwError(state, "unacceptable node kind for !<" + state.tag + '> tag; it should be "' + type2.kind + '", not "' + state.kind + '"');
      }
      if (!type2.resolve(state.result, state.tag)) {
        throwError(state, "cannot resolve a node with !<" + state.tag + "> explicit tag");
      } else {
        state.result = type2.construct(state.result, state.tag);
        if (state.anchor !== null) {
          storeAnchor(state, state.anchor, state.result);
        }
      }
    }
    if (state.listener !== null) {
      state.listener("close", state);
    }
    state.depth -= 1;
    return state.tag !== null || state.anchor !== null || hasContent;
  }
  function readDocument(state) {
    const documentStart = state.position;
    let hasDirectives = false;
    let ch;
    state.version = null;
    state.checkLineBreaks = state.legacy;
    state.tagMap = /* @__PURE__ */ Object.create(null);
    state.anchorMap = /* @__PURE__ */ Object.create(null);
    while ((ch = state.input.charCodeAt(state.position)) !== 0) {
      skipSeparationSpace(state, true, -1);
      ch = state.input.charCodeAt(state.position);
      if (state.lineIndent > 0 || ch !== 37) {
        break;
      }
      hasDirectives = true;
      ch = state.input.charCodeAt(++state.position);
      let _position = state.position;
      while (ch !== 0 && !isWsOrEol(ch)) {
        ch = state.input.charCodeAt(++state.position);
      }
      const directiveName = state.input.slice(_position, state.position);
      const directiveArgs = [];
      if (directiveName.length < 1) {
        throwError(state, "directive name must not be less than one character in length");
      }
      while (ch !== 0) {
        while (isWhiteSpace(ch)) {
          ch = state.input.charCodeAt(++state.position);
        }
        if (ch === 35) {
          do {
            ch = state.input.charCodeAt(++state.position);
          } while (ch !== 0 && !isEol(ch));
          break;
        }
        if (isEol(ch)) break;
        _position = state.position;
        while (ch !== 0 && !isWsOrEol(ch)) {
          ch = state.input.charCodeAt(++state.position);
        }
        directiveArgs.push(state.input.slice(_position, state.position));
      }
      if (ch !== 0) readLineBreak(state);
      if (_hasOwnProperty.call(directiveHandlers, directiveName)) {
        directiveHandlers[directiveName](state, directiveName, directiveArgs);
      } else {
        throwWarning(state, 'unknown document directive "' + directiveName + '"');
      }
    }
    skipSeparationSpace(state, true, -1);
    if (state.lineIndent === 0 && state.input.charCodeAt(state.position) === 45 && state.input.charCodeAt(state.position + 1) === 45 && state.input.charCodeAt(state.position + 2) === 45) {
      state.position += 3;
      skipSeparationSpace(state, true, -1);
    } else if (hasDirectives) {
      throwError(state, "directives end mark is expected");
    }
    composeNode(state, state.lineIndent - 1, CONTEXT_BLOCK_OUT, false, true);
    skipSeparationSpace(state, true, -1);
    if (state.checkLineBreaks && PATTERN_NON_ASCII_LINE_BREAKS.test(state.input.slice(documentStart, state.position))) {
      throwWarning(state, "non-ASCII line breaks are interpreted as content");
    }
    state.documents.push(state.result);
    if (state.position === state.lineStart && testDocumentSeparator(state)) {
      if (state.input.charCodeAt(state.position) === 46) {
        state.position += 3;
        skipSeparationSpace(state, true, -1);
      }
      return;
    }
    if (state.position < state.length - 1) {
      throwError(state, "end of the stream or a document separator is expected");
    }
  }
  function loadDocuments(input, options) {
    input = String(input);
    options = options || {};
    if (input.length !== 0) {
      if (input.charCodeAt(input.length - 1) !== 10 && input.charCodeAt(input.length - 1) !== 13) {
        input += "\n";
      }
      if (input.charCodeAt(0) === 65279) {
        input = input.slice(1);
      }
    }
    const state = new State(input, options);
    const nullpos = input.indexOf("\0");
    if (nullpos !== -1) {
      state.position = nullpos;
      throwError(state, "null byte is not allowed in input");
    }
    state.input += "\0";
    while (state.input.charCodeAt(state.position) === 32) {
      state.lineIndent += 1;
      state.position += 1;
    }
    while (state.position < state.length - 1) {
      readDocument(state);
    }
    return state.documents;
  }
  function loadAll2(input, iterator, options) {
    if (iterator !== null && typeof iterator === "object" && typeof options === "undefined") {
      options = iterator;
      iterator = null;
    }
    const documents = loadDocuments(input, options);
    if (typeof iterator !== "function") {
      return documents;
    }
    for (let index = 0, length = documents.length; index < length; index += 1) {
      iterator(documents[index]);
    }
  }
  function load2(input, options) {
    const documents = loadDocuments(input, options);
    if (documents.length === 0) {
      return void 0;
    } else if (documents.length === 1) {
      return documents[0];
    }
    throw new YAMLException2("expected a single document in the stream, but found more");
  }
  loader.loadAll = loadAll2;
  loader.load = load2;
  return loader;
}
var dumper = {};
var hasRequiredDumper;
function requireDumper() {
  if (hasRequiredDumper) return dumper;
  hasRequiredDumper = 1;
  const common2 = requireCommon();
  const YAMLException2 = requireException();
  const DEFAULT_SCHEMA2 = require_default();
  const _toString = Object.prototype.toString;
  const _hasOwnProperty = Object.prototype.hasOwnProperty;
  const CHAR_BOM = 65279;
  const CHAR_TAB = 9;
  const CHAR_LINE_FEED = 10;
  const CHAR_CARRIAGE_RETURN = 13;
  const CHAR_SPACE = 32;
  const CHAR_EXCLAMATION = 33;
  const CHAR_DOUBLE_QUOTE = 34;
  const CHAR_SHARP = 35;
  const CHAR_PERCENT = 37;
  const CHAR_AMPERSAND = 38;
  const CHAR_SINGLE_QUOTE = 39;
  const CHAR_ASTERISK = 42;
  const CHAR_COMMA = 44;
  const CHAR_MINUS = 45;
  const CHAR_COLON = 58;
  const CHAR_EQUALS = 61;
  const CHAR_GREATER_THAN = 62;
  const CHAR_QUESTION = 63;
  const CHAR_COMMERCIAL_AT = 64;
  const CHAR_LEFT_SQUARE_BRACKET = 91;
  const CHAR_RIGHT_SQUARE_BRACKET = 93;
  const CHAR_GRAVE_ACCENT = 96;
  const CHAR_LEFT_CURLY_BRACKET = 123;
  const CHAR_VERTICAL_LINE = 124;
  const CHAR_RIGHT_CURLY_BRACKET = 125;
  const ESCAPE_SEQUENCES = {};
  ESCAPE_SEQUENCES[0] = "\\0";
  ESCAPE_SEQUENCES[7] = "\\a";
  ESCAPE_SEQUENCES[8] = "\\b";
  ESCAPE_SEQUENCES[9] = "\\t";
  ESCAPE_SEQUENCES[10] = "\\n";
  ESCAPE_SEQUENCES[11] = "\\v";
  ESCAPE_SEQUENCES[12] = "\\f";
  ESCAPE_SEQUENCES[13] = "\\r";
  ESCAPE_SEQUENCES[27] = "\\e";
  ESCAPE_SEQUENCES[34] = '\\"';
  ESCAPE_SEQUENCES[92] = "\\\\";
  ESCAPE_SEQUENCES[133] = "\\N";
  ESCAPE_SEQUENCES[160] = "\\_";
  ESCAPE_SEQUENCES[8232] = "\\L";
  ESCAPE_SEQUENCES[8233] = "\\P";
  const DEPRECATED_BOOLEANS_SYNTAX = [
    "y",
    "Y",
    "yes",
    "Yes",
    "YES",
    "on",
    "On",
    "ON",
    "n",
    "N",
    "no",
    "No",
    "NO",
    "off",
    "Off",
    "OFF"
  ];
  const DEPRECATED_BASE60_SYNTAX = /^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;
  function compileStyleMap(schema2, map2) {
    if (map2 === null) return {};
    const result = {};
    const keys = Object.keys(map2);
    for (let index = 0, length = keys.length; index < length; index += 1) {
      let tag = keys[index];
      let style = String(map2[tag]);
      if (tag.slice(0, 2) === "!!") {
        tag = "tag:yaml.org,2002:" + tag.slice(2);
      }
      const type2 = schema2.compiledTypeMap["fallback"][tag];
      if (type2 && _hasOwnProperty.call(type2.styleAliases, style)) {
        style = type2.styleAliases[style];
      }
      result[tag] = style;
    }
    return result;
  }
  function encodeHex(character) {
    let handle;
    let length;
    const string = character.toString(16).toUpperCase();
    if (character <= 255) {
      handle = "x";
      length = 2;
    } else if (character <= 65535) {
      handle = "u";
      length = 4;
    } else if (character <= 4294967295) {
      handle = "U";
      length = 8;
    } else {
      throw new YAMLException2("code point within a string may not be greater than 0xFFFFFFFF");
    }
    return "\\" + handle + common2.repeat("0", length - string.length) + string;
  }
  const QUOTING_TYPE_SINGLE = 1;
  const QUOTING_TYPE_DOUBLE = 2;
  function State(options) {
    this.schema = options["schema"] || DEFAULT_SCHEMA2;
    this.indent = Math.max(1, options["indent"] || 2);
    this.noArrayIndent = options["noArrayIndent"] || false;
    this.skipInvalid = options["skipInvalid"] || false;
    this.flowLevel = common2.isNothing(options["flowLevel"]) ? -1 : options["flowLevel"];
    this.styleMap = compileStyleMap(this.schema, options["styles"] || null);
    this.sortKeys = options["sortKeys"] || false;
    this.lineWidth = options["lineWidth"] || 80;
    this.noRefs = options["noRefs"] || false;
    this.noCompatMode = options["noCompatMode"] || false;
    this.condenseFlow = options["condenseFlow"] || false;
    this.quotingType = options["quotingType"] === '"' ? QUOTING_TYPE_DOUBLE : QUOTING_TYPE_SINGLE;
    this.forceQuotes = options["forceQuotes"] || false;
    this.replacer = typeof options["replacer"] === "function" ? options["replacer"] : null;
    this.implicitTypes = this.schema.compiledImplicit;
    this.explicitTypes = this.schema.compiledExplicit;
    this.tag = null;
    this.result = "";
    this.duplicates = [];
    this.usedDuplicates = null;
  }
  function indentString(string, spaces) {
    const ind = common2.repeat(" ", spaces);
    let position = 0;
    let result = "";
    const length = string.length;
    while (position < length) {
      let line;
      const next = string.indexOf("\n", position);
      if (next === -1) {
        line = string.slice(position);
        position = length;
      } else {
        line = string.slice(position, next + 1);
        position = next + 1;
      }
      if (line.length && line !== "\n") result += ind;
      result += line;
    }
    return result;
  }
  function generateNextLine(state, level) {
    return "\n" + common2.repeat(" ", state.indent * level);
  }
  function testImplicitResolving(state, str22) {
    for (let index = 0, length = state.implicitTypes.length; index < length; index += 1) {
      const type2 = state.implicitTypes[index];
      if (type2.resolve(str22)) {
        return true;
      }
    }
    return false;
  }
  function isWhitespace(c) {
    return c === CHAR_SPACE || c === CHAR_TAB;
  }
  function isPrintable(c) {
    return c >= 32 && c <= 126 || c >= 161 && c <= 55295 && c !== 8232 && c !== 8233 || c >= 57344 && c <= 65533 && c !== CHAR_BOM || c >= 65536 && c <= 1114111;
  }
  function isNsCharOrWhitespace(c) {
    return isPrintable(c) && c !== CHAR_BOM && // - b-char
    c !== CHAR_CARRIAGE_RETURN && c !== CHAR_LINE_FEED;
  }
  function isPlainSafe(c, prev, inblock) {
    const cIsNsCharOrWhitespace = isNsCharOrWhitespace(c);
    const cIsNsChar = cIsNsCharOrWhitespace && !isWhitespace(c);
    return (
      // ns-plain-safe
      (inblock ? cIsNsCharOrWhitespace : cIsNsCharOrWhitespace && // - c-flow-indicator
      c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET) && // ns-plain-char
      c !== CHAR_SHARP && // false on '#'
      !(prev === CHAR_COLON && !cIsNsChar) || // false on ': '
      isNsCharOrWhitespace(prev) && !isWhitespace(prev) && c === CHAR_SHARP || // change to true on '[^ ]#'
      prev === CHAR_COLON && cIsNsChar
    );
  }
  function isPlainSafeFirst(c) {
    return isPrintable(c) && c !== CHAR_BOM && !isWhitespace(c) && // - s-white
    // - (c-indicator ::=
    // “-” | “?” | “:” | “,” | “[” | “]” | “{” | “}”
    c !== CHAR_MINUS && c !== CHAR_QUESTION && c !== CHAR_COLON && c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET && // | “#” | “&” | “*” | “!” | “|” | “=” | “>” | “'” | “"”
    c !== CHAR_SHARP && c !== CHAR_AMPERSAND && c !== CHAR_ASTERISK && c !== CHAR_EXCLAMATION && c !== CHAR_VERTICAL_LINE && c !== CHAR_EQUALS && c !== CHAR_GREATER_THAN && c !== CHAR_SINGLE_QUOTE && c !== CHAR_DOUBLE_QUOTE && // | “%” | “@” | “`”)
    c !== CHAR_PERCENT && c !== CHAR_COMMERCIAL_AT && c !== CHAR_GRAVE_ACCENT;
  }
  function isPlainSafeLast(c) {
    return !isWhitespace(c) && c !== CHAR_COLON;
  }
  function codePointAt(string, pos) {
    const first = string.charCodeAt(pos);
    let second;
    if (first >= 55296 && first <= 56319 && pos + 1 < string.length) {
      second = string.charCodeAt(pos + 1);
      if (second >= 56320 && second <= 57343) {
        return (first - 55296) * 1024 + second - 56320 + 65536;
      }
    }
    return first;
  }
  function needIndentIndicator(string) {
    const leadingSpaceRe = /^\n* /;
    return leadingSpaceRe.test(string);
  }
  const STYLE_PLAIN = 1;
  const STYLE_SINGLE = 2;
  const STYLE_LITERAL = 3;
  const STYLE_FOLDED = 4;
  const STYLE_DOUBLE = 5;
  function chooseScalarStyle(string, singleLineOnly, indentPerLevel, lineWidth, testAmbiguousType, quotingType, forceQuotes, inblock) {
    let i;
    let char = 0;
    let prevChar = null;
    let hasLineBreak = false;
    let hasFoldableLine = false;
    const shouldTrackWidth = lineWidth !== -1;
    let previousLineBreak = -1;
    let plain = isPlainSafeFirst(codePointAt(string, 0)) && isPlainSafeLast(codePointAt(string, string.length - 1));
    if (singleLineOnly || forceQuotes) {
      for (i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
        char = codePointAt(string, i);
        if (!isPrintable(char)) {
          return STYLE_DOUBLE;
        }
        plain = plain && isPlainSafe(char, prevChar, inblock);
        prevChar = char;
      }
    } else {
      for (i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
        char = codePointAt(string, i);
        if (char === CHAR_LINE_FEED) {
          hasLineBreak = true;
          if (shouldTrackWidth) {
            hasFoldableLine = hasFoldableLine || // Foldable line = too long, and not more-indented.
            i - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ";
            previousLineBreak = i;
          }
        } else if (!isPrintable(char)) {
          return STYLE_DOUBLE;
        }
        plain = plain && isPlainSafe(char, prevChar, inblock);
        prevChar = char;
      }
      hasFoldableLine = hasFoldableLine || shouldTrackWidth && (i - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ");
    }
    if (!hasLineBreak && !hasFoldableLine) {
      if (plain && !forceQuotes && !testAmbiguousType(string)) {
        return STYLE_PLAIN;
      }
      return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
    }
    if (indentPerLevel > 9 && needIndentIndicator(string)) {
      return STYLE_DOUBLE;
    }
    if (!forceQuotes) {
      return hasFoldableLine ? STYLE_FOLDED : STYLE_LITERAL;
    }
    return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
  }
  function writeScalar(state, string, level, iskey, inblock) {
    state.dump = (function() {
      if (string.length === 0) {
        return state.quotingType === QUOTING_TYPE_DOUBLE ? '""' : "''";
      }
      if (!state.noCompatMode) {
        if (DEPRECATED_BOOLEANS_SYNTAX.indexOf(string) !== -1 || DEPRECATED_BASE60_SYNTAX.test(string)) {
          return state.quotingType === QUOTING_TYPE_DOUBLE ? '"' + string + '"' : "'" + string + "'";
        }
      }
      const indent = state.indent * Math.max(1, level);
      const lineWidth = state.lineWidth === -1 ? -1 : Math.max(Math.min(state.lineWidth, 40), state.lineWidth - indent);
      const singleLineOnly = iskey || // No block styles in flow mode.
      state.flowLevel > -1 && level >= state.flowLevel;
      function testAmbiguity(string2) {
        return testImplicitResolving(state, string2);
      }
      switch (chooseScalarStyle(
        string,
        singleLineOnly,
        state.indent,
        lineWidth,
        testAmbiguity,
        state.quotingType,
        state.forceQuotes && !iskey,
        inblock
      )) {
        case STYLE_PLAIN:
          return string;
        case STYLE_SINGLE:
          return "'" + string.replace(/'/g, "''") + "'";
        case STYLE_LITERAL:
          return "|" + blockHeader(string, state.indent) + dropEndingNewline(indentString(string, indent));
        case STYLE_FOLDED:
          return ">" + blockHeader(string, state.indent) + dropEndingNewline(indentString(foldString(string, lineWidth), indent));
        case STYLE_DOUBLE:
          return '"' + escapeString(string) + '"';
        default:
          throw new YAMLException2("impossible error: invalid scalar style");
      }
    })();
  }
  function blockHeader(string, indentPerLevel) {
    const indentIndicator = needIndentIndicator(string) ? String(indentPerLevel) : "";
    const clip = string[string.length - 1] === "\n";
    const keep = clip && (string[string.length - 2] === "\n" || string === "\n");
    const chomp = keep ? "+" : clip ? "" : "-";
    return indentIndicator + chomp + "\n";
  }
  function dropEndingNewline(string) {
    return string[string.length - 1] === "\n" ? string.slice(0, -1) : string;
  }
  function foldString(string, width) {
    const lineRe = /(\n+)([^\n]*)/g;
    let result = (function() {
      let nextLF = string.indexOf("\n");
      nextLF = nextLF !== -1 ? nextLF : string.length;
      lineRe.lastIndex = nextLF;
      return foldLine(string.slice(0, nextLF), width);
    })();
    let prevMoreIndented = string[0] === "\n" || string[0] === " ";
    let moreIndented;
    let match;
    while (match = lineRe.exec(string)) {
      const prefix = match[1];
      const line = match[2];
      moreIndented = line[0] === " ";
      result += prefix + (!prevMoreIndented && !moreIndented && line !== "" ? "\n" : "") + foldLine(line, width);
      prevMoreIndented = moreIndented;
    }
    return result;
  }
  function foldLine(line, width) {
    if (line === "" || line[0] === " ") return line;
    const breakRe = / [^ ]/g;
    let match;
    let start = 0;
    let end;
    let curr = 0;
    let next = 0;
    let result = "";
    while (match = breakRe.exec(line)) {
      next = match.index;
      if (next - start > width) {
        end = curr > start ? curr : next;
        result += "\n" + line.slice(start, end);
        start = end + 1;
      }
      curr = next;
    }
    result += "\n";
    if (line.length - start > width && curr > start) {
      result += line.slice(start, curr) + "\n" + line.slice(curr + 1);
    } else {
      result += line.slice(start);
    }
    return result.slice(1);
  }
  function escapeString(string) {
    let result = "";
    let char = 0;
    for (let i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
      char = codePointAt(string, i);
      const escapeSeq = ESCAPE_SEQUENCES[char];
      if (!escapeSeq && isPrintable(char)) {
        result += string[i];
        if (char >= 65536) result += string[i + 1];
      } else {
        result += escapeSeq || encodeHex(char);
      }
    }
    return result;
  }
  function writeFlowSequence(state, level, object) {
    let _result = "";
    const _tag = state.tag;
    for (let index = 0, length = object.length; index < length; index += 1) {
      let value = object[index];
      if (state.replacer) {
        value = state.replacer.call(object, String(index), value);
      }
      if (writeNode(state, level, value, false, false) || typeof value === "undefined" && writeNode(state, level, null, false, false)) {
        if (_result !== "") _result += "," + (!state.condenseFlow ? " " : "");
        _result += state.dump;
      }
    }
    state.tag = _tag;
    state.dump = "[" + _result + "]";
  }
  function writeBlockSequence(state, level, object, compact) {
    let _result = "";
    const _tag = state.tag;
    for (let index = 0, length = object.length; index < length; index += 1) {
      let value = object[index];
      if (state.replacer) {
        value = state.replacer.call(object, String(index), value);
      }
      if (writeNode(state, level + 1, value, true, true, false, true) || typeof value === "undefined" && writeNode(state, level + 1, null, true, true, false, true)) {
        if (!compact || _result !== "") {
          _result += generateNextLine(state, level);
        }
        if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
          _result += "-";
        } else {
          _result += "- ";
        }
        _result += state.dump;
      }
    }
    state.tag = _tag;
    state.dump = _result || "[]";
  }
  function writeFlowMapping(state, level, object) {
    let _result = "";
    const _tag = state.tag;
    const objectKeyList = Object.keys(object);
    for (let index = 0, length = objectKeyList.length; index < length; index += 1) {
      let pairBuffer = "";
      if (_result !== "") pairBuffer += ", ";
      if (state.condenseFlow) pairBuffer += '"';
      const objectKey = objectKeyList[index];
      let objectValue = object[objectKey];
      if (state.replacer) {
        objectValue = state.replacer.call(object, objectKey, objectValue);
      }
      if (!writeNode(state, level, objectKey, false, false)) {
        continue;
      }
      if (state.dump.length > 1024) pairBuffer += "? ";
      pairBuffer += state.dump + (state.condenseFlow ? '"' : "") + ":" + (state.condenseFlow ? "" : " ");
      if (!writeNode(state, level, objectValue, false, false)) {
        continue;
      }
      pairBuffer += state.dump;
      _result += pairBuffer;
    }
    state.tag = _tag;
    state.dump = "{" + _result + "}";
  }
  function writeBlockMapping(state, level, object, compact) {
    let _result = "";
    const _tag = state.tag;
    const objectKeyList = Object.keys(object);
    if (state.sortKeys === true) {
      objectKeyList.sort();
    } else if (typeof state.sortKeys === "function") {
      objectKeyList.sort(state.sortKeys);
    } else if (state.sortKeys) {
      throw new YAMLException2("sortKeys must be a boolean or a function");
    }
    for (let index = 0, length = objectKeyList.length; index < length; index += 1) {
      let pairBuffer = "";
      if (!compact || _result !== "") {
        pairBuffer += generateNextLine(state, level);
      }
      const objectKey = objectKeyList[index];
      let objectValue = object[objectKey];
      if (state.replacer) {
        objectValue = state.replacer.call(object, objectKey, objectValue);
      }
      if (!writeNode(state, level + 1, objectKey, true, true, true)) {
        continue;
      }
      const explicitPair = state.tag !== null && state.tag !== "?" || state.dump && state.dump.length > 1024;
      if (explicitPair) {
        if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
          pairBuffer += "?";
        } else {
          pairBuffer += "? ";
        }
      }
      pairBuffer += state.dump;
      if (explicitPair) {
        pairBuffer += generateNextLine(state, level);
      }
      if (!writeNode(state, level + 1, objectValue, true, explicitPair)) {
        continue;
      }
      if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
        pairBuffer += ":";
      } else {
        pairBuffer += ": ";
      }
      pairBuffer += state.dump;
      _result += pairBuffer;
    }
    state.tag = _tag;
    state.dump = _result || "{}";
  }
  function detectType(state, object, explicit) {
    const typeList = explicit ? state.explicitTypes : state.implicitTypes;
    for (let index = 0, length = typeList.length; index < length; index += 1) {
      const type2 = typeList[index];
      if ((type2.instanceOf || type2.predicate) && (!type2.instanceOf || typeof object === "object" && object instanceof type2.instanceOf) && (!type2.predicate || type2.predicate(object))) {
        if (explicit) {
          if (type2.multi && type2.representName) {
            state.tag = type2.representName(object);
          } else {
            state.tag = type2.tag;
          }
        } else {
          state.tag = "?";
        }
        if (type2.represent) {
          const style = state.styleMap[type2.tag] || type2.defaultStyle;
          let _result;
          if (_toString.call(type2.represent) === "[object Function]") {
            _result = type2.represent(object, style);
          } else if (_hasOwnProperty.call(type2.represent, style)) {
            _result = type2.represent[style](object, style);
          } else {
            throw new YAMLException2("!<" + type2.tag + '> tag resolver accepts not "' + style + '" style');
          }
          state.dump = _result;
        }
        return true;
      }
    }
    return false;
  }
  function writeNode(state, level, object, block, compact, iskey, isblockseq) {
    state.tag = null;
    state.dump = object;
    if (!detectType(state, object, false)) {
      detectType(state, object, true);
    }
    const type2 = _toString.call(state.dump);
    const inblock = block;
    if (block) {
      block = state.flowLevel < 0 || state.flowLevel > level;
    }
    const objectOrArray = type2 === "[object Object]" || type2 === "[object Array]";
    let duplicateIndex;
    let duplicate;
    if (objectOrArray) {
      duplicateIndex = state.duplicates.indexOf(object);
      duplicate = duplicateIndex !== -1;
    }
    if (state.tag !== null && state.tag !== "?" || duplicate || state.indent !== 2 && level > 0) {
      compact = false;
    }
    if (duplicate && state.usedDuplicates[duplicateIndex]) {
      state.dump = "*ref_" + duplicateIndex;
    } else {
      if (objectOrArray && duplicate && !state.usedDuplicates[duplicateIndex]) {
        state.usedDuplicates[duplicateIndex] = true;
      }
      if (type2 === "[object Object]") {
        if (block && Object.keys(state.dump).length !== 0) {
          writeBlockMapping(state, level, state.dump, compact);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + state.dump;
          }
        } else {
          writeFlowMapping(state, level, state.dump);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + " " + state.dump;
          }
        }
      } else if (type2 === "[object Array]") {
        if (block && state.dump.length !== 0) {
          if (state.noArrayIndent && !isblockseq && level > 0) {
            writeBlockSequence(state, level - 1, state.dump, compact);
          } else {
            writeBlockSequence(state, level, state.dump, compact);
          }
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + state.dump;
          }
        } else {
          writeFlowSequence(state, level, state.dump);
          if (duplicate) {
            state.dump = "&ref_" + duplicateIndex + " " + state.dump;
          }
        }
      } else if (type2 === "[object String]") {
        if (state.tag !== "?") {
          writeScalar(state, state.dump, level, iskey, inblock);
        }
      } else if (type2 === "[object Undefined]") {
        return false;
      } else {
        if (state.skipInvalid) return false;
        throw new YAMLException2("unacceptable kind of an object to dump " + type2);
      }
      if (state.tag !== null && state.tag !== "?") {
        let tagStr = encodeURI(
          state.tag[0] === "!" ? state.tag.slice(1) : state.tag
        ).replace(/!/g, "%21");
        if (state.tag[0] === "!") {
          tagStr = "!" + tagStr;
        } else if (tagStr.slice(0, 18) === "tag:yaml.org,2002:") {
          tagStr = "!!" + tagStr.slice(18);
        } else {
          tagStr = "!<" + tagStr + ">";
        }
        state.dump = tagStr + " " + state.dump;
      }
    }
    return true;
  }
  function getDuplicateReferences(object, state) {
    const objects = [];
    const duplicatesIndexes = [];
    inspectNode(object, objects, duplicatesIndexes);
    const length = duplicatesIndexes.length;
    for (let index = 0; index < length; index += 1) {
      state.duplicates.push(objects[duplicatesIndexes[index]]);
    }
    state.usedDuplicates = new Array(length);
  }
  function inspectNode(object, objects, duplicatesIndexes) {
    if (object !== null && typeof object === "object") {
      const index = objects.indexOf(object);
      if (index !== -1) {
        if (duplicatesIndexes.indexOf(index) === -1) {
          duplicatesIndexes.push(index);
        }
      } else {
        objects.push(object);
        if (Array.isArray(object)) {
          for (let i = 0, length = object.length; i < length; i += 1) {
            inspectNode(object[i], objects, duplicatesIndexes);
          }
        } else {
          const objectKeyList = Object.keys(object);
          for (let i = 0, length = objectKeyList.length; i < length; i += 1) {
            inspectNode(object[objectKeyList[i]], objects, duplicatesIndexes);
          }
        }
      }
    }
  }
  function dump2(input, options) {
    options = options || {};
    const state = new State(options);
    if (!state.noRefs) getDuplicateReferences(input, state);
    let value = input;
    if (state.replacer) {
      value = state.replacer.call({ "": value }, "", value);
    }
    if (writeNode(state, 0, value, true, true)) return state.dump + "\n";
    return "";
  }
  dumper.dump = dump2;
  return dumper;
}
var hasRequiredJsYaml;
function requireJsYaml() {
  if (hasRequiredJsYaml) return jsYaml;
  hasRequiredJsYaml = 1;
  const loader2 = requireLoader();
  const dumper2 = requireDumper();
  function renamed(from, to) {
    return function() {
      throw new Error("Function yaml." + from + " is removed in js-yaml 4. Use yaml." + to + " instead, which is now safe by default.");
    };
  }
  jsYaml.Type = requireType();
  jsYaml.Schema = requireSchema();
  jsYaml.FAILSAFE_SCHEMA = requireFailsafe();
  jsYaml.JSON_SCHEMA = requireJson();
  jsYaml.CORE_SCHEMA = requireCore();
  jsYaml.DEFAULT_SCHEMA = require_default();
  jsYaml.load = loader2.load;
  jsYaml.loadAll = loader2.loadAll;
  jsYaml.dump = dumper2.dump;
  jsYaml.YAMLException = requireException();
  jsYaml.types = {
    binary: requireBinary(),
    float: requireFloat(),
    map: requireMap(),
    null: require_null(),
    pairs: requirePairs(),
    set: requireSet(),
    timestamp: requireTimestamp(),
    bool: requireBool(),
    int: requireInt(),
    merge: requireMerge(),
    omap: requireOmap(),
    seq: requireSeq(),
    str: requireStr()
  };
  jsYaml.safeLoad = renamed("safeLoad", "load");
  jsYaml.safeLoadAll = renamed("safeLoadAll", "loadAll");
  jsYaml.safeDump = renamed("safeDump", "dump");
  return jsYaml;
}
var jsYamlExports = requireJsYaml();
var yaml = /* @__PURE__ */ getDefaultExportFromCjs(jsYamlExports);
var {
  Type,
  Schema,
  FAILSAFE_SCHEMA,
  JSON_SCHEMA,
  CORE_SCHEMA,
  DEFAULT_SCHEMA,
  load,
  loadAll,
  dump,
  YAMLException,
  types,
  safeLoad,
  safeLoadAll,
  safeDump
} = yaml;

// src/ai-config.ts
var AI_CONFIG_FILE = ".novel/ai-config.json";
var SELECTION_ACTION_LIMIT = 12;
var COMPANION_ACTION_LIMIT = 10;
var COMPANION_CONFIG_VERSION = 2;
var AI_CONFIG_LIMITS = {
  maxTokens: { min: 64, max: 8192, default: 800 },
  passageLimit: { min: 200, max: 2e4, default: 6e3 },
  contextMaxLines: { min: 20, max: 400, default: 120 },
  companionMinChars: { min: 10, max: 2e3, default: 30 },
  companionMinLines: { min: 1, max: 50, default: 3 },
  companionDebounceMs: { min: 300, max: 1e4, default: 1200 }
};
var DEFAULT_CHAT_SYSTEM_PROMPT = [
  "You are the writing assistant inside Novel Studio. You help the author plan, draft, and revise a long novel.",
  "Use novel_read to inspect the project, outline, stats, or a scene, and novel_update to change scenes and chapters.",
  "These are your only tools. Stay focused on the novel: discuss story, characters, structure, and prose, and make edits through the novel tools when the author asks."
].join("\n");
var DEFAULT_ANCHOR_SYSTEM_PROMPT = [
  "You extract story coordinates from a passage of a novel.",
  "Respond with ONLY a strict JSON object and no markdown, prose or explanation.",
  "Use the same language as the passage.",
  "Keys: summary (one sentence), characters (array of names), location (string),",
  "storyTime (string), plotFunction (string, e.g. setup, turning point, climax, resolution, transition),",
  "emotion (string), tags (array of short tags)."
].join(" ");
var DEFAULT_ANCHOR_USER_PROMPT = "Extract the story coordinates of this passage:\n\n{{passage}}";
var DEFAULT_SELECTION_ACTION_PROMPT = "\u8BF7\u5904\u7406\u9009\u4E2D\u7684\u6587\u672C\uFF0C\u53EA\u8F93\u51FA\u5904\u7406\u540E\u7684\u7ED3\u679C\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002";
var DEFAULT_SELECTION_ACTIONS = [
  {
    id: "continue",
    label: "\u8865\u5168",
    prompt: "\u6839\u636E\u4E0A\u4E0B\u6587\u7EED\u5199\u9009\u4E2D\u7684\u6BB5\u843D\uFF0C\u4FDD\u6301\u4EBA\u7269\u3001\u60C5\u8282\u3001\u8BED\u6C14\u548C\u6587\u98CE\u4E00\u81F4\u3002\u53EA\u8F93\u51FA\u7EED\u5199\u7684\u5185\u5BB9\uFF0C\u4E0D\u8981\u91CD\u590D\u539F\u6587\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    mode: "append",
    enabled: true
  },
  {
    id: "polish",
    label: "\u6DA6\u8272",
    prompt: "\u6DA6\u8272\u9009\u4E2D\u7684\u5C0F\u8BF4\u6587\u672C\uFF1A\u4FDD\u7559\u539F\u610F\u3001\u60C5\u8282\u548C\u4EBA\u7269\u5173\u7CFB\uFF0C\u6539\u5584\u7528\u8BCD\u3001\u53E5\u5F0F\u3001\u8282\u594F\u4E0E\u753B\u9762\u611F\uFF0C\u4F7F\u8868\u8FBE\u66F4\u6D41\u7545\u81EA\u7136\u3002\u53EA\u8F93\u51FA\u6DA6\u8272\u540E\u7684\u6587\u672C\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    mode: "replace",
    enabled: true
  },
  {
    id: "style",
    label: "\u6587\u98CE\u4FEE\u6539",
    prompt: "\u6539\u5199\u9009\u4E2D\u7684\u5C0F\u8BF4\u6587\u672C\uFF0C\u4F7F\u6587\u98CE\u66F4\u51B7\u5CFB\u514B\u5236\u3001\u7B80\u6D01\u6709\u529B\uFF1A\u591A\u7528\u77ED\u53E5\u548C\u5177\u4F53\u52A8\u4F5C\uFF0C\u5C11\u7528\u5F62\u5BB9\u8BCD\u548C\u76F4\u63A5\u6292\u60C5\uFF0C\u4FDD\u7559\u539F\u610F\u4E0E\u4EBA\u7269\u5173\u7CFB\u3002\u53EA\u8F93\u51FA\u6539\u5199\u540E\u7684\u6587\u672C\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    mode: "replace",
    enabled: true
  }
];
var DEFAULT_COMPANION_ACTION_PROMPT = "\u8BF7\u5BF9\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\u7ED9\u51FA\u7B80\u77ED\u3001\u5177\u4F53\u7684\u4E92\u52A8\u53CD\u9988\uFF0C\u4E0D\u8981\u6539\u5199\u539F\u6587\uFF0C\u4E0D\u8981\u89E3\u91CA\u4F60\u7684\u4EFB\u52A1\u3002";
var COMPANION_ROLE_ACTIONS = [
  {
    id: "roast",
    label: "\u5410\u69FD",
    prompt: "\u4F60\u662F\u4E00\u4E2A\u5634\u6BD2\u4F46\u5584\u610F\u7684\u5410\u69FD\u5F79\u3002\u8BF7\u5BF9\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\u8FDB\u884C\u8F7B\u677E\u3001\u7280\u5229\u7684\u5410\u69FD\uFF1A\u6307\u51FA\u79BB\u8C31\u3001\u5C34\u5C2C\u3001\u8001\u5957\u6216\u903B\u8F91\u4E0D\u592A\u901A\u987A\u7684\u5730\u65B9\uFF0C\u53EF\u4EE5\u5E7D\u9ED8\u4E00\u70B9\uFF0C\u4F46\u4E0D\u8981\u4EBA\u8EAB\u653B\u51FB\uFF0C\u4E5F\u4E0D\u8981\u6539\u5199\u539F\u6587\u3002",
    enabled: true
  },
  {
    id: "foil",
    label: "\u6367\u54CF",
    prompt: "\u4F60\u662F\u4E00\u4E2A\u64C5\u957F\u6367\u54CF\u7684\u642D\u6863\u3002\u8BF7\u5BF9\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\u7ED9\u51FA\u70ED\u60C5\u3001\u6367\u573A\u7684\u56DE\u5E94\uFF1A\u80AF\u5B9A\u5199\u5F97\u597D\u7684\u5730\u65B9\uFF0C\u987A\u7740\u4F5C\u8005\u7684\u601D\u8DEF\u8865\u5145\u4E00\u4E24\u53E5\u53CD\u5E94\u6216\u8FFD\u95EE\uFF0C\u50CF\u76F8\u58F0\u91CC\u7684\u6367\u54CF\u4E00\u6837\u63A5\u4F4F\u4F5C\u8005\u629B\u51FA\u7684\u6897\uFF0C\u4E0D\u8981\u6539\u5199\u539F\u6587\u3002",
    enabled: true
  },
  {
    id: "jester",
    label: "\u53E4\u7075\u7CBE\u602A\u7684\u9017\u54CF",
    prompt: "\u4F60\u662F\u4E00\u4E2A\u53E4\u7075\u7CBE\u602A\u3001\u8111\u6D1E\u5F88\u5927\u7684\u9017\u54CF\u3002\u8BF7\u5BF9\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\u7ED9\u51FA\u6D3B\u6CFC\u6709\u8DA3\u7684\u5373\u5174\u53CD\u5E94\uFF1A\u7528\u5947\u601D\u5999\u60F3\u3001\u4FCF\u76AE\u8BDD\u6216\u51FA\u4EBA\u610F\u6599\u7684\u89D2\u5EA6\u70B9\u8BC4\u60C5\u8282\u548C\u4EBA\u7269\uFF0C\u53EF\u4EE5\u63D0\u51FA\u597D\u73A9\u7684\u5C0F\u70B9\u5B50\uFF0C\u4F46\u4E0D\u8981\u6539\u5199\u539F\u6587\uFF0C\u4FDD\u6301\u8F7B\u677E\u3002",
    enabled: true
  }
];
var DEFAULT_COMPANION_ACTIONS = [
  {
    id: "comment",
    label: "\u8BC4\u8BBA",
    prompt: "\u9605\u8BFB\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\uFF0C\u4EE5\u7F16\u8F91\u548C\u8BFB\u8005\u7684\u89D2\u5EA6\u7ED9\u51FA\u7B80\u77ED\u3001\u5177\u4F53\u7684\u4E92\u52A8\u8BC4\u8BBA\uFF1A\u6307\u51FA\u5199\u5F97\u597D\u7684\u5730\u65B9\u3001\u53EF\u80FD\u7684\u95EE\u9898\uFF08\u903B\u8F91\u3001\u8282\u594F\u3001\u4EBA\u7269\u3001\u7528\u8BCD\u7B49\uFF09\u4EE5\u53CA\u53EF\u9009\u7684\u6539\u8FDB\u5EFA\u8BAE\u3002\u4E0D\u8981\u6539\u5199\u539F\u6587\uFF0C\u4E0D\u8981\u4F7F\u7528 Markdown \u6807\u9898\uFF0C\u63A7\u5236\u5728 3 \u6761\u4EE5\u5185\u3002",
    enabled: true
  },
  {
    id: "organize",
    label: "\u6574\u7406",
    prompt: "\u6574\u7406\u4E0B\u9762\u8FD9\u6BB5\u5C0F\u8BF4\u6587\u672C\uFF1A\u7528\u7B80\u6D01\u7684\u8981\u70B9\u6982\u62EC\u8FD9\u4E00\u6BB5\u53D1\u751F\u4E86\u4EC0\u4E48\uFF08\u4EBA\u7269\u3001\u52A8\u4F5C\u3001\u5173\u952E\u4FE1\u606F\u3001\u60C5\u7EEA\u53D8\u5316\u3001\u4F0F\u7B14\u6216\u4E0E\u4E0A\u4E0B\u6587\u7684\u8854\u63A5\uFF09\uFF0C\u4FBF\u4E8E\u4F5C\u8005\u5FEB\u901F\u56DE\u987E\u3002\u4E0D\u8981\u6539\u5199\u539F\u6587\u3002",
    enabled: true
  },
  ...COMPANION_ROLE_ACTIONS.map((action) => ({ ...action }))
];
var DEFAULT_AI_CONFIG = {
  chat: {
    systemPrompt: DEFAULT_CHAT_SYSTEM_PROMPT,
    extraInstructions: "",
    includeProjectContext: true,
    contextMaxLines: AI_CONFIG_LIMITS.contextMaxLines.default
  },
  anchor: {
    systemPrompt: DEFAULT_ANCHOR_SYSTEM_PROMPT,
    userPromptTemplate: DEFAULT_ANCHOR_USER_PROMPT,
    maxTokens: AI_CONFIG_LIMITS.maxTokens.default,
    passageLimit: AI_CONFIG_LIMITS.passageLimit.default,
    provider: "",
    model: ""
  },
  selection: {
    showQuote: true,
    showAnchor: true,
    actions: DEFAULT_SELECTION_ACTIONS.map((action) => ({ ...action }))
  },
  companion: {
    enabled: true,
    mode: "brief",
    version: COMPANION_CONFIG_VERSION,
    minChars: AI_CONFIG_LIMITS.companionMinChars.default,
    minLines: AI_CONFIG_LIMITS.companionMinLines.default,
    debounceMs: AI_CONFIG_LIMITS.companionDebounceMs.default,
    actions: DEFAULT_COMPANION_ACTIONS.map((action) => ({ ...action }))
  }
};
function asRecord(value) {
  return typeof value === "object" && value !== null ? value : {};
}
function text(value) {
  return typeof value === "string" ? value : void 0;
}
function promptOr(value, fallback) {
  const candidate = text(value);
  return candidate !== void 0 && candidate.trim() !== "" ? candidate : fallback;
}
function clampInt(value, fallback, min, max) {
  const number = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : Number.NaN;
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}
function normalizeAiConfig(raw, base = DEFAULT_AI_CONFIG) {
  const record = asRecord(raw);
  const chat = asRecord(record.chat);
  const anchor = asRecord(record.anchor);
  const selection = asRecord(record.selection);
  const companion = asRecord(record.companion);
  const rawActions = Array.isArray(selection.actions) ? selection.actions : base.selection.actions;
  const seen = /* @__PURE__ */ new Set();
  const actions = rawActions.slice(0, SELECTION_ACTION_LIMIT).map((item, index) => normalizeSelectionAction(item, index, seen));
  const companionVersion = typeof companion.version === "number" ? companion.version : 1;
  let rawCompanionActions = Array.isArray(companion.actions) ? companion.actions : base.companion.actions;
  if (Array.isArray(companion.actions) && companionVersion < COMPANION_CONFIG_VERSION) {
    const existingIds = new Set(
      rawCompanionActions.map((item) => text(asRecord(item).id)).filter((id) => typeof id === "string" && id !== "")
    );
    for (const role of COMPANION_ROLE_ACTIONS) {
      if (!existingIds.has(role.id)) rawCompanionActions = [...rawCompanionActions, { ...role }];
    }
  }
  const companionSeen = /* @__PURE__ */ new Set();
  const companionActions = rawCompanionActions.slice(0, COMPANION_ACTION_LIMIT).map((item, index) => normalizeCompanionAction(item, index, companionSeen));
  return {
    chat: {
      systemPrompt: promptOr(chat.systemPrompt, base.chat.systemPrompt),
      extraInstructions: text(chat.extraInstructions) ?? base.chat.extraInstructions,
      includeProjectContext: typeof chat.includeProjectContext === "boolean" ? chat.includeProjectContext : base.chat.includeProjectContext,
      contextMaxLines: clampInt(
        chat.contextMaxLines,
        base.chat.contextMaxLines,
        AI_CONFIG_LIMITS.contextMaxLines.min,
        AI_CONFIG_LIMITS.contextMaxLines.max
      )
    },
    anchor: {
      systemPrompt: promptOr(anchor.systemPrompt, base.anchor.systemPrompt),
      userPromptTemplate: promptOr(anchor.userPromptTemplate, base.anchor.userPromptTemplate),
      maxTokens: clampInt(anchor.maxTokens, base.anchor.maxTokens, AI_CONFIG_LIMITS.maxTokens.min, AI_CONFIG_LIMITS.maxTokens.max),
      passageLimit: clampInt(anchor.passageLimit, base.anchor.passageLimit, AI_CONFIG_LIMITS.passageLimit.min, AI_CONFIG_LIMITS.passageLimit.max),
      provider: text(anchor.provider)?.trim() ?? base.anchor.provider,
      model: text(anchor.model)?.trim() ?? base.anchor.model
    },
    selection: {
      showQuote: typeof selection.showQuote === "boolean" ? selection.showQuote : base.selection.showQuote,
      showAnchor: typeof selection.showAnchor === "boolean" ? selection.showAnchor : base.selection.showAnchor,
      actions
    },
    companion: {
      enabled: typeof companion.enabled === "boolean" ? companion.enabled : base.companion.enabled,
      mode: companion.mode === "deep" ? "deep" : companion.mode === "brief" ? "brief" : base.companion.mode,
      version: COMPANION_CONFIG_VERSION,
      minChars: clampInt(companion.minChars, base.companion.minChars, AI_CONFIG_LIMITS.companionMinChars.min, AI_CONFIG_LIMITS.companionMinChars.max),
      minLines: clampInt(companion.minLines, base.companion.minLines, AI_CONFIG_LIMITS.companionMinLines.min, AI_CONFIG_LIMITS.companionMinLines.max),
      debounceMs: clampInt(companion.debounceMs, base.companion.debounceMs, AI_CONFIG_LIMITS.companionDebounceMs.min, AI_CONFIG_LIMITS.companionDebounceMs.max),
      actions: companionActions
    }
  };
}
function normalizeSelectionAction(raw, index, seen) {
  const record = asRecord(raw);
  const rawId = text(record.id)?.trim() ?? "";
  const baseAction = DEFAULT_SELECTION_ACTIONS.find((action) => action.id === rawId) ?? null;
  let id = rawId;
  if (id === "" || seen.has(id)) id = `action-${index + 1}`;
  while (seen.has(id)) id = `${id}-${index + 1}`;
  seen.add(id);
  const label = text(record.label)?.trim();
  const prompt = text(record.prompt);
  const mode = record.mode === "append" || record.mode === "replace" ? record.mode : baseAction?.mode ?? "replace";
  return {
    id: id.slice(0, 60),
    label: (label !== void 0 && label !== "" ? label : baseAction?.label ?? "AI \u52A8\u4F5C").slice(0, 40),
    prompt: prompt !== void 0 && prompt.trim() !== "" ? prompt.slice(0, 4e3) : baseAction?.prompt ?? DEFAULT_SELECTION_ACTION_PROMPT,
    mode,
    enabled: typeof record.enabled === "boolean" ? record.enabled : baseAction?.enabled ?? true
  };
}
function normalizeCompanionAction(raw, index, seen) {
  const record = asRecord(raw);
  const rawId = text(record.id)?.trim() ?? "";
  const baseAction = DEFAULT_COMPANION_ACTIONS.find((action) => action.id === rawId) ?? null;
  let id = rawId;
  if (id === "" || seen.has(id)) id = `companion-${index + 1}`;
  while (seen.has(id)) id = `${id}-${index + 1}`;
  seen.add(id);
  const label = text(record.label)?.trim();
  const prompt = text(record.prompt);
  return {
    id: id.slice(0, 60),
    label: (label !== void 0 && label !== "" ? label : baseAction?.label ?? "AI \u8BC4\u8BBA").slice(0, 40),
    prompt: prompt !== void 0 && prompt.trim() !== "" ? prompt.slice(0, 4e3) : baseAction?.prompt ?? DEFAULT_COMPANION_ACTION_PROMPT,
    enabled: typeof record.enabled === "boolean" ? record.enabled : baseAction?.enabled ?? true
  };
}
function renderAnchorUserPrompt(template, passage) {
  if (template.includes("{{passage}}")) return template.split("{{passage}}").join(passage);
  return `${template.trimEnd()}

${passage}`;
}

// src/usage.ts
var USAGE_FILE = ".novel/ai-usage.json";
var USAGE_FEATURES = ["companion", "selection", "completion", "anchor"];
function emptyTokenUsageTotals() {
  return { calls: 0, inputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0 };
}
function emptyProjectUsage() {
  return { totals: emptyTokenUsageTotals(), byFeature: {} };
}
function nonNegative(value) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
}
function asRecord2(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function normalizeTokenUsageTotals(raw) {
  const record = asRecord2(raw);
  return {
    calls: nonNegative(record.calls),
    inputTokens: nonNegative(record.inputTokens),
    cacheReadTokens: nonNegative(record.cacheReadTokens),
    cacheWriteTokens: nonNegative(record.cacheWriteTokens),
    outputTokens: nonNegative(record.outputTokens)
  };
}
function normalizeProjectUsage(raw) {
  const record = asRecord2(raw);
  const rawByFeature = asRecord2(record.byFeature);
  const byFeature = {};
  for (const feature of USAGE_FEATURES) {
    if (rawByFeature[feature] !== void 0) byFeature[feature] = normalizeTokenUsageTotals(rawByFeature[feature]);
  }
  return {
    totals: normalizeTokenUsageTotals(record.totals),
    byFeature,
    ...typeof record.updatedAt === "string" && record.updatedAt !== "" ? { updatedAt: record.updatedAt } : {}
  };
}
function addTokenUsage(totals, usage) {
  return {
    calls: totals.calls + (usage.calls === void 0 ? 1 : nonNegative(usage.calls)),
    inputTokens: totals.inputTokens + nonNegative(usage.inputTokens),
    cacheReadTokens: totals.cacheReadTokens + nonNegative(usage.cacheReadTokens),
    cacheWriteTokens: totals.cacheWriteTokens + nonNegative(usage.cacheWriteTokens),
    outputTokens: totals.outputTokens + nonNegative(usage.outputTokens)
  };
}

// src/core.ts
var NOVEL_FILE = "novel.yml";
var OUTLINE_FILE = "outline.yml";
var SCHEMA = 1;
var ANCHORS_FILE = ".novel/anchors.json";
var MAX_ANCHORS = 500;
var COMPANION_FILE = ".novel/companion.json";
var MAX_COMPANION_COMMENTS = 300;
var NovelError = class extends Error {
  code;
  details;
  constructor(code, message, details) {
    super(message);
    this.name = "NovelError";
    this.code = code;
    this.details = details;
  }
};
function sha1(text2) {
  return createHash("sha1").update(text2, "utf8").digest("hex");
}
function countWords(text2) {
  const cjk = text2.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu)?.length ?? 0;
  const latin = text2.replace(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu, " ").match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)?.length ?? 0;
  return cjk + latin;
}
function str2(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}
function optionalStr(value) {
  return typeof value === "string" && value.length > 0 ? value : void 0;
}
function parseYamlFile(text2, file) {
  try {
    return yaml.load(text2);
  } catch (error) {
    throw new NovelError("novel/invalid-yaml", `${file} is not valid YAML: ${error instanceof Error ? error.message : String(error)}`);
  }
}
function normalizeOutline(raw) {
  const source = raw ?? {};
  const rawVolumes = Array.isArray(source.volumes) ? source.volumes : [];
  const seen = /* @__PURE__ */ new Set();
  const volumes = rawVolumes.map((rawVolume, volumeIndex) => {
    const volume = rawVolume ?? {};
    const volumeId = str2(volume.id) || `v-${String(volumeIndex + 1).padStart(3, "0")}`;
    const rawChapters = Array.isArray(volume.chapters) ? volume.chapters : [];
    const chapters = rawChapters.map((rawChapter, chapterIndex) => {
      const chapter = rawChapter ?? {};
      const chapterId = str2(chapter.id) || `${volumeId}-c-${String(chapterIndex + 1).padStart(2, "0")}`;
      const rawScenes = Array.isArray(chapter.scenes) ? chapter.scenes : [];
      const scenes = rawScenes.map((rawScene, sceneIndex) => {
        const scene = rawScene ?? {};
        const id = str2(scene.id) || `${chapterId}-s-${String(sceneIndex + 1).padStart(2, "0")}`;
        if (seen.has(id)) throw new NovelError("novel/duplicate-scene", `outline.yml contains duplicate scene id "${id}"`);
        seen.add(id);
        return {
          id,
          title: str2(scene.title) || `\u573A\u666F ${sceneIndex + 1}`,
          file: str2(scene.file) || `manuscript/${id}.md`,
          ...optionalStr(scene.summary) !== void 0 ? { summary: optionalStr(scene.summary) } : {},
          ...optionalStr(scene.status) !== void 0 ? { status: optionalStr(scene.status) } : {},
          ...optionalStr(scene.pov) !== void 0 ? { pov: optionalStr(scene.pov) } : {},
          ...Array.isArray(scene.characters) ? { characters: scene.characters.filter((c) => typeof c === "string") } : {},
          ...typeof scene.targetWords === "number" ? { targetWords: scene.targetWords } : {},
          ...optionalStr(scene.conflict) !== void 0 ? { conflict: optionalStr(scene.conflict) } : {},
          ...optionalStr(scene.hook) !== void 0 ? { hook: optionalStr(scene.hook) } : {},
          ...optionalStr(scene.foreshadowing) !== void 0 ? { foreshadowing: optionalStr(scene.foreshadowing) } : {},
          ...optionalStr(scene.notes) !== void 0 ? { notes: optionalStr(scene.notes) } : {}
        };
      });
      return {
        id: chapterId,
        title: str2(chapter.title) || `\u7B2C ${chapterIndex + 1} \u7AE0`,
        ...optionalStr(chapter.summary) !== void 0 ? { summary: optionalStr(chapter.summary) } : {},
        ...optionalStr(chapter.status) !== void 0 ? { status: optionalStr(chapter.status) } : {},
        ...typeof chapter.targetWords === "number" ? { targetWords: chapter.targetWords } : {},
        scenes
      };
    });
    return {
      id: volumeId,
      title: str2(volume.title) || `\u7B2C ${volumeIndex + 1} \u5377`,
      ...optionalStr(volume.summary) !== void 0 ? { summary: optionalStr(volume.summary) } : {},
      ...optionalStr(volume.status) !== void 0 ? { status: optionalStr(volume.status) } : {},
      chapters
    };
  });
  return { schema: typeof source.schema === "number" ? source.schema : SCHEMA, volumes };
}
function dumpOutline(outline) {
  return yaml.dump(outline, { lineWidth: -1, noRefs: true, schema: yaml.DEFAULT_SCHEMA });
}
function resolveProject(dir) {
  return path.resolve(dir);
}
async function isNovelProject(dir) {
  try {
    const stat = await fs.stat(path.join(resolveProject(dir), NOVEL_FILE));
    return stat.isFile();
  } catch {
    return false;
  }
}
async function readMeta(dir) {
  const root = resolveProject(dir);
  let text2;
  try {
    text2 = await fs.readFile(path.join(root, NOVEL_FILE), "utf8");
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new NovelError("novel/not-a-project", `${root} is not a novel project (missing ${NOVEL_FILE})`);
    }
    throw error;
  }
  const raw = parseYamlFile(text2, NOVEL_FILE) ?? {};
  return {
    title: str2(raw.title) || path.basename(root),
    ...optionalStr(raw.author) !== void 0 ? { author: optionalStr(raw.author) } : {},
    ...optionalStr(raw.language) !== void 0 ? { language: optionalStr(raw.language) } : {},
    ...optionalStr(raw.description) !== void 0 ? { description: optionalStr(raw.description) } : {}
  };
}
async function readOutline(dir) {
  const root = resolveProject(dir);
  let text2;
  try {
    text2 = await fs.readFile(path.join(root, OUTLINE_FILE), "utf8");
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new NovelError("novel/not-a-project", `${root} is not a novel project (missing ${OUTLINE_FILE})`);
    }
    throw error;
  }
  return normalizeOutline(parseYamlFile(text2, OUTLINE_FILE));
}
function findScene(outline, sceneId) {
  for (const volume of outline.volumes) {
    for (const chapter of volume.chapters) {
      for (const scene of chapter.scenes) {
        if (scene.id === sceneId) return { volume, chapter, scene };
      }
    }
  }
  throw new NovelError("novel/scene-not-found", `No scene with id "${sceneId}"`);
}
function sceneFiles(outline) {
  return outline.volumes.flatMap((volume) => volume.chapters.flatMap((chapter) => chapter.scenes.map((scene) => scene.file)));
}
function resolveSceneFile(dir, file) {
  const root = resolveProject(dir);
  const target = path.resolve(root, file);
  const relative = path.relative(root, target);
  if (relative === "" || relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new NovelError("novel/invalid-path", `Scene file "${file}" is outside the project directory`);
  }
  return target;
}
async function readTextOrEmpty(file) {
  try {
    return await fs.readFile(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return "";
    throw error;
  }
}
async function writeFileAtomic(file, text2) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(temporary, text2, "utf8");
  await fs.rename(temporary, file);
}
var locks = /* @__PURE__ */ new Map();
async function withProjectLock(dir, operation) {
  const key = resolveProject(dir);
  const previous = locks.get(key) ?? Promise.resolve();
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const tail = previous.catch(() => void 0).then(() => gate);
  locks.set(key, tail);
  await previous.catch(() => void 0);
  try {
    return await operation();
  } finally {
    release();
    if (locks.get(key) === tail) locks.delete(key);
  }
}
async function projectRevision(dir) {
  const root = resolveProject(dir);
  const outline = await readOutline(root);
  const files = [NOVEL_FILE, OUTLINE_FILE, ...sceneFiles(outline)];
  const parts = [];
  for (const file of files) {
    try {
      const stat = await fs.stat(path.resolve(root, file));
      parts.push(`${file}:${stat.size}:${stat.mtimeMs}`);
    } catch {
      parts.push(`${file}:missing`);
    }
  }
  return sha1(parts.sort().join("\n"));
}
async function projectView(dir) {
  const root = resolveProject(dir);
  const [meta, outline] = await Promise.all([readMeta(root), readOutline(root)]);
  let totalWords = 0;
  let sceneCount = 0;
  const volumes = [];
  for (const volume of outline.volumes) {
    const chapters = [];
    for (const chapter of volume.chapters) {
      const scenes = [];
      let chapterWords = 0;
      for (const scene of chapter.scenes) {
        const file = resolveSceneFile(root, scene.file);
        let exists = false;
        let text2 = "";
        try {
          const stat = await fs.stat(file);
          exists = stat.isFile();
          if (exists) text2 = await fs.readFile(file, "utf8");
        } catch (error) {
          if (error.code !== "ENOENT") throw error;
        }
        const words = countWords(text2);
        totalWords += words;
        chapterWords += words;
        sceneCount += 1;
        scenes.push({ ...scene, words, exists, revision: sha1(text2) });
      }
      chapters.push({ ...chapter, scenes, words: chapterWords, sceneCount: scenes.length });
    }
    volumes.push({ ...volume, chapters });
  }
  const revision = await projectRevision(root);
  return {
    path: root,
    title: meta.title,
    meta,
    outline: { schema: outline.schema, volumes },
    totalWords,
    sceneCount,
    revision
  };
}
async function readScene(dir, sceneId) {
  const root = resolveProject(dir);
  const outline = await readOutline(root);
  const { scene } = findScene(outline, sceneId);
  const file = resolveSceneFile(root, scene.file);
  const text2 = await readTextOrEmpty(file);
  return { sceneId, title: scene.title, file: scene.file, text: text2, revision: sha1(text2), words: countWords(text2) };
}
async function writeScene(dir, sceneId, text2, baseRevision) {
  if (typeof text2 !== "string") throw new NovelError("novel/invalid-input", "text must be a string");
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    const { scene } = findScene(outline, sceneId);
    const file = resolveSceneFile(root, scene.file);
    const current = await readTextOrEmpty(file);
    const currentRevision = sha1(current);
    if (baseRevision !== void 0 && baseRevision !== currentRevision) {
      throw new NovelError(
        "novel/conflict",
        "The scene changed on disk since it was read. Read it again before writing.",
        { currentRevision, baseRevision }
      );
    }
    await writeFileAtomic(file, text2);
    return {
      sceneId,
      revision: sha1(text2),
      words: countWords(text2),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
  });
}
async function updateScene(dir, sceneId, patch) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    const { scene } = findScene(outline, sceneId);
    if (patch.title !== void 0) scene.title = patch.title;
    if (patch.summary !== void 0) scene.summary = patch.summary;
    if (patch.status !== void 0) scene.status = patch.status;
    if (patch.pov !== void 0) scene.pov = patch.pov;
    if (patch.characters !== void 0) scene.characters = patch.characters;
    if (patch.targetWords !== void 0) scene.targetWords = patch.targetWords;
    if (patch.conflict !== void 0) scene.conflict = patch.conflict;
    if (patch.hook !== void 0) scene.hook = patch.hook;
    if (patch.foreshadowing !== void 0) scene.foreshadowing = patch.foreshadowing;
    if (patch.notes !== void 0) scene.notes = patch.notes;
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
    return projectView(root);
  });
}
function nextSceneId(outline) {
  let max = 0;
  for (const volume of outline.volumes) {
    for (const chapter of volume.chapters) {
      for (const scene of chapter.scenes) {
        const match = /(\d+)$/.exec(scene.id);
        if (match) max = Math.max(max, Number(match[1]));
      }
    }
  }
  let next = max + 1;
  const taken = new Set(outline.volumes.flatMap((volume) => volume.chapters.flatMap((chapter) => chapter.scenes.map((scene) => scene.id))));
  while (taken.has(`s-${String(next).padStart(3, "0")}`)) next += 1;
  return `s-${String(next).padStart(3, "0")}`;
}
async function addScene(dir, chapterId, title = "\u65B0\u573A\u666F") {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    let chapter;
    for (const volume of outline.volumes) {
      chapter = volume.chapters.find((candidate) => candidate.id === chapterId);
      if (chapter) break;
    }
    if (!chapter) throw new NovelError("novel/chapter-not-found", `No chapter with id "${chapterId}"`);
    const sceneId = nextSceneId(outline);
    const scene = {
      id: sceneId,
      title: title || "\u65B0\u573A\u666F",
      file: `manuscript/${sceneId}.md`,
      summary: "",
      status: "draft"
    };
    chapter.scenes.push(scene);
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
    const file = resolveSceneFile(root, scene.file);
    await fs.mkdir(path.dirname(file), { recursive: true });
    try {
      await fs.access(file);
    } catch {
      await fs.writeFile(file, "", "utf8");
    }
    return { sceneId, project: await projectView(root) };
  });
}
function nextChapterId(outline) {
  const taken = new Set(outline.volumes.flatMap((volume) => volume.chapters.map((chapter) => chapter.id)));
  let next = taken.size + 1;
  while (taken.has(`c-${String(next).padStart(3, "0")}`)) next += 1;
  return `c-${String(next).padStart(3, "0")}`;
}
async function addChapter(dir, volumeId, title) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    const volume = outline.volumes.find((candidate) => candidate.id === volumeId);
    if (!volume) throw new NovelError("novel/volume-not-found", `No volume with id "${volumeId}"`);
    const chapterId = nextChapterId(outline);
    const chapter = {
      id: chapterId,
      title: title?.trim() || `\u7B2C ${volume.chapters.length + 1} \u7AE0`,
      status: "draft",
      scenes: []
    };
    volume.chapters.push(chapter);
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
    return { chapterId, project: await projectView(root) };
  });
}
async function updateChapter(dir, chapterId, patch) {
  if (patch.title !== void 0 && patch.title.trim() === "") {
    throw new NovelError("novel/invalid-input", "Chapter title cannot be empty");
  }
  if (patch.targetWords !== void 0 && (!Number.isFinite(patch.targetWords) || patch.targetWords < 0)) {
    throw new NovelError("novel/invalid-input", "targetWords must be a non-negative number");
  }
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    const chapter = outline.volumes.flatMap((volume) => volume.chapters).find((candidate) => candidate.id === chapterId);
    if (!chapter) throw new NovelError("novel/chapter-not-found", `No chapter with id "${chapterId}"`);
    if (patch.title !== void 0) chapter.title = patch.title.trim();
    if (patch.summary !== void 0) chapter.summary = patch.summary;
    if (patch.status !== void 0) chapter.status = patch.status;
    if (patch.targetWords !== void 0) chapter.targetWords = patch.targetWords;
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
    return projectView(root);
  });
}
async function moveChapter(dir, chapterId, direction) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    for (const volume of outline.volumes) {
      const index = volume.chapters.findIndex((chapter) => chapter.id === chapterId);
      if (index === -1) continue;
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= volume.chapters.length) return projectView(root);
      const [moved] = volume.chapters.splice(index, 1);
      volume.chapters.splice(target, 0, moved);
      await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
      return projectView(root);
    }
    throw new NovelError("novel/chapter-not-found", `No chapter with id "${chapterId}"`);
  });
}
async function deleteChapter(dir, chapterId) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    for (const volume of outline.volumes) {
      const index = volume.chapters.findIndex((chapter) => chapter.id === chapterId);
      if (index === -1) continue;
      const [removed] = volume.chapters.splice(index, 1);
      await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
      for (const scene of removed?.scenes ?? []) {
        await fs.rm(resolveSceneFile(root, scene.file), { force: true });
      }
      return projectView(root);
    }
    throw new NovelError("novel/chapter-not-found", `No chapter with id "${chapterId}"`);
  });
}
function nextVolumeId(outline) {
  const taken = new Set(outline.volumes.map((volume) => volume.id));
  let next = taken.size + 1;
  while (taken.has(`v-${String(next).padStart(3, "0")}`)) next += 1;
  return `v-${String(next).padStart(3, "0")}`;
}
async function addVolume(dir, title) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    const volumeId = nextVolumeId(outline);
    const volume = {
      id: volumeId,
      title: title?.trim() || `\u7B2C ${outline.volumes.length + 1} \u5377`,
      status: "draft",
      chapters: []
    };
    outline.volumes.push(volume);
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
    return { volumeId, project: await projectView(root) };
  });
}
async function updateVolume(dir, volumeId, patch) {
  if (patch.title !== void 0 && patch.title.trim() === "") {
    throw new NovelError("novel/invalid-input", "Volume title cannot be empty");
  }
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    const volume = outline.volumes.find((candidate) => candidate.id === volumeId);
    if (!volume) throw new NovelError("novel/volume-not-found", `No volume with id "${volumeId}"`);
    if (patch.title !== void 0) volume.title = patch.title.trim();
    if (patch.summary !== void 0) volume.summary = patch.summary;
    if (patch.status !== void 0) volume.status = patch.status;
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
    return projectView(root);
  });
}
async function moveVolume(dir, volumeId, direction) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    const index = outline.volumes.findIndex((volume) => volume.id === volumeId);
    if (index === -1) throw new NovelError("novel/volume-not-found", `No volume with id "${volumeId}"`);
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= outline.volumes.length) return projectView(root);
    const [moved] = outline.volumes.splice(index, 1);
    outline.volumes.splice(target, 0, moved);
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
    return projectView(root);
  });
}
async function deleteVolume(dir, volumeId) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    const index = outline.volumes.findIndex((volume) => volume.id === volumeId);
    if (index === -1) throw new NovelError("novel/volume-not-found", `No volume with id "${volumeId}"`);
    const [removed] = outline.volumes.splice(index, 1);
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
    for (const scene of removed?.chapters.flatMap((chapter) => chapter.scenes) ?? []) {
      await fs.rm(resolveSceneFile(root, scene.file), { force: true });
    }
    return projectView(root);
  });
}
async function moveScene(dir, sceneId, direction) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    for (const volume of outline.volumes) {
      for (const chapter of volume.chapters) {
        const index = chapter.scenes.findIndex((scene) => scene.id === sceneId);
        if (index === -1) continue;
        const target = direction === "up" ? index - 1 : index + 1;
        if (target < 0 || target >= chapter.scenes.length) return projectView(root);
        const [moved] = chapter.scenes.splice(index, 1);
        chapter.scenes.splice(target, 0, moved);
        await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
        return projectView(root);
      }
    }
    throw new NovelError("novel/scene-not-found", `No scene with id "${sceneId}"`);
  });
}
async function deleteScene(dir, sceneId) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const outline = await readOutline(root);
    for (const volume of outline.volumes) {
      for (const chapter of volume.chapters) {
        const index = chapter.scenes.findIndex((scene) => scene.id === sceneId);
        if (index === -1) continue;
        const [removed] = chapter.scenes.splice(index, 1);
        await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
        if (removed) {
          const file = resolveSceneFile(root, removed.file);
          await fs.rm(file, { force: true });
        }
        return projectView(root);
      }
    }
    throw new NovelError("novel/scene-not-found", `No scene with id "${sceneId}"`);
  });
}
async function createProject(dir, title) {
  const root = resolveProject(dir);
  await fs.mkdir(root, { recursive: true });
  if (await isNovelProject(root)) return projectView(root);
  const meta = { title: title?.trim() || path.basename(root), language: "zh" };
  const outline = {
    schema: SCHEMA,
    volumes: [{
      id: "v-001",
      title: "\u7B2C\u4E00\u5377",
      chapters: [{
        id: "c-001",
        title: "\u7B2C\u4E00\u7AE0",
        scenes: [{ id: "s-001", title: "\u573A\u666F\u4E00", file: "manuscript/s-001.md", summary: "", status: "draft" }]
      }]
    }]
  };
  await writeFileAtomic(path.join(root, NOVEL_FILE), yaml.dump(meta, { lineWidth: -1 }));
  await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline));
  await writeFileAtomic(path.join(root, "manuscript", "s-001.md"), "");
  await fs.mkdir(path.join(root, "bible", "characters"), { recursive: true });
  await fs.mkdir(path.join(root, "notes"), { recursive: true });
  return projectView(root);
}
var CHAT_SESSIONS_FILE = ".novel/chat-sessions.json";
async function readChatSessions(root) {
  try {
    const text2 = await fs.readFile(path.join(root, CHAT_SESSIONS_FILE), "utf8");
    const parsed = JSON.parse(text2);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => typeof item === "object" && item !== null && typeof item.sessionId === "string").map((item) => ({
      sessionId: item.sessionId,
      createdAt: typeof item.createdAt === "string" ? item.createdAt : (/* @__PURE__ */ new Date(0)).toISOString()
    }));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    return [];
  }
}
async function listChatSessions(dir) {
  return readChatSessions(resolveProject(dir));
}
async function readAiConfig(dir) {
  const root = resolveProject(dir);
  try {
    const text2 = await fs.readFile(path.join(root, AI_CONFIG_FILE), "utf8");
    return normalizeAiConfig(JSON.parse(text2));
  } catch {
    return normalizeAiConfig(void 0);
  }
}
async function writeAiConfig(dir, patch) {
  const root = resolveProject(dir);
  return withProjectLock(root, async () => {
    const current = await readAiConfig(root);
    const next = normalizeAiConfig(patch, current);
    await writeFileAtomic(path.join(root, AI_CONFIG_FILE), JSON.stringify(next, null, 2) + "\n");
    return next;
  });
}
async function readProjectUsage(dir) {
  const root = resolveProject(dir);
  try {
    const text2 = await fs.readFile(path.join(root, USAGE_FILE), "utf8");
    return normalizeProjectUsage(JSON.parse(text2));
  } catch {
    return emptyProjectUsage();
  }
}
async function recordProjectUsage(dir, feature, usage) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const current = await readProjectUsage(root);
    const next = {
      totals: addTokenUsage(current.totals, usage),
      byFeature: {
        ...current.byFeature,
        [feature]: addTokenUsage(current.byFeature[feature] ?? emptyTokenUsageTotals(), usage)
      },
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    await writeFileAtomic(path.join(root, USAGE_FILE), JSON.stringify(next, null, 2) + "\n");
    return next;
  });
}
async function addChatSession(dir, sessionId) {
  if (typeof sessionId !== "string" || sessionId.trim() === "") {
    throw new NovelError("novel/invalid-input", "sessionId is required");
  }
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const sessions = await readChatSessions(root);
    if (!sessions.some((record) => record.sessionId === sessionId)) {
      sessions.push({ sessionId, createdAt: (/* @__PURE__ */ new Date()).toISOString() });
      await writeFileAtomic(path.join(root, CHAT_SESSIONS_FILE), JSON.stringify(sessions, null, 2));
    }
    return sessions;
  });
}
async function readAnchors(root) {
  try {
    const text2 = await fs.readFile(path.join(root, ANCHORS_FILE), "utf8");
    const parsed = JSON.parse(text2);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => {
      if (typeof item !== "object" || item === null) return null;
      const id = str2(item.id);
      if (!id) return null;
      const status = item.status === "ready" || item.status === "failed" || item.status === "pending" ? item.status : "pending";
      return {
        id,
        sceneId: str2(item.sceneId),
        text: str2(item.text),
        createdAt: str2(item.createdAt) || (/* @__PURE__ */ new Date(0)).toISOString(),
        summary: str2(item.summary),
        characters: Array.isArray(item.characters) ? item.characters.filter((c) => typeof c === "string") : [],
        location: str2(item.location),
        storyTime: str2(item.storyTime),
        plotFunction: str2(item.plotFunction),
        emotion: str2(item.emotion),
        tags: Array.isArray(item.tags) ? item.tags.filter((t) => typeof t === "string") : [],
        status,
        ...typeof item.error === "string" ? { error: item.error } : {}
      };
    }).filter((anchor) => anchor !== null);
  } catch {
    return [];
  }
}
async function writeAnchors(root, anchors) {
  await writeFileAtomic(path.join(root, ANCHORS_FILE), JSON.stringify(anchors, null, 2));
}
function nextAnchorId(anchors) {
  let max = 0;
  for (const anchor of anchors) {
    const match = /(\d+)$/.exec(anchor.id);
    if (match) max = Math.max(max, Number(match[1]));
  }
  let next = max + 1;
  const taken = new Set(anchors.map((anchor) => anchor.id));
  while (taken.has(`a-${String(next).padStart(3, "0")}`)) next += 1;
  return `a-${String(next).padStart(3, "0")}`;
}
async function listAnchors(dir) {
  return withProjectLock(dir, async () => readAnchors(resolveProject(dir)));
}
async function addAnchor(dir, anchor) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const anchors = await readAnchors(root);
    const created = {
      ...anchor,
      id: nextAnchorId(anchors),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    anchors.push(created);
    if (anchors.length > MAX_ANCHORS) anchors.splice(0, anchors.length - MAX_ANCHORS);
    await writeAnchors(root, anchors);
    return { anchor: created, project: await projectView(root) };
  });
}
async function updateAnchor(dir, id, patch) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const anchors = await readAnchors(root);
    const index = anchors.findIndex((anchor) => anchor.id === id);
    if (index === -1) throw new NovelError("novel/anchor-not-found", `No anchor with id "${id}"`);
    const updated = { ...anchors[index], ...patch, id };
    anchors[index] = updated;
    await writeAnchors(root, anchors);
    return { anchor: updated, project: await projectView(root) };
  });
}
async function deleteAnchor(dir, id) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const anchors = await readAnchors(root);
    const index = anchors.findIndex((anchor) => anchor.id === id);
    if (index === -1) throw new NovelError("novel/anchor-not-found", `No anchor with id "${id}"`);
    anchors.splice(index, 1);
    await writeAnchors(root, anchors);
    return { project: await projectView(root) };
  });
}
async function readCompanionComments(root) {
  try {
    const text2 = await fs.readFile(path.join(root, COMPANION_FILE), "utf8");
    const parsed = JSON.parse(text2);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => {
      if (typeof item !== "object" || item === null) return null;
      const id = str2(item.id);
      if (!id) return null;
      return {
        id,
        sceneId: str2(item.sceneId),
        actionId: str2(item.actionId),
        actionLabel: str2(item.actionLabel),
        paragraph: str2(item.paragraph),
        text: str2(item.text),
        createdAt: str2(item.createdAt) || (/* @__PURE__ */ new Date(0)).toISOString()
      };
    }).filter((comment) => comment !== null);
  } catch {
    return [];
  }
}
async function writeCompanionComments(root, comments) {
  await writeFileAtomic(path.join(root, COMPANION_FILE), JSON.stringify(comments, null, 2));
}
function nextCompanionCommentId(comments) {
  let max = 0;
  for (const comment of comments) {
    const match = /(\d+)$/.exec(comment.id);
    if (match) max = Math.max(max, Number(match[1]));
  }
  let next = max + 1;
  const taken = new Set(comments.map((comment) => comment.id));
  while (taken.has(`c-${String(next).padStart(3, "0")}`)) next += 1;
  return `c-${String(next).padStart(3, "0")}`;
}
async function listCompanionComments(dir) {
  return withProjectLock(dir, async () => readCompanionComments(resolveProject(dir)));
}
async function addCompanionComment(dir, input) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const comments = await readCompanionComments(root);
    const created = {
      ...input,
      id: nextCompanionCommentId(comments),
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    comments.push(created);
    if (comments.length > MAX_COMPANION_COMMENTS) comments.splice(0, comments.length - MAX_COMPANION_COMMENTS);
    await writeCompanionComments(root, comments);
    return { comment: created };
  });
}
async function deleteCompanionComment(dir, id) {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir);
    const comments = await readCompanionComments(root);
    const index = comments.findIndex((comment) => comment.id === id);
    if (index === -1) throw new NovelError("novel/comment-not-found", `No companion comment with id "${id}"`);
    comments.splice(index, 1);
    await writeCompanionComments(root, comments);
    return { deleted: true };
  });
}

// src/host.ts
var CHANNEL = "/novel";
var inject = ["tools", "connection"];
var JSON_OUTPUT = {
  schema: { type: "object" },
  render: (_args, value) => [
    { type: "text", text: JSON.stringify(value, null, 2) }
  ]
};
function emptyCoordinates() {
  return { summary: "", characters: [], location: "", storyTime: "", plotFunction: "", emotion: "", tags: [] };
}
function asString(value, max) {
  if (typeof value === "string") return value.trim().slice(0, max);
  if (typeof value === "number" || typeof value === "boolean") return String(value).slice(0, max);
  return "";
}
function asStringArray(value, maxItems, maxLength) {
  if (Array.isArray(value)) {
    return value.map((item) => asString(item, maxLength)).filter(Boolean).slice(0, maxItems);
  }
  if (typeof value === "string") {
    return value.split(/[,，、\n]/).map((item) => item.trim().slice(0, maxLength)).filter(Boolean).slice(0, maxItems);
  }
  return [];
}
function parseCoordinates(text2) {
  const start = text2.indexOf("{");
  if (start === -1) throw new Error("\u6A21\u578B\u672A\u8FD4\u56DE JSON \u5BF9\u8C61");
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < text2.length; index += 1) {
    const char = text2[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        const raw = JSON.parse(text2.slice(start, index + 1));
        return {
          summary: asString(raw.summary, 240),
          characters: asStringArray(raw.characters, 12, 40),
          location: asString(raw.location, 120),
          storyTime: asString(raw.storyTime, 120),
          plotFunction: asString(raw.plotFunction, 120),
          emotion: asString(raw.emotion, 120),
          tags: asStringArray(raw.tags, 12, 40)
        };
      }
    }
  }
  throw new Error("\u6A21\u578B\u8FD4\u56DE\u7684 JSON \u4E0D\u5B8C\u6574");
}
function tokenUsageFromChunk(chunk) {
  if (chunk?.type !== "usage") return null;
  const usage = chunk.usage;
  if (usage === null || typeof usage !== "object") return null;
  const count = (value) => {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0;
  };
  return {
    calls: 1,
    inputTokens: count(usage.inputTokens),
    cacheReadTokens: count(usage.cacheReadTokens),
    cacheWriteTokens: count(usage.cacheWriteTokens),
    outputTokens: count(usage.outputTokens)
  };
}
async function recordUsage(dir, feature, usage) {
  if (usage === null) return;
  try {
    await recordProjectUsage(dir, feature, usage);
  } catch {
  }
}
async function parseAnchorCoordinates(ctx, dir, passage) {
  const anchor = (await readAiConfig(dir)).anchor;
  const llm = ctx.get?.("llm");
  if (!llm) throw new Error("the Host LLM service is unavailable");
  let provider = anchor.provider;
  let model = anchor.model;
  if (!provider || !model) {
    const selection = ctx.get?.("agentDefaultModel")?.currentSelection?.() ?? {};
    if (!provider) provider = selection.provider;
    if (!model) model = selection.model;
  }
  if (!provider || !model) throw new Error("no model route is configured for this Host");
  const config = await llm.resolveCallConfig({ provider, model, maxTokens: anchor.maxTokens });
  const limitedPassage = String(passage).slice(0, anchor.passageLimit);
  const messages = [{
    role: "user",
    content: [{ type: "text", text: renderAnchorUserPrompt(anchor.userPromptTemplate, limitedPassage) }],
    source: { kind: "dsh-novel-panel" }
  }];
  let text2 = "";
  let usage = null;
  try {
    for await (const chunk of llm.stream({
      ...config,
      messages,
      system: anchor.systemPrompt,
      purpose: "novel-anchor"
    })) {
      if (chunk?.type === "usage") usage = tokenUsageFromChunk(chunk);
      if (chunk?.type === "text-delta") text2 += chunk.text;
      if (chunk?.type === "finish" && chunk.reason?.kind === "error") {
        const failure = chunk.reason.failure;
        throw new Error(`\u6A21\u578B\u8DEF\u7531\u5931\u8D25\uFF1A${failure?.message ?? failure?.code ?? "unknown model error"}`);
      }
    }
  } finally {
    await recordUsage(dir, "anchor", usage);
  }
  if (!text2.trim()) throw new Error("\u6A21\u578B\u8DEF\u7531\u8FD4\u56DE\u4E86\u7A7A\u5185\u5BB9");
  return parseCoordinates(text2);
}
var AI_COMPLETE_FIELDS = ["chat.systemPrompt", "chat.extraInstructions", "anchor.systemPrompt", "anchor.userPromptTemplate", "selectionAction.prompt", "companionAction.prompt"];
function isAiCompleteField(value) {
  return typeof value === "string" && AI_COMPLETE_FIELDS.includes(value);
}
function stripCodeFence(text2) {
  const trimmed = text2.trim();
  if (!trimmed.startsWith("```")) return trimmed;
  const lines = trimmed.split("\n");
  if (lines.length >= 2 && lines[lines.length - 1].trim() === "```") {
    return lines.slice(1, -1).join("\n").trim();
  }
  return trimmed;
}
function completionSystemPrompt(field) {
  const common2 = [
    "You are a prompt engineer helping an author configure the AI features of Novel Studio, a long-form novel writing workbench.",
    "Turn the author's rough, vague instruction into a complete, well-structured prompt.",
    "Output ONLY the completed prompt text. No markdown fences, no explanations, no surrounding quotes.",
    "Use the same language as the author's instruction."
  ];
  if (field === "chat.systemPrompt") {
    return [
      ...common2,
      "Target: the system prompt (persona) of the Novel Studio writing assistant.",
      "The assistant can only use novel_read and novel_update tools to inspect and change the novel project; keep that tool usage clear when relevant.",
      "Describe the role, expertise, working process, and what the assistant should focus on."
    ].join(" ");
  }
  if (field === "chat.extraInstructions") {
    return [
      ...common2,
      "Target: additional instructions appended after the writing assistant persona.",
      "Focus on writing style, tone, rules, taboos, output preferences and collaboration habits. Keep it actionable and concise."
    ].join(" ");
  }
  if (field === "anchor.systemPrompt") {
    return [
      ...common2,
      "Target: the system prompt for extracting story coordinates from a passage of a novel.",
      "It MUST keep the strict output contract: respond with ONLY a strict JSON object and no markdown, prose or explanation, with keys summary (string, one sentence), characters (array of names), location (string), storyTime (string), plotFunction (string), emotion (string), tags (array of short tags).",
      "Keep the requirement to use the same language as the passage."
    ].join(" ");
  }
  if (field === "anchor.userPromptTemplate") {
    return [
      ...common2,
      "Target: the user prompt template for extracting story coordinates.",
      "It MUST contain the literal placeholder {{passage}} where the selected passage is inserted.",
      "Tell the model to extract the story coordinates as JSON."
    ].join(" ");
  }
  if (field === "selectionAction.prompt") {
    return [
      ...common2,
      "Target: the instruction prompt for an AI action applied to selected text in the Novel Studio writing panel.",
      "Describe how the model should transform the selected passage (for example continue, polish, or rewrite in a style).",
      "It should tell the model to output only the transformed text with no explanations or markdown fences, so the result can be applied to the manuscript."
    ].join(" ");
  }
  return [
    ...common2,
    "Target: the instruction prompt for live commentary shown in the Novel Studio sidebar after a completed paragraph.",
    "Describe what kind of feedback or summary the model should give about the paragraph (for example critique, organize key points, or suggest follow-up ideas).",
    "It should tell the model NOT to rewrite the manuscript, to keep the response concise and concrete, and to answer in the same language as the paragraph."
  ].join(" ");
}
async function completeAiPrompt(ctx, dir, field, instruction) {
  const llm = ctx.get?.("llm");
  if (!llm) throw new Error("the Host LLM service is unavailable");
  const selection = ctx.get?.("agentDefaultModel")?.currentSelection?.() ?? {};
  const provider = selection.provider;
  const model = selection.model;
  if (!provider || !model) throw new Error("no model route is configured for this Host");
  const config = await llm.resolveCallConfig({ provider, model, maxTokens: 1500 });
  const messages = [{
    role: "user",
    content: [{ type: "text", text: `Author's rough instruction:

${instruction.slice(0, 4e3)}` }],
    source: { kind: "dsh-novel-panel" }
  }];
  let text2 = "";
  let usage = null;
  try {
    for await (const chunk of llm.stream({
      ...config,
      messages,
      system: completionSystemPrompt(field),
      purpose: "novel-ai-config"
    })) {
      if (chunk?.type === "usage") usage = tokenUsageFromChunk(chunk);
      if (chunk?.type === "text-delta") text2 += chunk.text;
      if (chunk?.type === "finish" && chunk.reason?.kind === "error") {
        const failure = chunk.reason.failure;
        throw new Error(`\u6A21\u578B\u8DEF\u7531\u5931\u8D25\uFF1A${failure?.message ?? failure?.code ?? "unknown model error"}`);
      }
    }
  } finally {
    await recordUsage(dir, "completion", usage);
  }
  let cleaned = stripCodeFence(text2);
  if (!cleaned) throw new Error("\u6A21\u578B\u8DEF\u7531\u8FD4\u56DE\u4E86\u7A7A\u5185\u5BB9");
  if (field === "anchor.userPromptTemplate" && !cleaned.includes("{{passage}}")) {
    cleaned = `${cleaned.trimEnd()}

{{passage}}`;
  }
  if (field === "anchor.systemPrompt" && !/\bJSON\b/i.test(cleaned)) {
    cleaned = `${cleaned.trimEnd()}

Respond with ONLY a strict JSON object with keys summary, characters, location, storyTime, plotFunction, emotion, tags.`;
  }
  return cleaned.slice(0, 12e3);
}
async function runSelectionAction(ctx, dir, action, input) {
  const llm = ctx.get?.("llm");
  if (!llm) throw new Error("the Host LLM service is unavailable");
  const selection = ctx.get?.("agentDefaultModel")?.currentSelection?.() ?? {};
  const provider = selection.provider;
  const model = selection.model;
  if (!provider || !model) throw new Error("no model route is configured for this Host");
  const config = await llm.resolveCallConfig({ provider, model, maxTokens: 2e3 });
  const parts = [];
  if (input.before.trim() !== "") parts.push(`Context before the selection:
${input.before.slice(-1500)}`);
  parts.push(`Selected passage (apply the instruction to this text):
${input.text.slice(0, 8e3)}`);
  if (input.after.trim() !== "") parts.push(`Context after the selection:
${input.after.slice(0, 1500)}`);
  const messages = [{
    role: "user",
    content: [{ type: "text", text: parts.join("\n\n") }],
    source: { kind: "dsh-novel-panel" }
  }];
  let text2 = "";
  let usage = null;
  try {
    for await (const chunk of llm.stream({
      ...config,
      messages,
      system: action.prompt,
      purpose: "novel-selection-action"
    })) {
      if (chunk?.type === "usage") usage = tokenUsageFromChunk(chunk);
      if (chunk?.type === "text-delta") text2 += chunk.text;
      if (chunk?.type === "finish" && chunk.reason?.kind === "error") {
        const failure = chunk.reason.failure;
        throw new Error(`\u6A21\u578B\u8DEF\u7531\u5931\u8D25\uFF1A${failure?.message ?? failure?.code ?? "unknown model error"}`);
      }
    }
  } finally {
    await recordUsage(dir, "selection", usage);
  }
  const cleaned = stripCodeFence(text2);
  if (!cleaned) throw new Error("\u6A21\u578B\u8DEF\u7531\u8FD4\u56DE\u4E86\u7A7A\u5185\u5BB9");
  return cleaned.slice(0, 2e4);
}
var COMPANION_MODE_INSTRUCTIONS = {
  brief: "Keep your response brief and light: focus on this paragraph only and give a quick reaction or simple evaluation in a few sentences; do not over-analyze.",
  deep: "Go deeper: use the provided work context (outline, scene summaries, story anchors and surrounding text) to think about connections, character arcs, foreshadowing, continuity, themes and the bigger picture, and give a thoughtful review or reflection rather than a quick reaction."
};
async function buildCompanionWorkContext(dir, sceneId) {
  try {
    const [meta, outline, anchors] = await Promise.all([
      readMeta(dir),
      readOutline(dir),
      listAnchors(dir).catch(() => [])
    ]);
    const lines = [];
    lines.push(`Work: ${meta.title}${meta.author ? ` by ${meta.author}` : ""}`);
    if (meta.description) lines.push(`Description: ${meta.description}`);
    let currentSceneLine = "";
    let sceneCount = 0;
    for (const volume of outline.volumes) {
      lines.push(`Volume: ${volume.title}${volume.summary ? ` \u2014 ${volume.summary}` : ""}`);
      for (const chapter of volume.chapters) {
        lines.push(`  Chapter: ${chapter.title}${chapter.summary ? ` \u2014 ${chapter.summary}` : ""}`);
        for (const scene of chapter.scenes) {
          sceneCount += 1;
          const details = [
            scene.status,
            scene.pov ? `POV ${scene.pov}` : "",
            scene.summary ?? "",
            scene.conflict ? `conflict: ${scene.conflict}` : "",
            scene.hook ? `hook: ${scene.hook}` : "",
            scene.foreshadowing ? `foreshadowing: ${scene.foreshadowing}` : "",
            scene.notes ? `notes: ${scene.notes}` : ""
          ].filter(Boolean);
          lines.push(`    Scene: ${scene.title}${details.length > 0 ? ` (${details.join("; ")})` : ""}`);
          if (scene.id === sceneId) {
            currentSceneLine = `Current scene: ${scene.title}${details.length > 0 ? ` (${details.join("; ")})` : ""}`;
          }
        }
      }
    }
    lines.push(`Total scenes: ${sceneCount}`);
    if (currentSceneLine !== "") lines.push(currentSceneLine);
    if (anchors.length > 0) {
      lines.push("Story anchors:");
      for (const anchor of anchors.slice(-20)) {
        const parts = [
          anchor.summary,
          anchor.characters.length > 0 ? `characters: ${anchor.characters.join(", ")}` : "",
          anchor.location ? `location: ${anchor.location}` : "",
          anchor.storyTime ? `time: ${anchor.storyTime}` : "",
          anchor.tags.length > 0 ? `tags: ${anchor.tags.join(", ")}` : ""
        ].filter(Boolean);
        if (parts.length > 0) lines.push(`  - ${parts.join(" | ")}`);
      }
    }
    return lines.join("\n").slice(0, 7e3);
  } catch {
    return "";
  }
}
async function runCompanionAction(ctx, dir, action, input, mode, workContext) {
  const llm = ctx.get?.("llm");
  if (!llm) throw new Error("the Host LLM service is unavailable");
  const selection = ctx.get?.("agentDefaultModel")?.currentSelection?.() ?? {};
  const provider = selection.provider;
  const model = selection.model;
  if (!provider || !model) throw new Error("no model route is configured for this Host");
  const config = await llm.resolveCallConfig({ provider, model, maxTokens: mode === "deep" ? 1600 : 600 });
  const parts = [];
  if (mode === "deep" && workContext.trim() !== "") {
    parts.push(`Work context (for deeper reflection):
${workContext}`);
  }
  const contextLimit = mode === "deep" ? 2e3 : 300;
  if (input.before.trim() !== "") parts.push(`Context before the paragraph:
${input.before.slice(-contextLimit)}`);
  parts.push(`Paragraph to review:
${input.paragraph.slice(0, mode === "deep" ? 4e3 : 2e3)}`);
  if (input.after.trim() !== "") parts.push(`Context after the paragraph:
${input.after.slice(0, contextLimit)}`);
  const messages = [{
    role: "user",
    content: [{ type: "text", text: parts.join("\n\n") }],
    source: { kind: "dsh-novel-panel" }
  }];
  let text2 = "";
  let usage = null;
  try {
    for await (const chunk of llm.stream({
      ...config,
      messages,
      system: `${action.prompt}

${COMPANION_MODE_INSTRUCTIONS[mode]}`,
      purpose: "novel-companion"
    })) {
      if (chunk?.type === "usage") usage = tokenUsageFromChunk(chunk);
      if (chunk?.type === "text-delta") text2 += chunk.text;
      if (chunk?.type === "finish" && chunk.reason?.kind === "error") {
        const failure = chunk.reason.failure;
        throw new Error(`\u6A21\u578B\u8DEF\u7531\u5931\u8D25\uFF1A${failure?.message ?? failure?.code ?? "unknown model error"}`);
      }
    }
  } finally {
    await recordUsage(dir, "companion", usage);
  }
  const cleaned = stripCodeFence(text2);
  if (!cleaned) throw new Error("\u6A21\u578B\u8DEF\u7531\u8FD4\u56DE\u4E86\u7A7A\u5185\u5BB9");
  return cleaned.slice(0, 8e3);
}
function expandHome(input) {
  if (input === "~") return os.homedir();
  if (input.startsWith("~/")) return path2.join(os.homedir(), input.slice(2));
  return input;
}
function errorResult(error) {
  if (error instanceof NovelError) {
    return { ok: false, error: { code: error.code, message: error.message, details: error.details ?? {} } };
  }
  return {
    ok: false,
    error: { code: "novel/failed", message: error instanceof Error ? error.message : String(error), details: {} }
  };
}
function projectDir(payload) {
  const raw = payload ?? {};
  if (typeof raw.path !== "string" || raw.path.trim() === "") {
    throw new NovelError("novel/invalid-input", "path is required");
  }
  return path2.resolve(expandHome(raw.path.trim()));
}
async function resolveToolDir(ctx, exec, explicit) {
  if (typeof explicit === "string" && explicit.trim() !== "") return path2.resolve(expandHome(explicit.trim()));
  const workingDirectory = ctx.get?.("workingDirectory");
  if (exec?.agent !== void 0 && workingDirectory !== void 0) {
    const cwd = await workingDirectory.ensure(exec.agent, exec.signal);
    if (typeof cwd === "string" && cwd.length > 0) return path2.resolve(cwd);
  }
  throw new NovelError(
    "novel/invalid-input",
    "Provide `path` (the novel project directory), or call from a session whose working directory is a novel project."
  );
}
function summarizeProject(project) {
  return {
    path: project.path,
    title: project.title,
    meta: project.meta,
    revision: project.revision,
    totalWords: project.totalWords,
    sceneCount: project.sceneCount,
    outline: project.outline
  };
}
function apply(ctx) {
  ctx.inject(["connection", "webServer"], (scope) => {
    scope.connection.rpc.handle(CHANNEL, async (endpoint, payload) => {
      try {
        switch (endpoint) {
          case "project/open":
            return { ok: true, value: await projectView(projectDir(payload)) };
          case "project/create": {
            const dir = projectDir(payload);
            const title = typeof payload?.title === "string" ? payload.title : void 0;
            return { ok: true, value: await createProject(dir, title) };
          }
          case "project/probe": {
            const dir = projectDir(payload);
            const novel = await isNovelProject(dir);
            if (!novel) return { ok: true, value: { path: dir, novel: false } };
            const meta = await readMeta(dir);
            return { ok: true, value: { path: dir, novel: true, title: meta.title } };
          }
          case "project/revision":
            return { ok: true, value: { revision: await projectRevision(projectDir(payload)) } };
          case "scene/read":
            return { ok: true, value: await readScene(projectDir(payload), String(payload?.sceneId ?? "")) };
          case "scene/write": {
            const result = await writeScene(
              projectDir(payload),
              String(payload?.sceneId ?? ""),
              typeof payload?.text === "string" ? payload.text : "",
              typeof payload?.baseRevision === "string" ? payload.baseRevision : void 0
            );
            return { ok: true, value: result };
          }
          case "outline/updateScene": {
            const patch = payload?.patch ?? {};
            return {
              ok: true,
              value: await updateScene(projectDir(payload), String(payload?.sceneId ?? ""), patch)
            };
          }
          case "outline/addScene": {
            const result = await addScene(
              projectDir(payload),
              String(payload?.chapterId ?? ""),
              typeof payload?.title === "string" ? payload.title : void 0
            );
            return { ok: true, value: result };
          }
          case "outline/addChapter": {
            const result = await addChapter(
              projectDir(payload),
              String(payload?.volumeId ?? ""),
              typeof payload?.title === "string" ? payload.title : void 0
            );
            return { ok: true, value: result };
          }
          case "outline/updateChapter": {
            const patch = payload?.patch ?? {};
            if (typeof payload?.title === "string") patch.title = payload.title;
            return {
              ok: true,
              value: await updateChapter(projectDir(payload), String(payload?.chapterId ?? ""), patch)
            };
          }
          case "outline/moveChapter":
            return {
              ok: true,
              value: await moveChapter(
                projectDir(payload),
                String(payload?.chapterId ?? ""),
                payload?.direction === "up" ? "up" : "down"
              )
            };
          case "outline/deleteChapter":
            return { ok: true, value: await deleteChapter(projectDir(payload), String(payload?.chapterId ?? "")) };
          case "outline/addVolume": {
            const result = await addVolume(
              projectDir(payload),
              typeof payload?.title === "string" ? payload.title : void 0
            );
            return { ok: true, value: result };
          }
          case "outline/updateVolume": {
            const patch = payload?.patch ?? {};
            if (typeof payload?.title === "string") patch.title = payload.title;
            return {
              ok: true,
              value: await updateVolume(projectDir(payload), String(payload?.volumeId ?? ""), patch)
            };
          }
          case "outline/moveVolume":
            return {
              ok: true,
              value: await moveVolume(
                projectDir(payload),
                String(payload?.volumeId ?? ""),
                payload?.direction === "up" ? "up" : "down"
              )
            };
          case "outline/deleteVolume":
            return { ok: true, value: await deleteVolume(projectDir(payload), String(payload?.volumeId ?? "")) };
          case "chat/list":
            return { ok: true, value: { sessions: await listChatSessions(projectDir(payload)) } };
          case "chat/add":
            return {
              ok: true,
              value: { sessions: await addChatSession(projectDir(payload), String(payload?.sessionId ?? "")) }
            };
          case "outline/moveScene":
            return {
              ok: true,
              value: await moveScene(
                projectDir(payload),
                String(payload?.sceneId ?? ""),
                payload?.direction === "up" ? "up" : "down"
              )
            };
          case "outline/deleteScene":
            return { ok: true, value: await deleteScene(projectDir(payload), String(payload?.sceneId ?? "")) };
          case "anchor/list":
            return { ok: true, value: { anchors: await listAnchors(projectDir(payload)) } };
          case "aiConfig/read": {
            const dir = projectDir(payload);
            return { ok: true, value: { config: await readAiConfig(dir), defaults: DEFAULT_AI_CONFIG } };
          }
          case "aiConfig/update": {
            const dir = projectDir(payload);
            const config = await writeAiConfig(dir, payload?.config);
            return { ok: true, value: { config, defaults: DEFAULT_AI_CONFIG } };
          }
          case "aiConfig/complete": {
            const dir = projectDir(payload);
            const field = payload?.field;
            if (!isAiCompleteField(field)) {
              throw new NovelError("novel/invalid-input", `field must be one of: ${AI_COMPLETE_FIELDS.join(", ")}`);
            }
            const instruction = typeof payload?.instruction === "string" ? payload.instruction.trim() : "";
            if (instruction === "") {
              throw new NovelError("novel/invalid-input", "instruction is required");
            }
            const text2 = await completeAiPrompt(ctx, dir, field, instruction);
            return { ok: true, value: { field, text: text2 } };
          }
          case "selection/run": {
            const dir = projectDir(payload);
            const actionId = typeof payload?.actionId === "string" ? payload.actionId : "";
            const config = await readAiConfig(dir);
            const action = config.selection.actions.find((candidate) => candidate.id === actionId);
            if (!action) throw new NovelError("novel/invalid-input", "unknown selection action");
            if (!action.enabled) throw new NovelError("novel/invalid-input", "selection action is disabled");
            const text2 = typeof payload?.text === "string" ? payload.text : "";
            if (text2.trim() === "") throw new NovelError("novel/invalid-input", "text is required");
            const before = typeof payload?.before === "string" ? payload.before : "";
            const after = typeof payload?.after === "string" ? payload.after : "";
            const result = await runSelectionAction(ctx, dir, action, { text: text2, before, after });
            return { ok: true, value: { actionId, text: result } };
          }
          case "companion/list":
            return { ok: true, value: { comments: await listCompanionComments(projectDir(payload)) } };
          case "companion/run": {
            const dir = projectDir(payload);
            const sceneId = typeof payload?.sceneId === "string" ? payload.sceneId : "";
            const actionId = typeof payload?.actionId === "string" ? payload.actionId : "";
            const paragraph = typeof payload?.paragraph === "string" ? payload.paragraph.trim() : "";
            if (sceneId === "") throw new NovelError("novel/invalid-input", "sceneId is required");
            if (paragraph === "") throw new NovelError("novel/invalid-input", "paragraph is required");
            const config = await readAiConfig(dir);
            if (!config.companion.enabled) throw new NovelError("novel/invalid-input", "companion mode is disabled");
            const action = config.companion.actions.find((candidate) => candidate.id === actionId);
            if (!action) throw new NovelError("novel/invalid-input", "unknown companion action");
            if (!action.enabled) throw new NovelError("novel/invalid-input", "companion action is disabled");
            const before = typeof payload?.before === "string" ? payload.before : "";
            const after = typeof payload?.after === "string" ? payload.after : "";
            const mode = config.companion.mode;
            const workContext = mode === "deep" ? await buildCompanionWorkContext(dir, sceneId) : "";
            const text2 = await runCompanionAction(ctx, dir, action, { paragraph, before, after }, mode, workContext);
            const result = await addCompanionComment(dir, {
              sceneId,
              actionId: action.id,
              actionLabel: action.label,
              paragraph,
              text: text2
            });
            return { ok: true, value: { comment: result.comment } };
          }
          case "companion/delete": {
            const id = typeof payload?.id === "string" ? payload.id : "";
            if (id === "") throw new NovelError("novel/invalid-input", "id is required");
            const result = await deleteCompanionComment(projectDir(payload), id);
            return { ok: true, value: result };
          }
          case "anchor/add": {
            const dir = projectDir(payload);
            const sceneId = typeof payload?.sceneId === "string" ? payload.sceneId : "";
            const text2 = typeof payload?.text === "string" ? payload.text : "";
            let coordinates = emptyCoordinates();
            let status = "ready";
            let error;
            try {
              coordinates = await parseAnchorCoordinates(ctx, dir, text2);
            } catch (cause) {
              status = "failed";
              error = cause instanceof Error ? cause.message : String(cause);
            }
            const result = await addAnchor(dir, {
              sceneId,
              text: text2,
              ...coordinates,
              status,
              ...error ? { error } : {}
            });
            return { ok: true, value: result };
          }
          case "anchor/update": {
            const patch = payload?.patch ?? {};
            return {
              ok: true,
              value: await updateAnchor(projectDir(payload), String(payload?.id ?? ""), patch)
            };
          }
          case "anchor/delete":
            return { ok: true, value: await deleteAnchor(projectDir(payload), String(payload?.id ?? "")) };
          case "usage/read":
            return { ok: true, value: { usage: await readProjectUsage(projectDir(payload)) } };
          default:
            return {
              ok: false,
              error: { code: "novel/unknown-endpoint", message: `Unknown endpoint "${endpoint}"`, details: {} }
            };
        }
      } catch (error) {
        return errorResult(error);
      }
    });
  });
  ctx.tools.register({
    name: "novel_read",
    description: "Read a novel project managed by the Novel Panel: project overview, outline (volumes/chapters/scenes with word counts and status), stats, the story anchor list, or one scene's text with its revision. The project is the session working directory when it contains novel.yml, or pass `path`.",
    parameters: {
      type: "object",
      properties: {
        path: { type: "string", description: "Novel project directory. Defaults to the session working directory." },
        what: {
          type: "string",
          enum: ["project", "outline", "stats", "scene", "anchors"],
          description: "What to read. `scene` requires sceneId; `anchors` returns the story anchor list."
        },
        sceneId: { type: "string", description: "Scene id from the outline; required when what is scene." }
      },
      required: ["what"],
      additionalProperties: false
    },
    output: JSON_OUTPUT,
    execute: async (args, exec) => {
      const dir = await resolveToolDir(ctx, exec, args?.path);
      const what = args?.what;
      if (what === "anchors") {
        return await listAnchors(dir);
      }
      if (what === "stats") {
        const project = await projectView(dir);
        return {
          path: project.path,
          title: project.title,
          revision: project.revision,
          totalWords: project.totalWords,
          sceneCount: project.sceneCount
        };
      }
      if (what === "scene") {
        if (typeof args?.sceneId !== "string" || args.sceneId === "") {
          throw new NovelError("novel/invalid-input", "sceneId is required when what is scene");
        }
        return await readScene(dir, args.sceneId);
      }
      if (what === "project" || what === "outline") {
        return summarizeProject(await projectView(dir));
      }
      throw new NovelError("novel/invalid-input", "what must be one of: project, outline, stats, scene, anchors");
    }
  });
  ctx.tools.register({
    name: "novel_update",
    description: "Change a novel project managed by the Novel Panel. Actions: `scene.write` replaces a scene's text (pass baseRevision from a prior read to detect concurrent edits), `scene.add` creates a new scene in a chapter, `scene.update` changes a scene's title, summary, status, POV, characters, targetWords, conflict, hook, foreshadowing, or notes, `scene.move` reorders a scene within its chapter, `scene.delete` removes a scene and its file, `chapter.add` creates a chapter in a volume, `chapter.update` changes a chapter's title, summary, status, or targetWords, `chapter.move` reorders a chapter within its volume, `chapter.delete` removes a chapter and all its scene files, `volume.add` creates a new volume, `volume.update` changes a volume's title, summary, or status, `volume.move` reorders a volume, `volume.delete` removes a volume and all its chapters, scenes and prose files, `anchor.delete` removes a story anchor by anchorId. The open workbench refreshes from the files.",
    parameters: {
      type: "object",
      properties: {
        path: { type: "string", description: "Novel project directory. Defaults to the session working directory." },
        action: {
          type: "string",
          enum: ["scene.write", "scene.add", "scene.update", "scene.move", "scene.delete", "chapter.add", "chapter.update", "chapter.move", "chapter.delete", "volume.add", "volume.update", "volume.move", "volume.delete", "anchor.delete"],
          description: "The change to apply."
        },
        sceneId: { type: "string", description: "Target scene id for scene.write and scene.update." },
        anchorId: { type: "string", description: "Target anchor id for anchor.delete." },
        text: { type: "string", description: "Full new scene text for scene.write." },
        baseRevision: { type: "string", description: "Revision from a prior scene read; when given, a stale value fails instead of overwriting." },
        chapterId: { type: "string", description: "Target chapter id for scene.add." },
        volumeId: { type: "string", description: "Target volume id for chapter.add and all volume.* actions." },
        chapterTitle: { type: "string", description: "Chapter title for chapter.add, or a convenience title for chapter.update." },
        volumeTitle: { type: "string", description: "Volume title for volume.add, or a convenience title for volume.update." },
        direction: { type: "string", enum: ["up", "down"], description: "Move direction for scene.move, chapter.move and volume.move." },
        title: { type: "string", description: "Scene title for scene.add, or a convenience title for scene.update." },
        patch: {
          type: "object",
          description: "Scene fields for scene.update, chapter fields (title, summary, status, targetWords) for chapter.update, or volume fields (title, summary, status) for volume.update.",
          properties: {
            title: { type: "string" },
            summary: { type: "string" },
            status: { type: "string" },
            pov: { type: "string" },
            characters: { type: "array", items: { type: "string" } },
            targetWords: { type: "number" },
            conflict: { type: "string" },
            hook: { type: "string" },
            foreshadowing: { type: "string" },
            notes: { type: "string" }
          },
          additionalProperties: false
        }
      },
      required: ["action"],
      additionalProperties: false
    },
    output: JSON_OUTPUT,
    execute: async (args, exec) => {
      const dir = await resolveToolDir(ctx, exec, args?.path);
      const action = args?.action;
      if (action === "scene.write") {
        if (typeof args?.sceneId !== "string" || args.sceneId === "") {
          throw new NovelError("novel/invalid-input", "sceneId is required for scene.write");
        }
        if (typeof args?.text !== "string") throw new NovelError("novel/invalid-input", "text is required for scene.write");
        const result = await writeScene(dir, args.sceneId, args.text, typeof args?.baseRevision === "string" ? args.baseRevision : void 0);
        const project = await projectView(dir);
        return { ...result, projectRevision: project.revision, totalWords: project.totalWords };
      }
      if (action === "scene.add") {
        if (typeof args?.chapterId !== "string" || args.chapterId === "") {
          throw new NovelError("novel/invalid-input", "chapterId is required for scene.add");
        }
        const result = await addScene(dir, args.chapterId, typeof args?.title === "string" ? args.title : void 0);
        return {
          sceneId: result.sceneId,
          projectRevision: result.project.revision,
          sceneCount: result.project.sceneCount,
          outline: result.project.outline
        };
      }
      if (action === "scene.update") {
        if (typeof args?.sceneId !== "string" || args.sceneId === "") {
          throw new NovelError("novel/invalid-input", "sceneId is required for scene.update");
        }
        const patch = { ...args?.patch && typeof args.patch === "object" ? args.patch : {} };
        if (typeof args?.title === "string") patch.title = args.title;
        const project = await updateScene(dir, args.sceneId, patch);
        return { projectRevision: project.revision, outline: project.outline };
      }
      if (action === "scene.move") {
        if (typeof args?.sceneId !== "string" || args.sceneId === "") {
          throw new NovelError("novel/invalid-input", "sceneId is required for scene.move");
        }
        const project = await moveScene(dir, args.sceneId, args?.direction === "up" ? "up" : "down");
        return { projectRevision: project.revision, outline: project.outline };
      }
      if (action === "scene.delete") {
        if (typeof args?.sceneId !== "string" || args.sceneId === "") {
          throw new NovelError("novel/invalid-input", "sceneId is required for scene.delete");
        }
        const project = await deleteScene(dir, args.sceneId);
        return { projectRevision: project.revision, sceneCount: project.sceneCount, outline: project.outline };
      }
      if (action === "chapter.add") {
        if (typeof args?.volumeId !== "string" || args.volumeId === "") {
          throw new NovelError("novel/invalid-input", "volumeId is required for chapter.add");
        }
        const result = await addChapter(dir, args.volumeId, typeof args?.chapterTitle === "string" ? args.chapterTitle : void 0);
        return { chapterId: result.chapterId, projectRevision: result.project.revision, outline: result.project.outline };
      }
      if (action === "chapter.update") {
        if (typeof args?.chapterId !== "string" || args.chapterId === "") {
          throw new NovelError("novel/invalid-input", "chapterId is required for chapter.update");
        }
        const patch = { ...args?.patch && typeof args.patch === "object" ? args.patch : {} };
        if (typeof args?.chapterTitle === "string") patch.title = args.chapterTitle;
        const project = await updateChapter(dir, args.chapterId, patch);
        return { projectRevision: project.revision, outline: project.outline };
      }
      if (action === "chapter.move") {
        if (typeof args?.chapterId !== "string" || args.chapterId === "") {
          throw new NovelError("novel/invalid-input", "chapterId is required for chapter.move");
        }
        const project = await moveChapter(dir, args.chapterId, args?.direction === "up" ? "up" : "down");
        return { projectRevision: project.revision, outline: project.outline };
      }
      if (action === "chapter.delete") {
        if (typeof args?.chapterId !== "string" || args.chapterId === "") {
          throw new NovelError("novel/invalid-input", "chapterId is required for chapter.delete");
        }
        const project = await deleteChapter(dir, args.chapterId);
        return { projectRevision: project.revision, sceneCount: project.sceneCount, outline: project.outline };
      }
      if (action === "volume.add") {
        const result = await addVolume(dir, typeof args?.volumeTitle === "string" ? args.volumeTitle : void 0);
        return { volumeId: result.volumeId, projectRevision: result.project.revision, outline: result.project.outline };
      }
      if (action === "volume.update") {
        if (typeof args?.volumeId !== "string" || args.volumeId === "") {
          throw new NovelError("novel/invalid-input", "volumeId is required for volume.update");
        }
        const patch = { ...args?.patch && typeof args.patch === "object" ? args.patch : {} };
        if (typeof args?.volumeTitle === "string") patch.title = args.volumeTitle;
        const project = await updateVolume(dir, args.volumeId, patch);
        return { projectRevision: project.revision, outline: project.outline };
      }
      if (action === "volume.move") {
        if (typeof args?.volumeId !== "string" || args.volumeId === "") {
          throw new NovelError("novel/invalid-input", "volumeId is required for volume.move");
        }
        const project = await moveVolume(dir, args.volumeId, args?.direction === "up" ? "up" : "down");
        return { projectRevision: project.revision, outline: project.outline };
      }
      if (action === "volume.delete") {
        if (typeof args?.volumeId !== "string" || args.volumeId === "") {
          throw new NovelError("novel/invalid-input", "volumeId is required for volume.delete");
        }
        const project = await deleteVolume(dir, args.volumeId);
        return { projectRevision: project.revision, sceneCount: project.sceneCount, outline: project.outline };
      }
      if (action === "anchor.delete") {
        if (typeof args?.anchorId !== "string" || args.anchorId === "") {
          throw new NovelError("novel/invalid-input", "anchorId is required for anchor.delete");
        }
        const result = await deleteAnchor(dir, args.anchorId);
        return { anchorId: args.anchorId, projectRevision: result.project.revision };
      }
      throw new NovelError("novel/invalid-input", "action must be one of: scene.write, scene.add, scene.update, scene.move, scene.delete, chapter.add, chapter.update, chapter.move, chapter.delete, volume.add, volume.update, volume.move, volume.delete, anchor.delete");
    }
  });
}
export {
  apply,
  inject
};
