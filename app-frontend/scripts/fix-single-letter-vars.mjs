/**
 * Renames single-letter variable bindings in TS/TSX files.
 *
 * Renames: for-of/for-in/for-loop locals, const/let bindings, named-function params, catch clauses.
 * Skips:  arrow-function / callback-expression parameters (lambdas), including .sort((a, b) => …);
 *         catch-clause bindings (keep `e`, `err`, etc.).
 *
 * Run: node scripts/fix-single-letter-vars.mjs
 */
import fs from 'fs';
import path from 'path';
import ts from 'typescript';

const SRC = path.resolve('src');
const COMPILER_OPTIONS = {
  allowJs: true,
  jsx: ts.JsxEmit.React,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  skipLibCheck: true,
};

const SINGULAR = {
  rows: 'row', entries: 'entry', categories: 'category', subcategories: 'subcategory',
  members: 'member', teamMembers: 'member', expenses: 'expense', headers: 'header',
  keys: 'key', labels: 'label', months: 'month', years: 'year', accounts: 'account',
  teams: 'team', notes: 'note', folders: 'folder', recipes: 'recipe', targets: 'target',
  events: 'event', series: 'seriesItem', usernames: 'username', descriptions: 'description',
  groups: 'group', values: 'value', items: 'item', nodes: 'node', paths: 'path', logs: 'log',
  results: 'result', lines: 'line', points: 'point', datasets: 'dataset', subRows: 'subRow',
  filteredRows: 'filteredRow', preparedRows: 'preparedRow', flatForView: 'viewRow',
  tree: 'categoryNode', list: 'item', arr: 'item', subs: 'subcategory', subList: 'subcategory',
  subcats: 'subcategory', cats: 'category', rawTeams: 'rawTeam', invitedTeams: 'invitedTeam',
  activeTeams: 'activeTeam', otherTeams: 'otherTeam', allSeries: 'seriesItem', grouped: 'group',
  entriesEditable: 'editableEntry', entriesArr: 'entryItem', ctxSubcategories: 'ctxSubcategory',
  reportExpenses: 'reportExpense', newSet: 'username', oldSet: 'username',
};

function walk(dir, files = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, files);
    else if (/\.(ts|tsx)$/.test(ent.name)) files.push(p);
  }
  return files;
}

function isSingleLetter(name) {
  return /^[a-zA-Z]$/.test(name);
}

function singularFromIterable(text) {
  if (!text) return 'item';
  const id = text.trim().replace(/\?.*$/, '').replace(/\s/g, '');
  if (SINGULAR[id]) return SINGULAR[id];
  if (id.endsWith('ies')) return id.slice(0, -3) + 'y';
  if (id.endsWith('ses') || id.endsWith('xes') || id.endsWith('zes') || id.endsWith('ches') || id.endsWith('shes'))
    return id.slice(0, -2);
  if (id.endsWith('s') && id.length > 1) return id.slice(0, -1);
  return 'item';
}

function isLambdaParameter(node) {
  const parent = node.parent;
  if (!parent || !ts.isParameter(parent)) return false;
  const fn = parent.parent;
  return fn != null && (ts.isArrowFunction(fn) || ts.isFunctionExpression(fn));
}

