/* ==========================================================================
 * X++ playground — in-browser editor + runner (interpreter: xpp-interpreter.js)
 * ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------ utilities */

  function b64urlEncode(s) {
    const b64 = btoa(unescape(encodeURIComponent(s)));
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(s) {
    let t = s.replace(/-/g, '+').replace(/_/g, '/');
    while (t.length % 4) t += '=';
    return decodeURIComponent(escape(atob(t)));
  }

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function ansiToHtml(s) {
    const map = {
      '1': 'font-weight:700',
      '2': 'opacity:0.65',
      '4': 'text-decoration:underline',
      '31': 'color:#fb7185',
      '32': 'color:#34d399',
      '33': 'color:#fbbf24',
      '34': 'color:#60a5fa',
      '35': 'color:#c084fc',
      '36': 'color:#22d3ee',
    };
    let open = 0;
    const escaped = escapeHtml(s);
    const out = escaped.replace(/\x1b\[(\d+)m/g, function (_, code) {
      if (code === '0') {
        const close = '</span>'.repeat(open);
        open = 0;
        return close;
      }
      if (map[code]) {
        open++;
        return '<span style="' + map[code] + '">';
      }
      return '';
    });
    return out + '</span>'.repeat(open);
  }

  /* -------------------------------------------------------------- examples */

  const EXAMPLES = {
    '001_mathx_basics': {
      label: 'mathX Core Operations [XITR]',
      code: "RNM = XITR\nuse mathX\n\nout \"=== mathX Basics ===\"\nval = mathX.sqrt(256)\nout \"sqrt(256) =\", val\n\nhypot = mathX.sqrt(mathX.pow(3, 2) + mathX.pow(4, 2))\nout \"hypotenuse 3-4-5 =\", hypot\n\nout \"pi =\", mathX.pi\nout \"e  =\", mathX.e\nout \"log(e) =\", mathX.log(mathX.e)\n",
      input: '',
    },
    '005_xnum_vector_math': {
      label: 'Xnum Vector Operations [XITR]',
      code: "RNM = XITR\nuse Xnum\n\nv1 = [1.0, 2.0, 3.0]\nv2 = [4.0, 5.0, 6.0]\n\ndp = Xnum.dot(v1, v2)\nout \"Dot Product v1 . v2 =\", dp\n\nn1 = Xnum.norm(v1)\nout \"Norm of v1 =\", n1\n\ncp = Xnum.cross(v1, v2)\nout \"Cross Product v1 x v2 =\", cp\n",
      input: '',
    },
    '008_xlin_determinants': {
      label: 'Xlin Matrix Determinants [ZITR]',
      code: "RNM = ZITR\nuse Xlin\n\nm2 = [[4, 7], [2, 6]]\ndet2 = Xlin.det(m2)\nout \"Det 2x2 [[4,7],[2,6]] =\", det2\n\nm3 = [[1, 2, 3], [0, 1, 4], [5, 6, 0]]\ndet3 = Xlin.det(m3)\nout \"Det 3x3 =\", det3\ntr = Xlin.trace(m3)\nout \"Trace 3x3 =\", tr\n",
      input: '',
    },
    '011_xcas_symbolic_diff': {
      label: 'XCAS Symbolic Differentiation [XITR]',
      code: "RNM = XITR\nuse XCAS\n\nexpr1 = \"x^3 + 4*x^2 - 5*x + 7\"\nd1 = XCAS.diff(expr1, \"x\")\nout \"d/dx (\" + expr1 + \") =\"\nout \"  ->\", d1\n\nexpr2 = \"sin(x) + cos(x)\"\nd2 = XCAS.diff(expr2, \"x\")\nout \"d/dx (\" + expr2 + \") =\"\nout \"  ->\", d2\n",
      input: '',
    },
    '014_xcalculus_derivative': {
      label: 'XCalculus Numerical Derivatives [XCOM]',
      code: "RNM = XCOM\nuse XCalculus\n\nfn f(x):\n  return x * x * x\nend\n\ndf = XCalculus.derivative(f, 2.0)\nout \"f(x) = x^3 at x=2\"\nout \"f'(2)  approx =\", df\nout \"Exact is 3*2^2 = 12.0\"\n",
      input: '',
    },
    '018_xsci_numerical_quad': {
      label: 'Xsci Quadrature Integration [XITR]',
      code: "RNM = XITR\nuse Xsci\n\nfn integrand(x):\n  return x * x + 2.0 * x\nend\n\nres = Xsci.quad(integrand, 0.0, 2.0)\nout \"=== Xsci Adaptive Quad ===\"\nout \"Integral value:\", res[\"value\"]\nout \"Estimated err :\", res[\"error\"]\n",
      input: '',
    },
    '022_xplotlib_ascii_graph': {
      label: 'Xplotlib Terminal ASCII Graph [ZITR]',
      code: "RNM = ZITR\nuse Xplotlib\n\ndata = [1.0, 4.0, 9.0, 16.0, 25.0, 16.0, 9.0, 4.0, 1.0]\nout \"=== Xplotlib Terminal Graph ===\"\nchart = Xplotlib.render_ascii(data, 20, 8)\nout chart\n",
      input: '',
    },
    '026_math_physics_projectile': {
      label: 'Combo: Projectile Simulation [ZITR]',
      code: "RNM = ZITR\nuse mathX\nuse Xnum\n\nv0 = 50.0\nangle = 45.0 * (mathX.pi / 180.0)\ng = 9.81\n\nt_flight = (2.0 * v0 * mathX.sin(angle)) / g\nr_max = (v0 * v0 * mathX.sin(2.0 * angle)) / g\nh_max = (v0 * v0 * mathX.pow(mathX.sin(angle), 2)) / (2.0 * g)\n\nout \"=== Ballistic Projectile Simulation ===\"\nout \"Initial Velocity :\", v0, \"m/s\"\nout \"Launch Angle     : 45 degrees\"\nout \"Time of Flight   :\", t_flight, \"s\"\nout \"Maximum Range    :\", r_max, \"m\"\nout \"Peak Height      :\", h_max, \"m\"\n",
      input: '',
    },
    '030_scrapex_html_parse': {
      label: 'ScrapeX HTML Parsing [XITR]',
      code: "RNM = XITR\nuse ScrapeX\n\nhtml = \"<html><body><h1>Welcome to X++</h1><p class='intro'>The future of coding.</p></body></html>\"\ndoc = ScrapeX.parse(html)\nout \"Parsed HTML Document:\", doc[\"tag\"]\n\nh1_node = ScrapeX.select_one(doc, \"h1\")\nout \"H1 Heading:\", ScrapeX.get_text(h1_node)\n\np_node = ScrapeX.select_one(doc, \"p.intro\")\nout \"Intro Paragraph:\", ScrapeX.get_text(p_node)\n",
      input: '',
    },
    '033_xweb_simple_page': {
      label: 'XWeb HTML5 Page Generator [ZITR]',
      code: "RNM = ZITR\nuse XWeb\n\ntitle = \"My X++ Web App\"\nbody = \"<h1>Hello from X++</h1><p>Running under standard RNM.</p>\"\npage = XWeb.page(title, body)\nout \"=== Generated HTML Document ===\"\nout page\n",
      input: '',
    },
    '046_graphix_primitives': {
      label: 'GraphiX 2D Primitives [ZITR]',
      code: "RNM = ZITR\nuse GraphiX\n\nc = GraphiX.create_canvas(800, 600)\nGraphiX.circle(c, 400, 300, 50, \"#ff4444\")\nGraphiX.rect(c, 50, 50, 200, 100, \"#3388ff\")\nGraphiX.line(c, 0, 0, 800, 600, \"#ffffff\")\n\nout \"Canvas Objects Drawn:\", len(c[\"elements\"])\nout \"Canvas Dimensions   :\", c[\"width\"], \"x\", c[\"height\"]\n",
      input: '',
    },
    '052_terminx_colors_styles': {
      label: 'TerminX ANSI Color Palette [ZITR]',
      code: "RNM = ZITR\nuse TerminX\n\nout TerminX.bold(\"=== TerminX Styling Suite ===\")\nout TerminX.green(\"[SUCCESS]\") + \" Pipeline initialized\"\nout TerminX.yellow(\"[WARNING]\") + \" Memory threshold at 80%\"\nout TerminX.red(\"[ERROR]  \") + \" Connection dropped\"\nout TerminX.blue(\"[INFO]   \") + \" Running under ZITR native engine\"\n",
      input: '',
    },
    '057_gamex_sprite_2d_png': {
      label: 'GameX 2D Sprite Loader [ZITR]',
      code: "RNM = ZITR\nuse GameX\n\nsupported = GameX.formats()[\"2d\"]\nout \"Supported 2D Formats Count:\", len(supported)\n\nsprite = GameX.load_sprite(\"player_walk.aseprite\", \"ASEPRITE\")\nout \"Loaded Sprite:\", sprite[\"name\"]\nout \"Sprite Format:\", sprite[\"format\"]\n",
      input: '',
    },
    '062_xanmin8_mobjects': {
      label: 'Xanmin8 Mathematical Objects [ZITR]',
      code: "RNM = ZITR\nuse Xanmin8\n\nc = Xanmin8.Circle(2.5, \"#ff3366\")\ns = Xanmin8.Square(4.0, \"#33ccff\")\ntxt = Xanmin8.MathTex(\"e^{i\pi} + 1 = 0\")\n\nout \"Created Circle  : radius =\", c[\"radius\"]\nout \"Created Square  : side   =\", s[\"side\"]\nout \"Created MathTex : formula=\", txt[\"tex\"]\n",
      input: '',
    },
    '068_os_env_and_paths': {
      label: 'os Environment & Current Directory [ZITR]',
      code: "RNM = ZITR\nuse os\n\ncwd = os.getcwd()\nout \"Current Directory:\", cwd\nout \"OS Platform Name :\", os.name\n\nuser = os.getenv(\"USER\")\nout \"Current User env :\", user\n",
      input: '',
    },
    '073_time_benchmarking': {
      label: 'time Microsecond Precision Profiler [ZITR]',
      code: "RNM = ZITR\nuse time\n\nt0 = time.perf_counter()\ntotal = 0\nloop i from 0 to 10000:\n  total = total + i\nend\nt1 = time.perf_counter()\n\nelapsed = t1 - t0\nout \"Computed Sum :\", total\nout \"Elapsed Time :\", elapsed, \"seconds\"\n",
      input: '',
    },
    '075_random_distributions': {
      label: 'random Sampling & Shuffling [ZITR]',
      code: "RNM = ZITR\nuse random\n\ndice = random.randint(1, 6)\nout \"Dice Roll 1-6:\", dice\n\nval = random.uniform(10.0, 20.0)\nout \"Uniform Float in [10, 20]:\", val\n\nitems = [\"alpha\", \"beta\", \"gamma\", \"delta\"]\nchoice = random.choice(items)\nout \"Random selection:\", choice\n",
      input: '',
    },
    '076_json_serialization': {
      label: 'json Nested Object Serialization [XCOM]',
      code: "RNM = XCOM\nuse json\n\ncfg = {\n  \"app\": \"XPP\",\n  \"version\": \"0.4.5\",\n  \"engines\": [\"ZITR\", \"ZCOM\", \"ZJIT\", \"XCOM\", \"XITR\"],\n  \"active\": True\n}\n\ns = json.dumps(cfg)\nout \"Serialized JSON:\"\nout s\n\nparsed = json.loads(s)\nout \"Parsed back app name:\", parsed[\"app\"]\n",
      input: '',
    },
    '079_collections_counter': {
      label: 'collections Counter Frequencies [ZITR]',
      code: "RNM = ZITR\nuse collections\n\nwords = [\"apple\", \"banana\", \"apple\", \"cherry\", \"banana\", \"apple\"]\ncnt = collections.Counter(words)\nout \"=== Frequency Counter ===\"\nout \"Frequencies:\", cnt\nout \"Most Common:\", cnt.most_common(1)\n",
      input: '',
    },
    '086_sqlite3_create_table': {
      label: 'sqlite3 In-Memory Table Creation [ZITR]',
      code: "RNM = ZITR\nuse sqlite3\n\nconn = sqlite3.connect(\":memory:\")\nsqlite3.execute(conn, \"CREATE TABLE logs (id INT, message TEXT);\")\nsqlite3.execute(conn, \"INSERT INTO logs VALUES (1, 'System started');\")\nsqlite3.execute(conn, \"INSERT INTO logs VALUES (2, 'All tests passed');\")\n\ncur = sqlite3.execute(conn, \"SELECT * FROM logs;\")\nrows = sqlite3.fetchall(cur)\nout \"=== SQLite Records ===\"\nloop r in rows:\n  out \"Log Entry:\", r\nend\n",
      input: '',
    },
    '098_safe_fail_recovery': {
      label: 'Safe/Fail Error Resilience [ZITR]',
      code: "RNM = ZITR\n\nout \"=== Safe / Fail Resilience ===\"\nsafe:\n  out \"Attempting dangerous division:\"\n  denom = 0\n  val = 100 / denom\n  out \"Never reaches here\"\nfail err:\n  out \"Caught handled error successfully!\"\nend\nout \"Program recovered and continues normally\"\n",
      input: '',
    },
    '100_matrix_neural_layer': {
      label: 'Combo: Neural Network Forward Layer [XITR]',
      code: "RNM = XITR\nuse Xnum\nuse mathX\n\nfn sigmoid(x):\n  return 1.0 / (1.0 + mathX.exp(-x))\nend\n\ninputs = [0.5, 0.8]\nweights = [[0.2, 0.4], [0.7, 0.1]]\nbias = [0.1, -0.2]\n\n# Compute z = W * x + b\nz1 = (weights[0][0] * inputs[0]) + (weights[0][1] * inputs[1]) + bias[0]\nz2 = (weights[1][0] * inputs[0]) + (weights[1][1] * inputs[1]) + bias[1]\n\na1 = sigmoid(z1)\na2 = sigmoid(z2)\n\nout \"=== Neural Layer Activation ===\"\nout \"Layer Inputs   :\", inputs\nout \"Neuron 1 Output:\", a1\nout \"Neuron 2 Output:\", a2\n",
      input: '',
    },
    '110_full_stack_xpp_app': {
      label: 'Combo: Full-Stack Integrated App [XITR]',
      code: "RNM = XITR\nuse sqlite3\nuse XWeb\nuse TerminX\n\nout TerminX.banner(\"X++ Full-Stack Demo\", \"magenta\")\n\n# 1. Database layer\nconn = sqlite3.connect(\":memory:\")\nsqlite3.execute(conn, \"CREATE TABLE stats (key TEXT, val INT);\")\nsqlite3.execute(conn, \"INSERT INTO stats VALUES ('visits', 1540);\")\nsqlite3.execute(conn, \"INSERT INTO stats VALUES ('stars', 48);\")\n\nrows = sqlite3.fetchall(sqlite3.execute(conn, \"SELECT * FROM stats;\"))\nout TerminX.green(\"[DB] Stats loaded:\")\nloop r in rows:\n  out \"  *\", r[0], \"=\", r[1]\nend\n\n# 2. Web layer\ndash = XWeb.page(\"System Overview\", \"Database and Web service synchronized.\")\nout TerminX.blue(\"[WEB] Generated dashboard view:\")\nout \"Length of HTML payload:\", len(dash), \"bytes\"\nout TerminX.bold(\"=== Full-Stack Pipeline Complete ===\")\n",
      input: '',
    },
    'xgui_live_preview': {
      label: 'XGUI Interactive Desktop/Web UI [ZITR]',
      code: "RNM = ZITR\nuse XGUI\n\nwin = XGUI.window(\"X++ Dashboard\")\nwin.add(XGUI.heading(\"X++ v0.5.0 Control Panel\"))\nwin.add(XGUI.card(\"System Status\", XGUI.badge(\"ONLINE\") + \" \" + XGUI.label(\"All 35 stdlibs active in browser.\")))\nwin.add(XGUI.progress(85, 100))\nwin.add(XGUI.button(\"Run Diagnostics\", \"alert('X++ Diagnostics OK!')\"))\nwin.show()\n",
      input: '',
    },
    'graphix_visual_canvas': {
      label: 'GraphiX Live SVG Canvas [ZITR]',
      code: "RNM = ZITR\nuse GraphiX\n\nc = GraphiX.create_canvas(520, 300, \"Cosmic Scene\")\nGraphiX.rect(c, 30, 30, 180, 110, \"#3b82f6\")\nGraphiX.circle(c, 320, 150, 75, \"#ec4899\")\nGraphiX.line(c, 20, 260, 500, 260, \"#22d3ee\")\nGraphiX.text(\"X++ GraphiX\", 45, 92, \"#ffffff\")\nGraphiX.show(c)\n",
      input: '',
    },
    'xplotlib_visual_chart': {
      label: 'Xplotlib Live Chart + ASCII [ZITR]',
      code: "RNM = ZITR\nuse Xplotlib\n\nXplotlib.figure()\nXplotlib.title(\"Quadratic Growth\")\nXplotlib.plot([0, 1, 2, 3, 4, 5], [0, 1, 4, 9, 16, 25])\nXplotlib.scatter([0, 1, 2, 3, 4, 5], [0, 1, 4, 9, 16, 25])\nXplotlib.show()\n",
      input: '',
    },
  };

  const DEFAULT_EXAMPLE_KEY = '001_mathx_basics';

  /* ---------------------------------------------------------------- setup */

  document.addEventListener('DOMContentLoaded', function () {
    if (!window.XPP) return;

    const $ = (s) => document.querySelector(s);
    const editor = $('#xpp-editor');
    const highlight = $('#xpp-highlight');
    const gutter = $('#xpp-gutter');
    const output = $('#xpp-output');
    const preview = $('#xpp-preview');
    const tabConsole = $('#pg-tab-console');
    const tabPreview = $('#pg-tab-preview');
    const previewBadge = $('#pg-preview-badge');
    const inputBox = $('#xpp-input');
    const runBtn = $('#pg-run');
    const shareBtn = $('#pg-share');
    const downloadBtn = $('#pg-download');
    const resetBtn = $('#pg-reset');
    const clearBtn = $('#pg-clear');
    const cursorEl = $('#pg-cursor');
    const sel = $('#pg-example');
    const status = $('#pg-status');
    const statusLed = $('#pg-status-led');
    const statusText = $('#pg-status-text');
    const statusMs = $('#pg-status-ms');

    function switchTab(which) {
      const showPrev = which === 'preview';
      output.style.display = showPrev ? 'none' : 'block';
      preview.style.display = showPrev ? 'block' : 'none';
      if (tabConsole) tabConsole.classList.toggle('active', !showPrev);
      if (tabPreview) tabPreview.classList.toggle('active', showPrev);
    }
    if (tabConsole) tabConsole.addEventListener('click', () => switchTab('console'));
    if (tabPreview) tabPreview.addEventListener('click', () => switchTab('preview'));

    function updateCursor() {
      if (!cursorEl) return;
      const pos = editor.selectionStart || 0;
      const before = editor.value.slice(0, pos);
      const lines = before.split('\n');
      cursorEl.textContent = 'Ln ' + lines.length + ', Col ' + (lines[lines.length - 1].length + 1);
    }
    editor.addEventListener('keyup', updateCursor);
    editor.addEventListener('click', updateCursor);

    if (downloadBtn) {
      downloadBtn.addEventListener('click', function () {
        const blob = new Blob([editor.value], { type: 'text/plain;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'main.xp';
        a.click();
        URL.revokeObjectURL(a.href);
      });
    }

    /* ---------------------------------------------------- state restore */

    let suppressSave = false;
    try {
      const savedCode = localStorage.getItem('xpp-pg-code');
      const savedIn = localStorage.getItem('xpp-pg-input');
      if (savedCode !== null) editor.value = savedCode;
      else editor.value = EXAMPLES[DEFAULT_EXAMPLE_KEY].code;
      if (savedIn !== null) inputBox.value = savedIn;
    } catch (e) {
      editor.value = EXAMPLES[DEFAULT_EXAMPLE_KEY].code;
    }

    // deep link: #code=<base64url>
    const applyHash = function () {
      const m = location.hash.match(/^#code=([A-Za-z0-9\-_]+)/);
      if (!m) return;
      try {
        editor.value = b64urlDecode(m[1]);
        suppressSave = true;                 // don't persist deep-linked code
      } catch (e) { }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);

    /* ----------------------------------------------------- example picker */

    Object.keys(EXAMPLES).forEach(function (key) {
      const o = document.createElement('option');
      o.value = key;
      o.textContent = EXAMPLES[key].label;
      sel.appendChild(o);
    });
    const initialOption = document.createElement('option');
    initialOption.value = '';
    initialOption.textContent = 'Examples…';
    sel.insertBefore(initialOption, sel.firstChild);
    sel.value = '';

    sel.addEventListener('change', function () {
      if (!sel.value) return;
      const ex = EXAMPLES[sel.value];
      editor.value = ex.code;
      inputBox.value = ex.input || '';
      sel.value = '';
      render();
      saveState();
      runCode();
    });

    /* --------------------------------------------------------- the editor */

    function render() {
      const code = editor.value;
      if (window.XPPHL) highlight.innerHTML = window.XPPHL.highlight(code) + '\n';
      const lines = code.split('\n').length;
      let g = '';
      for (let i = 1; i <= lines; i++) g += '<span style="display:block">' + i + '</span>';
      gutter.innerHTML = g;
      updateCursor();
    }

    function syncScroll() {
      highlight.scrollTop = editor.scrollTop;
      highlight.scrollLeft = editor.scrollLeft;
      gutter.scrollTop = editor.scrollTop;
    }

    editor.addEventListener('input', function () { render(); saveState(); });
    editor.addEventListener('scroll', syncScroll);
    editor.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = editor.selectionStart, t = editor.selectionEnd;
        editor.value = editor.value.slice(0, s) + '  ' + editor.value.slice(t);
        editor.selectionStart = editor.selectionEnd = s + 2;
        render(); saveState();
      } else if (e.key === 'Enter') {
        // auto-indent (extra indent after a block opener)
        const s = editor.selectionStart;
        const lineStart = editor.value.lastIndexOf('\n', s - 1) + 1;
        const curLine = editor.value.slice(lineStart, s);
        let indent = (curLine.match(/^ */) || [''])[0];
        if (/:\s*$/.test(curLine.trimEnd())) indent += '  ';
        if (indent) {
          e.preventDefault();
          const ins = '\n' + indent;
          editor.value = editor.value.slice(0, s) + ins + editor.value.slice(editor.selectionEnd);
          editor.selectionStart = editor.selectionEnd = s + ins.length;
          render(); saveState();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        const s = editor.selectionStart, t = editor.selectionEnd;
        const val = editor.value;
        const blockStart = val.lastIndexOf('\n', s - 1) + 1;
        let blockEnd = val.indexOf('\n', t);
        if (blockEnd === -1) blockEnd = val.length;
        const lines = val.slice(blockStart, blockEnd).split('\n');
        const allCommented = lines.every(function (l) { return /^\s*#/.test(l) || l.trim() === ''; });
        const nextLines = lines.map(function (l) {
          if (l.trim() === '') return l;
          return allCommented ? l.replace(/^(\s*)#\s?/, '$1') : l.replace(/^(\s*)/, '$1# ');
        });
        const replaced = nextLines.join('\n');
        editor.value = val.slice(0, blockStart) + replaced + val.slice(blockEnd);
        editor.selectionStart = blockStart;
        editor.selectionEnd = blockStart + replaced.length;
        render(); saveState();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'Enter' || e.keyCode === 13)) {
        e.preventDefault();
        runCode();
      }
    });
    editor.addEventListener('paste', function () { setTimeout(render, 0); });

    /* ------------------------------------------------------------ running */

    let runToken = 0;
    function runCode() {
      const token = ++runToken;
      const code = editor.value;
      const input = inputBox.value;

      setStatus('running', 'running…', '');
      output.innerHTML = '<span class="o-dim">…</span>';

      // let the browser paint the running state before we block the thread
      requestAnimationFrame(function () {
        setTimeout(function () {
          if (token !== runToken) return;
          const t0 = performance.now();
          let r;
          try {
            r = window.XPP.run(code, { input: input, timeoutMs: 8000, maxOps: 300000000 });
          } catch (e) {
            r = { exitCode: 1, stdout: '', stderr: 'X++ [ZITR] error: internal: ' + e.message, ms: 0 };
          }
          const ms = Math.max(1, Math.round(performance.now() - t0));

          const html = [];
          if (r.stdout) html.push(ansiToHtml(r.stdout));
          if (r.stderr) html.push('<span class="o-err">' + escapeHtml(r.stderr.trim()) + '</span>');
          if (!r.stdout && !r.stderr) html.push('<span class="o-dim">(no output)</span>');
          output.innerHTML = html.join('\n');

          const visuals = Array.isArray(r.visuals) ? r.visuals : [];
          if (preview && previewBadge) {
            if (visuals.length > 0) {
              previewBadge.textContent = String(visuals.length);
              previewBadge.style.display = 'inline-block';
              preview.innerHTML = '';
              visuals.forEach(function (v) {
                const card = document.createElement('div');
                card.style.cssText = 'margin-bottom:16px;border:1px solid #1e293b;border-radius:12px;overflow:hidden;background:#0b1120;';
                const hdr = document.createElement('div');
                hdr.style.cssText = 'padding:8px 12px;background:#1e293b;color:#e2e8f0;font-size:12px;font-weight:600;';
                hdr.textContent = v.title || 'Preview';
                card.appendChild(hdr);
                const body = document.createElement('div');
                body.style.cssText = 'padding:12px;';
                if (v.type === 'svg') {
                  body.innerHTML = v.content;
                } else {
                  const ifr = document.createElement('iframe');
                  ifr.setAttribute('sandbox', 'allow-scripts');
                  ifr.style.cssText = 'width:100%;height:320px;border:none;border-radius:8px;background:#0f172a;';
                  ifr.srcdoc = v.content;
                  body.appendChild(ifr);
                }
                card.appendChild(body);
                preview.appendChild(card);
              });
              switchTab('preview');
            } else {
              previewBadge.style.display = 'none';
              preview.innerHTML = '<span class="o-dim">Visual output from GraphiX, Xplotlib, XGUI, XWview, and Xanmin8 appears here.</span>';
              switchTab('console');
            }
          }

          if (r.exitCode === 0) setStatus('ok', 'exited 0', ms + ' ms');
          else setStatus('err', 'exited ' + r.exitCode, ms + ' ms');
        }, 30);
      });
    }

    function setStatus(cls, text, ms) {
      status.className = 'pg-status ' + cls;
      statusText.textContent = text;
      statusMs.textContent = ms;
    }

    runBtn.addEventListener('click', runCode);

    /* ---------------------------------------------------------- share/url */

    shareBtn.addEventListener('click', function () {
      const url = location.origin + location.pathname + '#code=' + b64urlEncode(editor.value);
      try {
        history.replaceState(null, '', '#code=' + b64urlEncode(editor.value));
      } catch (e) { }
      const done = function () {
        const prev = shareBtn.textContent;
        shareBtn.textContent = 'link copied ✓';
        setTimeout(function () { shareBtn.textContent = prev; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () {
          prompt('Copy this link:', url);
        });
      } else {
        prompt('Copy this link:', url);
      }
    });

    resetBtn.addEventListener('click', function () {
      editor.value = EXAMPLES[DEFAULT_EXAMPLE_KEY].code;
      inputBox.value = '';
      render();
      saveState();
    });

    clearBtn.addEventListener('click', function () {
      output.innerHTML = '<span class="o-dim">(cleared)</span>';
      if (preview) preview.innerHTML = '<span class="o-dim">Visual output from GraphiX, Xplotlib, XGUI, XWview, and Xanmin8 appears here.</span>';
      if (previewBadge) previewBadge.style.display = 'none';
      switchTab('console');
      setStatus('', 'idle', '');
    });

    function saveState() {
      if (suppressSave) return;
      try {
        localStorage.setItem('xpp-pg-code', editor.value);
        localStorage.setItem('xpp-pg-input', inputBox.value);
      } catch (e) { }
    }
    inputBox.addEventListener('input', saveState);

    /* -------------------------------------------------------------- boot */

    render();
    setStatus('', 'idle — press Run or Ctrl/Cmd + Enter', '');
    editor.focus();
  });
})();
