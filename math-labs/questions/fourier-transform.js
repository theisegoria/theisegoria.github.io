'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, S4P = Math.sqrt(4 * PI);
  const theta = (t) => { let v = 1; for (let k = 1; k <= 80; k++) v += 2 * Math.exp(-PI * k * k * t); return v; };

  /* ---------------- ft-uncertainty ---------------- */
  Q['ft-uncertainty'] = [
    (r) => {
      const form = r.int(0, 2), s = r.step(0.4, 2.4, 0.2);
      if (form === 0) return {
        q: [`For the Gaussian $f(x) = e^{-\\pi x^2/s^2}$ with $s = ${n(s)}$, the spread of $|f|^2$ is $\\sigma_x = s/\\sqrt{4\\pi}$. Compute $\\sigma_x$.`, `$s = ${n(s)}$ のガウス関数 $f(x) = e^{-\\pi x^2/s^2}$ では、$|f|^2$ の広がりは $\\sigma_x = s/\\sqrt{4\\pi}$ です。$\\sigma_x$ を求めてください。`],
        a: { type: 'num', v: s / S4P },
        hint: ['$\\sqrt{4\\pi} \\approx 3.5449$.', '$\\sqrt{4\\pi} \\approx 3.5449$ です。'],
        sol: [[`$|f|^2 = e^{-2\\pi x^2/s^2}$ is a normal density shape with variance $s^2/(4\\pi)$.`, `$|f|^2 = e^{-2\\pi x^2/s^2}$ は分散 $s^2/(4\\pi)$ の正規分布の形です。`], [`So $\\sigma_x = ${n(s)}/3.5449 = ${n(s / S4P, 4)}$, and $\\sigma_\\xi = 1/(s\\sqrt{4\\pi}) = ${n(1 / (s * S4P), 4)}$: their product is exactly $\\tfrac1{4\\pi}$.`, `よって $\\sigma_x = ${n(s)}/3.5449 = ${n(s / S4P, 4)}$ で、$\\sigma_\\xi = 1/(s\\sqrt{4\\pi}) = ${n(1 / (s * S4P), 4)}$ です。積はちょうど $\\tfrac1{4\\pi}$ です。`]],
        set: { shape: 0, s },
      };
      if (form === 1) return {
        q: [`What is $\\hat f(0)$ for the box $f = \\mathbf 1_{|x|\\le s/2}$ with $s = ${n(s)}$?`, `$s = ${n(s)}$ の箱型 $f = \\mathbf 1_{|x|\\le s/2}$ について $\\hat f(0)$ はいくつですか。`],
        a: { type: 'num', v: s },
        hint: ['$\\hat f(0) = \\int f(x)\\,dx$.', '$\\hat f(0) = \\int f(x)\\,dx$ です。'],
        sol: [['At $\\xi = 0$ the exponential is $1$, so $\\hat f(0)$ is the integral of $f$.', '$\\xi = 0$ では指数関数は $1$ なので、$\\hat f(0)$ は $f$ の積分です。'], [`The box has width $${n(s)}$ and height $1$, so $\\hat f(0) = ${n(s)}$: the peak of $s\\operatorname{sinc}(s\\xi)$.`, `箱型の幅は $${n(s)}$、高さは $1$ なので $\\hat f(0) = ${n(s)}$ で、$s\\operatorname{sinc}(s\\xi)$ の山の高さです。`]],
        set: { shape: 1, s },
      };
      const xi = r.step(0.2, 1.2, 0.1), v = s * Math.exp(-PI * s * s * xi * xi);
      return {
        q: [`Evaluate the transform $\\hat f(\\xi) = s\\,e^{-\\pi s^2\\xi^2}$ of $e^{-\\pi x^2/s^2}$ at $\\xi = ${n(xi)}$ for $s = ${n(s)}$.`, `$e^{-\\pi x^2/s^2}$ の変換 $\\hat f(\\xi) = s\\,e^{-\\pi s^2\\xi^2}$ を、$s = ${n(s)}$ のとき $\\xi = ${n(xi)}$ で求めてください。`],
        a: { type: 'num', v, rel: 0.003 },
        hint: ['Compute the exponent $-\\pi s^2\\xi^2$ first.', 'まず指数 $-\\pi s^2\\xi^2$ を計算します。'],
        sol: [[`$-\\pi s^2\\xi^2 = -\\pi\\cdot${n(s * s, 4)}\\cdot${n(xi * xi, 4)} = ${n(-PI * s * s * xi * xi, 4)}$.`, `$-\\pi s^2\\xi^2 = -\\pi\\cdot${n(s * s, 4)}\\cdot${n(xi * xi, 4)} = ${n(-PI * s * s * xi * xi, 4)}$ です。`], [`So $\\hat f(${n(xi)}) = ${n(s)}\\,e^{${n(-PI * s * s * xi * xi, 4)}} = ${sig(v, 4)}$. A wider $f$ (larger $s$) makes $\\hat f$ taller and narrower.`, `よって $\\hat f(${n(xi)}) = ${n(s)}\\,e^{${n(-PI * s * s * xi * xi, 4)}} = ${sig(v, 4)}$ です。$f$ が広い（$s$ が大きい）ほど $\\hat f$ は高く細くなります。`]],
        set: { shape: 0, s },
      };
    },
    (r) => {
      const form = r.int(0, 2), s = r.step(0.4, 2.4, 0.2);
      if (form === 0) {
        const sh = r.pick([0, 2, 3]), ratio = [1, Math.sqrt(1.2), Math.SQRT2][[0, 2, 3].indexOf(sh)], names = [['Gaussian $e^{-\\pi x^2/s^2}$', 'ガウス関数 $e^{-\\pi x^2/s^2}$'], null, ['tent $(1 - |x|/s)_+$', '山形 $(1 - |x|/s)_+$'], ['two-sided exponential $e^{-|x|/s}$', '両側指数関数 $e^{-|x|/s}$']][sh];
        const sp = [[s / S4P, 1 / (s * S4P)], null, [s / Math.sqrt(10), Math.sqrt(3) / (2 * PI * s)], [s / Math.SQRT2, 1 / (2 * PI * s)]][sh];
        return {
          q: [`For the ${names[0]} with $s = ${n(s)}$, $\\sigma_x = ${n(sp[0], 5)}$ and $\\sigma_\\xi = ${n(sp[1], 5)}$. What is $\\sigma_x\\sigma_\\xi$ divided by the bound $\\tfrac1{4\\pi}$?`, `$s = ${n(s)}$ の${names[1]}では $\\sigma_x = ${n(sp[0], 5)}$、$\\sigma_\\xi = ${n(sp[1], 5)}$ です。$\\sigma_x\\sigma_\\xi$ を下限 $\\tfrac1{4\\pi}$ で割るといくつですか。`],
          a: { type: 'num', v: ratio, rel: 0.002 },
          hint: ['Multiply, then multiply by $4\\pi$.', '掛けてから $4\\pi$ を掛けます。'],
          sol: [[`$\\sigma_x\\sigma_\\xi = ${n(sp[0] * sp[1], 5)}$ and $4\\pi\\sigma_x\\sigma_\\xi = ${n(ratio, 4)}$.`, `$\\sigma_x\\sigma_\\xi = ${n(sp[0] * sp[1], 5)}$、$4\\pi\\sigma_x\\sigma_\\xi = ${n(ratio, 4)}$ です。`], [sh === 0 ? 'Exactly $1$: the Gaussian attains the bound.' : `The ratio does not depend on $s$: scaling multiplies $\\sigma_x$ and divides $\\sigma_\\xi$ by the same factor, so each shape has its own constant (${sh === 2 ? '$\\sqrt{6/5}$' : '$\\sqrt2$'}).`, sh === 0 ? 'ちょうど $1$ で、ガウス関数は下限を達成します。' : `比は $s$ によりません。縮尺は $\\sigma_x$ に掛けるのと同じ因子で $\\sigma_\\xi$ を割るので、形ごとに固有の定数（${sh === 2 ? '$\\sqrt{6/5}$' : '$\\sqrt2$'}）があります。`]],
          set: { shape: sh, s },
        };
      }
      if (form === 1) {
        const c = r.step(0.5, 4, 0.5), v = Math.sqrt(1 + c * c * s ** 4) / (s * S4P);
        return {
          q: [`A chirped Gaussian $e^{-\\pi x^2/s^2}e^{i\\pi cx^2}$ has $s = ${n(s)}$ and $c = ${n(c)}$. Its spread in frequency is $\\sigma_\\xi = \\sqrt{1 + c^2s^4}/(s\\sqrt{4\\pi})$. Compute it.`, `チャープしたガウス関数 $e^{-\\pi x^2/s^2}e^{i\\pi cx^2}$ で $s = ${n(s)}$、$c = ${n(c)}$ とします。周波数の広がりは $\\sigma_\\xi = \\sqrt{1 + c^2s^4}/(s\\sqrt{4\\pi})$ です。これを求めてください。`],
          a: { type: 'num', v },
          hint: ['Without the chirp it would be $1/(s\\sqrt{4\\pi})$.', 'チャープがなければ $1/(s\\sqrt{4\\pi})$ です。'],
          sol: [[`$c^2s^4 = ${n(c * c * s ** 4, 4)}$, so the chirp multiplies the unchirped spread $${n(1 / (s * S4P), 4)}$ by $${n(Math.sqrt(1 + c * c * s ** 4), 4)}$.`, `$c^2s^4 = ${n(c * c * s ** 4, 4)}$ なので、チャープはチャープなしの広がり $${n(1 / (s * S4P), 4)}$ を $${n(Math.sqrt(1 + c * c * s ** 4), 4)}$ 倍にします。`], [`$\\sigma_\\xi = ${n(v, 4)}$, while $\\sigma_x$ is unchanged: the sweep of instantaneous frequency $cx$ costs bandwidth without changing $|f|$.`, `$\\sigma_\\xi = ${n(v, 4)}$ で、$\\sigma_x$ は変わりません。瞬時周波数 $cx$ の掃引は、$|f|$ を変えずに帯域を消費します。`]],
          set: { shape: 4, s, c },
        };
      }
      const sx = r.step(0.05, 0.6, 0.05), v = 1 / (4 * PI * sx);
      return {
        q: [`A Gaussian has $\\sigma_x = ${n(sx)}$. Gaussians attain the uncertainty bound. What is its $\\sigma_\\xi$?`, `ガウス関数の $\\sigma_x = ${n(sx)}$ です。ガウス関数は不確定性の下限を達成します。この関数の $\\sigma_\\xi$ はいくつですか。`],
        a: { type: 'num', v },
        hint: ['A Gaussian attains $\\sigma_x\\sigma_\\xi = \\tfrac1{4\\pi}$.', 'ガウス関数は $\\sigma_x\\sigma_\\xi = \\tfrac1{4\\pi}$ を達成します。'],
        sol: [[`$\\sigma_\\xi \\ge \\tfrac{1}{4\\pi\\sigma_x} = \\tfrac{1}{4\\pi\\cdot${n(sx)}}$.`, `$\\sigma_\\xi \\ge \\tfrac{1}{4\\pi\\sigma_x} = \\tfrac{1}{4\\pi\\cdot${n(sx)}}$ です。`], [`So $\\sigma_\\xi = ${n(v, 4)}$: squeezing a Gaussian in $x$ widens it in $\\xi$ in exact proportion.`, `よって $\\sigma_\\xi = ${n(v, 4)}$ です。ガウス関数を $x$ で縮めると、$\\xi$ ではちょうど比例して広がります。`]],
        set: { shape: 0, s: Math.min(2.5, Math.max(0.2, Math.round(sx * S4P * 20) / 20)) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const which = r.int(0, 2), s = r.pick([0.5, 1, 1.5, 2]);
        const D = [[`e^{-\\pi x^2/${n(s * s)}}`, `${n(s)}*exp(-pi*${n(s * s)}*k^2)`, `${n(s)}\\,e^{-${n(s * s)}\\pi k^2}`, 'Scale $e^{-\\pi x^2} \\mapsto e^{-\\pi k^2}$ by $s$.', '$e^{-\\pi x^2} \\mapsto e^{-\\pi k^2}$ を $s$ で縮尺します。'], [`e^{-|x|/${n(s)}}`, `2*${n(s)}/(1+4*pi^2*${n(s * s)}*k^2)`, `\\tfrac{${n(2 * s)}}{1+4\\pi^2\\cdot${n(s * s)}k^2}`, 'Split the integral at $0$; each half is a geometric-type integral.', '積分を $0$ で分けます。それぞれの半分は指数関数の積分です。'], [`\\mathbf 1_{|x|\\le ${n(s / 2)}}`, `sin(pi*${n(s)}*k)/(pi*k)`, `\\tfrac{\\sin(${n(s)}\\pi k)}{\\pi k}`, 'Integrate $e^{-2\\pi ixk}$ from $-s/2$ to $s/2$.', '$e^{-2\\pi ixk}$ を $-s/2$ から $s/2$ まで積分します。']][which];
        return {
          q: [`Find the Fourier transform $\\hat f(k) = \\int f(x)e^{-2\\pi ixk}\\,dx$ of $f(x) = ${D[0]}$.`, `$f(x) = ${D[0]}$ のフーリエ変換 $\\hat f(k) = \\int f(x)e^{-2\\pi ixk}\\,dx$ を求めてください。`],
          a: { type: 'expr', v: D[1], vars: ['k'], dom: { k: [0.1, 1.3] }, lhs: ['$\\hat f(k) =$', '$\\hat f(k) =$'] },
          hint: [D[3], D[4]],
          sol: [[which === 0 ? `With $s = ${n(s)}$, $f(x) = g(x/s)$ for $g = e^{-\\pi x^2}$, and $\\hat g = g$.` : which === 1 ? `$\\int_0^\\infty e^{-x/s}e^{-2\\pi ixk}dx = \\tfrac{1}{1/s + 2\\pi ik}$; adding the mirror half gives twice the real part.` : `$\\int_{-s/2}^{s/2}e^{-2\\pi ixk}dx = \\tfrac{e^{\\pi isk} - e^{-\\pi isk}}{2\\pi ik} = \\tfrac{\\sin(\\pi sk)}{\\pi k}$ with $s = ${n(s)}$.`, which === 0 ? `$s = ${n(s)}$ として、$g = e^{-\\pi x^2}$ について $f(x) = g(x/s)$ で、$\\hat g = g$ です。` : which === 1 ? `$\\int_0^\\infty e^{-x/s}e^{-2\\pi ixk}dx = \\tfrac{1}{1/s + 2\\pi ik}$ で、鏡像の半分を加えると実部の 2 倍になります。` : `$s = ${n(s)}$ として $\\int_{-s/2}^{s/2}e^{-2\\pi ixk}dx = \\tfrac{e^{\\pi isk} - e^{-\\pi isk}}{2\\pi ik} = \\tfrac{\\sin(\\pi sk)}{\\pi k}$ です。`], [`So $\\hat f(k) = ${D[2]}$. ${which === 2 ? 'Its slow $1/k$ decay comes from the jumps.' : which === 1 ? 'The kink at $0$ gives the $1/k^2$ decay.' : 'Wider in $x$ means narrower in $k$.'}`, `よって $\\hat f(k) = ${D[2]}$ です。${which === 2 ? '$1/k$ というゆっくりした減衰は跳びから来ます。' : which === 1 ? '$0$ での折れ目が $1/k^2$ の減衰を生みます。' : '$x$ で広いほど $k$ で細くなります。'}`]],
          set: { shape: [0, 3, 1][which], s },
        };
      }
      if (form === 1) {
        const c = r.pick([0.25, 0.5, 1, 2, 4, 6]), v = 1 / Math.sqrt(c);
        return {
          q: [`For the chirped Gaussian with chirp rate $c = ${n(c)}$, $\\sigma_\\xi(s) = \\sqrt{1 + c^2s^4}/(s\\sqrt{4\\pi})$. Which width $s$ makes $\\sigma_\\xi$ smallest?`, `チャープ率 $c = ${n(c)}$ のチャープしたガウス関数では $\\sigma_\\xi(s) = \\sqrt{1 + c^2s^4}/(s\\sqrt{4\\pi})$ です。$\\sigma_\\xi$ を最小にする幅 $s$ はいくつですか。`],
          a: { type: 'num', v, show: `1/\\sqrt{${n(c)}}` },
          hint: ['Minimize $(1 + c^2s^4)/s^2 = s^{-2} + c^2s^2$.', '$(1 + c^2s^4)/s^2 = s^{-2} + c^2s^2$ を最小化します。'],
          sol: [['By AM-GM, $s^{-2} + c^2s^2 \\ge 2c$ with equality when $s^{-2} = c^2s^2$, that is $s^4 = 1/c^2$.', '相加相乗平均により $s^{-2} + c^2s^2 \\ge 2c$ で、等号は $s^{-2} = c^2s^2$、つまり $s^4 = 1/c^2$ のときです。'], [`So $s = 1/\\sqrt c = ${n(v, 4)}$, where $\\sigma_\\xi = \\sqrt{2c/(4\\pi)}$. A longer pulse would sweep through more frequencies; a shorter one has a wider envelope spectrum.`, `よって $s = 1/\\sqrt c = ${n(v, 4)}$ で、そのとき $\\sigma_\\xi = \\sqrt{2c/(4\\pi)}$ です。パルスを長くするとより多くの周波数を掃引し、短くすると包絡線のスペクトルが広がります。`]],
          set: { shape: 4, c },
        };
      }
      const sk = r.step(0.15, 1.2, 0.05), s = 1 / (sk * S4P);
      return {
        q: [`Which width $s$ gives the Gaussian $e^{-\\pi x^2/s^2}$ the frequency spread $\\sigma_\\xi = ${n(sk)}$?`, `ガウス関数 $e^{-\\pi x^2/s^2}$ の周波数の広がりが $\\sigma_\\xi = ${n(sk)}$ になる幅 $s$ はいくつですか。`],
        a: { type: 'num', v: s },
        hint: ['$\\hat f = s\\,e^{-\\pi s^2\\xi^2}$ is a Gaussian of width $1/s$.', '$\\hat f = s\\,e^{-\\pi s^2\\xi^2}$ は幅 $1/s$ のガウス関数です。'],
        sol: [['$\\sigma_\\xi = 1/(s\\sqrt{4\\pi})$, so $s = 1/(\\sigma_\\xi\\sqrt{4\\pi})$.', '$\\sigma_\\xi = 1/(s\\sqrt{4\\pi})$ なので $s = 1/(\\sigma_\\xi\\sqrt{4\\pi})$ です。'], [`$s = 1/(${n(sk)}\\cdot3.5449) = ${n(s, 4)}$: to concentrate the spectrum, spread the signal.`, `$s = 1/(${n(sk)}\\cdot3.5449) = ${n(s, 4)}$ です。スペクトルを集中させるには信号を広げます。`]],
        ...(s >= 0.2 && s <= 2.5 ? { set: { shape: 0, s: Math.round(s * 20) / 20 } } : {}),
      };
    },
  ];

  /* ---------------- ft-poisson ---------------- */
  Q['ft-poisson'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.step(0.3, 1.5, 0.1), k = r.int(1, 3), v = s * Math.exp(-PI * s * s * k * k);
        return {
          q: [`The periodization of $f(x) = e^{-\\pi x^2/s^2}$ with $s = ${n(s)}$ has Fourier coefficients $\\hat f(k) = s\\,e^{-\\pi s^2k^2}$. Compute the coefficient for $k = ${k}$.`, `$s = ${n(s)}$ の $f(x) = e^{-\\pi x^2/s^2}$ を周期化した関数のフーリエ係数は $\\hat f(k) = s\\,e^{-\\pi s^2k^2}$ です。$k = ${k}$ の係数を求めてください。`],
          a: { type: 'num', v, rel: 0.003 },
          hint: ['Substitute; the exponent is $-\\pi s^2k^2$.', '代入します。指数は $-\\pi s^2k^2$ です。'],
          sol: [[`$-\\pi\\cdot${n(s * s, 4)}\\cdot${k * k} = ${n(-PI * s * s * k * k, 4)}$.`, `$-\\pi\\cdot${n(s * s, 4)}\\cdot${k * k} = ${n(-PI * s * s * k * k, 4)}$ です。`], [`So $\\hat f(${k}) = ${sig(v, 4)}$: the coefficients of the periodized function are samples of the transform.`, `よって $\\hat f(${k}) = ${sig(v, 4)}$ です。周期化した関数の係数は変換の標本です。`]],
          set: { s, N: Math.max(k, 1) },
        };
      }
      if (form === 1) {
        const Pp = r.pick([2, 3, 4, 5]), k = r.int(1, 4);
        return {
          q: [`If $F(x) = \\sum_n f(x + ${Pp}n)$ is periodized with period $P = ${Pp}$, its Fourier series is $\\sum_k c_ke^{2\\pi ikx/P}$. Which expression gives $c_{${k}}$?`, `$F(x) = \\sum_n f(x + ${Pp}n)$ を周期 $P = ${Pp}$ で周期化すると、そのフーリエ級数は $\\sum_k c_ke^{2\\pi ikx/P}$ です。$c_{${k}}$ を与える式はどれですか。`],
          a: { type: 'choice', opts: [[`$\\tfrac1{${Pp}}\\hat f(${k}/${Pp})$`, `$\\tfrac1{${Pp}}\\hat f(${k}/${Pp})$`], [`$\\hat f(${k})$`, `$\\hat f(${k})$`], [`$${Pp}\\,\\hat f(${k * Pp})$`, `$${Pp}\\,\\hat f(${k * Pp})$`], [`$\\hat f(${k}/${Pp})$`, `$\\hat f(${k}/${Pp})$`]], v: 0 },
          hint: ['Compute $\\tfrac1P\\int_0^PF(x)e^{-2\\pi ikx/P}dx$ and unfold the sum.', '$\\tfrac1P\\int_0^PF(x)e^{-2\\pi ikx/P}dx$ を計算し、和をほどきます。'],
          sol: [['Unfolding, $c_k = \\tfrac1P\\int_{-\\infty}^{\\infty}f(x)e^{-2\\pi i(k/P)x}dx$.', 'ほどくと $c_k = \\tfrac1P\\int_{-\\infty}^{\\infty}f(x)e^{-2\\pi i(k/P)x}dx$ です。'], [`So $c_{${k}} = \\tfrac1{${Pp}}\\hat f(${k}/${Pp})$: a longer period samples the transform more finely.`, `よって $c_{${k}} = \\tfrac1{${Pp}}\\hat f(${k}/${Pp})$ です。周期が長いほど変換を細かく標本化します。`]],
        };
      }
      const t = r.step(1.5, 4, 0.5), v = 1 + 2 * Math.exp(-PI * t);
      return {
        q: [`Estimate $\\theta(t) = \\sum_{n\\in\\mathbb Z}e^{-\\pi n^2t}$ for $t = ${n(t)}$ from its terms with $|n| \\le 1$ (6 decimals).`, `$t = ${n(t)}$ のとき、$\\theta(t) = \\sum_{n\\in\\mathbb Z}e^{-\\pi n^2t}$ を $|n| \\le 1$ の項から見積もってください（小数第 6 位まで）。`],
        a: { type: 'num', v, tol: 2e-6 },
        hint: ['The terms with $n = \\pm1$ are equal.', '$n = \\pm1$ の項は等しくなります。'],
        sol: [[`$1 + 2e^{-${n(t)}\\pi} = 1 + 2\\cdot${sig(Math.exp(-PI * t), 4)}$.`, `$1 + 2e^{-${n(t)}\\pi} = 1 + 2\\cdot${sig(Math.exp(-PI * t), 4)}$ です。`], [`That is $${v.toFixed(6)}$; the next terms, $2e^{-4\\pi t}$, are far below the sixth decimal. For large $t$ this side converges at once.`, `これは $${v.toFixed(6)}$ です。次の項 $2e^{-4\\pi t}$ は小数第 6 位よりはるかに小さく、大きい $t$ ではこちらの側はすぐに収束します。`]],
        set: { s: Math.round(20 / Math.sqrt(t)) / 20 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.pick([0.01, 0.04, 0.0625, 0.25, 0.16]), v = theta(t);
        return {
          q: [`Use Poisson summation, $\\theta(t) = t^{-1/2}\\theta(1/t)$, to evaluate $\\sum_{n\\in\\mathbb Z}e^{-\\pi n^2t}$ for $t = ${n(t)}$ (6 significant figures).`, `ポアソン和公式 $\\theta(t) = t^{-1/2}\\theta(1/t)$ を使って、$t = ${n(t)}$ のときの $\\sum_{n\\in\\mathbb Z}e^{-\\pi n^2t}$ を求めてください（有効数字 6 桁）。`],
          a: { type: 'num', v, rel: 2e-6 },
          hint: ['On the dual side $1/t$ is large, so only $n = 0, \\pm1$ matter.', '双対側では $1/t$ が大きいので、$n = 0, \\pm1$ だけが効きます。'],
          sol: [[`$t^{-1/2} = ${n(1 / Math.sqrt(t), 4)}$ and $\\theta(${n(1 / t, 4)}) = 1 + 2e^{-${n(1 / t, 4)}\\pi} + \\dots = ${n(theta(1 / t), 8)}$.`, `$t^{-1/2} = ${n(1 / Math.sqrt(t), 4)}$、$\\theta(${n(1 / t, 4)}) = 1 + 2e^{-${n(1 / t, 4)}\\pi} + \\dots = ${n(theta(1 / t), 8)}$ です。`], [`So the sum is $${n(v, 6)}$, although directly it would need about $${Math.ceil(Math.sqrt(12 / (PI * t)))}$ terms on each side to reach this accuracy.`, `よって和は $${n(v, 6)}$ です。直接計算するとこの精度に達するには各側に約 $${Math.ceil(Math.sqrt(12 / (PI * t)))}$ 項が必要です。`]],
        };
      }
      if (form === 1) {
        const s = r.step(0.8, 2, 0.1), x = r.step(0, 0.5, 0.05), v = s * (1 + 2 * Math.exp(-PI * s * s) * Math.cos(2 * PI * x));
        return {
          q: [`For $f(x) = e^{-\\pi x^2/s^2}$ with $s = ${n(s)}$, compute the dual partial sum $\\sum_{|k|\\le1}\\hat f(k)e^{2\\pi ikx}$ at $x = ${n(x)}$.`, `$s = ${n(s)}$ の $f(x) = e^{-\\pi x^2/s^2}$ について、双対側の部分和 $\\sum_{|k|\\le1}\\hat f(k)e^{2\\pi ikx}$ を $x = ${n(x)}$ で求めてください。`],
          a: { type: 'num', v, rel: 0.002 },
          hint: ['The terms $k = \\pm1$ combine into $2\\hat f(1)\\cos(2\\pi x)$.', '$k = \\pm1$ の項は $2\\hat f(1)\\cos(2\\pi x)$ にまとまります。'],
          sol: [[`$\\hat f(0) = ${n(s)}$ and $\\hat f(1) = ${n(s)}e^{-${n(s * s, 4)}\\pi} = ${sig(s * Math.exp(-PI * s * s), 4)}$.`, `$\\hat f(0) = ${n(s)}$、$\\hat f(1) = ${n(s)}e^{-${n(s * s, 4)}\\pi} = ${sig(s * Math.exp(-PI * s * s), 4)}$ です。`], [`So the sum is $${n(s)} + 2\\cdot${sig(s * Math.exp(-PI * s * s), 4)}\\cos(${n(2 * x, 3)}\\pi) = ${n(v, 5)}$, already close to the full periodization because a wide Gaussian has a narrow transform.`, `よって和は $${n(s)} + 2\\cdot${sig(s * Math.exp(-PI * s * s), 4)}\\cos(${n(2 * x, 3)}\\pi) = ${n(v, 5)}$ です。広いガウス関数は変換が細いので、すでに全体の周期化に近い値です。`]],
          set: { s, N: 1 },
        };
      }
      const Pp = r.pick([0.5, 0.25, 0.2]), v = (1 / Pp) * theta(1 / (Pp * Pp));
      return {
        q: [`Use Poisson summation with spacing $P = ${n(Pp)}$, $\\sum_nf(nP) = \\tfrac1P\\sum_k\\hat f(k/P)$, to evaluate $\\sum_{n\\in\\mathbb Z}e^{-\\pi(${n(Pp)}n)^2}$ (6 significant figures).`, `間隔 $P = ${n(Pp)}$ のポアソン和公式 $\\sum_nf(nP) = \\tfrac1P\\sum_k\\hat f(k/P)$ を使って、$\\sum_{n\\in\\mathbb Z}e^{-\\pi(${n(Pp)}n)^2}$ を求めてください（有効数字 6 桁）。`],
        a: { type: 'num', v, rel: 2e-6 },
        hint: ['$f = e^{-\\pi x^2}$ is its own transform.', '$f = e^{-\\pi x^2}$ は自分自身の変換です。'],
        sol: [[`The right side is $\\tfrac1{${n(Pp)}}\\sum_ke^{-\\pi k^2/${n(Pp * Pp)}} = ${n(1 / Pp)}(1 + 2e^{-${n(1 / (Pp * Pp))}\\pi} + \\dots)$.`, `右辺は $\\tfrac1{${n(Pp)}}\\sum_ke^{-\\pi k^2/${n(Pp * Pp)}} = ${n(1 / Pp)}(1 + 2e^{-${n(1 / (Pp * Pp))}\\pi} + \\dots)$ です。`], [`That is $${n(v, 7)}$: the Riemann sum $P\\sum f(nP)$ of a Gaussian equals its integral $1$ up to an error of order $e^{-\\pi/P^2}$, which is why the trapezoidal rule is so accurate for smooth rapidly decaying functions.`, `これは $${n(v, 7)}$ です。ガウス関数のリーマン和 $P\\sum f(nP)$ は、$e^{-\\pi/P^2}$ 程度の誤差で積分値 $1$ に等しくなります。滑らかで速く減衰する関数で台形則が非常に正確なのはこのためです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const fs = r.pick([8, 10, 12, 20]), nu = r.int(Math.floor(fs / 2) + 1, fs - 1) + fs * r.int(0, 1), al = Math.abs(nu - Math.round(nu / fs) * fs);
        return {
          q: [`The signal $\\cos(2\\pi\\nu t)$ with $\\nu = ${nu}$ Hz is sampled $${fs}$ times per second. At what frequency in $[0, ${fs / 2}]$ Hz does it appear?`, `信号 $\\cos(2\\pi\\nu t)$（$\\nu = ${nu}$ Hz）を毎秒 $${fs}$ 回標本化します。$[0, ${fs / 2}]$ Hz のどの周波数に現れますか。`],
          a: { type: 'num', v: al, unit: ['Hz', 'Hz'], tol: 1e-6 },
          hint: ['Sampling at rate $f_s$ periodizes the spectrum with period $f_s$; a cosine also has the mirror frequency $-\\nu$.', 'レート $f_s$ の標本化はスペクトルを周期 $f_s$ で周期化します。余弦には鏡像の周波数 $-\\nu$ もあります。'],
          sol: [[`The spectrum lines at $\\pm${nu}$ are copied by multiples of $${fs}$: $${nu} - ${Math.round(nu / fs) * fs} = ${nu - Math.round(nu / fs) * fs}$.`, `$\\pm${nu}$ のスペクトル線が $${fs}$ の倍数ずつ複製され、$${nu} - ${Math.round(nu / fs) * fs} = ${nu - Math.round(nu / fs) * fs}$ となります。`], [`So it appears at $${al}$ Hz: the samples of $\\cos(2\\pi\\cdot${nu}t)$ and $\\cos(2\\pi\\cdot${al}t)$ are identical.`, `よって $${al}$ Hz に現れます。$\\cos(2\\pi\\cdot${nu}t)$ と $\\cos(2\\pi\\cdot${al}t)$ の標本は同一です。`]],
        };
      }
      if (form === 1) {
        const a = r.pick([0.5, 1, 1.5, 2]), v = (PI / a) / Math.tanh(PI * a);
        return {
          q: [`The transform of $f(x) = \\frac{1}{a^2 + x^2}$ is $\\hat f(k) = \\frac{\\pi}{a}e^{-2\\pi a|k|}$. Use Poisson summation to evaluate $\\sum_{n\\in\\mathbb Z}\\frac{1}{${n(a * a)} + n^2}$.`, `$f(x) = \\frac{1}{a^2 + x^2}$ の変換は $\\hat f(k) = \\frac{\\pi}{a}e^{-2\\pi a|k|}$ です。ポアソン和公式を使って $\\sum_{n\\in\\mathbb Z}\\frac{1}{${n(a * a)} + n^2}$ を求めてください。`],
          a: { type: 'num', v, rel: 1e-4, show: `\\tfrac{\\pi}{${n(a)}}\\coth(${n(a)}\\pi)` },
          hint: ['The dual side is a geometric series in $q = e^{-2\\pi a}$.', '双対側は $q = e^{-2\\pi a}$ の等比級数です。'],
          sol: [[`$\\sum_k\\tfrac{\\pi}{a}q^{|k|} = \\tfrac{\\pi}{a}\\cdot\\tfrac{1 + q}{1 - q} = \\tfrac{\\pi}{a}\\coth(\\pi a)$ with $a = ${n(a)}$.`, `$a = ${n(a)}$ として $\\sum_k\\tfrac{\\pi}{a}q^{|k|} = \\tfrac{\\pi}{a}\\cdot\\tfrac{1 + q}{1 - q} = \\tfrac{\\pi}{a}\\coth(\\pi a)$ です。`], [`So the sum is $${n(v, 5)}$. Letting $a \\to 0$ after subtracting the $n = 0$ term recovers $\\sum_{n\\ge1}1/n^2 = \\pi^2/6$.`, `よって和は $${n(v, 5)}$ です。$n = 0$ の項を引いてから $a \\to 0$ とすると $\\sum_{n\\ge1}1/n^2 = \\pi^2/6$ が得られます。`]],
        };
      }
      const s = r.step(0.2, 0.6, 0.05);
      return {
        q: [`For $f(x) = e^{-\\pi x^2/s^2}$ with $s = ${n(s)}$, the dual terms are $\\hat f(k) = s\\,e^{-\\pi s^2k^2}$. What is the smallest $N$ with $e^{-\\pi s^2(N+1)^2} < 10^{-16}$, so that frequencies $|k| \\le N$ reach double precision?`, `$s = ${n(s)}$ の $f(x) = e^{-\\pi x^2/s^2}$ では、双対側の項は $\\hat f(k) = s\\,e^{-\\pi s^2k^2}$ です。$e^{-\\pi s^2(N+1)^2} < 10^{-16}$ となり、周波数 $|k| \\le N$ で倍精度に達する最小の $N$ はいくつですか。`],
        a: { type: 'int', v: Math.max(0, Math.ceil(Math.sqrt((16 * Math.log(10)) / PI) / s - 1 - 1e-12)) },
        hint: ['Take logarithms: $\\pi s^2(N+1)^2 > 16\\ln10 \\approx 36.84$.', '対数をとります：$\\pi s^2(N+1)^2 > 16\\ln10 \\approx 36.84$。'],
        sol: [[`$(N+1) > \\sqrt{36.84/\\pi}/s = ${n(Math.sqrt(36.84 / PI) / s, 4)}$.`, `$(N+1) > \\sqrt{36.84/\\pi}/s = ${n(Math.sqrt(36.84 / PI) / s, 4)}$ です。`], [`So $N = ${Math.max(0, Math.ceil(Math.sqrt((16 * Math.log(10)) / PI) / s - 1 - 1e-12))}$, while the space side needs only $|n| \\le ${Math.max(1, Math.ceil(s * Math.sqrt(36.84 / PI)))}$: a narrow Gaussian is cheap in space and expensive in frequency.`, `よって $N = ${Math.max(0, Math.ceil(Math.sqrt((16 * Math.log(10)) / PI) / s - 1 - 1e-12))}$ で、空間の側は $|n| \\le ${Math.max(1, Math.ceil(s * Math.sqrt(36.84 / PI)))}$ で済みます。細いガウス関数は空間では安く、周波数では高くつきます。`]],
        set: { s },
      };
    },
  ];

  /* ---------------- ft-aperture ---------------- */
  const AP = [['a circular aperture of diameter', '直径', '円形開口'], ['a square aperture of side', '一辺', '正方形開口'], ['a double slit (two slits of width $D/5$ and height $D$, centers $D$ apart) with', 'D', '二重スリット（幅 $D/5$、高さ $D$ のスリット 2 本、中心間隔 $D$）'], ['an annulus with outer diameter', '外径', '輪帯開口（内径は外径の 0.7 倍）']];
  const area = (sh, D) => [PI * D * D / 4, D * D, (2 * D * D) / 5, PI * (D * D / 4 - 0.1225 * D * D)][sh];
  Q['ft-aperture'] = [
    (r) => {
      const form = r.int(0, 2), D = r.step(0.5, 1.6, 0.1);
      if (form === 0) {
        const sh = r.int(0, 3), v = area(sh, D);
        return {
          q: [`For ${AP[sh][0]} $D = ${n(D)}$${sh === 3 ? ' (inner diameter $0.7D$)' : ''}, what is the value $\\hat f(0, 0)$ of the transform of $f = \\mathbf 1_A$?`, `${sh === 2 ? `$D = ${n(D)}$ の${AP[sh][2]}` : `${AP[sh][1]} $D = ${n(D)}$ の${AP[sh][2]}`}について、$f = \\mathbf 1_A$ の変換の値 $\\hat f(0, 0)$ はいくつですか。`],
          a: { type: 'num', v },
          hint: ['$\\hat f(0, 0) = \\iint f$, the area of the opening.', '$\\hat f(0, 0) = \\iint f$ は開口の面積です。'],
          sol: [[sh === 0 ? `Area $\\pi D^2/4$.` : sh === 1 ? 'Area $D^2$.' : sh === 2 ? 'Two slits of area $D\\cdot D/5$ each: $2D^2/5$.' : 'Area $\\tfrac{\\pi}{4}(D^2 - (0.7D)^2) = \\tfrac{\\pi}{4}\\cdot0.51D^2$.', sh === 0 ? '面積は $\\pi D^2/4$ です。' : sh === 1 ? '面積は $D^2$ です。' : sh === 2 ? '面積 $D\\cdot D/5$ のスリットが 2 本で $2D^2/5$ です。' : '面積は $\\tfrac{\\pi}{4}(D^2 - (0.7D)^2) = \\tfrac{\\pi}{4}\\cdot0.51D^2$ です。'], [`With $D = ${n(D)}$: $${n(v, 4)}$. The central intensity is its square, $${n(v * v, 4)}$.`, `$D = ${n(D)}$ で $${n(v, 4)}$ です。中心の強度はその 2 乗 $${n(v * v, 4)}$ です。`]],
          set: { shape: sh, D },
        };
      }
      if (form === 1) return {
        q: [`Where is the first dark ring of the Airy pattern of a circular aperture of diameter $D = ${n(D)}$, in the frequency variable $\\rho = \\sqrt{\\xi^2 + \\eta^2}$? (The first zero of $J_1$ is $3.8317$.)`, `直径 $D = ${n(D)}$ の円形開口のエアリー像の最初の暗環は、周波数変数 $\\rho = \\sqrt{\\xi^2 + \\eta^2}$ でどこにありますか。（$J_1$ の最初の零点は $3.8317$ です。）`],
        a: { type: 'num', v: 3.8317 / (PI * D), rel: 0.003 },
        hint: ['The transform is proportional to $2J_1(\\pi D\\rho)/(\\pi D\\rho)$.', '変換は $2J_1(\\pi D\\rho)/(\\pi D\\rho)$ に比例します。'],
        sol: [['Set $\\pi D\\rho = 3.8317$.', '$\\pi D\\rho = 3.8317$ とおきます。'], [`$\\rho = 3.8317/(\\pi\\cdot${n(D)}) = ${n(3.8317 / (PI * D), 4)} = 1.2197/D$: a bigger aperture gives a smaller ring.`, `$\\rho = 3.8317/(\\pi\\cdot${n(D)}) = ${n(3.8317 / (PI * D), 4)} = 1.2197/D$ です。開口が大きいほど環は小さくなります。`]],
        set: { shape: 0, D },
      };
      return {
        q: [`For a square aperture of side $D = ${n(D)}$, where is the first zero of the pattern along the $\\xi$ axis?`, `一辺 $D = ${n(D)}$ の正方形開口で、$\\xi$ 軸に沿った回折像の最初の零点はどこですか。`],
        a: { type: 'num', v: 1 / D },
        hint: ['$\\hat f(\\xi, 0) = D^2\\operatorname{sinc}(D\\xi)$ and $\\operatorname{sinc}u = \\sin(\\pi u)/(\\pi u)$.', '$\\hat f(\\xi, 0) = D^2\\operatorname{sinc}(D\\xi)$、$\\operatorname{sinc}u = \\sin(\\pi u)/(\\pi u)$ です。'],
        sol: [['$\\sin(\\pi D\\xi) = 0$ first at $D\\xi = 1$.', '$\\sin(\\pi D\\xi) = 0$ となる最初は $D\\xi = 1$ です。'], [`So $\\xi = 1/${n(D)} = ${n(1 / D, 4)}$; for the same width the square's first zero comes slightly before the circle's $1.2197/D$.`, `よって $\\xi = 1/${n(D)} = ${n(1 / D, 4)}$ です。同じ幅なら、正方形の最初の零点は円の $1.2197/D$ より少し手前にあります。`]],
        set: { shape: 1, D },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Dm = r.pick([0.1, 0.2, 2.4, 3.6, 8.2]), lam = r.pick([450, 550, 650]), th = (1.22 * lam * 1e-9) / Dm, arc = (th * 180 * 3600) / PI;
        return {
          q: [`By the Rayleigh criterion $\\theta \\approx 1.22\\lambda/D$, what is the angular resolution of a telescope with aperture $D = ${n(Dm)}$ m at $\\lambda = ${lam}$ nm, in arcseconds?`, `レイリーの基準 $\\theta \\approx 1.22\\lambda/D$ によると、口径 $D = ${n(Dm)}$ m の望遠鏡の $\\lambda = ${lam}$ nm での角分解能は何秒角ですか。`],
          a: { type: 'num', v: arc, rel: 0.01, unit: ['arcsec', '秒角'] },
          hint: ['One radian is $206265$ arcseconds.', '1 ラジアンは $206265$ 秒角です。'],
          sol: [[`$\\theta = 1.22\\cdot${lam}\\times10^{-9}/${n(Dm)} = ${sig(th, 3)}$ rad.`, `$\\theta = 1.22\\cdot${lam}\\times10^{-9}/${n(Dm)} = ${sig(th, 3)}$ rad です。`], [`Times $206265$: $${sig(arc, 3)}''$. It is the angle of the first dark ring, $\\rho = 1.2197/D$, converted with $\\rho = \\theta/\\lambda$.`, `$206265$ を掛けて $${sig(arc, 3)}''$ です。これは最初の暗環 $\\rho = 1.2197/D$ を $\\rho = \\theta/\\lambda$ で角度に直したものです。`]],
        };
      }
      if (form === 1) {
        const f = r.pick([0.5, 2, 3, 1.5]);
        return {
          q: [`An aperture is scaled by a factor $${n(f)}$ in both directions. By what factor does the central intensity $|\\hat f(0, 0)|^2$ change?`, `開口を両方向に $${n(f)}$ 倍に拡大縮小します。中心の強度 $|\\hat f(0, 0)|^2$ は何倍になりますか。`],
          a: { type: 'num', v: f ** 4 },
          hint: ['$\\hat f(0, 0)$ is the area.', '$\\hat f(0, 0)$ は面積です。'],
          sol: [[`The area scales by $${n(f)}^2 = ${n(f * f)}$, and the intensity is its square.`, `面積は $${n(f)}^2 = ${n(f * f)}$ 倍になり、強度はその 2 乗です。`], [`So the factor is $${n(f ** 4)}$. Plancherel balances it: the pattern's width scales by $1/${n(f)}$ in each direction, so the total energy changes only by $${n(f * f)}$, like the area.`, `よって $${n(f ** 4)}$ 倍です。プランシュレルの定理がつりあいをとります。像の幅は各方向に $1/${n(f)}$ 倍になるので、全エネルギーは面積と同じく $${n(f * f)}$ 倍しか変わりません。`]],
        };
      }
      const D = r.step(0.5, 1.6, 0.1);
      return {
        q: [`For the double slit with centers $D = ${n(D)}$ apart, the fringes under the envelope go like $\\cos^2(\\pi D\\xi)$. What is the fringe spacing in $\\xi$?`, `中心間隔 $D = ${n(D)}$ の二重スリットでは、包絡線の下の縞は $\\cos^2(\\pi D\\xi)$ のように変化します。$\\xi$ での縞の間隔はいくつですか。`],
        a: { type: 'num', v: 1 / D },
        hint: ['$\\cos^2$ has period $\\pi$ in its argument.', '$\\cos^2$ は引数について周期 $\\pi$ です。'],
        sol: [['$\\pi D\\xi$ increases by $\\pi$ when $\\xi$ increases by $1/D$.', '$\\xi$ が $1/D$ 増えると $\\pi D\\xi$ は $\\pi$ 増えます。'], [`So the spacing is $1/${n(D)} = ${n(1 / D, 4)}$: slits farther apart give finer fringes, Young's experiment in the language of transforms.`, `よって間隔は $1/${n(D)} = ${n(1 / D, 4)}$ です。スリットが離れるほど縞は細かくなります。変換の言葉で書いたヤングの実験です。`]],
        set: { shape: 2, D },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D = r.step(0.6, 1.6, 0.1), v = area(3, D);
        return {
          q: [`For the annulus with outer diameter $D = ${n(D)}$ and inner diameter $0.7D$, what is the total energy $\\iint|\\hat f(\\xi, \\eta)|^2\\,d\\xi\\,d\\eta$ of its pattern?`, `外径 $D = ${n(D)}$、内径 $0.7D$ の輪帯開口について、回折像の全エネルギー $\\iint|\\hat f(\\xi, \\eta)|^2\\,d\\xi\\,d\\eta$ はいくつですか。`],
          a: { type: 'num', v },
          hint: ['Plancherel, and $|f|^2 = f$ for an indicator function.', 'プランシュレルの定理と、指示関数では $|f|^2 = f$ であることを使います。'],
          sol: [['$\\iint|\\hat f|^2 = \\iint|f|^2 = \\iint f$ = the area.', '$\\iint|\\hat f|^2 = \\iint|f|^2 = \\iint f$ = 面積です。'], [`Area $= \\tfrac{\\pi}{4}(D^2 - 0.49D^2) = ${n(v, 4)}$, although no closed-form integral of $|\\hat f|^2$ is needed: the energy is the same on both sides.`, `面積は $\\tfrac{\\pi}{4}(D^2 - 0.49D^2) = ${n(v, 4)}$ です。$|\\hat f|^2$ の積分を閉じた形で計算する必要はありません。エネルギーは両側で同じです。`]],
          set: { shape: 3, D },
        };
      }
      if (form === 1) {
        const lam = r.pick([532, 633, 405]), d = r.pick([0.1, 0.2, 0.5]), z = r.pick([1, 2, 5]), rmm = (1.22 * lam * 1e-9 * z) / (d * 1e-3) * 1e3;
        return {
          q: [`A laser of wavelength $${lam}$ nm passes through a pinhole of diameter $${n(d)}$ mm onto a wall $${z}$ m away. What is the radius of the first dark ring on the wall, in mm?`, `波長 $${lam}$ nm のレーザーが直径 $${n(d)}$ mm のピンホールを通り、$${z}$ m 先の壁に当たります。壁の上の最初の暗環の半径は何 mm ですか。`],
          a: { type: 'num', v: rmm, rel: 0.01, unit: ['mm', 'mm'] },
          hint: ['The angle is $1.22\\lambda/D$; on the wall the radius is $z\\theta$.', '角度は $1.22\\lambda/D$ で、壁の上の半径は $z\\theta$ です。'],
          sol: [[`$\\theta = 1.22\\cdot${lam}\\times10^{-9}/${sig(d * 1e-3, 3)} = ${sig((1.22 * lam * 1e-9) / (d * 1e-3), 3)}$ rad.`, `$\\theta = 1.22\\cdot${lam}\\times10^{-9}/${sig(d * 1e-3, 3)} = ${sig((1.22 * lam * 1e-9) / (d * 1e-3), 3)}$ rad です。`], [`Radius $= ${z}\\cdot\\theta = ${sig(rmm, 3)}$ mm. The far-field condition $z \\gg D^2/\\lambda = ${sig(((d * 1e-3) ** 2 / (lam * 1e-9)) * 1e3, 3)}$ mm holds, so the Fourier transform describes the pattern.`, `半径は $${z}\\cdot\\theta = ${sig(rmm, 3)}$ mm です。遠方条件 $z \\gg D^2/\\lambda = ${sig(((d * 1e-3) ** 2 / (lam * 1e-9)) * 1e3, 3)}$ mm が成り立つので、像はフーリエ変換で記述されます。`]],
        };
      }
      const D = r.step(0.5, 1.5, 0.1);
      return {
        q: [`Find $\\hat f(k, 0)$ along the axis $\\eta = 0$ for the square aperture $|x|, |y| \\le D/2$ with $D = ${n(D)}$.`, `$D = ${n(D)}$ の正方形開口 $|x|, |y| \\le D/2$ について、軸 $\\eta = 0$ に沿った $\\hat f(k, 0)$ を求めてください。`],
        a: { type: 'expr', v: `${n(D)}*sin(pi*${n(D)}*k)/(pi*k)`, vars: ['k'], dom: { k: [0.1, 1.9] }, lhs: ['$\\hat f(k, 0) =$', '$\\hat f(k, 0) =$'] },
        hint: ['The integral factors into an $x$ integral and a $y$ integral; at $\\eta = 0$ the $y$ integral is just $D$.', '積分は $x$ の積分と $y$ の積分の積に分かれます。$\\eta = 0$ では $y$ の積分はただの $D$ です。'],
        sol: [[`$\\int_{-D/2}^{D/2}e^{-2\\pi ixk}dx = \\tfrac{\\sin(\\pi Dk)}{\\pi k}$ and $\\int_{-D/2}^{D/2}dy = D$.`, `$\\int_{-D/2}^{D/2}e^{-2\\pi ixk}dx = \\tfrac{\\sin(\\pi Dk)}{\\pi k}$、$\\int_{-D/2}^{D/2}dy = D$ です。`], [`So $\\hat f(k, 0) = \\tfrac{${n(D)}\\sin(${n(D)}\\pi k)}{\\pi k} = D^2\\operatorname{sinc}(Dk)$, the cut drawn beside the surface.`, `よって $\\hat f(k, 0) = \\tfrac{${n(D)}\\sin(${n(D)}\\pi k)}{\\pi k} = D^2\\operatorname{sinc}(Dk)$ で、曲面の横に描いた切り口です。`]],
        set: { shape: 1, D },
      };
    },
  ];
})();