function pickName(node, sourceFile) {
  const old = node.text;
  const decl = node.parent;

  if (decl && ts.isVariableDeclaration(decl) && decl.initializer) {
    const init = decl.initializer;
    if (ts.isCallExpression(init) && init.expression.getText(sourceFile) === 'useT') return 'translate';
    if (ts.isNewExpression(init) && init.expression.getText(sourceFile) === 'Date') return 'date';
  }

  if (decl && ts.isVariableDeclaration(decl) && decl.parent && ts.isVariableDeclarationList(decl.parent)) {
    const stmt = decl.parent.parent;
    if (stmt && ts.isForOfStatement(stmt)) {
      const expr = stmt.expression.getText(sourceFile);
      const base = expr.includes('.') ? expr.split('.').pop() : expr;
      return singularFromIterable(base.replace(/\?\?.*$/, '').split(/[\[\(]/)[0]);
    }
    if (stmt && ts.isForInStatement(stmt)) return 'key';
    if (stmt && ts.isForStatement(stmt) && decl.parent === stmt.initializer) {
      if (old === 'i' || old === 'j' || old === 'k') return old === 'j' ? 'innerIndex' : old === 'k' ? 'keyIndex' : 'index';
      if (old === 'y') return 'year';
    }
  }

  if (node.parent && ts.isParameter(node.parent)) {
    const typeStr = node.parent.type?.getText(sourceFile) ?? '';
    if (/Theme/i.test(typeStr)) return 'theme';
    if (/Event/i.test(typeStr)) return 'event';
  }

  const defaults = {
    c: 'category', d: 'date', e: 'entry', f: 'folder', g: 'group',
    h: 'hash', i: 'index', j: 'json', k: 'key', l: 'label', m: 'member', n: 'num',
    o: 'item', p: 'payload', q: 'query', r: 'row', s: 'subcategory', t: 'text',
    u: 'user', v: 'value', w: 'item', x: 'item', y: 'year', z: 'item',
  };
  return defaults[old] ?? 'item';
}

function isBindingIdentifier(node) {
  if (!ts.isIdentifier(node) || !isSingleLetter(node.text)) return false;
  const parent = node.parent;
  if (ts.isVariableDeclaration(parent) && parent.name === node) return true;
  if (ts.isParameter(parent) && parent.name === node) {
    if (isLambdaParameter(node)) return false;
    return true;
  }
  if (ts.isCatchClause(parent) && parent.variableDeclaration?.name === node) return false;
  if (ts.isBindingElement(parent) && parent.name === node) return true;
  return false;
}

function resolveSymbol(checker, node) {
  let sym = checker.getSymbolAtLocation(node);
  if (!sym) return null;
  while (sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym);
  return sym;
}

function collectBindings(sourceFile, checker) {
  const bindings = [];
  function visit(node) {
    if (ts.isTypeParameterDeclaration(node)) return;
    if (isBindingIdentifier(node)) {
      const newName = pickName(node, sourceFile);
      if (newName.length > 1 && newName !== node.text) bindings.push({ node, newName });
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return bindings;
}

function findReferencePositions(sourceFile, checker, bindingNode) {
  const bindingSymbol = resolveSymbol(checker, bindingNode);
  if (!bindingSymbol) return [bindingNode.getStart(sourceFile)];

  const positions = [];
  function visit(node) {
    if (ts.isIdentifier(node) && node.text === bindingNode.text) {
      const sym = resolveSymbol(checker, node);
      if (sym === bindingSymbol) positions.push(node.getStart(sourceFile));
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return positions;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function load(filePath, text) {
  const absPath = path.resolve(filePath);
  const host = ts.createCompilerHost(COMPILER_OPTIONS, true);
  const readFile = host.readFile.bind(host);
  host.readFile = (fileName) => {
    if (path.resolve(fileName) === absPath) return text;
    return readFile(fileName);
  };

  const program = ts.createProgram([absPath], COMPILER_OPTIONS, host);
  const sourceFile = program.getSourceFile(absPath);
  if (!sourceFile) {
    throw new Error(`Failed to parse ${absPath}`);
  }
  return { sourceFile, checker: program.getTypeChecker() };
}

function processFile(filePath) {
  let text = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  for (let pass = 0; pass < 50; pass++) {
    const { sourceFile, checker } = load(filePath, text);
    const bindings = collectBindings(sourceFile, checker);
    if (bindings.length === 0) break;

    const binding = bindings[0];
    const positions = findReferencePositions(sourceFile, checker, binding.node);
    const oldName = binding.node.text;
    let newName = binding.newName;
    if (new RegExp(`\\b${escapeRegExp(newName)}\\b`).test(text) && newName !== oldName) {
      let suffix = 2;
      while (new RegExp(`\\b${escapeRegExp(newName)}\\b`).test(text)) newName = binding.newName + suffix++;
    }

    for (const pos of [...new Set(positions)].sort((a, b) => b - a)) {
      text = text.slice(0, pos) + newName + text.slice(pos + oldName.length);
    }
    changed = true;
  }

  if (changed) fs.writeFileSync(filePath, text, 'utf8');
  return changed;
}

const changed = [];
for (const file of walk(SRC)) {
  if (processFile(file)) changed.push(path.relative(SRC, file));
}
console.log(`Changed ${changed.length} files`);
