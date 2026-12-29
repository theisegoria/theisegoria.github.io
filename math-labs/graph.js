'use strict';
/* Knowledge graph of the math encyclopedia topics, in three levels.
   Overview: one panel per subject, sized by how many topics it holds, with
   every topic named. Inside a panel the topics run in prerequisite order, so
   a topic sits below what it builds on. No connection is drawn until a topic
   is pointed at or focused; then its own connections are routed along the
   gutters between the columns, clear of the names.
   Subject: a layered prerequisite map of one subject, read left to right.
   A topic's column is the length of the longest chain of prerequisites that
   leads to it inside the subject, and the order within a column is chosen to
   keep the lines from crossing. Topics that no prerequisite ties to the rest
   of the subject are listed underneath, and the other subjects are summarised
   by count.
   Topic: one topic's neighbourhood, from what it builds on at the left to what
   builds on it at the right, with related topics below.
   Edges: the related links the encyclopedia has always drawn (two neighbours
   inside each group, plus the curated cross-links), joined with the
   prerequisites that a topic's own "Before you begin" line names. The latter
   are directed: A -> B means B lists A as a prerequisite. The within-group
   neighbour links are listed as related but not counted. */
(() => {
  const root = document.querySelector('[data-knowledge-graph]');
  if (!root) return;
  const ja = document.documentElement.lang === 'ja';
  const L = ja ? 1 : 0;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const $ = s => root.querySelector(s);
  const svg = $('.kg-svg');
  const figure = $('.kg-figure');
  const detail = $('.kg-detail');
  const search = $('#kg-search');
  const status = $('.kg-status');
  const listRoot = $('.kg-list');
  const legend = $('.kg-legend');

  const GROUPS = ['foundations', 'analysis', 'geometry', 'applications', 'physics', 'engineering', 'physiology'];
  const T = ja ? {
    groups: { foundations: '基礎', analysis: '解析', geometry: '幾何', applications: '応用', physics: '物理', engineering: '工学', physiology: '生理学' },
    buildsOn: '前提とするトピック', leadsTo: 'このトピックを前提とする', related: '関連するトピック', earlier: 'さらに前の前提',
    open: 'トピックを開く', none: 'なし', all: 'すべての分野',
    topics: n => `${n}件のトピック`, matches: n => n ? `${n}件が一致` : '一致するトピックはない',
    overTitle: '七つの分野とそのつながり',
    overCopy: 'それぞれの枠が一つの分野で、トピックは前提となるものが上に来る順に並んでいる。トピックにポインターを合わせるとそのつながりが描かれ、クリックすると、何を前提とし何に続くかが見える。分野名をクリックすると、その分野の前提関係の地図が開く。',
    subjects: '分野', matrix: '分野どうしのつながり',
    matrixNote: '各マスは二つの分野の間のつながりの数で、対角線は分野の中のつながりの数である。',
    matrixCell: (a, b, n) => `${a}と${b}：${n}本`,
    keyTitle: '線の読み方', keyPre: '前提とする', keyDep: 'このトピックを前提とする', keyRel: '関連する',
    subjCopy: (n, i, o) => `${n}件のトピック。分野の中に${i}本、ほかの分野へ${o}本のつながりがある。列は左から右へ前提の順に並び、各トピックは、この分野の中で前提とするものすべての右側に置かれている。`,
    toOther: 'ほかの分野とのつながり', inSubject: 'この分野のトピック',
    step: n => `第${n}段`, stepFirst: 'ここから始める',
    loose: 'この分野の中では前提関係のないトピック',
    otherHint: '分野を選ぶと、つながっているトピックが並ぶ。',
    otherIn: g => `${g}のつながっているトピック`,
    openMap: g => `${g}の地図を開く`,
    noPre: '前提とするトピックはない', noDep: 'これを前提とするトピックはまだない',
    hint: 'クリックすると、何を前提とし何に続くかが見える。',
    sum: (n, i, o) => `${n}件のトピック・分野内${i}本・ほかの分野へ${o}本`,
    keys: '矢印キーで近くの項目へ移動、Enterで開く、Escで一つ上の階層へ戻る。',
    keysZoom: 'ピンチまたはCtrl+ホイールで拡大し、拡大中は背景をドラッグして移動できる。',
    before: '前提知識', links: n => `${n}本のつながり`,
    failed: 'グラフを読み込めなかった。',
    path: '学ぶ順序', pathNote: '前提をすべてたどった順序。', labs: n => `${n}件の実験`,
    zoomIn: '拡大', zoomOut: '縮小', zoomReset: '表示を元に戻す', crumbs: '階層', inTopics: n => `${n}件`,
    sep: '、'
  } : {
    groups: { foundations: 'Foundations', analysis: 'Analysis', geometry: 'Geometry', applications: 'Applications', physics: 'Physics', engineering: 'Engineering', physiology: 'Physiology' },
    buildsOn: 'Builds on', leadsTo: 'Leads to', related: 'Related', earlier: 'Earlier prerequisites',
    open: 'Open topic', none: 'None', all: 'All subjects',
    topics: n => `${n} topics`, matches: n => n ? `${n} ${n === 1 ? 'match' : 'matches'}` : 'No matching topic',
    overTitle: 'Seven subjects and how they connect',
    overCopy: 'Each panel is a subject, and its topics are listed so that what comes first sits above what builds on it. Point at a topic to draw its connections; click it to see what it builds on and what it leads to. Click a subject name to open its prerequisite map.',
    subjects: 'Subjects', matrix: 'Connections between subjects',
    matrixNote: 'Each cell counts the connections between two subjects; the diagonal counts those inside one.',
    matrixCell: (a, b, n) => `${a} and ${b}: ${n}`,
    keyTitle: 'Reading the lines', keyPre: 'Builds on (a prerequisite)', keyDep: 'Leads to', keyRel: 'Related',
    subjCopy: (n, i, o) => `${n} topics, with ${i} connections inside the subject and ${o} to other subjects. The columns run from left to right in prerequisite order: each topic sits to the right of everything in this subject that it builds on.`,
    toOther: 'Links to other subjects', inSubject: 'Topics in this subject',
    step: n => `Step ${n}`, stepFirst: 'Start here',
    loose: 'Not linked by prerequisites within this subject',
    otherHint: 'Select a subject to list the topics it shares.',
    otherIn: g => `Connected topics in ${g}`,
    openMap: g => `Open the ${g} map`,
    noPre: 'No prerequisite topics', noDep: 'Nothing builds on this yet',
    hint: 'Click to see what it builds on and what it leads to.',
    sum: (n, i, o) => `${n} topics · ${i} connections inside · ${o} to other subjects`,
    keys: 'Arrow keys move to the nearest item, Enter opens it, Escape goes back up a level.',
    keysZoom: 'Pinch or Ctrl + scroll to zoom, then drag the background to pan.',
    before: 'Before you begin', links: n => `${n} connection${n === 1 ? '' : 's'}`,
    failed: 'Could not load the graph.',
    path: 'Learning path', pathNote: 'Every prerequisite, in an order you could study them.', labs: n => `${n} experiment${n === 1 ? '' : 's'}`,
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', zoomReset: 'Reset view', crumbs: 'Level', inTopics: n => `${n} topics`,
    sep: ', '
  };
  // the side panel has no TeX renderer: long page introductions are cut to their first sentence and inline maths shown plain
  const blurb = s => {
    let t = String(s || '');
    if (t.length > 260) { const m = t.match(/^[\s\S]*?(?:[.!?](?=\s)|。)/); if (m) t = m[0]; }
    return t.replace(/\\\(|\\\)/g, '').replace(/\\[a-zA-Z]+\s?/g, '').replace(/[{}]/g, '').trim();
  };
  const SHORT = {
    'partial-differential-equations': ['PDEs', '偏微分方程式'],
    'statistics-inference': ['Statistics', '統計と推測'],
    'probability-inference': ['Probability', '確率']
  };
  // Curated cross-links the encyclopedia has always drawn.
  const CROSS = {
    'category-theory': ['homology', 'modules', 'graph-theory'],
    'information-theory': ['coding-theory', 'statistical-mechanics', 'quantum-information'],
    'optimization': ['linear-programming', 'numerical-linear-algebra', 'numerical-analysis', 'calculus-of-variations'],
    'calculus-of-variations': ['classical-mechanics', 'lagrangian-mechanics', 'riemannian-geometry', 'differential-geometry', 'path-integrals', 'optimization'],
    'algebraic-topology': ['homology', 'surfaces', 'fundamental-group', 'smooth-manifolds'],
    'statistics-inference': ['statistical-estimation', 'linear-models', 'measurement-uncertainty'],
    'compact-objects': ['nuclear-physics', 'general-relativity'],
    'galaxies-dark-matter': ['cosmology', 'astrodynamics'],
    'early-universe': ['particle-physics', 'quantum-many-body'],
    'numerical-analysis': ['numerical-linear-algebra', 'numerical-pdes', 'ordinary-differential-equations', 'approximation-theory'],
    'graph-theory': ['spectral-graph-theory', 'linear-programming', 'combinatorics', 'ramsey-theory', 'computational-complexity', 'algorithms', 'surfaces'],
    'soft-matter': ['phase-transitions', 'viscous-flow'],
    'statistical-learning': ['approximation-theory', 'information-theory'],
    'quark-model': ['root-systems', 'group-theory'],
    'neutrino-oscillations': ['linear-algebra', 'stellar-astrophysics'],
    'feynman-diagrams': ['particle-physics', 'scattering-theory', 'relativistic-electrodynamics'],
    'black-holes': ['astrodynamics', 'gravitational-waves', 'compact-objects'],
    'astrophysical-fluids': ['stellar-astrophysics', 'plasma-physics'],
    'monte-carlo-methods': ['statistical-mechanics', 'numerical-analysis', 'critical-phenomena'],
    'molecular-dynamics': ['kinetic-theory', 'statistical-mechanics'],
    'landmark-experiments': ['quantum-mechanics', 'scattering-theory'],
    'topological-matter': ['differential-geometry', 'quantum-mechanics'],
    'difference-engine': ['numerical-analysis', 'logic-computability'],
    'relativistic-kinematics': ['particle-physics', 'scattering-theory'],
    'algorithms': ['graph-theory', 'combinatorics'],
    'particles-in-matter': ['nuclear-physics', 'particle-physics'],
    'computational-geometry': ['algorithms', 'numerical-pdes'],
    'probability-inference': ['statistics-inference', 'markov-chains', 'poisson-processes', 'limit-theorems', 'stochastic-processes', 'measure-theory', 'information-theory'],
    'mathematical-biology': ['partial-differential-equations', 'complex-systems'],
    'crystal-diffraction': ['solid-state-physics', 'interference-diffraction'],
    'cryptography': ['coding-theory', 'geometry-of-numbers'],
    'phonons-heat-capacity': ['statistical-mechanics', 'heat-transfer'],
    'nuclear-reactors': ['statistical-mechanics', 'control-theory'],
    'electrons-in-metals': ['semiconductor-physics', 'superconductivity'],
    'stochastic-calculus': ['partial-differential-equations', 'numerical-analysis'],
    'numerical-linear-algebra': ['linear-operators', 'optimization'],
    'dirac-equation': ['particle-physics', 'lie-groups', 'hydrogen-atom', 'classical-field-theory'],
    'numerical-pdes': ['fourier-analysis', 'linear-algebra', 'numerical-linear-algebra'],
    'molecular-physics': ['statistical-mechanics', 'solid-state-physics'],
    'hydro-turbines': ['jet-engines', 'electric-motors'],
    'density-matrix-decoherence': ['quantum-mechanics', 'stochastic-processes'],
    'second-quantization': ['laser-physics', 'quantum-information'],
    'power-transformers': ['electric-motors', 'switching-converters', 'fields-in-matter'],
    'path-integrals': ['calculus-of-variations', 'stochastic-processes'],
    'hydrogen-atom': ['atomic-physics'],
    'ship-stability': ['vibration-resonance', 'multiple-integrals'],
    'variational-wkb': ['calculus-of-variations', 'nuclear-physics'],
    'linear-programming': ['graph-theory', 'game-theory'],
    'time-dependent-perturbation': ['laser-physics', 'atomic-physics'],
    'automata-languages': ['computational-complexity', 'cellular-automata'],
    'group-theory': ['group-actions', 'symmetry-tilings', 'simple-groups', 'representation-theory', 'galois-theory', 'combinatorics', 'free-groups'],
    'polarization-coherence': ['optics', 'quantum-information'],
    'kinetic-theory': ['viscous-flow', 'heat-transfer'],
    'masonry-arches': ['suspension-bridges', 'convex-geometry'],
    'interference-diffraction': ['acoustics', 'crystal-diffraction'],
    'fourier-optics': ['camera-lenses', 'microprocessors'],
    'fluctuations-brownian-motion': ['markov-chains', 'neuron-biophysics'],
    'critical-phenomena': ['fractal-geometry', 'quantum-many-body'],
    'linear-models': ['optimization', 'linear-operators'],
    'fields-in-matter': ['magnetism-ising', 'semiconductor-physics'],
    'em-waves-in-media': ['optics', 'plasma-physics'],
    'waveguides-transmission-lines': ['radiation-antennas', 'microwave-ovens'],
    'martingales': ['stochastic-processes', 'game-theory'],
    'poisson-processes': ['stochastic-processes', 'complex-systems'],
    'statistical-estimation': ['information-theory', 'optimization'],
    'fourier-transform': ['quantum-mechanics', 'distributions'],
    'limit-theorems': ['statistics-inference', 'random-matrices'],
    'hilbert-spaces': ['special-functions', 'quantum-mechanics'],
    'railway-wheelsets': ['vibration-resonance', 'dynamical-systems'],
    'relativistic-electrodynamics': ['electromagnetism', 'general-relativity'],
    'tower-cranes': ['vibration-resonance', 'control-theory'],
    'complex-analysis': ['harmonic-functions', 'conformal-maps', 'riemann-surfaces'],
    'homology': ['fundamental-group', 'surfaces'],
    'classical-field-theory': ['special-relativity', 'lie-groups'],
    'banach-spaces': ['uniform-convergence', 'fourier-analysis'],
    'non-inertial-frames': ['geophysical-fluids', 'rigid-body-dynamics'],
    'canonical-transformations': ['differential-forms', 'quantum-mechanics'],
    'nonlinear-oscillators-chaos': ['vibration-resonance', 'ergodic-theory'],
    'quantum-many-body': ['superconductivity', 'solid-state-physics'],
    'dimensional-analysis': ['fluid-dynamics', 'classical-mechanics'],
    'measurement-uncertainty': ['numerical-analysis'],
    'green-functions': ['fourier-analysis', 'electrostatics'],
    'circuits': ['crossovers-filters', 'switching-converters'],
    'rocket-engines': ['astrodynamics', 'jet-engines'],
    'asymptotic-methods': ['special-functions'],
    'hydraulic-excavators': ['linkages', 'structural-mechanics'],
    'number-theory': ['information-theory', 'graph-theory', 'cryptography', 'ring-theory', 'group-theory', 'continued-fractions', 'algebraic-number-theory', 'quadratic-reciprocity', 'primes-in-progressions', 'p-adic-numbers'],
    'partial-differential-equations': ['classical-mechanics', 'thermodynamics', 'fourier-analysis', 'special-functions', 'harmonic-functions', 'green-functions', 'linear-waves', 'heat-transfer', 'numerical-pdes', 'vibration-resonance'],
    'linear-algebra': ['quantum-mechanics', 'calculus-of-variations', 'canonical-forms', 'numerical-linear-algebra', 'linear-models'],
    'fourier-analysis': ['optics', 'information-theory', 'fourier-transform', 'wavelets', 'distributions', 'approximation-theory', 'uniform-convergence', 'hilbert-spaces'],
    'dynamical-systems': ['classical-mechanics', 'nonlinear-oscillators-chaos', 'geophysical-fluids'],
    'differential-geometry': ['calculus-of-variations', 'algebraic-topology', 'riemannian-geometry', 'surfaces', 'differential-forms', 'tensor-calculus', 'general-relativity', 'spherical-geometry'],
    'statistical-mechanics': ['thermodynamics', 'probability-inference', 'quantum-mechanics'],
    'measure-theory': ['probability-inference', 'numerical-analysis', 'partial-differential-equations', 'fractal-geometry', 'ergodic-theory', 'martingales', 'limit-theorems', 'multiple-integrals', 'functional-analysis', 'hilbert-spaces'],
    'markov-chains': ['probability-inference', 'dynamical-systems', 'information-theory', 'stochastic-processes', 'spectral-graph-theory'],
    'differential-forms': ['differential-geometry', 'algebraic-topology', 'electromagnetism', 'vector-calculus', 'homology', 'fundamental-group'],
    'general-relativity': ['special-relativity', 'differential-geometry', 'classical-mechanics'],
    'functional-analysis': ['measure-theory', 'linear-algebra', 'numerical-analysis', 'banach-spaces', 'hilbert-spaces', 'metric-spaces', 'linear-operators'],
    'plasma-physics': ['electromagnetism', 'fluid-dynamics', 'statistical-mechanics'],
    'lie-groups': ['quantum-mechanics', 'differential-geometry', 'group-theory', 'quaternions', 'representation-theory', 'root-systems', 'smooth-manifolds', 'fundamental-group'],
    'hamiltonian-mechanics': ['dynamical-systems', 'numerical-analysis', 'statistical-mechanics'],
    'stochastic-processes': ['partial-differential-equations', 'statistical-mechanics', 'measure-theory', 'martingales', 'stochastic-calculus', 'fluctuations-brownian-motion'],
    'solid-state-physics': ['fourier-analysis', 'linear-algebra', 'statistical-mechanics'],
    'control-theory': ['dynamical-systems', 'complex-analysis', 'fourier-analysis', 'ordinary-differential-equations', 'vibration-resonance', 'optimization', 'linear-algebra'],
    'logic-computability': ['number-theory', 'graph-theory', 'information-theory', 'automata-languages', 'first-order-logic', 'computational-complexity', 'algorithms'],
    'hyperbolic-geometry': ['group-theory', 'general-relativity', 'complex-analysis', 'special-relativity', 'riemannian-geometry', 'symmetry-tilings', 'conformal-maps'],
    'rigid-body-dynamics': ['lie-groups', 'hamiltonian-mechanics'],
    'elliptic-curves': ['complex-analysis', 'hyperbolic-geometry', 'modular-forms', 'cryptography', 'riemann-surfaces', 'diophantine-equations'],
    'atomic-physics': ['optics', 'lie-groups'],
    'quaternions': ['lie-groups', 'rigid-body-dynamics', 'complex-analysis', 'robot-kinematics', 'angular-momentum-spin', 'fundamental-group'],
    'pushforward-pullback': ['probability-inference', 'stochastic-processes', 'statistical-mechanics'],
    'knot-theory': ['graph-theory', 'lie-groups', 'hyperbolic-geometry'],
    'quantum-information': ['linear-algebra', 'probability-inference', 'quaternions'],
    'cosmology': ['statistical-mechanics', 'differential-geometry', 'special-relativity'],
    'fractal-geometry': ['complex-analysis', 'stochastic-processes', 'hyperbolic-geometry'],
    'cellular-automata': ['logic-computability', 'fractal-geometry', 'statistical-mechanics'],
    'complex-systems': ['statistical-mechanics', 'graph-theory', 'cellular-automata'],
    'galois-theory': ['elliptic-curves', 'lie-groups', 'number-theory'],
    'magnetism-ising': ['complex-systems', 'markov-chains', 'solid-state-physics'],
    'watch-oscillators': ['dynamical-systems', 'hamiltonian-mechanics', 'gears-mechanisms', 'vibration-resonance'],
    'gears-mechanisms': ['differential-geometry', 'rigid-body-dynamics', 'watch-oscillators', 'linkages'],
    'quartz-resonators': ['solid-state-physics', 'crossovers-filters', 'watch-oscillators', 'vibration-resonance'],
    'loudspeakers': ['control-theory', 'fluid-dynamics', 'crossovers-filters', 'vibration-resonance'],
    'crossovers-filters': ['control-theory', 'complex-analysis', 'room-acoustics'],
    'room-acoustics': ['partial-differential-equations', 'statistical-mechanics', 'optics'],
    'wavelets': ['information-theory', 'numerical-analysis', 'quantum-mechanics'],
    'laser-physics': ['statistical-mechanics', 'dynamical-systems', 'atomic-physics'],
    'representation-theory': ['quantum-mechanics', 'lie-groups', 'fourier-analysis'],
    'semiconductor-physics': ['electromagnetism', 'quantum-mechanics', 'laser-physics'],
    'combinatorics': ['probability-inference', 'statistical-mechanics', 'complex-analysis'],
    'acoustics': ['fluid-dynamics', 'room-acoustics', 'loudspeakers'],
    'switching-converters': ['control-theory', 'semiconductor-physics', 'crossovers-filters'],
    'game-theory': ['dynamical-systems', 'linear-algebra', 'markov-chains'],
    'nuclear-physics': ['statistical-mechanics', 'markov-chains', 'atomic-physics'],
    'piston-engines': ['thermodynamics', 'fourier-analysis', 'gears-mechanisms', 'linkages'],
    'ergodic-theory': ['statistical-mechanics', 'number-theory', 'markov-chains'],
    'continuum-mechanics': ['fluid-dynamics', 'calculus-of-variations', 'rigid-body-dynamics'],
    'electric-motors': ['switching-converters', 'control-theory', 'loudspeakers'],
    'gravitational-waves': ['optics', 'fourier-analysis', 'cosmology'],
    'robot-kinematics': ['linear-algebra', 'quaternions', 'lie-groups'],
    'riemann-surfaces': ['elliptic-curves', 'differential-geometry', 'hyperbolic-geometry'],
    'projective-geometry': ['optics', 'riemann-surfaces', 'hyperbolic-geometry'],
    'stellar-astrophysics': ['statistical-mechanics', 'fluid-dynamics'],
    'structural-mechanics': ['continuum-mechanics', 'robot-kinematics', 'calculus-of-variations'],
    'coding-theory': ['number-theory', 'probability-inference', 'galois-theory'],
    'superconductivity': ['statistical-mechanics', 'quantum-mechanics', 'solid-state-physics'],
    'aerodynamics': ['complex-analysis', 'fluid-dynamics', 'optimization'],
    'active-flow-control': ['fluid-dynamics', 'control-theory', 'optimization'],
    'adaptive-cycle-engines': ['piston-engines', 'fluid-dynamics', 'optimization'],
    'stirling-engines': ['piston-engines', 'statistical-mechanics', 'fourier-analysis'],
    'murrays-law': ['calculus-of-variations', 'optimization', 'fractal-geometry'],
    'convex-geometry': ['optimization', 'functional-analysis', 'projective-geometry'],
    'random-matrices': ['quantum-mechanics', 'number-theory', 'statistics-inference'],
    'symmetry-tilings': ['solid-state-physics', 'hyperbolic-geometry'],
    'nonlinear-waves': ['hamiltonian-mechanics', 'optics'],
    'wind-turbines': ['helicopter-rotors'],
    'microprocessors': ['switching-converters'],
    'spectral-graph-theory': ['markov-chains', 'partial-differential-equations', 'complex-systems'],
    'radiation-antennas': ['optics', 'fourier-analysis', 'microwave-ovens'],
    'jet-engines': ['adaptive-cycle-engines', 'turbochargers', 'piston-engines'],
    'approximation-theory': ['fourier-analysis', 'optimization', 'complex-analysis'],
    'particle-physics': ['group-theory', 'lie-groups', 'nuclear-physics'],
    'bicycles': ['control-theory', 'gears-mechanisms', 'dynamical-systems', 'friction'],
    'data-storage': ['microprocessors', 'information-theory', 'coding-theory'],
    'camera-lenses': ['fourier-analysis', 'microprocessors', 'laser-physics'],
    'noise-cancelling': ['loudspeakers', 'room-acoustics', 'crossovers-filters'],
    'lithium-ion': ['switching-converters', 'electric-motors', 'statistical-mechanics'],
    'touchscreens': ['microprocessors', 'probability-inference', 'camera-lenses'],
    'led-lighting': ['laser-physics', 'optics', 'lithium-ion', 'heat-transfer'],
    'keyboard-switches': ['touchscreens', 'microprocessors', 'graph-theory'],
    'printers': ['camera-lenses', 'laser-physics', 'fluid-dynamics', 'viscous-flow'],
    'electric-toothbrush': ['lithium-ion', 'watch-oscillators', 'quartz-resonators', 'vibration-resonance'],
    'microwave-ovens': ['electromagnetism', 'partial-differential-equations', 'plasma-physics', 'heat-transfer'],
    'induction-cooktops': ['microwave-ovens', 'switching-converters', 'electric-motors', 'heat-transfer'],
    'pressure-cookers': ['thermodynamics', 'induction-cooktops', 'fluid-dynamics', 'heat-transfer', 'phase-transitions'],
    'espresso-machines': ['pressure-cookers', 'fluid-dynamics', 'thermodynamics', 'heat-transfer', 'phase-transitions', 'viscous-flow'],
    'toilets': ['fluid-dynamics', 'espresso-machines', 'pressure-cookers', 'viscous-flow'],
    'washing-machines': ['classical-mechanics', 'electric-toothbrush', 'toilets', 'vibration-resonance'],
    'pin-tumbler-locks': ['combinatorics', 'gears-mechanisms', 'keyboard-switches', 'friction'],
    'zippers': ['pin-tumbler-locks', 'gears-mechanisms', 'classical-mechanics', 'friction'],
    'ballpoint-pens': ['fluid-dynamics', 'printers', 'espresso-machines', 'viscous-flow'],
    'car-transmissions': ['gears-mechanisms', 'piston-engines', 'bicycles', 'friction'],
    'car-suspension': ['washing-machines', 'control-theory', 'car-transmissions', 'vibration-resonance', 'viscous-flow', 'linkages'],
    'disc-brakes': ['car-suspension', 'car-transmissions', 'thermodynamics', 'friction', 'heat-transfer'],
    'turbochargers': ['piston-engines', 'thermodynamics', 'adaptive-cycle-engines', 'heat-transfer'],
    'elevators': ['gears-mechanisms', 'disc-brakes', 'zippers', 'friction'],
    'escalators': ['elevators', 'gears-mechanisms', 'bicycles', 'linkages'],
    'umbrellas': ['gears-mechanisms', 'structural-mechanics', 'robot-kinematics', 'linkages'],
    'sewing-machines': ['gears-mechanisms', 'zippers', 'piston-engines', 'linkages'],
    'guitars': ['acoustics', 'fourier-analysis', 'loudspeakers', 'vibration-resonance'],
    'violins': ['guitars', 'acoustics', 'fourier-analysis', 'friction', 'vibration-resonance'],
    'friction': ['classical-mechanics', 'disc-brakes', 'elevators', 'violins', 'zippers'],
    'vibration-resonance': ['classical-mechanics', 'car-suspension', 'washing-machines', 'guitars', 'control-theory'],
    'heat-transfer': ['thermodynamics', 'disc-brakes', 'pressure-cookers', 'induction-cooktops', 'led-lighting'],
    'viscous-flow': ['fluid-dynamics', 'espresso-machines', 'ballpoint-pens', 'car-suspension', 'murrays-law'],
    'phase-transitions': ['thermodynamics', 'heat-transfer', 'pressure-cookers', 'espresso-machines', 'statistical-mechanics'],
    'linkages': ['gears-mechanisms', 'umbrellas', 'sewing-machines', 'robot-kinematics', 'piston-engines'],
    'computational-complexity': ['optimization', 'number-theory'],
    'scattering-theory': ['fourier-analysis', 'nuclear-physics', 'particle-physics'],
    'suspension-bridges': ['continuum-mechanics', 'dynamical-systems'],
    'tensor-calculus': ['general-relativity', 'differential-forms', 'continuum-mechanics'],
    'geophysical-fluids': ['dynamical-systems', 'heat-transfer'],
    'astrodynamics': ['dynamical-systems', 'general-relativity', 'hamiltonian-mechanics'],
    'algebraic-varieties': ['elliptic-curves', 'projective-geometry', 'riemann-surfaces'],
    'cone-dimensions': ['differential-geometry', 'optimization', 'projective-geometry'],
    'ring-theory': ['galois-theory', 'algebraic-varieties', 'number-theory'],
    'p-adic-numbers': ['fractal-geometry', 'elliptic-curves', 'galois-theory'],
    'continued-fractions': ['ergodic-theory', 'hyperbolic-geometry', 'approximation-theory'],
    'modular-forms': ['elliptic-curves', 'riemann-surfaces', 'fourier-analysis'],
    'riemann-zeta': ['random-matrices', 'complex-analysis', 'number-theory'],
    'morse-theory': ['dynamical-systems', 'calculus-of-variations', 'optimization'],
    'fibre-bundles': ['quaternions', 'lie-groups', 'differential-forms'],
    'geometry-of-numbers': ['convex-geometry', 'coding-theory', 'symmetry-tilings'],
    'root-systems': ['representation-theory', 'symmetry-tilings', 'lie-groups'],
    'integer-partitions': ['representation-theory', 'complex-analysis', 'discrete-math'],
    'vector-calculus': ['differential-forms', 'electromagnetism', 'fluid-dynamics'],
    'ordinary-differential-equations': ['dynamical-systems', 'control-theory', 'vibration-resonance'],
    'special-functions': ['quantum-mechanics', 'approximation-theory', 'linear-waves', 'hydrogen-atom', 'variational-wkb', 'asymptotic-methods', 'fourier-analysis'],
    'linear-operators': ['functional-analysis', 'quantum-mechanics', 'numerical-analysis'],
    'sequences-series': ['complex-analysis', 'approximation-theory', 'fourier-analysis'],
    'lagrangian-mechanics': ['hamiltonian-mechanics', 'vibration-resonance', 'astrodynamics'],
    'quantum-mechanics-ii': ['scattering-theory', 'solid-state-physics', 'atomic-physics'],
    'angular-momentum-spin': ['atomic-physics', 'representation-theory', 'quaternions'],
    'linear-waves': ['acoustics', 'nonlinear-waves', 'optics'],
    'electrostatics': ['vector-calculus', 'partial-differential-equations', 'radiation-antennas'],
    'calculus': ['sequences-series', 'numerical-analysis', 'measure-theory'],
    // Undergraduate pure math core, batch 1 (December 2026)
    'proofs': ['logic-computability', 'number-theory'],
    'real-numbers': ['continued-fractions', 'p-adic-numbers'],
    'limits-continuity': ['measure-theory', 'sequences-series'],
    'mean-value-taylor': ['approximation-theory', 'numerical-analysis', 'sequences-series'],
    'metric-spaces': ['functional-analysis', 'p-adic-numbers'],
    'point-set-topology': ['algebraic-topology', 'measure-theory'],
    'uniform-convergence': ['fourier-analysis', 'approximation-theory', 'complex-analysis'],
    'multivariable-differentiation': ['differential-geometry', 'optimization'],
    'multiple-integrals': ['differential-forms', 'probability-inference'],
    'group-actions': ['combinatorics', 'symmetry-tilings'],
    // Undergraduate pure math core, batch 2 (December 2026)
    'factorization-domains': ['galois-theory', 'number-theory'],
    'field-extensions': ['galois-theory', 'coding-theory'],
    'canonical-forms': ['ordinary-differential-equations', 'ring-theory'],
    'bilinear-forms': ['special-relativity', 'lie-groups', 'geometry-of-numbers'],
    'euclidean-geometry': ['projective-geometry', 'hyperbolic-geometry', 'group-theory'],
    'fundamental-group': ['algebraic-topology', 'knot-theory', 'riemann-surfaces'],
    'surfaces': ['algebraic-topology', 'differential-geometry'],
    'smooth-manifolds': ['differential-forms', 'lie-groups', 'differential-geometry'],
    'conformal-maps': ['riemann-surfaces', 'hyperbolic-geometry', 'fluid-dynamics'],
    'harmonic-functions': ['electrostatics', 'stochastic-processes'],
    // Undergraduate pure math core, batch 3 (December 2026)
    'inequalities': ['convex-geometry', 'optimization', 'probability-inference'],
    'ode-existence': ['dynamical-systems', 'numerical-analysis'],
    'modules': ['canonical-forms', 'representation-theory', 'algebraic-topology'],
    'multilinear-algebra': ['tensor-calculus', 'differential-forms', 'bilinear-forms'],
    'quadratic-reciprocity': ['field-extensions', 'factorization-domains'],
    'diophantine-equations': ['elliptic-curves', 'geometry-of-numbers'],
    'ordinals-cardinals': ['logic-computability', 'combinatorics'],
    'order-theory': ['logic-computability', 'category-theory', 'combinatorics'],
    'first-order-logic': ['set-theory', 'graph-theory', 'ordinals-cardinals'],
    // Undergraduate pure math core, batch 4 (December 2026)
    'ramsey-theory': ['probability-inference', 'order-theory'],
    'simple-groups': ['galois-theory', 'symmetry-tilings'],
    'free-groups': ['fundamental-group', 'symmetry-tilings', 'hyperbolic-geometry'],
    'algebraic-number-theory': ['quadratic-reciprocity', 'geometry-of-numbers', 'modular-forms'],
    'commutative-algebra': ['algebraic-varieties', 'galois-theory', 'algebraic-number-theory'],
    'spherical-geometry': ['hyperbolic-geometry', 'differential-geometry', 'astrodynamics'],
    'riemannian-geometry': ['general-relativity', 'lie-groups'],
    'distributions': ['partial-differential-equations', 'electrostatics'],
    'primes-in-progressions': ['quadratic-reciprocity', 'fourier-analysis'],
    'minimal-surfaces': ['harmonic-functions', 'riemann-surfaces'],
    'geometric-flows': ['riemannian-geometry', 'calculus-of-variations', 'minimal-surfaces'],
    'cubic-surfaces': ['root-systems', 'multilinear-algebra', 'group-actions'],
    'regular-polytopes': ['root-systems', 'spherical-geometry', 'quaternions'],
    'twisty-cube-group': ['free-groups', 'combinatorics', 'simple-groups'],
    'origami-mathematics': ['surfaces', 'robot-kinematics', 'combinatorics'],
    'integral-geometry': ['convex-geometry', 'monte-carlo-methods', 'differential-geometry'],
    'splines': ['computational-geometry', 'differential-geometry', 'numerical-analysis'],
    'optimal-transport': ['computational-geometry', 'convex-geometry', 'information-theory'],
    'catastrophe-theory': ['morse-theory', 'multivariable-differentiation', 'phase-transitions'],
    'three-body-problem': ['astrodynamics', 'nonlinear-oscillators-chaos', 'space-telescopes'],
    'turbulence': ['dimensional-analysis', 'fourier-analysis', 'geophysical-fluids'],
    'heart-lung-machines': ['blood-flow', 'murrays-law', 'control-theory'],
    'blood-flow': ['linear-waves', 'heart-lung-machines', 'neuron-biophysics'],
    'hearing': ['neuron-biophysics', 'fourier-analysis', 'noise-cancelling'],
    'molecular-motors': ['neuron-biophysics', 'gears-mechanisms', 'electric-motors'],
    'cold-atoms': ['quantum-many-body', 'kinetic-theory', 'solid-state-physics'],
    'planetary-climate': ['geophysical-fluids', 'molecular-physics', 'catastrophe-theory'],
    'earthquake-resistant-buildings': ['seismology', 'suspension-bridges', 'control-theory'],
    'seismology': ['acoustics', 'optics', 'earthquake-resistant-buildings'],
    'tunnel-boring-machines': ['masonry-arches', 'hydraulic-excavators', 'viscous-flow'],
    'space-telescopes': ['three-body-problem', 'camera-lenses', 'heat-transfer'],
    'magnetic-fusion': ['electromagnetism', 'stellar-astrophysics', 'nuclear-reactors'],
    'particle-accelerators': ['linear-algebra', 'relativistic-electrodynamics', 'particle-physics'],
    'ct-scanners': ['integral-geometry', 'linear-algebra', 'mri-scanners'],
    'mri-scanners': ['superconductivity', 'angular-momentum-spin', 'ct-scanners'],
    'submarines': ['control-theory', 'continuum-mechanics', 'hydro-turbines'],
    'antikythera-mechanism': ['difference-engine', 'astrodynamics', 'watch-oscillators'],
    'piano-action': ['violins', 'acoustics', 'keyboard-switches'],
    'roller-coasters': ['non-inertial-frames', 'calculus-of-variations', 'friction'],
    'electrocardiogram': ['heart-lung-machines', 'blood-flow', 'vector-calculus'],
    // Three new topics (December 28, 2026)
    'ruled-surfaces': ['minimal-surfaces', 'projective-geometry', 'origami-mathematics'],
    'rainbows-halos': ['asymptotic-methods', 'polarization-coherence', 'crystal-diffraction'],
    'wankel-engines': ['thermodynamics', 'turbochargers', 'linkages'],
    'kalman-filters': ['linear-models', 'satellite-navigation', 'stochastic-processes'],
    'seasons-eclipses': ['antikythera-mechanism', 'planetary-climate'],
    'satellite-navigation': ['general-relativity', 'kalman-filters', 'quartz-resonators'],
    'complex-numbers': ['fourier-transform', 'quaternions', 'circuits', 'vibration-resonance'],
    'linear-systems': ['numerical-linear-algebra', 'circuits', 'linear-models'],
    'integration-techniques': ['gamma-beta', 'suspension-bridges', 'numerical-analysis', 'special-functions'],
    'joint-distributions': ['statistics-inference', 'linear-models', 'measurement-uncertainty', 'martingales', 'kalman-filters'],
    'momentum-collisions': ['rigid-body-dynamics', 'kinetic-theory', 'relativistic-kinematics', 'rocket-engines', 'scattering-theory'],
    'magnetostatics': ['electrostatics', 'superconductivity', 'electric-motors', 'power-transformers', 'mri-scanners'],
    'maxwell-equations': ['linear-waves', 'radiation-antennas', 'em-waves-in-media', 'relativistic-electrodynamics', 'circuits'],
  };
  // Topics named in each topic's own prerequisite line (content.json "prerequisite").
  const PREREQ = {
    'category-theory': ['order-theory', 'group-theory'],
    'compact-objects': ['quantum-many-body', 'stellar-astrophysics'],
    'galaxies-dark-matter': ['classical-mechanics', 'general-relativity'],
    'early-universe': ['cosmology', 'statistical-mechanics', 'nuclear-physics'],
    'soft-matter': ['statistical-mechanics', 'fluctuations-brownian-motion'],
    'statistical-learning': ['linear-models', 'optimization'],
    'quark-model': ['particle-physics', 'lie-groups', 'representation-theory'],
    'neutrino-oscillations': ['quantum-mechanics', 'particle-physics'],
    'feynman-diagrams': ['dirac-equation', 'second-quantization'],
    'black-holes': ['general-relativity', 'riemannian-geometry'],
    'astrophysical-fluids': ['fluid-dynamics', 'nonlinear-waves'],
    'monte-carlo-methods': ['markov-chains', 'magnetism-ising'],
    'molecular-dynamics': ['numerical-analysis', 'hamiltonian-mechanics'],
    'landmark-experiments': ['measurement-uncertainty', 'atomic-physics', 'nuclear-physics'],
    'topological-matter': ['solid-state-physics', 'fibre-bundles'],
    'difference-engine': ['combinatorics', 'gears-mechanisms'],
    'relativistic-kinematics': ['special-relativity'],
    'algorithms': ['computational-complexity'],
    'particles-in-matter': ['scattering-theory', 'relativistic-kinematics'],
    'computational-geometry': ['convex-geometry', 'graph-theory'],
    'differential-geometry': ['multivariable-differentiation', 'vector-calculus'],
    'probability-inference': ['combinatorics'],
    'mathematical-biology': ['ordinary-differential-equations', 'dynamical-systems'],
    'crystal-diffraction': ['group-theory', 'symmetry-tilings', 'fourier-analysis'],
    'cryptography': ['number-theory', 'elliptic-curves'],
    'phonons-heat-capacity': ['solid-state-physics', 'quantum-many-body'],
    'nuclear-reactors': ['nuclear-physics', 'heat-transfer'],
    'electrons-in-metals': ['quantum-many-body', 'solid-state-physics'],
    'stochastic-calculus': ['stochastic-processes', 'martingales'],
    'numerical-linear-algebra': ['linear-algebra', 'numerical-analysis'],
    'dirac-equation': ['special-relativity', 'angular-momentum-spin', 'representation-theory'],
    'numerical-pdes': ['partial-differential-equations', 'numerical-analysis'],
    'molecular-physics': ['atomic-physics', 'quantum-mechanics-ii'],
    'hydro-turbines': ['fluid-dynamics', 'wind-turbines'],
    'density-matrix-decoherence': ['quantum-information', 'statistical-mechanics'],
    'second-quantization': ['quantum-many-body', 'classical-field-theory'],
    'power-transformers': ['electromagnetism', 'circuits'],
    'path-integrals': ['hamiltonian-mechanics', 'quantum-mechanics-ii'],
    'hydrogen-atom': ['quantum-mechanics-ii', 'angular-momentum-spin', 'special-functions'],
    'ship-stability': ['fluid-dynamics', 'rigid-body-dynamics'],
    'variational-wkb': ['quantum-mechanics-ii', 'asymptotic-methods'],
    'linear-programming': ['optimization', 'linear-algebra'],
    'time-dependent-perturbation': ['quantum-mechanics-ii', 'quantum-mechanics'],
    'automata-languages': ['logic-computability'],
    'measure-theory': ['sequences-series', 'calculus', 'ordinals-cardinals'],
    'group-theory': ['number-theory'],
    'polarization-coherence': ['em-waves-in-media', 'linear-algebra'],
    'kinetic-theory': ['statistical-mechanics', 'probability-inference'],
    'masonry-arches': ['structural-mechanics', 'calculus-of-variations'],
    'interference-diffraction': ['linear-waves', 'fourier-analysis', 'optics'],
    'fourier-optics': ['interference-diffraction', 'fourier-analysis'],
    'fluctuations-brownian-motion': ['stochastic-processes', 'statistical-mechanics'],
    'critical-phenomena': ['magnetism-ising', 'phase-transitions'],
    'linear-models': ['statistics-inference', 'linear-algebra'],
    'fields-in-matter': ['electrostatics', 'electromagnetism'],
    'em-waves-in-media': ['electromagnetism', 'fields-in-matter'],
    'waveguides-transmission-lines': ['em-waves-in-media', 'circuits'],
    'martingales': ['probability-inference', 'markov-chains'],
    'poisson-processes': ['probability-inference', 'markov-chains'],
    'statistical-estimation': ['statistics-inference', 'probability-inference'],
    'fourier-transform': ['fourier-analysis', 'multiple-integrals'],
    'limit-theorems': ['probability-inference', 'measure-theory'],
    'hilbert-spaces': ['functional-analysis', 'linear-operators'],
    'railway-wheelsets': ['rigid-body-dynamics', 'friction'],
    'relativistic-electrodynamics': ['special-relativity', 'radiation-antennas', 'tensor-calculus'],
    'tower-cranes': ['classical-mechanics', 'structural-mechanics'],
    'complex-analysis': ['complex-numbers', 'vector-calculus', 'sequences-series'],
    'homology': ['algebraic-topology', 'modules'],
    'classical-field-theory': ['lagrangian-mechanics', 'linear-waves', 'calculus-of-variations'],
    'banach-spaces': ['metric-spaces', 'functional-analysis'],
    'non-inertial-frames': ['classical-mechanics', 'vector-calculus'],
    'canonical-transformations': ['hamiltonian-mechanics', 'lagrangian-mechanics'],
    'nonlinear-oscillators-chaos': ['hamiltonian-mechanics', 'dynamical-systems'],
    'quantum-many-body': ['quantum-mechanics', 'statistical-mechanics'],
    'dimensional-analysis': ['calculus', 'linear-algebra'],
    'measurement-uncertainty': ['statistics-inference', 'probability-inference'],
    'green-functions': ['distributions', 'ordinary-differential-equations', 'partial-differential-equations'],
    'circuits': ['electromagnetism', 'ordinary-differential-equations'],
    'rocket-engines': ['thermodynamics', 'fluid-dynamics'],
    'asymptotic-methods': ['complex-analysis', 'sequences-series'],
    'hydraulic-excavators': ['robot-kinematics', 'fluid-dynamics'],
    'optimization': ['calculus', 'linear-algebra'],                                  // Derivatives, vectors, and matrices
    'algebraic-topology': ['graph-theory', 'linear-algebra', 'point-set-topology'],            // Sets, graphs, and elementary linear algebra
    'information-theory': ['probability-inference'],                     // Probability and logarithms
    'calculus-of-variations': ['calculus', 'classical-mechanics'],                   // Calculus and mechanics
    'statistics-inference': ['probability-inference'],                   // Probability and algebra
    'statistical-mechanics': ['probability-inference'],                  // Probability and energy
    'markov-chains': ['probability-inference', 'linear-algebra'],        // Probability and linear algebra
    'differential-forms': ['differential-geometry', 'vector-calculus'],                     // Multivariable calculus and differential geometry
    'general-relativity': ['special-relativity', 'differential-geometry'],// Special relativity and differential geometry
    'functional-analysis': ['linear-algebra', 'metric-spaces'],                           // Linear algebra and real analysis
    'plasma-physics': ['electromagnetism'],                              // Electromagnetism and differential equations
    'lie-groups': ['linear-algebra', 'group-theory'],                    // Linear algebra and group theory
    'hamiltonian-mechanics': ['classical-mechanics', 'calculus-of-variations'], // Classical mechanics and calculus of variations
    'stochastic-processes': ['probability-inference', 'measure-theory', 'markov-chains'], // Probability, measure theory, and Markov chains
    'solid-state-physics': ['quantum-mechanics', 'fourier-analysis'],    // Quantum mechanics and Fourier analysis
    'control-theory': ['dynamical-systems', 'complex-analysis'],         // Dynamical systems and complex analysis
    'hyperbolic-geometry': ['differential-geometry'],                    // Complex numbers and differential geometry
    'rigid-body-dynamics': ['classical-mechanics', 'linear-algebra'],    // Classical mechanics and linear algebra
    'elliptic-curves': ['group-theory', 'number-theory'],               // Group theory, modular arithmetic and complex numbers
    'atomic-physics': ['quantum-mechanics'],                             // Quantum mechanics
    'quaternions': ['linear-algebra'],                                   // Vectors, dot and cross products, rotation matrices and complex numbers
    'pushforward-pullback': ['differential-forms', 'measure-theory'],   // Multivariable calculus, Jacobians, measures and differential forms
    'knot-theory': ['algebraic-topology', 'group-theory'],              // Algebraic topology and group theory
    'quantum-information': ['quantum-mechanics', 'information-theory'], // Quantum mechanics and information theory
    'cosmology': ['general-relativity', 'thermodynamics'],             // General relativity and thermodynamics
    'fractal-geometry': ['measure-theory', 'dynamical-systems'],        // Measure theory and dynamical systems
    'cellular-automata': ['logic-computability', 'probability-inference'], // Logic and computability, and elementary probability
    'complex-systems': ['probability-inference', 'dynamical-systems', 'statistical-mechanics'], // Probability, dynamical systems, and statistical mechanics
    'galois-theory': ['group-theory', 'complex-analysis'],               // Group theory, polynomials and complex numbers
    'magnetism-ising': ['statistical-mechanics', 'probability-inference'], // Statistical mechanics and probability
    'watch-oscillators': ['classical-mechanics', 'dynamical-systems'],   // Classical mechanics, damped oscillators and Bessel functions
    'gears-mechanisms': ['classical-mechanics', 'rigid-body-dynamics'], // Plane geometry, angular velocity and rigid bodies
    'quartz-resonators': ['classical-mechanics', 'electromagnetism'],    // Waves, elasticity and AC circuits
    'loudspeakers': ['electromagnetism', 'classical-mechanics', 'fourier-analysis'], // Damped oscillators, AC circuits and Bessel functions
    'crossovers-filters': ['electromagnetism', 'complex-analysis', 'fourier-analysis'], // AC circuits, complex numbers and Fourier analysis
    'room-acoustics': ['partial-differential-equations', 'fourier-analysis'], // The wave equation, standing waves and Fourier analysis
    'wavelets': ['fourier-analysis', 'functional-analysis'],              // Fourier analysis and inner product spaces
    'laser-physics': ['optics', 'quantum-mechanics'],                    // Optics and quantum mechanics
    'representation-theory': ['group-theory', 'linear-algebra'],         // Group theory and linear algebra
    'semiconductor-physics': ['solid-state-physics', 'statistical-mechanics'], // Solid-state physics and statistical mechanics
    'combinatorics': ['number-theory', 'graph-theory'],                  // Elementary counting, number theory and power series
    'acoustics': ['partial-differential-equations', 'fourier-analysis'], // The wave equation, Fourier series and standing waves
    'switching-converters': ['electromagnetism', 'crossovers-filters'],  // Circuits with inductors and capacitors, and time averages
    'game-theory': ['probability-inference', 'optimization'],            // Probability, expected values and linear optimisation
    'nuclear-physics': ['quantum-mechanics', 'electromagnetism'],         // Quantum mechanics, exponential decay and electrostatics
    'piston-engines': ['classical-mechanics', 'thermodynamics', 'fourier-analysis'], // Kinematics, thermodynamics of ideal gases, and Fourier series
    'ergodic-theory': ['measure-theory', 'dynamical-systems'],           // Measure theory and dynamical systems
    'continuum-mechanics': ['linear-algebra', 'classical-mechanics'],    // Linear algebra, calculus and Newton’s laws
    'electric-motors': ['electromagnetism', 'classical-mechanics'],      // Electromagnetic induction, phasors and rotational mechanics
    'gravitational-waves': ['general-relativity'],                       // General relativity, oscillations and Kepler orbits
    'robot-kinematics': ['linear-algebra', 'classical-mechanics'],       // Trigonometry, vectors and matrices, partial derivatives
    'riemann-surfaces': ['complex-analysis', 'algebraic-topology'],      // Complex numbers, the complex logarithm, and the Euler characteristic
    'projective-geometry': ['linear-algebra'],                           // Vectors, planes and matrices
    'stellar-astrophysics': ['thermodynamics', 'nuclear-physics'],       // Ideal gases, radiation, and fusion energetics
    'structural-mechanics': ['linear-algebra', 'classical-mechanics'],   // Statics, linear systems, and the second derivative
    'coding-theory': ['information-theory', 'linear-algebra'],           // Binary numbers, vectors and matrices, modular arithmetic
    'superconductivity': ['electromagnetism', 'thermodynamics'],         // Maxwell equations, vector potential, thermodynamics
    'aerodynamics': ['fluid-dynamics', 'complex-analysis'],              // Complex numbers, vector calculus, Fourier series
    'active-flow-control': ['aerodynamics', 'complex-analysis', 'linear-algebra'], // Circulation and the Joukowski map, complex numbers, linear algebra
    'adaptive-cycle-engines': ['thermodynamics', 'aerodynamics'],        // Thermodynamic cycles, compressible flow, lift and drag
    'stirling-engines': ['thermodynamics', 'classical-mechanics'],       // Ideal gas law and thermodynamic cycles, crank kinematics
    'murrays-law': ['fluid-dynamics', 'optimization'],                  // Poiseuille flow, minimising a cost
    'convex-geometry': ['linear-algebra'],                              // Vectors and dot products, area and volume
    'random-matrices': ['linear-algebra', 'probability-inference'],      // Eigenvalues, symmetric matrices, probability densities
    'symmetry-tilings': ['group-theory', 'linear-algebra'],              // Groups and generators, rotation and reflection matrices
    'neuron-biophysics': ['electromagnetism', 'dynamical-systems', 'partial-differential-equations'], // Circuits, ODEs, the diffusion equation
    'nonlinear-waves': ['partial-differential-equations', 'fourier-analysis'], // Wave and diffusion equations, Fourier modes
    'helicopter-rotors': ['aerodynamics', 'classical-mechanics'],        // Airfoils and lift, momentum conservation, forced oscillators
    'wind-turbines': ['aerodynamics', 'fluid-dynamics'],                 // Bernoulli and momentum, airfoil lift and drag
    'microprocessors': ['semiconductor-physics', 'optics'],              // Band structure and doping, diffraction
    'approximation-theory': ['numerical-analysis', 'functional-analysis'], // Interpolation and norms
    'particle-physics': ['quantum-mechanics', 'special-relativity', 'representation-theory'], // Four-vectors, SU(3) weights
    'bicycles': ['classical-mechanics', 'rigid-body-dynamics'],          // Torque balance, gyroscopes and rolling
    'spectral-graph-theory': ['graph-theory', 'linear-algebra'],          // Graphs, eigenvalues of symmetric matrices
    'radiation-antennas': ['electromagnetism', 'special-relativity'],     // Fields of charges, retardation and the Lorentz factor
    'jet-engines': ['thermodynamics', 'aerodynamics'],                    // First law and cycles, airfoils and cascades
    'data-storage': ['electric-motors', 'semiconductor-physics', 'probability-inference'], // Voice-coil actuator, trapped charge, normal distributions
    'camera-lenses': ['optics'],                                         // Thin lenses and diffraction
    'noise-cancelling': ['acoustics', 'control-theory'],                 // Superposition of waves, loop gain and stability
    'lithium-ion': ['electromagnetism', 'thermodynamics'],               // Ohm's law and power, Arrhenius temperature dependence
    'touchscreens': ['electromagnetism'],                                // Capacitance, charge and fringing fields
    'led-lighting': ['semiconductor-physics', 'switching-converters'],   // Recombination at a junction, rectifiers and regulators
    'keyboard-switches': ['classical-mechanics'],                        // Springs, work and energy
    'printers': ['electromagnetism', 'optics'],                          // Electrostatics, Gaussian beams
    'electric-toothbrush': ['classical-mechanics', 'electric-motors'],    // Driven oscillators, magnetic torque
    'microwave-ovens': ['electromagnetism', 'acoustics'],
    'induction-cooktops': ['electromagnetism', 'crossovers-filters'],
    'pressure-cookers': ['thermodynamics'],
    'espresso-machines': ['fluid-dynamics'],
    'toilets': ['fluid-dynamics'],
    'washing-machines': ['classical-mechanics'],
    'pin-tumbler-locks': ['combinatorics'],
    'zippers': ['classical-mechanics'],
    'ballpoint-pens': ['fluid-dynamics'],
    'car-transmissions': ['gears-mechanisms', 'classical-mechanics'],
    'car-suspension': ['classical-mechanics'],
    'disc-brakes': ['classical-mechanics', 'thermodynamics'],
    'turbochargers': ['thermodynamics', 'piston-engines'],
    'elevators': ['classical-mechanics'],
    'escalators': ['classical-mechanics'],
    'umbrellas': ['classical-mechanics'],
    'sewing-machines': ['classical-mechanics'],
    'guitars': ['fourier-analysis', 'acoustics'],
    'violins': ['acoustics', 'fourier-analysis'],
    'friction': ['classical-mechanics'],
    'vibration-resonance': ['classical-mechanics'],
    'heat-transfer': ['thermodynamics'],
    'viscous-flow': ['fluid-dynamics'],
    'phase-transitions': ['thermodynamics'],
    'linkages': ['gears-mechanisms'],
    'computational-complexity': ['logic-computability', 'graph-theory'],   // Turing machines, decidability, and graphs
    'scattering-theory': ['classical-mechanics', 'quantum-mechanics'],   // Central-force orbits and the Schrodinger equation
    'suspension-bridges': ['structural-mechanics'],   // Cables in tension, statics of the saddle, and damped oscillation
    'tensor-calculus': ['linear-algebra', 'differential-geometry'],   // Bases, matrices, and curved surfaces
    'geophysical-fluids': ['fluid-dynamics', 'classical-mechanics'],   // Euler's equations and rotating frames
    'astrodynamics': ['classical-mechanics'],   // Newtonian gravity and Kepler orbits
    'algebraic-varieties': ['linear-algebra', 'galois-theory'],   // Rank and matrices, polynomials and fields
    'cone-dimensions': [],   // School geometry: no encyclopedia prerequisites
    'ring-theory': ['group-theory', 'number-theory', 'linear-algebra'], // Groups, divisibility and primes, lattices
    'p-adic-numbers': ['number-theory'],                             // Congruences, base-p digits, convergence of series
    'continued-fractions': ['number-theory', 'dynamical-systems'],   // Euclid's algorithm, iterated maps
    'modular-forms': ['complex-analysis', 'hyperbolic-geometry', 'number-theory'], // Holomorphic functions, the upper half-plane, divisor sums
    'riemann-zeta': ['complex-analysis', 'number-theory', 'fourier-analysis'], // Analytic continuation and poles, primes, Fourier series
    'morse-theory': ['algebraic-topology', 'differential-geometry'], // Homology and Betti numbers, surfaces and the Hessian
    'fibre-bundles': ['differential-geometry', 'algebraic-topology', 'tensor-calculus'], // Manifolds, covering spaces, parallel transport
    'geometry-of-numbers': ['linear-algebra', 'number-theory'],      // Bases and determinants, modular arithmetic and primes
    'root-systems': ['linear-algebra', 'group-theory', 'lie-groups'], // Inner products and reflections, groups, Lie groups
    'integer-partitions': ['combinatorics', 'number-theory'],        // Counting, generating series
    'vector-calculus': ['calculus', 'linear-algebra'],               // Partial derivatives and multiple integrals, vectors
    'ordinary-differential-equations': ['calculus', 'linear-algebra', 'complex-numbers'], // Derivatives and integrals, eigenvalues, complex numbers
    'special-functions': ['ordinary-differential-equations', 'partial-differential-equations', 'fourier-analysis'], // Linear ODEs, separation of variables, orthogonal expansions
    'linear-operators': ['linear-algebra', 'ordinary-differential-equations'], // Matrices and eigenvalues, linear systems
    'sequences-series': ['calculus'],                                // Limits, derivatives and integrals
    'lagrangian-mechanics': ['classical-mechanics', 'calculus-of-variations', 'linear-algebra'], // Newton's laws, least action, eigenproblems
    'quantum-mechanics-ii': ['quantum-mechanics', 'linear-operators', 'partial-differential-equations'], // Wavefunctions, Hermitian operators, the wave equation
    'angular-momentum-spin': ['quantum-mechanics', 'linear-algebra', 'lie-groups'], // States and measurement, matrices, rotation groups
    'linear-waves': ['partial-differential-equations', 'fourier-analysis'], // The wave equation, Fourier components
    'electrostatics': ['electromagnetism', 'vector-calculus', 'partial-differential-equations'], // Fields and charges, Gauss's theorem, Laplace's equation
    'numerical-analysis': ['calculus'],                    // Derivatives and integrals
    'dynamical-systems': ['calculus', 'ordinary-differential-equations', 'linear-algebra'],                    // Derivatives and integrals
    'partial-differential-equations': ['calculus', 'multivariable-differentiation', 'ordinary-differential-equations'],                    // Derivatives and integrals
    'fourier-analysis': ['calculus', 'sequences-series'],                    // Derivatives and integrals
    // Undergraduate pure math core, batch 1 (December 2026)
    'proofs': ['set-theory'],
    'real-numbers': ['set-theory', 'sequences-series', 'proofs'],
    'limits-continuity': ['calculus', 'real-numbers'],
    'mean-value-taylor': ['calculus', 'limits-continuity'],
    'metric-spaces': ['real-numbers', 'sequences-series'],
    'point-set-topology': ['metric-spaces', 'set-theory'],
    'uniform-convergence': ['limits-continuity', 'sequences-series'],
    'multivariable-differentiation': ['vector-calculus', 'linear-algebra', 'mean-value-taylor'],
    'multiple-integrals': ['multivariable-differentiation', 'vector-calculus'],
    'group-actions': ['group-theory'],
    // Undergraduate pure math core, batch 2 (December 2026)
    'factorization-domains': ['ring-theory', 'number-theory'],
    'field-extensions': ['ring-theory', 'factorization-domains'],
    'canonical-forms': ['linear-algebra', 'linear-operators'],
    'bilinear-forms': ['linear-algebra'],
    'euclidean-geometry': ['proofs'],
    'fundamental-group': ['point-set-topology', 'group-theory'],
    'surfaces': ['point-set-topology'],
    'smooth-manifolds': ['point-set-topology', 'multivariable-differentiation'],
    'conformal-maps': ['complex-analysis'],
    'harmonic-functions': ['complex-analysis', 'partial-differential-equations'],
    // Undergraduate pure math core, batch 3 (December 2026)
    'inequalities': ['calculus'],
    'ode-existence': ['ordinary-differential-equations', 'metric-spaces'],
    'modules': ['ring-theory', 'linear-algebra'],
    'multilinear-algebra': ['linear-algebra'],
    'quadratic-reciprocity': ['number-theory'],
    'diophantine-equations': ['number-theory', 'continued-fractions'],
    'ordinals-cardinals': ['set-theory'],
    'order-theory': ['set-theory'],
    'first-order-logic': ['logic-computability', 'proofs'],
    // Undergraduate pure math core, batch 4 (December 2026)
    'ramsey-theory': ['graph-theory', 'combinatorics'],
    'simple-groups': ['group-actions', 'group-theory'],
    'free-groups': ['group-theory'],
    'algebraic-number-theory': ['factorization-domains', 'field-extensions'],
    'commutative-algebra': ['ring-theory', 'modules'],
    'spherical-geometry': ['euclidean-geometry'],
    'riemannian-geometry': ['smooth-manifolds', 'differential-geometry', 'tensor-calculus'],
    'distributions': ['functional-analysis', 'fourier-analysis'],
    'primes-in-progressions': ['riemann-zeta', 'number-theory'],
    'minimal-surfaces': ['differential-geometry', 'complex-analysis', 'calculus-of-variations'],
    'geometric-flows': ['differential-geometry', 'partial-differential-equations'],
    'cubic-surfaces': ['projective-geometry', 'algebraic-varieties'],
    'regular-polytopes': ['euclidean-geometry', 'group-actions'],
    'twisty-cube-group': ['group-theory', 'group-actions'],
    'origami-mathematics': ['euclidean-geometry', 'linkages'],
    'integral-geometry': ['multiple-integrals', 'probability-inference'],
    'splines': ['approximation-theory', 'linear-algebra'],
    'optimal-transport': ['linear-programming', 'measure-theory'],
    'catastrophe-theory': ['dynamical-systems', 'mean-value-taylor'],
    'three-body-problem': ['classical-mechanics', 'non-inertial-frames', 'lagrangian-mechanics'],
    'turbulence': ['fluid-dynamics', 'viscous-flow'],
    'heart-lung-machines': ['viscous-flow', 'heat-transfer'],
    'blood-flow': ['viscous-flow', 'murrays-law', 'circuits'],
    'hearing': ['acoustics', 'vibration-resonance'],
    'molecular-motors': ['statistical-mechanics', 'fluctuations-brownian-motion'],
    'cold-atoms': ['atomic-physics', 'laser-physics'],
    'planetary-climate': ['heat-transfer', 'thermodynamics'],
    'earthquake-resistant-buildings': ['vibration-resonance', 'structural-mechanics'],
    'seismology': ['continuum-mechanics', 'linear-waves'],
    'tunnel-boring-machines': ['structural-mechanics', 'friction'],
    'space-telescopes': ['fourier-optics', 'optics'],
    'magnetic-fusion': ['plasma-physics', 'nuclear-physics'],
    'particle-accelerators': ['relativistic-kinematics', 'electromagnetism'],
    'ct-scanners': ['fourier-transform', 'particles-in-matter'],
    'mri-scanners': ['fourier-transform', 'time-dependent-perturbation'],
    'submarines': ['ship-stability', 'fluid-dynamics'],
    'antikythera-mechanism': ['gears-mechanisms', 'continued-fractions'],
    'piano-action': ['linear-waves', 'linkages'],
    'roller-coasters': ['classical-mechanics', 'differential-geometry'],
    'electrocardiogram': ['electrostatics', 'neuron-biophysics', 'linear-algebra'], // Vectors and the dot product, electric potential, the action potential
    // Three new topics (December 28, 2026)
    'ruled-surfaces': ['differential-geometry', 'bilinear-forms'],
    'rainbows-halos': ['optics', 'em-waves-in-media'],
    'wankel-engines': ['piston-engines', 'gears-mechanisms'],
    'kalman-filters': ['probability-inference', 'linear-algebra', 'control-theory'],
    'seasons-eclipses': ['classical-mechanics', 'spherical-geometry'],
    'satellite-navigation': ['astrodynamics', 'linear-algebra'],
    'linear-algebra': ['linear-systems'],
    'integration-techniques': ['calculus'],
    'joint-distributions': ['probability-inference', 'multiple-integrals'],
    'momentum-collisions': ['classical-mechanics'],
    'magnetostatics': ['electromagnetism', 'vector-calculus'],
    'maxwell-equations': ['magnetostatics', 'vector-calculus'],
  };

  let topics = [], bySlug = new Map(), edges = [], drawn = [], pairs = new Map();
  let view = { level: 'overview' }, hoverSlug = null, groupHi = null, query = '', expand = null;
  let W = 0, H = 0, lastPointer = 'mouse', built = false, ctx = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pageHref = d => `${ja ? '/ja' : ''}/${d.slug}/`;
  const shortName = d => (SHORT[d.slug] || [])[L] || d.title[L].split(/[:：]/)[0].trim();
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(SVGNS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.append(n);
    return n;
  };
  const h = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const sortName = (a, b) => a.short.localeCompare(b.short, ja ? 'ja' : 'en');

  // ---------- data ----------
  function buildData(items) {
    topics = items.map((d, i) => ({ ...d, i, out: new Set(), inn: new Set(), rel: new Set(), link: new Set() }));
    bySlug = new Map(topics.map(d => [d.slug, d]));
    const key = (a, b) => a < b ? a + '|' + b : b + '|' + a;
    const map = new Map();
    const addRel = (a, b, auto) => { if (a === b || !bySlug.has(a) || !bySlug.has(b)) return; const k = key(a, b); if (!map.has(k)) map.set(k, { a, b, dir: false, auto }); else if (!auto) map.get(k).auto = false; };
    topics.forEach(d => topics.filter(x => x.group === d.group && x.slug !== d.slug).slice(0, 2).forEach(x => addRel(d.slug, x.slug, true)));
    Object.entries(CROSS).forEach(([a, bs]) => bs.forEach(b => addRel(a, b, false)));
    Object.entries(PREREQ).forEach(([b, as]) => as.forEach(a => { if (!bySlug.has(a) || !bySlug.has(b)) return; map.set(key(a, b), { a, b, dir: true, auto: false }); }));
    edges = [...map.values()];
    edges.forEach(e => {
      const A = bySlug.get(e.a), B = bySlug.get(e.b);
      if (e.dir) { A.out.add(e.b); B.inn.add(e.a); } else { A.rel.add(e.b); B.rel.add(e.a); }
    });
    drawn = edges.filter(e => !e.auto);
    topics.forEach(d => { d.degree = 0; d.short = shortName(d); d.tgt = null; d.shown = false; d.key = ''; });
    pairs = new Map();
    drawn.forEach(e => {
      const A = bySlug.get(e.a), B = bySlug.get(e.b); A.degree++; B.degree++;
      if (!e.dir) { A.link.add(e.b); B.link.add(e.a); }
      const k = key(A.group, B.group); pairs.set(k, (pairs.get(k) || 0) + 1);
    });
    // Reading order inside a subject: a topic follows the first prerequisite it names in the same subject,
    // and the topics with none are grouped by the outside topic they lean on. The order needs no upkeep.
    GROUPS.forEach(g => {
      const list = topics.filter(d => d.group === g), S = new Set(list.map(d => d.slug));
      const named = d => (PREREQ[d.slug] || []).filter(s => bySlug.has(s));
      const kids = new Map(), roots = [];
      list.forEach(d => { const p = named(d).find(s => S.has(s)); if (p) (kids.get(p) || kids.set(p, []).get(p)).push(d); else roots.push(d); });
      const lean = d => { const p = named(d)[0]; return p ? bySlug.get(p).i : -1; };
      roots.sort((a, b) => lean(a) - lean(b) || a.i - b.i);
      let n = 0; const seen = new Set();
      const walk = d => { if (seen.has(d.slug)) return; seen.add(d.slug); d.ord = n++; (kids.get(d.slug) || []).forEach(walk); };
      roots.forEach(walk); list.forEach(walk);
    });
  }
  function learningPath(d) {
    const anc = new Set(); const stack = [...d.inn];
    while (stack.length) { const s = stack.pop(); if (anc.has(s)) continue; anc.add(s); bySlug.get(s).inn.forEach(x => stack.push(x)); }
    const left = new Set(anc), out = [];
    while (left.size) {
      const ready = [...left].filter(s => ![...bySlug.get(s).inn].some(x => left.has(x))).sort((a, b) => sortName(bySlug.get(a), bySlug.get(b)));
      if (!ready.length) { out.push(...left); break; }
      ready.forEach(s => { out.push(s); left.delete(s); });
    }
    return { set: anc, order: out };
  }
  const pairCount = (g1, g2) => pairs.get(g1 < g2 ? g1 + '|' + g2 : g2 + '|' + g1) || 0;
  const inGroup = g => topics.filter(d => d.group === g).sort((a, b) => a.ord - b.ord);
  const outsideCount = g => GROUPS.reduce((s, x) => s + (x === g ? 0 : pairCount(g, x)), 0);
  // Columns of a subject: the longest chain of prerequisites inside the subject that leads to each topic.
  function layering(g) {
    const list = inGroup(g), S = new Set(list.map(d => d.slug));
    const par = d => [...d.inn].filter(s => S.has(s)), kid = d => [...d.out].filter(s => S.has(s));
    const depth = new Map(), busy = new Set();
    const dep = d => {
      if (depth.has(d.slug)) return depth.get(d.slug);
      if (busy.has(d.slug)) return 0;
      busy.add(d.slug);
      const p = par(d), v = p.length ? 1 + Math.max(...p.map(s => dep(bySlug.get(s)))) : 0;
      depth.set(d.slug, v); return v;
    };
    list.forEach(dep);
    const loose = list.filter(d => !par(d).length && !kid(d).length), linked = list.filter(d => par(d).length || kid(d).length);
    const layers = Array.from({ length: linked.length ? Math.max(...linked.map(d => depth.get(d.slug))) + 1 : 0 }, () => []);
    linked.forEach(d => layers[depth.get(d.slug)].push(d));
    return { layers, loose, S, par };
  }
  function outsideOf(g) { // subject -> the topics there that connect to g
    const by = new Map();
    drawn.forEach(e => {
      const A = bySlug.get(e.a), B = bySlug.get(e.b);
      if ((A.group === g) === (B.group === g)) return;
      const o = A.group === g ? B : A;
      (by.get(o.group) || by.set(o.group, new Set()).get(o.group)).add(o.slug);
    });
    return by;
  }

  // ---------- text ----------
  let probe = null; const widths = new Map();
  const textW = (s, cls = 'kg-label') => {
    const k = cls + '|' + s; let w = widths.get(k);
    if (w == null) { probe.setAttribute('class', cls); probe.textContent = s; w = probe.getComputedTextLength(); widths.set(k, w); }
    return w;
  };
  function wrap(s, max, cls = 'kg-label') {
    if (textW(s, cls) <= max) return [s];
    if (ja) {
      const kana = /[ァ-ヶー]/; let best = null, bestW = Infinity;
      for (let i = 2; i < s.length - 1; i++) {
        if (/[ーっゃゅょ、。）」ぁ-ぉ]/.test(s[i])) continue;
        const a = s.slice(0, i).trim(), b = s.slice(i).trim();
        const mid = kana.test(s[i - 1]) && kana.test(s[i]) || /[A-Za-z0-9]/.test(s[i - 1]) && /[A-Za-z0-9]/.test(s[i]);
        if (mid && textW(s, cls) <= max * 1.14) continue; // a word a little too long is tightened, not split
        const w = Math.max(textW(a, cls), textW(b, cls)) + (/[とのや・、 ]/.test(s[i - 1]) ? 0 : mid ? 60 : 6);
        if (w < bestW) { bestW = w; best = [a, b]; }
      }
      return best || [s];
    }
    const words = s.split(' '); let best = [s], bestW = Infinity;
    for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '); const w = Math.max(textW(a, cls), textW(b, cls)); if (w < bestW) { bestW = w; best = [a, b]; } }
    return best;
  }
  function wrapMany(s, max, cls, limit) { // greedy wrap for the short notes in an empty column
    const parts = ja ? [...s] : s.split(' '), glue = ja ? '' : ' ', out = []; let cur = '';
    parts.forEach(p => { const t = cur ? cur + glue + p : p; if (cur && textW(t, cls) > max) { out.push(cur); cur = p; } else cur = t; });
    if (cur) out.push(cur);
    if (out.length > limit) { out.length = limit; out[limit - 1] = out[limit - 1].replace(/[\s,、。]+$/, '') + '…'; }
    return out;
  }

  // ---------- scene ----------
  const gView = el('g', { class: 'kg-view' }); svg.replaceChildren(gView);
  const gUnder = el('g', { class: 'kg-under' }, gView);                              // panels, headings, buttons
  const gEdges = el('g', { class: 'kg-edges', 'aria-hidden': 'true' }, gView);         // the edges a view always shows
  const gHover = el('g', { class: 'kg-hover', 'aria-hidden': 'true' }, gView);         // the edges of the focused topic
  const gNodes = el('g', { class: 'kg-nodes' }, gView);
  const nodeEls = new Map();
  let baseEdges = [];

  function makeNodes() {
    probe = el('text', { class: 'kg-label', visibility: 'hidden', 'aria-hidden': 'true' }, svg);
    topics.forEach(d => {
      const a = el('a', { href: pageHref(d), class: `kg-node g-${d.group} is-hidden`, tabindex: '-1', 'data-slug': d.slug }, gNodes);
      a.setAttribute('aria-label', `${d.title[L]}. ${T.groups[d.group]}. ${T.links(d.degree)}.`);
      d.box = el('rect', { class: 'kg-box' }, a);
      d.dot = el('circle', { class: 'kg-dot' }, a);
      d.text = el('text', { class: 'kg-label' }, a);
      nodeEls.set(d.slug, a);
      a.addEventListener('pointerenter', () => { if (lastPointer === 'mouse') setHover(d.slug); });
      a.addEventListener('pointerleave', () => { if (lastPointer === 'mouse') setHover(null); });
      a.addEventListener('focus', () => { setRoving(a, true); setHover(d.slug, true); });
      a.addEventListener('blur', () => setHover(null, true));
      a.addEventListener('click', ev => {
        if (panMoved) { ev.preventDefault(); return; }
        // the centre of the topic view opens the page; everything else navigates within the graph
        if (view.level === 'topic' && view.slug === d.slug) return;
        ev.preventDefault(); go({ level: 'topic', slug: d.slug });
      });
    });
  }
  const dotR = d => 2.6 + Math.min(2.6, Math.sqrt(d.degree) * 0.48);
  // a node is a chip: a box, a dot in the subject colour, and one or two lines of text
  function place(d, t, snaps) {
    const a = nodeEls.get(d.slug);
    if (!t) { if (d.shown) { a.classList.add('is-hidden'); a.setAttribute('tabindex', '-1'); } d.shown = false; d.tgt = null; return; }
    const key = [t.mode, Math.round(t.w), Math.round(t.h), t.lines.join('/')].join('|');
    if (key !== d.key) {
      d.key = key;
      const row = t.mode === 'row', big = t.mode === 'center', cls = 'kg-label' + (big ? ' is-big' : '');
      const tx = row ? 19 : big ? 30 : 24, room = t.w - tx - (row ? 2 : 11);
      d.box.setAttribute('width', f1(t.w)); d.box.setAttribute('height', f1(t.h));
      d.box.setAttribute('rx', row ? 5 : Math.min(13, t.h / 2));
      d.dot.setAttribute('cx', row ? 9 : big ? 16 : 13); d.dot.setAttribute('cy', f1(t.h / 2));
      d.dot.setAttribute('r', f1(row ? dotR(d) : big ? 6 : 4));
      d.text.setAttribute('class', cls); d.text.replaceChildren();
      const lh = big ? 19 : 14.5, n = t.lines.length, mid = t.h / 2 - (big ? 8 : 0);
      t.lines.forEach((s, i) => {
        const ts = el('tspan', { x: tx, y: f1(mid + (big ? 5.4 : 4.4) + (i - (n - 1) / 2) * lh) }, d.text); ts.textContent = s;
        if (textW(s, cls) > room) { ts.setAttribute('textLength', f1(room)); ts.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
      });
      if (big) { const ts = el('tspan', { x: tx, y: f1(t.h - 12), class: 'kg-sub' }, d.text); ts.textContent = T.open + ' →'; }
    }
    if (!d.shown) { a.classList.add('is-snap'); snaps.push(a); }
    a.style.transform = `translate(${f1(t.x)}px,${f1(t.y)}px)`;
    a.classList.remove('is-hidden');
    a.dataset.mode = t.mode;
    a.classList.toggle('is-outer', !!t.outer);
    a.classList.toggle('is-center', t.mode === 'center');
    d.shown = true; d.tgt = t;
  }
  const chipT = (x, y, w, d, extra) => { const lines = wrap(d.short, w - 36); return { mode: 'chip', x, y, w, h: lines.length > 1 ? 42 : 28, lines, ...extra }; };
  const cy = t => t.y + t.h / 2;
  function heading(x, y, text, anchor) { const t = el('text', { x: f1(x), y: f1(y), class: 'kg-col-h' }, gUnder); if (anchor) t.style.textAnchor = anchor; t.textContent = text; return t; }
  // a grid of one-line chips, in the order given; returns the y below it
  function grid(P, list, x0, y0, width, extra) {
    const cols = Math.max(2, Math.floor((width + 10) / 200)), w = (width - (cols - 1) * 10) / cols;
    list.forEach((d, i) => P.set(d.slug, { mode: 'chip', x: x0 + (i % cols) * (w + 10), y: y0 + Math.floor(i / cols) * 35, w, h: 28, lines: [d.short], ...extra }));
    return y0 + Math.ceil(list.length / cols) * 35 - 7;
  }
  function button(cls, g, label, x, y, fn) {
    const b = el('g', { class: `${cls} g-${g}`, tabindex: '-1', role: 'button', 'data-group': g, 'aria-label': label, 'data-kx': f1(x), 'data-ky': f1(y) }, gUnder);
    b.addEventListener('click', () => { if (!panMoved) fn(); });
    b.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fn(); } });
    b.addEventListener('focus', () => setRoving(b, true));
    return b;
  }

  // ---------- overview: a panel per subject, on one grid of columns ----------
  function overviewLayout() {
    const P = new Map(), M = 12, top = 60, rowH = 25, headH = 46, gapY = 16, foot = 10;
    const C = Math.max(2, Math.min(8, Math.floor((W - 2 * M) / 196))), colW = (W - 2 * M) / C;
    const lists = GROUPS.map(inGroup), counts = lists.map(l => l.length);
    // where the row of panels breaks, and how many columns each panel takes, chosen so the figure is as short and as full as it can be
    let best = null;
    for (let mask = 0; mask < 1 << (GROUPS.length - 1); mask++) {
      const rows = [[0]];
      for (let i = 1; i < GROUPS.length; i++) { if (mask >> (i - 1) & 1) rows.push([i]); else rows[rows.length - 1].push(i); }
      if (rows.some(r => r.length > C)) continue;
      let cost = 0;
      const plan = rows.map(r => {
        const cols = r.map(() => 1), tall = k => Math.ceil(counts[r[k]] / cols[k]);
        for (let spare = C - r.length; spare > 0; spare--) { let k = 0; r.forEach((_, j) => { if (tall(j) > tall(k)) k = j; }); cols[k]++; }
        const n = Math.max(...r.map((_, k) => tall(k)));
        cost += n * rowH + headH + foot + gapY + r.reduce((s, gi, k) => s + (n * cols[k] - counts[gi]), 0) * rowH * 0.35 / C;
        return { r, cols, n };
      });
      if (!best || cost < best.cost - 0.01) best = { cost, plan };
    }
    let y = top; const panels = [], corr = [top - gapY / 2], room = colW - 45;
    best.plan.forEach((row, band) => {
      let c = 0, deep = 0; const made = [];
      row.r.forEach((gi, k) => {
        const list = lists[gi], per = Math.ceil(list.length / row.cols[k]); let yy = 0;
        list.forEach((d, i) => {
          const col = c + Math.floor(i / per); if (i % per === 0) yy = y + headH;
          const lines = textW(d.short) <= room * 1.03 ? [d.short] : wrap(d.short, room), hh = lines.length > 1 ? 36 : 22;
          P.set(d.slug, { mode: 'row', x: M + col * colW + 18, y: yy, w: colW - 23, h: hh, lines, col, band, lane: M + col * colW + 8 });
          yy += hh + 3; deep = Math.max(deep, yy - y - headH);
        });
        made.push({ g: GROUPS[gi], x: M + c * colW + 1.5, y, w: row.cols[k] * colW - 3, n: list.length });
        c += row.cols[k];
      });
      made.forEach(p => { p.h = headH + deep + foot - 3; panels.push(p); });
      y += headH + deep + foot - 3 + gapY; corr.push(y - gapY / 2);
    });
    return { P, H: y - gapY + M, panels, corr };
  }
  function overviewUnder(c) {
    c.panels.forEach(p => {
      const g = el('g', { class: `kg-panel g-${p.g}`, 'data-group': p.g }, gUnder);
      el('rect', { class: 'kg-panel-bg', x: f1(p.x), y: f1(p.y), width: f1(p.w), height: f1(p.h), rx: 9 }, g);
      const b = button('kg-panel-head', p.g, `${T.groups[p.g]}. ${T.topics(p.n)}. ${T.openMap(T.groups[p.g])}.`, p.x + p.w / 2, p.y + 22, () => go({ level: 'subject', group: p.g }));
      g.append(b);
      el('rect', { class: 'kg-panel-hit', x: f1(p.x + 5), y: f1(p.y + 5), width: f1(p.w - 10), height: 34, rx: 6 }, b);
      el('circle', { class: 'kg-panel-dot', cx: f1(p.x + 25.5), cy: f1(p.y + 22), r: 5 }, b);
      const name = el('text', { class: 'kg-panel-name', x: f1(p.x + 36.5), y: f1(p.y + 28) }, b); name.textContent = T.groups[p.g];
      const nw = textW(T.groups[p.g], 'kg-panel-name');
      el('text', { class: 'kg-panel-n', x: f1(p.x + 36.5 + nw + 9), y: f1(p.y + 28) }, b).textContent = String(p.n);
      el('text', { class: 'kg-panel-go', x: f1(p.x + p.w - 16), y: f1(p.y + 27) }, b).textContent = '→';
      b.addEventListener('pointerenter', () => { if (lastPointer === 'mouse') setGroupHi(p.g); });
      b.addEventListener('pointerleave', () => { if (lastPointer === 'mouse') setGroupHi(null); });
    });
  }

  // ---------- subject: a layered prerequisite map ----------
  function subjectLayout(g) {
    const P = new Map(), M = 16, top = 92, gap = 8;
    const { layers, loose, par } = layering(g), n = layers.length;
    const cols = layers.map((l, i) => l.map(d => ({ d, layer: i, up: [], down: [] })));
    const item = new Map(); cols.forEach(col => col.forEach(it => item.set(it.d.slug, it)));
    const chains = [];
    // a prerequisite that skips a column is led through a slot in each column it passes, so it never runs under a chip
    layers.flat().forEach(b => par(b).forEach(s => {
      const A = item.get(s), B = item.get(b.slug), chain = [A]; let prev = A;
      for (let l = A.layer + 1; l < B.layer; l++) { const dm = { dummy: true, layer: l, seed: (A.d.ord + B.d.ord) / 2, up: [], down: [] }; cols[l].push(dm); prev.down.push(dm); dm.up.push(prev); chain.push(dm); prev = dm; }
      prev.down.push(B); B.up.push(prev); chain.push(B); chains.push({ a: s, b: b.slug, chain });
    }));
    // order inside each column: sweep left to right and back, putting each item at the mean position of its neighbours, and keep the order with the fewest crossings
    const index = () => cols.forEach(col => col.forEach((it, i) => { it.o = (i + 0.5) / col.length; }));
    const crossings = () => { let c = 0; cols.forEach(col => { const es = []; col.forEach(it => it.up.forEach(u => es.push([u.o, it.o]))); for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) if ((es[i][0] - es[j][0]) * (es[i][1] - es[j][1]) < 0) c++; }); return c; };
    cols.forEach(col => col.sort((p, q) => (p.dummy ? p.seed : p.d.ord) - (q.dummy ? q.seed : q.d.ord))); index();
    let best = cols.map(col => col.slice()), bestC = crossings();
    for (let it = 0; it < 16 && bestC > 0; it++) {
      const side = it % 2 ? 'down' : 'up', order = it % 2 ? cols.map((_, i) => n - 1 - i) : cols.map((_, i) => i);
      order.forEach(i => {
        cols[i].forEach(x => { const nb = x[side]; x.b = nb.length ? nb.reduce((s, y) => s + y.o, 0) / nb.length : x.o; });
        cols[i].sort((p, q) => p.b - q.b || p.o - q.o); cols[i].forEach((x, k) => { x.o = (k + 0.5) / cols[i].length; });
      });
      const c = crossings(); if (c < bestC) { bestC = c; best = cols.map(col => col.slice()); }
    }
    best.forEach((col, i) => { cols[i] = col; }); index();
    // geometry
    const pitch = n ? Math.min(330, (W - 2 * M) / n) : 0, chipW = Math.min(214, pitch - 64), x0 = (W - n * pitch) / 2 + (pitch - chipW) / 2;
    cols.forEach((col, i) => col.forEach(it => { it.x = x0 + i * pitch; if (it.dummy) it.h = 6; else { it.lines = wrap(it.d.short, chipW - 36); it.h = it.lines.length > 1 ? 42 : 28; } }));
    const sep = (a, b) => (a.h + b.h) / 2 + (a.dummy && b.dummy ? 5 : gap);
    let tallest = 0;
    cols.forEach(col => { let y = 0; col.forEach((it, k) => { if (k) y += sep(col[k - 1], it); it.y = y; }); col.span = y; tallest = Math.max(tallest, y); });
    cols.forEach(col => col.forEach(it => { it.y += (tallest - col.span) / 2; }));
    // pull each item towards its neighbours without changing the order or closing the gaps
    for (let pass = 0; pass < 24; pass++) {
      (pass % 2 ? cols.slice().reverse() : cols).forEach(col => {
        const want = col.map(it => { const nb = [...it.up, ...it.down]; return nb.length ? nb.reduce((s, y) => s + y.y, 0) / nb.length : it.y; });
        const f = [], b = [];
        col.forEach((it, k) => { f[k] = k ? Math.max(want[k], f[k - 1] + sep(col[k - 1], it)) : want[k]; });
        for (let k = col.length - 1; k >= 0; k--) b[k] = k < col.length - 1 ? Math.min(want[k], b[k + 1] - sep(col[k], col[k + 1])) : want[k];
        col.forEach((it, k) => { it.y = (f[k] + b[k]) / 2; });
      });
    }
    let lo = Infinity, hi = -Infinity;
    cols.forEach(col => col.forEach(it => { lo = Math.min(lo, it.y - it.h / 2); hi = Math.max(hi, it.y + it.h / 2); }));
    cols.forEach(col => col.forEach(it => { it.y += top - lo; if (!it.dummy) P.set(it.d.slug, { mode: 'chip', x: it.x, y: it.y - it.h / 2, w: chipW, h: it.h, lines: it.lines }); }));
    let y = n ? top + hi - lo : top - 34;
    const region = n ? { x: M, y: 48, w: W - 2 * M, h: y + 16 - 48 } : null;
    const heads = cols.map((col, i) => [x0 + i * pitch + 2, top - 20, i ? T.step(i + 1) : `${T.step(1)} · ${T.stepFirst}`]);
    y += n ? 52 : 34;
    let looseY = null;
    if (loose.length) { looseY = y; y = grid(P, loose, M + 4, y + 16, W - 2 * M - 8); y += 44; }
    // the other subjects, summarised: a button each, and the chosen one's topics underneath
    const outside = outsideOf(g), pills = []; let px = M + 4;
    const otherY = y; y += 16;
    GROUPS.filter(x => x !== g && outside.has(x)).forEach(x => {
      const w = 39 + textW(T.groups[x], 'kg-pill-t') + 8 + Math.max(16, textW(String(pairCount(g, x)), 'kg-pill-n')) + 26;
      if (px + w > W - M) { px = M + 4; y += 38; }
      pills.push({ g: x, x: px, y, w, n: pairCount(g, x) }); px += w + 8;
    });
    y += 30;
    let listY = null;
    if (expand && outside.has(expand)) { listY = y + 26; y = grid(P, [...outside.get(expand)].map(s => bySlug.get(s)).sort((a, b) => a.ord - b.ord), M + 4, y + 42, W - 2 * M - 8, { outer: true }); }
    const paths = chains.map(({ a, b, chain }) => {
      let d = ''; const end = chain[chain.length - 1];
      chain.forEach((it, k) => {
        if (!k) { d = `M${f1(it.x + chipW)},${f1(it.y)}`; return; }
        const prev = chain[k - 1], sx = prev.x + chipW, ex = it === end ? it.x - 5 : it.x, mx = (sx + ex) / 2;
        d += ` C${f1(mx)},${f1(prev.y)} ${f1(mx)},${f1(it.y)} ${f1(ex)},${f1(it.y)}`;
        if (it.dummy) d += ` H${f1(it.x + chipW)}`;
      });
      return { a, b, d, tip: [end.x - 0.5, end.y, 0] };
    });
    return { P, H: y + 20, g, region, heads, looseY, otherY, pills, listY, paths, M };
  }
  function subjectUnder(c) {
    if (c.region) el('rect', { class: `kg-panel-bg g-${c.g}`, x: f1(c.region.x), y: f1(c.region.y), width: f1(c.region.w), height: f1(c.region.h), rx: 9 }, gUnder);
    c.heads.forEach(([x, y, t]) => heading(x, y, t, 'start'));
    if (c.looseY != null) heading(c.M + 6, c.looseY, T.loose, 'start');
    el('line', { class: 'kg-rule-line', x1: c.M, x2: W - c.M, y1: f1(c.otherY - 24), y2: f1(c.otherY - 24) }, gUnder);
    heading(c.M + 6, c.otherY, T.toOther, 'start');
    c.pills.forEach(p => {
      const open = expand === p.g;
      const b = button('kg-pill' + (open ? ' is-open' : ''), p.g, `${T.otherIn(T.groups[p.g])}. ${T.links(p.n)}.`, p.x + p.w / 2, p.y + 15, () => {
        expand = open ? null : p.g; show(false);
        const again = gUnder.querySelector(`.kg-pill[data-group="${p.g}"]`); if (again && lastPointer !== 'mouse') setRoving(again);
      });
      b.setAttribute('aria-expanded', String(open)); b.dataset.n = p.n;
      el('rect', { class: 'kg-pill-bg', x: f1(p.x), y: f1(p.y), width: f1(p.w), height: 30, rx: 15 }, b);
      el('circle', { class: 'kg-panel-dot', cx: f1(p.x + 15), cy: f1(p.y + 15), r: 4 }, b);
      el('text', { class: 'kg-pill-t', x: f1(p.x + 26), y: f1(p.y + 19.5) }, b).textContent = T.groups[p.g];
      el('text', { class: 'kg-pill-n', x: f1(p.x + p.w - 30), y: f1(p.y + 19.5) }, b).textContent = String(p.n);
      el('path', { class: 'kg-pill-v', d: open ? `M${f1(p.x + p.w - 19)},${f1(p.y + 17)} l4,-4 l4,4` : `M${f1(p.x + p.w - 19)},${f1(p.y + 13)} l4,4 l4,-4` }, b);
    });
    if (c.listY != null) heading(c.M + 6, c.listY, T.otherIn(T.groups[expand]), 'start');
    else if (c.pills.length && W > 660) { const t = heading(W - c.M - 6, c.otherY, T.otherHint, 'end'); t.classList.add('is-note'); }
  }

  // ---------- topic: what it builds on, the topic, what builds on it ----------
  function topicLayout(slug) {
    const P = new Map(), M = 22, top = 100, gap = 8;
    const f = bySlug.get(slug), path = learningPath(f);
    const byPlace = (a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || a.ord - b.ord;
    const get = set => [...set].map(s => bySlug.get(s)).sort(byPlace);
    const inn = get(f.inn), out = get(f.out), rel = get(f.rel);
    const anc = path.order.filter(s => !f.inn.has(s) && !f.rel.has(s) && !f.out.has(s)).map(s => bySlug.get(s));
    const four = anc.length > 0, room = W - 2 * M - (four ? 12 : 0);
    const cw = Math.min(204, room * (four ? 0.205 : 0.25)), fw = Math.min(236, room * (four ? 0.225 : 0.28));
    let xs;
    if (four) { const g4 = (room - 3 * cw - fw) / 3; xs = [M + 12, M + 12 + cw + g4, M + 12 + 2 * (cw + g4), W - M - cw]; }
    else xs = [null, W * 0.17 - cw / 2, (W - fw) / 2, W * 0.83 - cw / 2];
    const stack = (list, x) => { let y = 0; const ts = list.map(d => { const t = chipT(x, y, cw, d); y += t.h + gap; return t; }); return { ts, span: Math.max(0, y - gap) }; };
    const A = stack(anc, xs[0]), I = stack(inn, xs[1]), O = stack(out, xs[3]);
    const flines = wrap(f.short, fw - 44, 'kg-label is-big'), fh = 44 + flines.length * 19;
    const colH = Math.max(A.span, I.span, O.span, fh, 150), midY = top + colH / 2;
    const put = (S, list) => S.ts.forEach((t, i) => { t.y += midY - S.span / 2; P.set(list[i].slug, t); });
    put(I, inn); put(O, out); put(A, anc);
    if (four) { // earlier prerequisites sit level with the topics they lead into
      const want = d => { const kids = [...d.out].filter(s => f.inn.has(s)).map(s => cy(P.get(s))); return kids.length ? kids.reduce((a, b) => a + b, 0) / kids.length : midY; };
      const sorted = anc.map((d, i) => ({ d, i, w: want(d) })).sort((a, b) => a.w - b.w || a.i - b.i);
      let y = midY - A.span / 2; sorted.forEach(o => { const t = P.get(o.d.slug); t.y = y; y += t.h + gap; });
    }
    P.set(slug, { mode: 'center', x: xs[2], y: midY - fh / 2, w: fw, h: fh, lines: flines });
    let y = top + colH, relY = null;
    if (rel.length) { relY = y + 62; y = grid(P, rel, M, relY + 16, W - 2 * M); }
    const heads = [];
    if (four) heads.push([xs[0] + cw / 2, T.earlier]);
    heads.push([xs[1] + cw / 2, T.buildsOn], [xs[3] + cw / 2, T.leadsTo]);
    const empty = [];
    if (!inn.length) empty.push({ x: xs[1], w: cw, y: midY, title: T.noPre, note: `${T.before}${ja ? '：' : ': '}${f.prerequisite[L]}` });
    if (!out.length) empty.push({ x: xs[3], w: cw, y: midY, title: T.noDep });
    // edges
    const paths = [], link = (a, b, kind) => {
      const s = P.get(a), t = P.get(b);
      if (Math.abs(s.x - t.x) < 2) { // both in one column: a bracket on the left
        const x = s.x - 1, bulge = 15 + Math.min(10, Math.abs(cy(t) - cy(s)) / 30);
        paths.push({ a, b, kind, d: `M${f1(x)},${f1(cy(s))} C${f1(x - bulge)},${f1(cy(s))} ${f1(x - bulge)},${f1(cy(t))} ${f1(x - 5)},${f1(cy(t))}`, tip: [x - 0.5, cy(t), 0] });
        return;
      }
      const sx = s.x + s.w, ex = t.x - 5, mx = (sx + ex) / 2;
      paths.push({ a, b, kind, d: `M${f1(sx)},${f1(cy(s))} C${f1(mx)},${f1(cy(s))} ${f1(mx)},${f1(cy(t))} ${f1(ex)},${f1(cy(t))}`, tip: [t.x - 0.5, cy(t), 0] });
    };
    const col = new Set([...anc.map(d => d.slug), ...f.inn]);
    edges.forEach(e => { if (!e.dir) return; if (e.b === slug) link(e.a, e.b, 'pre'); else if (e.a === slug) link(e.a, e.b, 'dep'); else if (col.has(e.a) && col.has(e.b) && P.get(e.a).x <= P.get(e.b).x) link(e.a, e.b, 'path'); });
    return { P, H: y + 24, heads, empty, relY, paths, M, top };
  }
  function topicUnder(c) {
    c.heads.forEach(([x, t]) => heading(x, c.top - 28, t));
    c.empty.forEach(e => {
      const title = wrap(e.title, e.w - 24, 'kg-empty-t'), note = e.note ? wrapMany(e.note, e.w - 26, 'kg-empty-n', 4) : [];
      const th = title.length * 16, hh = 24 + th + note.length * 15 + (note.length ? 6 : 0);
      const g = el('g', { class: 'kg-empty' }, gUnder);
      el('rect', { x: f1(e.x), y: f1(e.y - hh / 2), width: f1(e.w), height: f1(hh), rx: 10 }, g);
      title.forEach((s, i) => { el('text', { class: 'kg-empty-t', x: f1(e.x + e.w / 2), y: f1(e.y - hh / 2 + 25 + i * 16) }, g).textContent = s; });
      note.forEach((s, i) => { el('text', { class: 'kg-empty-n', x: f1(e.x + e.w / 2), y: f1(e.y - hh / 2 + 30 + th + i * 15) }, g).textContent = s; });
    });
    if (c.relY != null) {
      el('line', { class: 'kg-rule-line', x1: c.M, x2: W - c.M, y1: f1(c.relY - 26), y2: f1(c.relY - 26) }, gUnder);
      heading(c.M + 2, c.relY, T.related, 'start');
    }
  }

  // ---------- edges ----------
  const arrow = ([x, y, a]) => { const s = 7, c = Math.cos(a), n = Math.sin(a); return `M${f1(x)},${f1(y)} L${f1(x - s * c + 3.3 * n)},${f1(y - s * n - 3.3 * c)} L${f1(x - s * c - 3.3 * n)},${f1(y - s * n + 3.3 * c)} Z`; };
  function addEdge(parent, kind, d, tip) {
    const g = el('g', { class: `kg-edge k-${kind}` }, parent);
    el('path', { d, class: 'kg-line' }, g);
    if (tip) el('path', { d: arrow(tip), class: 'kg-arrow' }, g);
    return g;
  }
  // straight runs joined by small rounded corners
  function rounded(raw, r = 6) {
    const pts = raw.filter((p, i) => !i || Math.hypot(p[0] - raw[i - 1][0], p[1] - raw[i - 1][1]) > 0.2);
    let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const d1 = Math.hypot(x1 - x0, y1 - y0), d2 = Math.hypot(x2 - x1, y2 - y1), q = Math.min(r, d1 / 2, d2 / 2);
      d += ` L${f1(x1 - (x1 - x0) / d1 * q)},${f1(y1 - (y1 - y0) / d1 * q)} Q${f1(x1)},${f1(y1)} ${f1(x1 + (x2 - x1) / d2 * q)},${f1(y1 + (y2 - y1) / d2 * q)}`;
    }
    const e = pts[pts.length - 1]; return d + ` L${f1(e[0])},${f1(e[1])}`;
  }
  // overview: out of the focused topic into the gutter beside its column, along the gutter to the gap between two
  // rows of panels, across, and down the gutter beside the other topic's column. Lines of one kind share their
  // way, so a topic with thirty connections draws a few trunks with short spurs, and nothing runs through a name.
  const LANE = { pre: -2.7, dep: 2.7, rel: 0 };
  function gutterRoute(F, O, kind, toF) {
    const off = LANE[kind], fy = cy(F) + off * 1.5, oy = cy(O), fl = F.lane + off, ol = O.lane + off;
    const fx = F.x - (toF ? 5 : 0), ox = O.x - (toF || kind === 'rel' ? 0 : 5);
    let pts;
    if (F.col === O.col) pts = [[fx, fy], [fl, fy], [fl, oy], [ox, oy]];
    else {
      const c = ctx.corr; let gy;
      if (O.band > F.band) gy = c[O.band]; else if (O.band < F.band) gy = c[O.band + 1];
      else gy = Math.abs(fy - c[F.band]) + Math.abs(oy - c[F.band]) <= Math.abs(fy - c[F.band + 1]) + Math.abs(oy - c[F.band + 1]) ? c[F.band] : c[F.band + 1];
      gy += off; pts = [[fx, fy], [fl, fy], [fl, gy], [ol, gy], [ol, oy], [ox, oy]];
    }
    return { d: rounded(pts, 5), tip: kind === 'rel' ? null : toF ? [F.x + 0.5, fy, 0] : [O.x + 0.5, oy, 0] };
  }
  // subject: a curve between two chips, leaving and arriving on the sides that face each other
  function freeCurve(S, E, tipped) {
    const k = tipped ? 5 : 0;
    if (E.x > S.x + S.w - 6) { const sx = S.x + S.w, ex = E.x - k, mx = (sx + ex) / 2; return { d: `M${f1(sx)},${f1(cy(S))} C${f1(mx)},${f1(cy(S))} ${f1(mx)},${f1(cy(E))} ${f1(ex)},${f1(cy(E))}`, tip: [E.x - 0.5, cy(E), 0] }; }
    if (E.x + E.w < S.x + 6) { const sx = S.x, ex = E.x + E.w + k, mx = (sx + ex) / 2; return { d: `M${f1(sx)},${f1(cy(S))} C${f1(mx)},${f1(cy(S))} ${f1(mx)},${f1(cy(E))} ${f1(ex)},${f1(cy(E))}`, tip: [E.x + E.w + 0.5, cy(E), Math.PI] }; }
    if (Math.abs(S.x - E.x) < 6 && Math.abs(cy(E) - cy(S)) > 60) { // same column: bow out to the right
      const x = S.x + S.w, bulge = 26 + Math.min(20, Math.abs(cy(E) - cy(S)) / 14);
      return { d: `M${f1(x)},${f1(cy(S))} C${f1(x + bulge)},${f1(cy(S))} ${f1(x + bulge)},${f1(cy(E))} ${f1(x + k)},${f1(cy(E))}`, tip: [x + 0.5, cy(E), Math.PI] };
    }
    const down = E.y > S.y, sx = S.x + S.w / 2, ex = E.x + E.w / 2, sy = down ? S.y + S.h : S.y, ey = down ? E.y - k : E.y + E.h + k, my = (sy + ey) / 2;
    return { d: `M${f1(sx)},${f1(sy)} C${f1(sx)},${f1(my)} ${f1(ex)},${f1(my)} ${f1(ex)},${f1(ey)}`, tip: [ex, down ? E.y - 0.5 : E.y + E.h + 0.5, down ? Math.PI / 2 : -Math.PI / 2] };
  }
  let hoverKey = '';
  function drawHover(f) {
    const key = f ? `${view.level}|${f.slug}|${W}|${expand}` : '';
    if (key === hoverKey) return; hoverKey = key;
    gHover.replaceChildren();
    if (!f || !f.tgt) return;
    const F = f.tgt, each = (set, fn) => set.forEach(s => { const o = bySlug.get(s); if (o.tgt) fn(o.tgt, s); });
    if (view.level === 'overview') {
      each(f.link, O => { const r = gutterRoute(F, O, 'rel'); addEdge(gHover, 'rel', r.d); });
      each(f.out, O => { const r = gutterRoute(F, O, 'dep', false); addEdge(gHover, 'dep', r.d, r.tip); });
      each(f.inn, O => { const r = gutterRoute(F, O, 'pre', true); addEdge(gHover, 'pre', r.d, r.tip); });
      return;
    }
    const inMap = new Set(baseEdges.filter(r => r.a === f.slug || r.b === f.slug).map(r => r.a === f.slug ? r.b : r.a));
    each(f.link, O => { addEdge(gHover, 'rel', freeCurve(F, O, false).d); });
    each(f.out, (O, s) => { if (inMap.has(s)) return; const r = freeCurve(F, O, true); addEdge(gHover, 'dep', r.d, r.tip); });
    each(f.inn, (O, s) => { if (inMap.has(s)) return; const r = freeCurve(O, F, true); addEdge(gHover, 'pre', r.d, r.tip); });
  }

  // ---------- showing a view ----------
  function show(animate) {
    const box = figure.getBoundingClientRect();
    if (!box.width) { built = false; render(); return; }
    W = Math.max(560, Math.round(box.width));
    ctx = view.level === 'subject' ? subjectLayout(view.group) : view.level === 'topic' ? topicLayout(view.slug) : overviewLayout();
    H = Math.max(view.level === 'overview' ? 0 : 420, Math.ceil(ctx.H));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    detail.style.maxHeight = matchMedia('(max-width:1000px)').matches ? '' : `min(${H}px, calc(100vh - var(--ig-header-h, 72px) - 16px))`;
    svg.dataset.level = view.level;
    svg.classList.toggle('is-still', !animate || reduce.matches);
    gUnder.replaceChildren(); gEdges.replaceChildren(); gHover.replaceChildren(); hoverKey = ''; baseEdges = [];
    if (view.level === 'overview') overviewUnder(ctx); else if (view.level === 'subject') subjectUnder(ctx); else topicUnder(ctx);
    const snaps = [];
    topics.forEach(d => place(d, ctx.P.get(d.slug) || null, snaps));
    if (snaps.length) requestAnimationFrame(() => requestAnimationFrame(() => snaps.forEach(a => a.classList.remove('is-snap'))));
    const layer = el('g', { class: 'kg-fade' }, gEdges);
    (ctx.paths || []).forEach(p => baseEdges.push({ a: p.a, b: p.b, g: addEdge(layer, p.kind || 'base', p.d, p.tip) }));
    resetZoom();
    built = true;
    const keep = svg.querySelector('[tabindex="0"]:not(.is-hidden)') || focusables()[0];
    if (keep) setRoving(keep, true);
    render();
  }
  function go(v, push = true) {
    if (v.level === 'topic' && !bySlug.has(v.slug)) v = { level: 'overview' };
    if (v.level === 'subject' && !GROUPS.includes(v.group)) v = { level: 'overview' };
    const from = view, hadFocus = svg.contains(document.activeElement);
    view = v; hoverSlug = null; groupHi = null; clearTimeout(hoverTimer);
    if (v.level !== 'subject' || from.group !== v.group) expand = null;
    if (push) {
      const u = new URL(location.href); u.searchParams.delete('topic'); u.searchParams.delete('subject');
      if (v.level === 'topic') u.searchParams.set('topic', v.slug); if (v.level === 'subject') u.searchParams.set('subject', v.group);
      history.pushState({ kg: v }, '', u);
    }
    show(true); updateCrumbs(); renderList();
    // keep the reader's place: focus follows the thing they came from or went to
    if (built && hadFocus) {
      const want = v.level === 'topic' ? nodeEls.get(v.slug) : from.level === 'topic' ? nodeEls.get(from.slug) : from.level === 'subject' ? gUnder.querySelector(`.kg-panel-head[data-group="${from.group}"]`) : null;
      const target = want && !want.classList.contains('is-hidden') ? want : gNodes.querySelector('.kg-node:not(.is-hidden)') || focusables()[0];
      if (target) setRoving(target);
    }
    if (push) { const anchor = built ? $('.kg-stage') : listRoot; if (anchor.getBoundingClientRect().top < 0) anchor.scrollIntoView({ block: 'start' }); }
  }
  addEventListener('popstate', ev => { view = ev.state?.kg || viewFromURL(); expand = null; hoverSlug = null; show(true); updateCrumbs(); renderList(); });
  function viewFromURL() {
    const p = new URLSearchParams(location.search), t = p.get('topic'), s = p.get('subject');
    if (t && bySlug.has(t)) return { level: 'topic', slug: t };
    if (s && GROUPS.includes(s)) return { level: 'subject', group: s };
    return { level: 'overview' };
  }
  function up() { if (view.level === 'topic') go({ level: 'subject', group: bySlug.get(view.slug).group }); else if (view.level === 'subject') go({ level: 'overview' }); }

  // ---------- hover and highlight ----------
  let hoverTimer = 0;
  // a short wait before the pointer takes effect, so that crossing the figure does not make it flicker
  function setHover(slug, now) {
    clearTimeout(hoverTimer);
    if (now) { if (hoverSlug !== slug) { hoverSlug = slug; render(); } return; }
    hoverTimer = setTimeout(() => { if (hoverSlug !== slug) { hoverSlug = slug; render(); } }, slug ? 60 : 120);
  }
  function setGroupHi(g) { if (groupHi === g) return; groupHi = g; render(); }
  function matchesQuery(d) {
    if (!query) return false;
    const hay = `${d.title[0].split(':')[0]} ${d.title[1].split('：')[0]} ${d.short} ${d.slug.replace(/-/g, ' ')} ${T.groups[d.group]} ${d.group}`.toLowerCase();
    return hay.includes(query);
  }
  function render() {
    const matches = new Set(topics.filter(matchesQuery).map(d => d.slug));
    status.textContent = query ? T.matches(matches.size) : T.topics(topics.length);
    filterList(matches);
    legend.querySelectorAll('.kg-leg').forEach(b => b.setAttribute('aria-pressed', String(view.level === 'subject' && view.group === b.dataset.group)));
    if (!built) return;
    const f = hoverSlug && view.level !== 'topic' && bySlug.get(hoverSlug).tgt ? bySlug.get(hoverSlug) : null;
    svg.classList.toggle('is-focusing', !!f);
    svg.classList.toggle('is-searching', !!query);
    svg.classList.toggle('is-grouping', view.level === 'overview' && !!groupHi && !f);
    nodeEls.forEach((a, s) => {
      const d = bySlug.get(s); if (!d.shown) return;
      a.classList.toggle('is-focus', !!f && s === f.slug);
      a.classList.toggle('is-pre', !!f && f.inn.has(s));
      a.classList.toggle('is-dep', !!f && f.out.has(s));
      a.classList.toggle('is-rel', !!f && f.link.has(s));
      a.classList.toggle('is-match', matches.has(s));
      a.classList.toggle('is-group', groupHi === d.group);
    });
    drawHover(f);
    if (view.level === 'subject') {
      baseEdges.forEach(r => { const on = !!f && (r.a === f.slug || r.b === f.slug); r.g.classList.toggle('is-on', on); r.g.classList.toggle('k-pre', on && r.b === f.slug); r.g.classList.toggle('k-dep', on && r.a === f.slug); if (on) r.g.parentNode.append(r.g); });
      // the summary of other subjects counts the focused topic's own links while one is focused
      gUnder.querySelectorAll('.kg-pill').forEach(b => {
        let n = +b.dataset.n;
        if (f) n = [...f.inn, ...f.out, ...f.link].filter(s => bySlug.get(s).group === b.dataset.group).length;
        b.querySelector('.kg-pill-n').textContent = String(n); b.classList.toggle('is-zero', !n);
      });
    }
    gUnder.querySelectorAll('.kg-panel').forEach(p => {
      p.classList.toggle('is-on', groupHi === p.dataset.group);
      p.classList.toggle('is-match', !!query && topics.some(d => d.group === p.dataset.group && matches.has(d.slug)));
    });
    renderDetail(f);
  }

  // ---------- detail panel ----------
  function navLink(cls, text, v, g) {
    const a = h('a', cls + (g ? ` g-${g}` : ''), text);
    const u = new URL(location.href); u.searchParams.delete('topic'); u.searchParams.delete('subject');
    if (v.level === 'topic') u.searchParams.set('topic', v.slug); if (v.level === 'subject') u.searchParams.set('subject', v.group);
    a.href = u.pathname + u.search;
    a.addEventListener('click', ev => { ev.preventDefault(); go(v); });
    return a;
  }
  function chips(set, cls) {
    const box = h('p', 'kg-chips');
    const arr = [...set].map(s => bySlug.get(s)).sort(sortName);
    if (!arr.length) { box.append(h('span', 'kg-none', T.none)); return box; }
    arr.forEach(d => {
      const a = navLink(`kg-chip ${cls}`, d.short, { level: 'topic', slug: d.slug }, d.group);
      a.addEventListener('mouseenter', () => nodeEls.get(d.slug)?.classList.add('is-hint'));
      a.addEventListener('mouseleave', () => nodeEls.get(d.slug)?.classList.remove('is-hint'));
      box.append(a);
    });
    return box;
  }
  const swatchHead = (c, t) => { const hd = h('h3', 'kg-d-h'); hd.append(h('span', `kg-swatch s-${c}`), document.createTextNode(t)); return hd; };
  function keyBlock(into) {
    const box = h('div', 'kg-key'); box.append(h('h3', 'kg-d-h', T.keyTitle));
    [['pre', T.keyPre], ['dep', T.keyDep], ['rel', T.keyRel]].forEach(([c, t]) => { const r = h('p', 'kg-key-row'); r.append(h('span', `kg-swatch s-${c}`), document.createTextNode(t)); box.append(r); });
    box.append(h('p', 'kg-d-keys', T.keys + ' ' + T.keysZoom));
    into.append(box);
  }
  function topicCard(into, f, full) {
    const path = learningPath(f);
    const kicker = h('p', `kg-kicker g-${f.group}`); kicker.append(h('span', 'kg-kdot'), document.createTextNode(T.groups[f.group])); into.append(kicker);
    const [head, ...rest] = f.title[L].split(/([:：])/);
    const title = h('h2', 'kg-d-title', head.trim());
    if (rest.length > 1) title.append(h('span', 'kg-d-sub', rest.slice(1).join('').trim()));
    into.append(title, h('p', 'kg-d-copy', blurb(f.description[L])));
    if (!full) into.append(h('p', 'kg-d-note kg-d-hint', T.hint));
    const pre = h('p', 'kg-d-pre'); pre.append(h('span', null, T.before + (ja ? '：' : ': ')), document.createTextNode(f.prerequisite[L])); into.append(pre);
    [['pre', T.buildsOn, f.inn], ['dep', T.leadsTo, f.out], ['rel', T.related, f.rel]].forEach(([c, t, set]) => into.append(swatchHead(c, t), chips(set, 'c-' + c)));
    if (!full) return;
    if (path.order.length > f.inn.size) {
      into.append(swatchHead('path', T.path));
      const ol = h('ol', 'kg-path');
      path.order.forEach(s => { const d = bySlug.get(s); const li = h('li'); li.append(navLink('kg-chip c-path', d.short, { level: 'topic', slug: s }, d.group)); ol.append(li); });
      into.append(ol, h('p', 'kg-d-note', T.pathNote));
    }
    if (f.labs && f.labs.length) {
      into.append(h('h3', 'kg-d-h', T.labs(f.labs.length)));
      const ul = h('ul', 'kg-labs');
      f.labs.forEach(lab => { const li = h('li'); const a = h('a', 'kg-lab', lab.title[L].replace(/^\d+\.\s*/, '')); a.href = pageHref(f) + '#' + lab.id; li.append(a); ul.append(li); });
      into.append(ul);
    }
    const open = h('a', 'kg-open', T.open); open.href = pageHref(f); open.append(h('span', null, ' →'));
    into.append(open);
  }
  function matrix() {
    const t = h('table', 'kg-matrix'), max = Math.max(...pairs.values(), 1);
    const cap = h('caption', null, T.matrixNote); t.append(cap);
    const top = h('tr'); top.append(h('td', 'is-blank'));
    GROUPS.forEach(g => { const th = h('th', `g-${g}`); th.scope = 'col'; th.title = T.groups[g]; th.append(h('span', 'kg-kdot')); const s = h('span', 'kg-sr', T.groups[g]); th.append(s); top.append(th); });
    t.append(top);
    GROUPS.forEach((a, i) => {
      const tr = h('tr'); const th = h('th', `g-${a}`); th.scope = 'row';
      const link = navLink('kg-m-row', '', { level: 'subject', group: a }, a); link.append(h('span', 'kg-kdot'), document.createTextNode(T.groups[a])); th.append(link); tr.append(th);
      GROUPS.forEach((b, j) => {
        const n = pairCount(a, b), td = h('td', i === j ? 'is-self' : null, j > i ? '' : String(n));
        if (j <= i) { td.style.setProperty('--k', (n / max).toFixed(3)); td.title = T.matrixCell(T.groups[a], T.groups[b], n); } else td.className = 'is-blank';
        tr.append(td);
      });
      t.append(tr);
    });
    return t;
  }
  let detailKey = '';
  function renderDetail(f) {
    const key = `${view.level}|${view.slug || view.group || ''}|${f ? f.slug : ''}`;
    if (key === detailKey) return; detailKey = key;
    detail.replaceChildren(); detail.scrollTop = 0;
    if (f) { topicCard(detail, f, false); return; }
    if (view.level === 'overview') {
      detail.append(h('p', 'kg-kicker', T.topics(topics.length) + ' · ' + T.links(drawn.length)));
      detail.append(h('h2', 'kg-d-title', T.overTitle));
      detail.append(h('p', 'kg-d-copy', T.overCopy));
      detail.append(h('h3', 'kg-d-h', T.matrix), matrix());
      keyBlock(detail);
      return;
    }
    if (view.level === 'subject') {
      const g = view.group, list = inGroup(g);
      const kicker = h('p', `kg-kicker g-${g}`); kicker.append(h('span', 'kg-kdot'), document.createTextNode(T.topics(list.length))); detail.append(kicker);
      detail.append(h('h2', 'kg-d-title', T.groups[g]));
      detail.append(h('p', 'kg-d-copy', T.subjCopy(list.length, pairCount(g, g), outsideCount(g))));
      detail.append(h('h3', 'kg-d-h', T.toOther));
      const ul = h('ul', 'kg-subj');
      GROUPS.filter(x => x !== g).map(x => [x, pairCount(g, x)]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).forEach(([x, n]) => { const li = h('li'); const a = navLink('kg-subj-link', '', { level: 'subject', group: x }, x); a.append(h('span', 'kg-kdot'), h('span', 'kg-subj-name', T.groups[x]), h('span', 'kg-subj-n', String(n))); li.append(a); ul.append(li); });
      detail.append(ul);
      keyBlock(detail);
      return;
    }
    topicCard(detail, bySlug.get(view.slug), true);
  }

  // ---------- breadcrumb and zoom controls ----------
  const bar = h('div', 'kg-over');
  const crumbs = h('nav', 'kg-crumbs'); crumbs.setAttribute('aria-label', T.crumbs);
  const zoom = h('div', 'kg-zoom');
  const zb = (txt, label, fn) => { const b = h('button', 'kg-zb', txt); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; b.addEventListener('click', fn); zoom.append(b); return b; };
  bar.append(crumbs, zoom); figure.prepend(bar);
  function fillCrumbs(into) {
    into.replaceChildren();
    const add = (text, v, g, current) => {
      if (into.childNodes.length) into.append(h('span', 'kg-sep', '›'));
      if (current) { const s = h('span', 'kg-crumb is-current' + (g ? ` g-${g}` : ''), text); s.setAttribute('aria-current', 'page'); if (g) s.prepend(h('span', 'kg-kdot')); into.append(s); }
      else { const a = navLink('kg-crumb', text, v, g); if (g) a.prepend(h('span', 'kg-kdot')); into.append(a); }
    };
    add(T.all, { level: 'overview' }, null, view.level === 'overview');
    if (view.level !== 'overview') { const g = view.level === 'subject' ? view.group : bySlug.get(view.slug).group; add(T.groups[g], { level: 'subject', group: g }, g, view.level === 'subject'); }
    if (view.level === 'topic') add(bySlug.get(view.slug).short, view, null, true);
  }
  const updateCrumbs = () => fillCrumbs(crumbs);

  // pan and zoom act on one transform over the whole scene; they reset whenever the view changes. Nothing needs them to be read.
  let zk = 1, zx = 0, zy = 0, panMoved = false;
  const applyZoom = () => { if (zk === 1 && !zx && !zy) gView.removeAttribute('transform'); else gView.setAttribute('transform', `translate(${f1(zx)} ${f1(zy)}) scale(${zk.toFixed(3)})`); zoomReset.hidden = zk === 1 && !zx && !zy; };
  function zoomAt(k, px, py) { const nk = Math.max(1, Math.min(4, zk * k)); zx = px - (px - zx) * nk / zk; zy = py - (py - zy) * nk / zk; zk = nk; if (zk === 1) { zx = 0; zy = 0; } clampPan(); applyZoom(); }
  function clampPan() { zx = Math.min(0, Math.max(W - W * zk, zx)); zy = Math.min(0, Math.max(H - H * zk, zy)); }
  function resetZoom() { zk = 1; zx = 0; zy = 0; applyZoom(); }
  const zoomMid = () => { const r = svg.getBoundingClientRect(), vy = (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2 - r.top; return [W / 2, Math.max(0, Math.min(H, vy * H / (r.height || 1)))]; };
  zb('+', T.zoomIn, () => zoomAt(1.4, ...zoomMid()));
  zb('−', T.zoomOut, () => zoomAt(1 / 1.4, ...zoomMid()));
  const zoomReset = zb('⟲', T.zoomReset, () => resetZoom()); zoomReset.hidden = true;
  const toSvg = ev => { const r = svg.getBoundingClientRect(); return [(ev.clientX - r.left) * W / r.width, (ev.clientY - r.top) * H / r.height]; };
  svg.addEventListener('wheel', ev => { if (!ev.ctrlKey && !ev.metaKey) return; ev.preventDefault(); const [x, y] = toSvg(ev); zoomAt(Math.exp(-ev.deltaY * 0.004), x, y); }, { passive: false });
  const pointers = new Map(); let pinch0 = 0;
  svg.addEventListener('pointerdown', ev => {
    lastPointer = ev.pointerType || 'mouse';
    pointers.set(ev.pointerId, [ev.clientX, ev.clientY]); panMoved = false;
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  svg.addEventListener('pointermove', ev => {
    if (!pointers.has(ev.pointerId)) return;
    const prev = pointers.get(ev.pointerId); pointers.set(ev.pointerId, [ev.clientX, ev.clientY]);
    const r = svg.getBoundingClientRect(), s = W / r.width;
    if (pointers.size === 2) { const [a, b] = [...pointers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0) { const [x, y] = toSvg({ clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2 }); zoomAt(d / pinch0, x, y); } pinch0 = d; panMoved = true; return; }
    if (zk === 1) return;
    const dx = (ev.clientX - prev[0]) * s, dy = (ev.clientY - prev[1]) * s;
    if (!panMoved && Math.hypot(ev.clientX - prev[0], ev.clientY - prev[1]) < 1) return;
    panMoved = true; svg.classList.add('is-panning'); zx += dx; zy += dy; clampPan(); applyZoom();
  });
  const endPtr = ev => { pointers.delete(ev.pointerId); if (pointers.size < 2) pinch0 = 0; svg.classList.remove('is-panning'); setTimeout(() => { panMoved = false; }, 0); };
  svg.addEventListener('pointerup', endPtr); svg.addEventListener('pointercancel', endPtr);

  // ---------- list: the phone view, and the same three levels as the figure ----------
  const listCrumbs = h('div', 'kg-crumbs kg-l-crumbs'), listCard = h('div', 'kg-l-card'), listGroups = h('div', 'kg-l-groups');
  const openGroups = new Set();
  function buildList() {
    listRoot.replaceChildren(listCrumbs, listCard, listGroups);
    GROUPS.forEach(g => {
      const sec = h('section', `kg-list-group g-${g}`); sec.dataset.group = g;
      const hd = h('h2', 'kg-list-h'), btn = h('button', 'kg-l-toggle'); btn.type = 'button'; btn.setAttribute('aria-expanded', 'false');
      btn.append(h('span', 'kg-kdot'), h('span', 'kg-l-name', T.groups[g]), h('span', 'kg-l-n', String(inGroup(g).length)), h('span', 'kg-l-v'));
      btn.addEventListener('click', () => {
        const open = !openGroups.has(g);
        if (open) { openGroups.clear(); openGroups.add(g); } else openGroups.delete(g);
        if (view.level !== 'topic' && !query) go(open ? { level: 'subject', group: g } : { level: 'overview' }); else syncList();
        if (open) sec.scrollIntoView({ block: 'start' });
      });
      hd.append(btn); sec.append(hd);
      const body = h('div', 'kg-l-body'); body.hidden = true;
      body.append(h('p', 'kg-l-sum', T.sum(inGroup(g).length, pairCount(g, g), outsideCount(g))));
      const { layers, loose } = layering(g);
      const block = (title, list) => {
        if (!list.length) return;
        const wrapEl = h('div', 'kg-l-step'); wrapEl.append(h('h3', 'kg-l-step-h', title));
        const ul = h('ul');
        list.forEach(d => {
          const li = h('li'); li.dataset.slug = d.slug;
          const a = navLink('kg-li-link', '', { level: 'topic', slug: d.slug });
          a.append(h('strong', null, d.short));
          const pre = [...d.inn].map(s => bySlug.get(s).short);
          if (pre.length) a.append(h('span', 'kg-li-desc', `${T.buildsOn}${ja ? '：' : ': '}${pre.join(T.sep)}`));
          li.append(a); ul.append(li);
        });
        wrapEl.append(ul); body.append(wrapEl);
      };
      layers.forEach((l, i) => block(i ? T.step(i + 1) : `${T.step(1)} · ${T.stepFirst}`, l));
      block(T.loose, loose);
      sec.append(body); listGroups.append(sec);
    });
  }
  function relList(into, title, cls, set, emptyText) {
    const sec = h('section', 'kg-l-rel ' + cls); sec.append(swatchHead(cls.replace('c-', ''), title));
    const arr = [...set].map(s => bySlug.get(s)).sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || a.ord - b.ord);
    if (!arr.length) sec.append(h('p', 'kg-none', emptyText || T.none));
    else { const ul = h('ul'); arr.forEach(d => { const li = h('li', `g-${d.group}`); li.dataset.rel = d.slug; const a = navLink('kg-l-link', '', { level: 'topic', slug: d.slug }); a.append(h('span', 'kg-kdot'), h('span', 'kg-l-t', d.short), h('span', 'kg-l-g', T.groups[d.group])); li.append(a); ul.append(li); }); sec.append(ul); }
    into.append(sec);
  }
  function renderList() {
    fillCrumbs(listCrumbs);
    listCard.replaceChildren();
    openGroups.clear();
    if (view.level === 'subject') openGroups.add(view.group);
    if (view.level === 'topic') {
      const f = bySlug.get(view.slug), path = learningPath(f);
      const kicker = h('p', `kg-kicker g-${f.group}`); kicker.append(h('span', 'kg-kdot'), document.createTextNode(T.groups[f.group]));
      const [head, ...rest] = f.title[L].split(/([:：])/);
      const title = h('h2', 'kg-d-title', head.trim()); if (rest.length > 1) title.append(h('span', 'kg-d-sub', rest.slice(1).join('').trim()));
      const open = h('a', 'kg-open', T.open); open.href = pageHref(f); open.append(h('span', null, ' →'));
      const pre = h('p', 'kg-d-pre'); pre.append(h('span', null, T.before + (ja ? '：' : ': ')), document.createTextNode(f.prerequisite[L]));
      listCard.append(kicker, title, h('p', 'kg-d-copy', blurb(f.description[L])), open, pre);
      relList(listCard, T.buildsOn, 'c-pre', f.inn, T.noPre);
      relList(listCard, T.leadsTo, 'c-dep', f.out, T.noDep);
      relList(listCard, T.related, 'c-rel', f.rel);
      if (path.order.length > f.inn.size) {
        const sec = h('section', 'kg-l-rel'); sec.append(swatchHead('path', T.path));
        const ol = h('ol', 'kg-path'); path.order.forEach(s => { const d = bySlug.get(s); const li = h('li'); li.append(navLink('kg-chip c-path', d.short, { level: 'topic', slug: s }, d.group)); ol.append(li); });
        sec.append(ol, h('p', 'kg-d-note', T.pathNote)); listCard.append(sec);
      }
      listCard.append(h('h2', 'kg-l-all', T.subjects));
    }
    syncList();
  }
  let lastMatches = new Set();
  function syncList() { filterList(lastMatches); }
  function filterList(matches) {
    lastMatches = matches;
    listCard.hidden = !!query || view.level !== 'topic';
    listGroups.querySelectorAll('.kg-list-group').forEach(sec => {
      const items = [...sec.querySelectorAll('[data-slug]')];
      items.forEach(li => { li.hidden = !!query && !matches.has(li.dataset.slug); });
      sec.querySelectorAll('.kg-l-step').forEach(st => { st.hidden = ![...st.querySelectorAll('[data-slug]')].some(li => !li.hidden); });
      const any = items.some(li => !li.hidden), open = query ? any : openGroups.has(sec.dataset.group);
      sec.hidden = !!query && !any;
      sec.querySelector('.kg-l-body').hidden = !open;
      sec.querySelector('.kg-l-toggle').setAttribute('aria-expanded', String(open));
    });
  }

  // ---------- legend: one button per subject, opening its map ----------
  function buildLegend() {
    legend.replaceChildren();
    GROUPS.forEach(g => {
      const b = h('button', `kg-leg g-${g}`); b.type = 'button'; b.dataset.group = g;
      b.setAttribute('aria-pressed', 'false');
      b.append(h('span', 'kg-kdot'), document.createTextNode(T.groups[g]), h('span', 'kg-leg-n', String(inGroup(g).length)));
      b.addEventListener('click', () => go(view.level === 'subject' && view.group === g ? { level: 'overview' } : { level: 'subject', group: g }));
      b.addEventListener('mouseenter', () => { if (view.level === 'overview') setGroupHi(g); });
      b.addEventListener('mouseleave', () => { if (view.level === 'overview') setGroupHi(null); });
      legend.append(b);
    });
  }

  // ---------- keyboard ----------
  const focusables = () => [...gUnder.querySelectorAll('[role="button"]'), ...gNodes.querySelectorAll('.kg-node:not(.is-hidden)')];
  function setRoving(target, quiet) {
    svg.querySelectorAll('[tabindex="0"]').forEach(n => { if (n !== target) n.setAttribute('tabindex', '-1'); });
    target.setAttribute('tabindex', '0');
    if (!quiet) { target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  }
  function posOf(n) {
    if (n.dataset.kx) return [+n.dataset.kx, +n.dataset.ky];
    const t = bySlug.get(n.dataset.slug).tgt; return [t.x + t.w / 2, t.y + t.h / 2];
  }
  function nearest(from, dir) {
    const [ux, uy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[dir];
    const [fx, fy] = posOf(from); let best = null, bestS = Infinity;
    focusables().forEach(n => {
      if (n === from) return;
      const [x, y] = posOf(n), dx = x - fx, dy = y - fy, along = dx * ux + dy * uy;
      if (along <= 4) return;
      const s = along + Math.abs(dx * uy - dy * ux) * 2.2;
      if (s < bestS) { bestS = s; best = n; }
    });
    return best;
  }
  svg.addEventListener('keydown', ev => {
    const cur = ev.target.closest('.kg-node, [role="button"]');
    if (!cur) return;
    if (ev.key.startsWith('Arrow')) { ev.preventDefault(); const n = nearest(cur, ev.key); if (n) setRoving(n); }
    else if (ev.key === 'Escape') { ev.preventDefault(); up(); }
    else if (ev.key === ' ' && cur.classList.contains('kg-node')) { ev.preventDefault(); cur.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }
  });
  addEventListener('pointerdown', ev => { lastPointer = ev.pointerType || 'mouse'; }, true);

  // ---------- search ----------
  search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); render(); });
  search.addEventListener('keydown', ev => {
    if (ev.key === 'Enter') {
      const first = topics.filter(matchesQuery).sort(sortName)[0];
      if (!first) return;
      ev.preventDefault();
      if (!built) listRoot.querySelector(`[data-slug="${first.slug}"] a`)?.focus();
      else go({ level: 'topic', slug: first.slug });
    } else if (ev.key === 'Escape') { search.value = ''; query = ''; render(); }
  });

  let resizeTimer = 0, lastW = -1;
  const ro = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const w = Math.round(figure.getBoundingClientRect().width);
      if (Math.abs(w - lastW) < 8) return;
      lastW = w; show(false);
    }, 120);
  });

  fetch('/math-labs/content.json').then(r => r.json()).then(async items => {
    buildData(items);
    buildLegend();
    buildList();
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    makeNodes();
    view = viewFromURL();
    history.replaceState({ kg: view }, '', location.href);
    updateCrumbs(); renderList();
    lastW = Math.round(figure.getBoundingClientRect().width);
    show(false);
    ro.observe(root);
    root.classList.add('is-ready');
  }).catch(err => { status.textContent = T.failed; console.error(err); });
})();
