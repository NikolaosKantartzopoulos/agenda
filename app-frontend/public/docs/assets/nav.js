(function () {
  var NAV = [
    { section: 'Start', items: [
      { id: 'index', label: 'Home', href: '/docs/index.html' },
      { id: 'overview', label: 'Overview', href: '/docs/pages/overview.html' },
      { id: 'ai-workflows', label: 'Codex & LLM workflows', href: '/docs/pages/ai-workflows.html' },
      { id: 'demo', label: 'First run', href: '/docs/pages/demo.html' },
      { id: 'local-dev', label: 'Local development', href: '/docs/pages/local-dev.html' },
    ]},
    { section: 'Product', items: [
      { id: 'product', label: 'Domains overview', href: '/docs/pages/product.html' },
      { id: 'data-model', label: 'Data model', href: '/docs/pages/data-model.html' },
    ]},
    { section: 'Module deep dives', items: [
      { id: 'module-auth', label: 'Auth & teams', href: '/docs/pages/modules/auth-teams.html' },
      { id: 'module-finances', label: 'Finances', href: '/docs/pages/modules/finances.html' },
      { id: 'module-calendar', label: 'Calendar', href: '/docs/pages/modules/calendar.html' },
      { id: 'module-notes', label: 'Notes', href: '/docs/pages/modules/notes.html' },
      { id: 'module-shopping', label: 'Shopping', href: '/docs/pages/modules/shopping.html' },
      { id: 'module-health', label: 'Health', href: '/docs/pages/modules/health.html' },
      { id: 'module-targets', label: 'Targets', href: '/docs/pages/modules/targets.html' },
      { id: 'module-recipes', label: 'Recipes', href: '/docs/pages/modules/recipes.html' },
      { id: 'module-info', label: 'Info', href: '/docs/pages/modules/info.html' },
    ]},
    { section: 'Architecture', items: [
      { id: 'architecture', label: 'Repo structure', href: '/docs/pages/architecture.html' },
      { id: 'frontend', label: 'Frontend', href: '/docs/pages/frontend.html' },
      { id: 'infrastructure', label: 'CI and deployment', href: '/docs/pages/infrastructure.html' },
    ]},
    { section: 'Backend', items: [
      { id: 'backend', label: 'Overview', href: '/docs/pages/backend.html' },
      { id: 'gradle', label: 'Gradle & build', href: '/docs/pages/gradle.html' },
      { id: 'testing', label: 'Testing & QA', href: '/docs/pages/testing.html' },
      { id: 'security', label: 'Security & auth', href: '/docs/pages/security.html' },
      { id: 'observability', label: 'Observability', href: '/docs/pages/observability.html' },
      { id: 'schedulers', label: 'Schedulers', href: '/docs/pages/schedulers.html' },
    ]},
    { section: 'Engineering', items: [
      { id: 'engineering-studies', label: 'Study map → code', href: '/docs/pages/engineering-studies.html' },
      { id: 'explain-analyze', label: 'Optimisation · EXPLAIN', href: '/docs/pages/explain-analyze-sargability.html' },
      { id: 'home-page-optimization', label: 'Optimisation · Home page', href: '/docs/pages/home-page-optimization.html' },
      { id: 'calendar-page-optimization', label: 'Optimisation · Calendar page', href: '/docs/pages/calendar-page-optimization.html' },
      { id: 'concurrency-hardening', label: 'Optimisation · Concurrency', href: '/docs/pages/concurrency-hardening.html' },
      { id: 'decisions', label: 'Key decisions', href: '/docs/pages/decisions.html' },
      { id: 'roadmap', label: 'Trade-offs & roadmap', href: '/docs/pages/roadmap.html' },
    ]},
  ];

  var MOBILE_NAV_MQ = window.matchMedia('(max-width: 1024px)');

  var page = document.body.getAttribute('data-page') || 'index';
  var mount = document.getElementById('docs-nav');
  if (!mount) return;

  var html =
    '<a href="/" class="docs-nav-app-btn">← Back to app</a>';
  NAV.forEach(function (group) {
    html += '<section class="docs-nav-group"><h2 class="docs-nav-section">' +
      group.section + '</h2><ul>';
    group.items.forEach(function (item) {
      var current = item.id === page ? ' aria-current="page"' : '';
      html += '<li><a href="' + item.href + '"' + current + '>' + item.label + '</a></li>';
    });
    html += '</ul></section>';
  });
  mount.setAttribute('aria-label', 'Documentation');
  mount.innerHTML = html;

  // Highlight the common tokens in the docs' source and command examples.
  // Keep the text intact so the snippets can still be selected and copied.
  var codeToken = new RegExp([
    /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/|^[ \t]*#[^\n]*)/,
    /(?<string>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/,
    /(?<annotation>@[\w$]+|--[\w-]+|^[\w.-]+(?==))/,
    /(?<keyword>\b(?:AND|AS|CAST|FROM|GET|POST|SELECT|TIME ZONE|WHERE|await|boolean|case|class|const|def|else|export|false|if|import|let|new|null|private|public|return|static|throw|true|var|void)\b)/,
    /(?<number>\b\d+(?:\.\d+)?\b)/,
  ].map(function (pattern) { return pattern.source; }).join('|'), 'gm');
  document.querySelectorAll('.docs-main pre > code').forEach(function (code) {
    var source = code.textContent;
    var fragment = document.createDocumentFragment();
    var end = 0;
    for (var match of source.matchAll(codeToken)) {
      fragment.append(source.slice(end, match.index));
      var category = Object.keys(match.groups).find(function (key) {
        return match.groups[key] !== undefined;
      });
      var token = document.createElement('span');
      token.className = 'docs-code-' + category;
      token.textContent = match[0];
      fragment.append(token);
      end = match.index + match[0].length;
    }
    fragment.append(source.slice(end));
    code.replaceChildren(fragment);
  });

  var sidebar = document.querySelector('.docs-sidebar');
  if (!sidebar) return;

  sidebar.id = 'docs-sidebar';

  var backdrop = document.createElement('div');
  backdrop.className = 'docs-sidebar-backdrop';
  backdrop.hidden = true;
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.appendChild(backdrop);

  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'docs-nav-toggle';
  toggle.setAttribute('aria-controls', 'docs-sidebar');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open documentation menu');
  toggle.innerHTML =
    '<svg class="icon-menu" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h16v2H4v-2z"/>' +
    '</svg>' +
    '<svg class="icon-close" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l5.6-5.6L17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6 6.4 5z"/>' +
    '</svg>';
  document.body.appendChild(toggle);

  function isMobileNav() {
    return MOBILE_NAV_MQ.matches;
  }

  function setNavOpen(open) {
    if (!isMobileNav()) {
      document.body.classList.remove('docs-nav-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open documentation menu');
      backdrop.hidden = true;
      backdrop.setAttribute('aria-hidden', 'true');
      return;
    }

    document.body.classList.toggle('docs-nav-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close documentation menu' : 'Open documentation menu');
    backdrop.hidden = !open;
    backdrop.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  function closeNav() {
    setNavOpen(false);
  }

  toggle.addEventListener('click', function () {
    setNavOpen(!document.body.classList.contains('docs-nav-open'));
  });

  backdrop.addEventListener('click', closeNav);

  mount.addEventListener('click', function (event) {
    var link = event.target.closest('a');
    if (link && isMobileNav()) {
      closeNav();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeNav();
    }
  });

  MOBILE_NAV_MQ.addEventListener('change', function () {
    closeNav();
  });
})();
