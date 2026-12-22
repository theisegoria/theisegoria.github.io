'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const PI = Math.PI;
  const G = (x, s) => (x <= s ? x * (1 - s) : s * (1 - x));
  const r2 = (x) => Math.round(x * 100) / 100;
  const ERF = [[1, 0.6827], [2, 0.9545], [3, 0.9973]];

  /* ---------------- green-string ---------------- */
  Q['green-string'] = [
    (r) => {
      const form = r.int(0, 2), s = r.pick([0.2, 0.25, 0.3, 0.4, 0.6, 0.75, 0.8]), x = r.pick([0.1, 0.2, 0.5, 0.7, 0.9].filter((q) => q !== s));
      if (form === 0) {
        const v = G(x, s);
        return {
          q: [`For the string fixed at both ends, $G(x,s)=x(1-s)$ for $x\\le s$ and $s(1-x)$ for $x\\ge s$. Find $G(${x},${s})$.`, `両端を固定した弦では、$x\\le s$ で $G(x,s)=x(1-s)$、$x\\ge s$ で $s(1-x)$ です。$G(${x},${s})$ を求めてください。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: [`Is $x=${x}$ to the left or to the right of the weight at $s=${s}$?`, `$x=${x}$ は $s=${s}$ の重りの左ですか、右ですか。`],
          sol: [[x <= s ? `$x\\le s$, so $G=x(1-s)=${x}\\cdot${r2(1 - s)}=${n(v)}$.` : `$x\\ge s$, so $G=s(1-x)=${s}\\cdot${r2(1 - x)}=${n(v)}$.`, x <= s ? `$x\\le s$ なので $G=x(1-s)=${x}\\cdot${r2(1 - s)}=${n(v)}$ です。` : `$x\\ge s$ なので $G=s(1-x)=${s}\\cdot${r2(1 - x)}=${n(v)}$ です。`], ['This is the sag at $x$ caused by a unit weight at $s$.', 'これは、$s$ に置いた単位の重りによる $x$ でのたわみです。']],
          set: { load: 0, s, bc: 0 },
        };
      }
      if (form === 1) {
        const v = Math.min(x, s);
        return {
          q: [`With the right end free to slide ($u'(1)=0$) the Green's function is $G(x,s)=\\min(x,s)$. Find the sag at $x=${x}$ under a unit weight at $s=${s}$.`, `右端が自由にすべる（$u'(1)=0$）とき、グリーン関数は $G(x,s)=\\min(x,s)$ です。$s=${s}$ の単位の重りによる $x=${x}$ でのたわみを求めてください。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['Beyond the weight the string carries no load and its far end is free, so it is horizontal there.', '重りより先の弦は荷重がなく、先端が自由なので水平です。'],
          sol: [[`$\\min(${x},${s})=${v}$.`, `$\\min(${x},${s})=${v}$ です。`], ['Left of the weight the string rises with slope 1; right of it the slope is 0 out to the free end.', '重りの左では弦は傾き 1 で上がり、右では自由な端まで傾き 0 です。']],
          set: { load: 0, s, bc: 1 },
        };
      }
      const w = r.pick([0.5, 2, 3, 4]);
      return {
        q: [`A weight $${w}$ (in units of the tension) hangs at $s=${s}$. By how much does the slope $u'$ of the sag jump across $s$?`, `重さ $${w}$（張力を単位とする）の重りが $s=${s}$ に吊るされています。たわみの傾き $u'$ は $s$ をまたいでどれだけ跳びますか。`],
        a: { type: 'num', v: -w, tol: 1e-9 },
        hint: ['Integrate $-u\'\'=w\\,\\delta(x-s)$ across $s$.', '$-u\'\'=w\\,\\delta(x-s)$ を $s$ をまたいで積分します。'],
        sol: [[`$-[u']_{s^-}^{s^+}=w\\int\\delta=${w}$.`, `$-[u']_{s^-}^{s^+}=w\\int\\delta=${w}$ です。`], [`The jump is $${-w}$, independent of where the weight hangs: the vertical components of the tension on the two sides must carry it.`, `跳びは $${-w}$ で、重りの位置によりません。両側の張力の鉛直成分が重りを支えなければならないからです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.pick([1, 2, 3, 0.5]), x = r.pick([0.1, 0.2, 0.25, 0.4, 0.5]), v = (q * x * (1 - x)) / 2;
        return {
          q: [`A uniform load of $${q}$ per unit length sags the string fixed at both ends. Using $u=\\int_0^1G(x,s)\\,q\\,ds$, find $u(${x})$.`, `単位長さあたり $${q}$ の一様な荷重が、両端を固定した弦をたわませます。$u=\\int_0^1G(x,s)\\,q\\,ds$ を使って $u(${x})$ を求めてください。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['Split the integral at $s=x$.', '積分を $s=x$ で分けます。'],
          sol: [['$\\int_0^xs(1-x)\\,ds+\\int_x^1x(1-s)\\,ds=\\tfrac{x^2(1-x)}{2}+\\tfrac{x(1-x)^2}{2}=\\tfrac{x(1-x)}{2}$.', '$\\int_0^xs(1-x)\\,ds+\\int_x^1x(1-s)\\,ds=\\tfrac{x^2(1-x)}{2}+\\tfrac{x(1-x)^2}{2}=\\tfrac{x(1-x)}{2}$ です。'], [`So $u(${x})=${q}\\cdot${x}(1-${x})/2=${n(v)}$, a parabola, which indeed has $-u''=${q}$.`, `したがって $u(${x})=${q}\\cdot${x}(1-${x})/2=${n(v)}$ で放物線です。確かに $-u''=${q}$ を満たします。`]],
          set: { load: 1, N: 40, bc: 0 },
        };
      }
      if (form === 1) {
        const s1 = r.pick([0.2, 0.25, 0.3]), s2 = r.pick([0.6, 0.7, 0.75]), w1 = r.int(1, 3), w2 = r.int(1, 3), x = r.pick([0.4, 0.5]), v = w1 * G(x, s1) + w2 * G(x, s2);
        return {
          q: [`Weights $${w1}$ at $s=${s1}$ and $${w2}$ at $s=${s2}$ hang on the string fixed at both ends (unit tension). Find the sag at $x=${x}$.`, `両端を固定した張力 1 の弦の $s=${s1}$ に重さ $${w1}$、$s=${s2}$ に重さ $${w2}$ の重りを吊るします。$x=${x}$ でのたわみを求めてください。`],
          a: { type: 'num', v, tol: 1e-6 },
          hint: ['Superpose: the sag is a sum of weighted tents.', '重ね合わせます。たわみは重みつきのテントの和です。'],
          sol: [[`$u(${x})=${w1}\\,G(${x},${s1})+${w2}\\,G(${x},${s2})=${w1}\\cdot${n(G(x, s1))}+${w2}\\cdot${n(G(x, s2))}$.`, `$u(${x})=${w1}\\,G(${x},${s1})+${w2}\\,G(${x},${s2})=${w1}\\cdot${n(G(x, s1))}+${w2}\\cdot${n(G(x, s2))}$ です。`], [`$u(${x})=${n(v)}$: linearity lets each weight act as if it were alone.`, `$u(${x})=${n(v)}$ です。線形性によって、それぞれの重りは単独であるかのように働きます。`]],
        };
      }
      const N = r.pick([2, 4]), x = r.pick([0.2, 0.3, 0.4]), sum = Array.from({ length: N }, (_, i) => G(x, (i + 0.5) / N) / N).reduce((a, b) => a + b, 0), ex = (x * (1 - x)) / 2;
      return {
        q: [`Replace the uniform load $f=1$ by $${N}$ weights of $1/${N}$ at the midpoints $s_i=(i-\\tfrac12)/${N}$. Compute the resulting sag at $x=${x}$.`, `一様な荷重 $f=1$ を、中点 $s_i=(i-\\tfrac12)/${N}$ に置いた重さ $1/${N}$ の重り $${N}$ 個で置き換えます。$x=${x}$ でのたわみを計算してください。`],
        a: { type: 'num', v: sum, tol: 1e-6 },
        hint: ['Add the tents $G(x,s_i)/N$.', 'テント $G(x,s_i)/N$ を足します。'],
        sol: [[`The weights sit at $${Array.from({ length: N }, (_, i) => n((i + 0.5) / N)).join(',\\ ')}$, and $\\sum G(${x},s_i)/${N}=${n(sum)}$.`, `重りは $${Array.from({ length: N }, (_, i) => n((i + 0.5) / N)).join(',\\ ')}$ にあり、$\\sum G(${x},s_i)/${N}=${n(sum)}$ です。`], [`The exact sag is $${x}(1-${x})/2=${n(ex)}$, so the error is $${n(sum - ex)}$; it falls like $1/N^2$.`, `厳密なたわみは $${x}(1-${x})/2=${n(ex)}$ なので誤差は $${n(sum - ex)}$ で、$1/N^2$ のように減ります。`]],
        set: { load: 1, N, bc: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = r.int(1, 4), free = r.chance(0.5);
        return {
          q: [free ? `Find the sag $u(x)$ of the string with the left end fixed and the right end free ($u'(1)=0$) under the uniform load $${q}$, using $G=\\min(x,s)$.` : `Find the sag $u(x)$ of the string fixed at both ends under the uniform load $${q}$.`, free ? `左端を固定し右端を自由（$u'(1)=0$）にした弦が一様な荷重 $${q}$ を受けるときのたわみ $u(x)$ を、$G=\\min(x,s)$ を使って求めてください。` : `両端を固定した弦が一様な荷重 $${q}$ を受けるときのたわみ $u(x)$ を求めてください。`],
          a: { type: 'expr', v: free ? `${q}*(x - x^2/2)` : `${q}*x*(1-x)/2`, vars: ['x'], dom: { x: [0.05, 0.95] }, lhs: ['$u(x)=$', '$u(x)=$'] },
          hint: ['Integrate $G(x,s)\\,q$ over $s$, splitting at $s=x$.', '$G(x,s)\\,q$ を $s$ について積分し、$s=x$ で分けます。'],
          sol: free ? [[`$\\int_0^1\\min(x,s)\\,ds=\\int_0^xs\\,ds+\\int_x^1x\\,ds=\\tfrac{x^2}{2}+x(1-x)=x-\\tfrac{x^2}{2}$.`, `$\\int_0^1\\min(x,s)\\,ds=\\int_0^xs\\,ds+\\int_x^1x\\,ds=\\tfrac{x^2}{2}+x(1-x)=x-\\tfrac{x^2}{2}$ です。`], [`So $u=${q}(x-x^2/2)$: it has $-u''=${q}$, $u(0)=0$ and $u'(1)=0$, a parabola with its vertex at the free end.`, `したがって $u=${q}(x-x^2/2)$ です。$-u''=${q}$、$u(0)=0$、$u'(1)=0$ を満たし、頂点が自由端にある放物線です。`]]
            : [[`$\\int_0^1G(x,s)\\,ds=\\tfrac{x(1-x)}{2}$.`, `$\\int_0^1G(x,s)\\,ds=\\tfrac{x(1-x)}{2}$ です。`], [`So $u=${q}\\,x(1-x)/2$, symmetric with its deepest point $${n(q / 8)}$ at the middle.`, `したがって $u=${q}\\,x(1-x)/2$ で左右対称、最も深い点は中央で $${n(q / 8)}$ です。`]],
          set: { load: 1, N: 40, bc: free ? 1 : 0 },
        };
      }
      if (form === 1) {
        const h = r.pick([0.09, 0.16, 0.1875, 0.21, 0.24]), v = (1 - Math.sqrt(1 - 4 * h)) / 2;
        return {
          q: [`Where in the left half must a unit weight hang on the string fixed at both ends so that the sag directly under it is $${h}$?`, `両端を固定した弦の左半分のどこに単位の重りを吊るせば、そのすぐ下のたわみが $${h}$ になりますか。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['The sag under the weight is $G(s,s)=s(1-s)$.', '重りの下のたわみは $G(s,s)=s(1-s)$ です。'],
          sol: [[`Solve $s(1-s)=${h}$: $s=\\tfrac{1\\pm\\sqrt{1-4\\cdot${h}}}{2}$.`, `$s(1-s)=${h}$ を解くと $s=\\tfrac{1\\pm\\sqrt{1-4\\cdot${h}}}{2}$ です。`], [`The left-half root is $s=${n(v)}$; by symmetry $1-s$ also works, and the largest possible sag, $\\tfrac14$, is at the middle.`, `左半分の根は $s=${n(v)}$ です。対称性から $1-s$ でもよく、最大のたわみ $\\tfrac14$ は中央で起こります。`]],
          set: { load: 0, s: Math.round(v * 100) / 100, bc: 0 },
        };
      }
      const a = r.pick([0.2, 0.3, 0.35]), b = r.pick([0.6, 0.7, 0.85]), d = Number((a * (1 - b) * r.pick([1, 2, 3])).toFixed(4)), w = d / (a * (1 - b));
      return {
        q: [`On a string fixed at both ends, a weight $W$ at $s=${b}$ sags the point $x=${a}$ by $${d}$. If the same weight is moved to $s=${a}$, by how much does the point $x=${b}$ sag?`, `両端を固定した弦で、$s=${b}$ の重り $W$ は点 $x=${a}$ を $${d}$ だけたわませます。同じ重りを $s=${a}$ に移すと、点 $x=${b}$ はどれだけたわみますか。`],
        a: { type: 'num', v: d, tol: 1e-6 },
        hint: ['Compare $G(x,s)$ and $G(s,x)$.', '$G(x,s)$ と $G(s,x)$ を比べます。'],
        sol: [[`The sags are $W\\,G(${a},${b})$ and $W\\,G(${b},${a})$, and $G(${a},${b})=${a}(1-${b})=G(${b},${a})$.`, `たわみは $W\\,G(${a},${b})$ と $W\\,G(${b},${a})$ で、$G(${a},${b})=${a}(1-${b})=G(${b},${a})$ です。`], [`So the answer is again $${d}$ (here $W=${n(w)}$, though it is not needed): reciprocity, $G(x,s)=G(s,x)$, from the self-adjointness of $-d^2/dx^2$.`, `したがって答えは同じ $${d}$ です（ここでは $W=${n(w)}$ ですが、必要ありません）。相反性 $G(x,s)=G(s,x)$ で、$-d^2/dx^2$ の自己共役性から来ます。`]],
      };
    },
  ];

  /* ---------------- green-oscillator ---------------- */
  Q['green-oscillator'] = [
    (r) => {
      const form = r.int(0, 2), w0 = r.pick([2, 4, 5, 10]), z = r.pick([0.1, 0.2, 0.3, 0.5, 0.6, 0.8]);
      if (form === 0) {
        const v = w0 * Math.sqrt(1 - z * z);
        return {
          q: [`An oscillator has $\\omega_0=${w0}$ rad/s and damping ratio $\\zeta=${z}$. Find the frequency $\\omega_d$ of its ringing (3 decimals).`, `振動子の $\\omega_0=${w0}$ rad/s、減衰比は $\\zeta=${z}$ です。減衰振動の角振動数 $\\omega_d$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.001, unit: ['rad/s', 'rad/s'] },
          hint: ['$\\omega_d=\\omega_0\\sqrt{1-\\zeta^2}$.', '$\\omega_d=\\omega_0\\sqrt{1-\\zeta^2}$ です。'],
          sol: [[`$\\omega_d=${w0}\\sqrt{1-${z}^2}=${w0}\\cdot${n(Math.sqrt(1 - z * z), 4)}$.`, `$\\omega_d=${w0}\\sqrt{1-${z}^2}=${w0}\\cdot${n(Math.sqrt(1 - z * z), 4)}$ です。`], [`$\\omega_d=${v.toFixed(3)}$ rad/s, a little below $\\omega_0$: damping slows the ringing of $G$.`, `$\\omega_d=${v.toFixed(3)}$ rad/s で、$\\omega_0$ より少し小さくなります。減衰は $G$ の振動を遅くします。`]],
          set: { force: 0, zeta: z },
        };
      }
      if (form === 1) {
        const F = r.int(1, 5), v = F / (w0 * w0);
        return {
          q: [`A constant force per unit mass $${F}$ is switched on at $t=0$ on an oscillator with $\\omega_0=${w0}$ rad/s. Where does the displacement finally settle?`, `$\\omega_0=${w0}$ rad/s の振動子に、単位質量あたり $${F}$ の一定の力を $t=0$ で加えます。変位は最終的にどこに落ち着きますか。`],
          a: { type: 'num', v, rel: 0.001 },
          hint: ['At rest $\\ddot x=\\dot x=0$; equivalently $\\int_0^\\infty G\\,dt=1/\\omega_0^2$.', '静止すると $\\ddot x=\\dot x=0$ です。$\\int_0^\\infty G\\,dt=1/\\omega_0^2$ と言っても同じです。'],
          sol: [[`At equilibrium $\\omega_0^2x=${F}$, so $x=${F}/${w0 * w0}$.`, `釣り合いでは $\\omega_0^2x=${F}$ なので $x=${F}/${w0 * w0}$ です。`], [`$x=${n(v)}$, whatever the damping: damping changes the approach, not the end.`, `$x=${n(v)}$ で、減衰によりません。減衰が変えるのは近づき方で、行き先ではありません。`]],
        };
      }
      const t = r.pick([-1, -0.5, -0.2]);
      return {
        q: [`An oscillator is struck by a unit impulse at time $0$. What is its displacement $G(${t})$ at time $${t}$?`, `振動子を時刻 $0$ に単位の撃力で打ちます。時刻 $${t}$ での変位 $G(${t})$ はいくつですか。`],
        a: { type: 'num', v: 0, tol: 1e-9 },
        hint: ['Which comes first, cause or effect?', '原因と結果、どちらが先ですか。'],
        sol: [['Before the blow the oscillator is at rest, and nothing that happens later can move it.', '打つ前の振動子は静止していて、後で起こることがそれを動かすことはありません。'], ['So $G(t)=0$ for every $t<0$: the causal Green\'s function.', 'したがってすべての $t<0$ で $G(t)=0$ です。これが因果的なグリーン関数です。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const z = r.pick([0.05, 0.1, 0.2, 0.3, 0.4, 0.5]), v = Math.exp((-PI * z) / Math.sqrt(1 - z * z));
        return {
          q: [`A unit step force is applied to an oscillator with $\\zeta=${z}$. By what fraction of the final displacement does it first overshoot? Give 3 decimals.`, `$\\zeta=${z}$ の振動子に単位の階段状の力を加えます。最初の行き過ぎは最終変位の何倍ですか。小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.001 },
          hint: ['The first peak of $1-e^{-\\zeta\\omega_0t}(\\cos\\omega_dt+\\cdots)$ is at $\\omega_dt=\\pi$.', '$1-e^{-\\zeta\\omega_0t}(\\cos\\omega_dt+\\cdots)$ の最初の山は $\\omega_dt=\\pi$ にあります。'],
          sol: [[`At $t=\\pi/\\omega_d$ the response is $\\tfrac{1}{\\omega_0^2}\\big(1+e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}\\big)$.`, `$t=\\pi/\\omega_d$ での応答は $\\tfrac{1}{\\omega_0^2}\\big(1+e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}\\big)$ です。`], [`The overshoot is $e^{-\\pi\\cdot${z}/\\sqrt{1-${z}^2}}=${v.toFixed(3)}$ of the final value; measuring it is a standard way to find $\\zeta$.`, `行き過ぎは最終値の $e^{-\\pi\\cdot${z}/\\sqrt{1-${z}^2}}=${v.toFixed(3)}$ 倍です。これを測るのは $\\zeta$ を求める標準的な方法です。`]],
          set: { force: 1, zeta: z, t: 6 },
        };
      }
      if (form === 1) {
        const z = r.pick([0.05, 0.1, 0.2]), Wr = r.pick([0.5, 0.8, 1, 1.25, 1.5]), w0 = 2 * PI, W = Wr * w0, v = 1 / Math.hypot(w0 * w0 - W * W, 2 * z * w0 * W);
        return {
          q: [`An oscillator with $\\omega_0=2\\pi$ rad/s and $\\zeta=${z}$ is driven by $\\sin\\Omega t$ with $\\Omega=${Wr}\\,\\omega_0$. Find the steady amplitude (4 significant figures).`, `$\\omega_0=2\\pi$ rad/s、$\\zeta=${z}$ の振動子を $\\Omega=${Wr}\\,\\omega_0$ の $\\sin\\Omega t$ で駆動します。定常振幅を有効数字 4 桁で求めてください。`],
          a: { type: 'num', v, rel: 0.001 },
          hint: ['$A=1/|\\omega_0^2-\\Omega^2+2i\\zeta\\omega_0\\Omega|$.', '$A=1/|\\omega_0^2-\\Omega^2+2i\\zeta\\omega_0\\Omega|$ です。'],
          sol: [[`$\\omega_0^2-\\Omega^2=${n(w0 * w0 - W * W, 4)}$ and $2\\zeta\\omega_0\\Omega=${n(2 * z * w0 * W, 4)}$.`, `$\\omega_0^2-\\Omega^2=${n(w0 * w0 - W * W, 4)}$、$2\\zeta\\omega_0\\Omega=${n(2 * z * w0 * W, 4)}$ です。`], [`$A=1/\\sqrt{(${n(w0 * w0 - W * W, 4)})^2+${n(2 * z * w0 * W, 4)}^2}=${n(v, 4)}$; ${Wr === 1 ? 'at resonance only the damping term limits it.' : 'away from resonance the stiffness or the inertia dominates.'}`, `$A=1/\\sqrt{(${n(w0 * w0 - W * W, 4)})^2+${n(2 * z * w0 * W, 4)}^2}=${n(v, 4)}$ です。${Wr === 1 ? '共振では減衰の項だけが振幅を抑えます。' : '共振から離れると、ばねか慣性が支配します。'}`]],
          set: { force: 3, zeta: z, W: Wr, t: 6 },
        };
      }
      const w0 = r.pick([1, 2, 3]), t = r.pick([0.5, 1, 1.5, 2.5]), v = (1 - Math.cos(w0 * t)) / (w0 * w0);
      return {
        q: [`An undamped oscillator ($\\omega_0=${w0}$ rad/s) at rest feels a unit force from $t=0$. Compute $x(${t})=\\int_0^{${t}}\\frac{\\sin\\omega_0(${t}-\\tau)}{\\omega_0}\\,d\\tau$ to 4 decimals.`, `静止している減衰のない振動子（$\\omega_0=${w0}$ rad/s）に $t=0$ から単位の力が働きます。$x(${t})=\\int_0^{${t}}\\frac{\\sin\\omega_0(${t}-\\tau)}{\\omega_0}\\,d\\tau$ を小数第 4 位まで計算してください。`],
        a: { type: 'num', v, tol: 1e-4 },
        hint: ['Substitute $\\sigma=t-\\tau$.', '$\\sigma=t-\\tau$ と置き換えます。'],
        sol: [['$\\int_0^t\\frac{\\sin\\omega_0\\sigma}{\\omega_0}d\\sigma=\\frac{1-\\cos\\omega_0t}{\\omega_0^2}$.', '$\\int_0^t\\frac{\\sin\\omega_0\\sigma}{\\omega_0}d\\sigma=\\frac{1-\\cos\\omega_0t}{\\omega_0^2}$ です。'], [`$x(${t})=(1-\\cos ${n(w0 * t)})/${w0 * w0}=${v.toFixed(4)}$: without damping the mass oscillates about $1/\\omega_0^2$ forever.`, `$x(${t})=(1-\\cos ${n(w0 * t)})/${w0 * w0}=${v.toFixed(4)}$ です。減衰がないと、質量は $1/\\omega_0^2$ のまわりでいつまでも振動します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w0 = r.pick([1, 2, 3, 4]), crit = r.chance(0.4);
        return {
          q: [crit ? `Find the causal Green's function $G(t)$, $t>0$, of $\\ddot x+${2 * w0}\\dot x+${w0 * w0}x=f$ (critical damping).` : `Find the causal Green's function $G(t)$, $t>0$, of $\\ddot x+${w0 * w0}x=f$.`, crit ? `$\\ddot x+${2 * w0}\\dot x+${w0 * w0}x=f$（臨界減衰）の因果的なグリーン関数 $G(t)$（$t>0$）を求めてください。` : `$\\ddot x+${w0 * w0}x=f$ の因果的なグリーン関数 $G(t)$（$t>0$）を求めてください。`],
          a: { type: 'expr', v: crit ? `t*exp(-${w0}*t)` : `sin(${w0}*t)/${w0}`, vars: ['t'], dom: { t: [0.1, 3] }, lhs: ['$G(t)=$', '$G(t)=$'] },
          hint: ['Solve the free equation with $G(0)=0$, $G\'(0^+)=1$.', '自由な方程式を $G(0)=0$、$G\'(0^+)=1$ のもとで解きます。'],
          sol: crit ? [[`The double root $-${w0}$ gives $G=(A+Bt)e^{-${w0}t}$; $G(0)=0$ forces $A=0$ and $G'(0)=1$ gives $B=1$.`, `重根 $-${w0}$ から $G=(A+Bt)e^{-${w0}t}$ で、$G(0)=0$ から $A=0$、$G'(0)=1$ から $B=1$ です。`], [`$G=te^{-${w0}t}$: it rises, peaks at $t=1/${w0}$ and decays without oscillating.`, `$G=te^{-${w0}t}$ です。上がって $t=1/${w0}$ で山になり、振動せずに減衰します。`]]
            : [[`$G=A\\cos${w0}t+B\\sin${w0}t$; $G(0)=0$ gives $A=0$ and $G'(0)=${w0}B=1$.`, `$G=A\\cos${w0}t+B\\sin${w0}t$ で、$G(0)=0$ から $A=0$、$G'(0)=${w0}B=1$ です。`], [`$G=\\sin(${w0}t)/${w0}$: the impulse sets the mass moving with unit velocity and it rings forever.`, `$G=\\sin(${w0}t)/${w0}$ です。撃力は質量を速度 1 で動き出させ、質量はいつまでも振動します。`]],
        };
      }
      if (form === 1) {
        const z = r.pick([0.05, 0.1, 0.2]), v = Math.log(20) / (z * 2 * PI);
        return {
          q: [`An oscillator with $\\omega_0=2\\pi$ rad/s and $\\zeta=${z}$ is driven at resonance from rest. After how many seconds does the envelope $1-e^{-\\zeta\\omega_0t}$ reach $95\\%$? Give 2 decimals.`, `$\\omega_0=2\\pi$ rad/s、$\\zeta=${z}$ の振動子を静止状態から共振で駆動します。包絡線 $1-e^{-\\zeta\\omega_0t}$ が $95\\%$ に達するのは何秒後ですか。小数第 2 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.01, unit: ['s', '秒'] },
          hint: ['Solve $e^{-\\zeta\\omega_0t}=0.05$.', '$e^{-\\zeta\\omega_0t}=0.05$ を解きます。'],
          sol: [['$t=\\ln 20/(\\zeta\\omega_0)$.', '$t=\\ln 20/(\\zeta\\omega_0)$ です。'], [`$t=2.996/(${z}\\cdot2\\pi)=${v.toFixed(2)}$ s: the lighter the damping, the larger the resonant amplitude and the longer it takes to build.`, `$t=2.996/(${z}\\cdot2\\pi)=${v.toFixed(2)}$ 秒です。減衰が軽いほど共振の振幅は大きく、育つのにも時間がかかります。`]],
          ...(v <= 6 ? { set: { force: 3, zeta: z, W: 1, t: Math.round(v * 100) / 100 } } : {}),
        };
      }
      const p = r.pick([0.1, 0.2, 0.25, 0.4, 0.5]), lp = Math.log(p), v = -lp / Math.sqrt(PI * PI + lp * lp);
      return {
        q: [`A step test shows a first overshoot of $${p * 100}\\%$ of the final displacement. Find the damping ratio $\\zeta$ (3 decimals).`, `階段状の力の試験で、最初の行き過ぎは最終変位の $${p * 100}\\%$ でした。減衰比 $\\zeta$ を小数第 3 位まで求めてください。`],
        a: { type: 'num', v, tol: 0.001 },
        hint: ['Invert $p=e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}$.', '$p=e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}$ を逆に解きます。'],
        sol: [[`$\\ln p=-\\pi\\zeta/\\sqrt{1-\\zeta^2}$ gives $\\zeta=-\\ln p/\\sqrt{\\pi^2+\\ln^2p}$.`, `$\\ln p=-\\pi\\zeta/\\sqrt{1-\\zeta^2}$ から $\\zeta=-\\ln p/\\sqrt{\\pi^2+\\ln^2p}$ です。`], [`With $\\ln ${p}=${n(lp, 4)}$: $\\zeta=${v.toFixed(3)}$. The step response, the convolution of $G$ with a step, encodes the damping.`, `$\\ln ${p}=${n(lp, 4)}$ なので $\\zeta=${v.toFixed(3)}$ です。$G$ と階段のたたみ込みである階段応答に、減衰が刻まれています。`]],
        set: { force: 1, zeta: Math.round(v * 100) / 100, t: 6 },
      };
    },
  ];

  /* ---------------- green-images ---------------- */
  Q['green-images'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.pick([0.02, 0.05, 0.08, 0.1, 0.25, 0.5]), v = 1 / (4 * PI * t);
        return {
          q: [`What is the peak $K_t(0)=1/4\\pi t$ of the plane heat kernel at $t=${t}$? Give 3 decimals.`, `平面の熱核の山 $K_t(0)=1/4\\pi t$ は $t=${t}$ でいくつですか。小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.001 },
          hint: ['Total heat 1 spread over an area growing like $t$.', '熱の総量 1 が、$t$ に比例して広がる面積にならされます。'],
          sol: [[`$1/(4\\pi\\cdot${t})=${v.toFixed(3)}$.`, `$1/(4\\pi\\cdot${t})=${v.toFixed(3)}$ です。`], ['The peak falls like $1/t$ while the width grows like $\\sqrt t$, keeping the total equal to 1.', '山は $1/t$ のように下がり、幅は $\\sqrt t$ のように広がって、総量は 1 に保たれます。']],
          set: { mode: 1, t, sx: 0, sy: 1.2 },
        };
      }
      if (form === 1) {
        const s1 = r.pick([-0.5, 0, 0.3, 0.7]), s2 = r.pick([0.2, 0.4, 0.6, 0.9]);
        return {
          q: [`The wall is the line $x_2=0$. Where is the image of the source $s=(${s1},${s2})$?`, `壁は直線 $x_2=0$ です。源 $s=(${s1},${s2})$ の鏡像はどこにありますか。`],
          a: { type: 'tuple', v: [s1, -s2], labels: ['$s^*_1$', '$s^*_2$'], tol: 1e-9 },
          hint: ['Reflect in the wall.', '壁について鏡映します。'],
          sol: [[`Reflection in $x_2=0$ keeps $x_1$ and changes the sign of $x_2$: $s^*=(${s1},${-s2})$.`, `$x_2=0$ についての鏡映は $x_1$ を保ち、$x_2$ の符号を変えます。$s^*=(${s1},${-s2})$ です。`], ['Every point of the wall is equidistant from $s$ and $s^*$, which is why the two contributions cancel or match there.', '壁の上のどの点も $s$ と $s^*$ から等距離にあり、そのため 2 つの寄与はそこで打ち消し合うか、そろいます。']],
          set: { sx: s1, sy: s2 },
        };
      }
      const s2 = r.pick([0.2, 0.25, 0.4, 0.5, 0.8, 1]), v = 1 / (PI * s2);
      return {
        q: [`A unit charge at height $s_2=${s2}$ above a grounded plane induces the density $P(x_1)=\\frac{1}{\\pi}\\frac{s_2}{(x_1-s_1)^2+s_2^2}$. Find its peak value, 3 decimals.`, `接地された平面の上の高さ $s_2=${s2}$ にある単位電荷は密度 $P(x_1)=\\frac{1}{\\pi}\\frac{s_2}{(x_1-s_1)^2+s_2^2}$ を誘導します。その山の値を小数第 3 位まで求めてください。`],
        a: { type: 'num', v, tol: 0.001 },
        hint: ['The peak is directly below the charge, $x_1=s_1$.', '山は電荷の真下、$x_1=s_1$ にあります。'],
        sol: [[`At $x_1=s_1$, $P=1/(\\pi s_2)=1/(\\pi\\cdot${s2})$.`, `$x_1=s_1$ で $P=1/(\\pi s_2)=1/(\\pi\\cdot${s2})$ です。`], [`$P=${v.toFixed(3)}$: a closer charge makes a taller, narrower patch, always of total 1.`, `$P=${v.toFixed(3)}$ です。電荷が近いほど高く細い分布になり、総量はいつも 1 です。`]],
        set: { mode: 2, sy: s2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [k, v] = r.pick(ERF), s2 = r.pick([0.3, 0.4, 0.6]), t = (s2 * s2) / (2 * k * k);
        return {
          q: [`Heat released at height $s_2=${s2}$ next to a wall held at $0$: what fraction remains in the half-plane at $t=${n(t, 4)}$? (Use $\\operatorname{erf}(k/\\sqrt2)=0.6827,\\ 0.9545,\\ 0.9973$ for $k=1,2,3$.)`, `温度 $0$ に保たれた壁の横、高さ $s_2=${s2}$ で熱を放ちます。$t=${n(t, 4)}$ で半平面に残っている割合はいくつですか（$k=1,2,3$ について $\\operatorname{erf}(k/\\sqrt2)=0.6827,\\ 0.9545,\\ 0.9973$ を使ってください）。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['The fraction is $\\operatorname{erf}(s_2/2\\sqrt t)$.', '割合は $\\operatorname{erf}(s_2/2\\sqrt t)$ です。'],
          sol: [[`$s_2/2\\sqrt t=${s2}/(2\\sqrt{${n(t, 4)}})=${n(s2 / (2 * Math.sqrt(t)), 4)}=${k}/\\sqrt2$.`, `$s_2/2\\sqrt t=${s2}/(2\\sqrt{${n(t, 4)}})=${n(s2 / (2 * Math.sqrt(t)), 4)}=${k}/\\sqrt2$ です。`], [`So $${v}$ remains: the wall is $${k}$ standard deviations $\\sqrt{2t}$ away, and only the part of the Gaussian that has crossed has been absorbed.`, `したがって $${v}$ が残ります。壁は標準偏差 $\\sqrt{2t}$ の $${k}$ 個分だけ離れていて、越えた部分のガウス分布だけが吸い取られています。`]],
          ...(t >= 0.01 ? { set: { mode: 0, t: Math.round(t * 100) / 100, sy: s2 } } : {}),
        };
      }
      if (form === 1) {
        const a = r.pick([0.5, 1, 2]), s2 = r.pick([0.2, 0.4, 0.5]), v = (2 / PI) * Math.atan(a);
        return {
          q: [`What fraction of the charge induced on a grounded plane by a unit charge at height $s_2=${s2}$ lies within $|x_1-s_1|<${n(a * s2)}$? Give 4 decimals.`, `高さ $s_2=${s2}$ の単位電荷が接地された平面に誘導する電荷のうち、$|x_1-s_1|<${n(a * s2)}$ にある割合を小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['$\\int\\frac{s_2\\,dx}{\\pi(x^2+s_2^2)}=\\frac1\\pi\\arctan\\frac{x}{s_2}$.', '$\\int\\frac{s_2\\,dx}{\\pi(x^2+s_2^2)}=\\frac1\\pi\\arctan\\frac{x}{s_2}$ です。'],
          sol: [[`The fraction is $\\tfrac{2}{\\pi}\\arctan\\tfrac{${n(a * s2)}}{${s2}}=\\tfrac2\\pi\\arctan ${a}$.`, `割合は $\\tfrac{2}{\\pi}\\arctan\\tfrac{${n(a * s2)}}{${s2}}=\\tfrac2\\pi\\arctan ${a}$ です。`], [`$=${v.toFixed(4)}$${a === 1 ? ': exactly half lies within one height of the foot of the charge.' : '; only the ratio of the window to the height matters.'}`, `$=${v.toFixed(4)}$ です。${a === 1 ? '電荷の真下から高さ 1 つ分の範囲に、ちょうど半分があります。' : '窓と高さの比だけが効きます。'}`]],
          set: { mode: 2, sx: 0, sy: s2 },
        };
      }
      const t = r.pick([0.05, 0.1, 0.2]), s2 = r.pick([0.3, 0.5]), x = r.pick([0, 0.2]), y = r.pick([0.2, 0.4]), K = (dx, dy) => Math.exp(-(dx * dx + dy * dy) / (4 * t)) / (4 * PI * t), v = K(x, y - s2) - K(x, y + s2);
      return {
        q: [`A unit of heat starts at $s=(0,${s2})$ beside a wall at temperature $0$ along $x_2=0$. Find $u(${x},${y})$ at $t=${t}$ (4 decimals).`, `温度 $0$ の壁（$x_2=0$）の横の $s=(0,${s2})$ から単位の熱が出発します。$t=${t}$ での $u(${x},${y})$ を小数第 4 位まで求めてください。`],
        a: { type: 'num', v, tol: 1e-4 },
        hint: ['$u=K_t(x-s)-K_t(x-s^*)$ with $s^*=(0,-s_2)$.', '$s^*=(0,-s_2)$ として $u=K_t(x-s)-K_t(x-s^*)$ です。'],
        sol: [[`$|x-s|^2=${n(x * x + (y - s2) ** 2)}$ and $|x-s^*|^2=${n(x * x + (y + s2) ** 2)}$, with $4t=${n(4 * t)}$.`, `$|x-s|^2=${n(x * x + (y - s2) ** 2)}$、$|x-s^*|^2=${n(x * x + (y + s2) ** 2)}$、$4t=${n(4 * t)}$ です。`], [`$u=\\frac{e^{-${n(x * x + (y - s2) ** 2)}/${n(4 * t)}}-e^{-${n(x * x + (y + s2) ** 2)}/${n(4 * t)}}}{4\\pi\\cdot${t}}=${v.toFixed(4)}$; the image term is the cold wall's toll.`, `$u=\\frac{e^{-${n(x * x + (y - s2) ** 2)}/${n(4 * t)}}-e^{-${n(x * x + (y + s2) ** 2)}/${n(4 * t)}}}{4\\pi\\cdot${t}}=${v.toFixed(4)}$ です。鏡像の項が冷たい壁の取り分です。`]],
        set: { mode: 0, t, sx: 0, sy: s2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const h = r.pick([0.5, 1, 2]), c = r.pick([0, 1]);
        return {
          q: [`Write the Poisson kernel of the half-plane for the point $s=(${c},${h})$ as a function of $x$ along the wall.`, `点 $s=(${c},${h})$ についての半平面のポアソン核を、壁に沿った $x$ の関数として書いてください。`],
          a: { type: 'expr', v: `${h}/(pi*((x-${c})^2+${h * h}))`, vars: ['x'], dom: { x: [-2, 2] }, lhs: ['$P(x)=$', '$P(x)=$'] },
          hint: ['$P=-\\partial G/\\partial n$ on the wall, with $G=\\frac1{2\\pi}\\ln\\frac{|x-s^*|}{|x-s|}$.', '壁の上で $P=-\\partial G/\\partial n$、ただし $G=\\frac1{2\\pi}\\ln\\frac{|x-s^*|}{|x-s|}$ です。'],
          sol: [[`Differentiating $G$ in $x_2$ at $x_2=0$ gives $\\frac{1}{\\pi}\\frac{s_2}{(x-s_1)^2+s_2^2}$.`, `$G$ を $x_2$ で微分して $x_2=0$ とおくと $\\frac{1}{\\pi}\\frac{s_2}{(x-s_1)^2+s_2^2}$ です。`], [`$P(x)=\\frac{${h}}{\\pi((x-${c})^2+${h * h})}$, a Cauchy density of width $${h}$ centered at $${c}$.`, `$P(x)=\\frac{${h}}{\\pi((x-${c})^2+${h * h})}$ で、$${c}$ を中心とする幅 $${h}$ のコーシー分布です。`]],
          ...(h <= 1.2 ? { set: { mode: 2, sx: c, sy: h } } : {}),
        };
      }
      if (form === 1) {
        const s2 = r.pick([0.3, 0.4, 0.6]), z = 0.4769362762044699, v = (s2 / (2 * z)) ** 2;
        return {
          q: [`A source at height $s_2=${s2}$ beside a cold wall: at what time has half the heat been absorbed? ($\\operatorname{erf}(0.47694)=\\tfrac12$.) Give 4 decimals.`, `冷たい壁の横の高さ $s_2=${s2}$ にある源について、熱の半分が吸い取られるのはいつですか（$\\operatorname{erf}(0.47694)=\\tfrac12$）。小数第 4 位まで求めてください。`],
          a: { type: 'num', v, tol: 1e-4 },
          hint: ['Solve $\\operatorname{erf}(s_2/2\\sqrt t)=\\tfrac12$ for $t$.', '$\\operatorname{erf}(s_2/2\\sqrt t)=\\tfrac12$ を $t$ について解きます。'],
          sol: [['$s_2/2\\sqrt t=0.47694$, so $t=(s_2/(2\\cdot0.47694))^2$.', '$s_2/2\\sqrt t=0.47694$ なので $t=(s_2/(2\\cdot0.47694))^2$ です。'], [`$t=${v.toFixed(4)}$: the time scales like $s_2^2$, the diffusive signature, so a source twice as far lasts four times as long.`, `$t=${v.toFixed(4)}$ です。時間は $s_2^2$ に比例し、これが拡散の特徴です。2 倍遠い源は 4 倍長くもちます。`]],
          set: { mode: 0, t: Math.round(v * 100) / 100, sy: s2 },
        };
      }
      const ins = r.chance(0.5);
      return {
        q: [ins ? 'To solve the heat equation in a half-plane with an insulated wall ($\\partial u/\\partial n=0$), which image do you place?' : 'To solve the heat equation in a half-plane with the wall held at temperature $0$, which image do you place?', ins ? '断熱された壁（$\\partial u/\\partial n=0$）をもつ半平面で熱方程式を解くには、どんな鏡像を置きますか。' : '温度 $0$ に保たれた壁をもつ半平面で熱方程式を解くには、どんな鏡像を置きますか。'],
        a: { type: 'choice', opts: [['A source of the same sign at the mirror point', '鏡に映した点に同じ符号の源'], ['A source of opposite sign at the mirror point', '鏡に映した点に逆符号の源'], ['A source of opposite sign at the foot of the source on the wall', '壁の上の源の真下に逆符号の源'], ['No image: the free kernel already satisfies the condition', '鏡像は不要（自由空間の核がすでに条件を満たす）']], v: ins ? 0 : 1 },
        hint: ['Ask what the sum or the difference of two mirror-symmetric Gaussians does on the mirror line.', '鏡映対称な 2 つのガウス関数の和や差が、鏡の線の上でどうなるかを考えます。'],
        sol: ins ? [['A sum of a function and its mirror image is even in $x_2$, so its $x_2$-derivative vanishes on the wall.', '関数とその鏡像の和は $x_2$ について偶なので、壁の上で $x_2$ 微分が 0 になります。'], ['So the image has the same sign; no heat crosses the wall and the total stays 1.', 'したがって鏡像は同じ符号です。熱は壁を横切らず、総量は 1 のままです。']]
          : [['A difference of a function and its mirror image is odd in $x_2$, so it vanishes on the wall.', '関数とその鏡像の差は $x_2$ について奇なので、壁の上で 0 になります。'], ['So the image has the opposite sign, and the heat in the half-plane decays as $\\operatorname{erf}(s_2/2\\sqrt t)$.', 'したがって鏡像は逆符号で、半平面の熱は $\\operatorname{erf}(s_2/2\\sqrt t)$ のように減ります。']],
        set: { mode: ins ? 1 : 0 },
      };
    },
  ];
})();
