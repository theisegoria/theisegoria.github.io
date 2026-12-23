# Addition by hand: sequences and series (exec'd by build.py). All four labs are flat: the subject is the number line and the complex plane.
add_expansion('sequences-series','Sequences and series: when infinite sums make sense','数列と級数：無限の和が意味をもつとき',r"""An infinite sum \(a_1+a_2+a_3+\cdots\) is not something anyone can finish adding. It is given a meaning by a limit: add the first \(n\) terms to get the partial sum \(S_n\), and call \(S\) the sum if the partial sums settle down to \(S\).

So everything rests on one definition, that of a limit: \(a_n\to L\) means that for every tolerance \(\varepsilon>0\) there is a stage \(N\) after which every term lies within \(\varepsilon\) of \(L\). With that definition in hand the subject becomes precise. The harmonic series \(1+\tfrac12+\tfrac13+\cdots\) diverges although its terms shrink to zero, while \(\sum1/n^2\) converges to \(\pi^2/6\); the integral, comparison, ratio and alternating series tests decide such questions by comparing a series with something already understood.

Convergence can be fragile: the alternating harmonic series sums to \(\ln2\), yet Riemann showed that its terms can be reordered to sum to any number at all. And a power series \(\sum c_nx^n\) converges inside a disc whose radius is set by the nearest point in the complex plane where its function breaks down, which is why the series of the perfectly smooth \(1/(1+x^2)\) stops working at \(|x|=1\).

These experiments play the \(\varepsilon\) and \(N\) game, put the convergence tests side by side and reorder a series to hit a target, watch Taylor polynomials converge inside their disc and blow up outside it, and separate pointwise from uniform convergence of functions.""",r"""無限の和 \(a_1+a_2+a_3+\cdots\) は、だれも最後まで足し終えることができません。そこで極限によって意味を与えます。最初の \(n\) 項を足して部分和 \(S_n\) をつくり、部分和が \(S\) に落ち着いていくとき \(S\) を和と呼ぶのです。

したがってすべては一つの定義、極限の定義にかかっています。\(a_n\to L\) とは、どんな許容誤差 \(\varepsilon>0\) に対しても、ある段階 \(N\) があって、それ以降のすべての項が \(L\) から \(\varepsilon\) 以内にあることです。この定義があれば、話は正確になります。調和級数 \(1+\tfrac12+\tfrac13+\cdots\) は項が 0 に縮むのに発散し、\(\sum1/n^2\) は \(\pi^2/6\) に収束します。積分判定法、比較判定法、比判定法、交代級数の判定法は、級数をすでに分かっているものと比べてこうした問いに答えます。

収束はもろいこともあります。交代調和級数の和は \(\ln2\) ですが、リーマンは、その項を並べ替えればどんな数にでも収束させられることを示しました。そしてべき級数 \(\sum c_nx^n\) は円板の内側で収束し、その半径は、関数が壊れる複素平面上の最も近い点で決まります。完全に滑らかな \(1/(1+x^2)\) の級数が \(|x|=1\) で働かなくなるのはそのためです。

ここでの実験では、\(\varepsilon\) と \(N\) のゲームを行い、収束判定法を並べて比べ、級数を並べ替えて目標の値に収束させ、テイラー多項式が円板の内側で収束し外側で発散する様子を見て、関数列の各点収束と一様収束を見分けます。""",'analysis','Limits of functions, derivatives, and inequalities with absolute values','関数の極限、微分、絶対値を含む不等式','MIT OpenCourseWare · 18.100A Real Analysis (Casey Rodriguez, lecture notes)','https://ocw.mit.edu/courses/18-100a-real-analysis-fall-2020/',[
L('seqser-limits','1. Limits: the epsilon and N game','1. 極限：ε と N のゲーム',
 r"""The definition of a limit is a game with two players. The skeptic names a tolerance \(\varepsilon>0\); you must answer with a stage \(N\) such that every term from \(a_N\) on lies in the band \(L-\varepsilon<a_n<L+\varepsilon\). If you can always answer, however small \(\varepsilon\) is, then \(a_n\to L\).

Try: Drag \(\varepsilon\) and watch \(N\) grow.

The figure plays your side: it finds the smallest \(N\) that works, by exact reasoning rather than by looking at a few terms, since what matters is the last term that leaves the band, not the first that enters it.

Move the candidate \(L\) away from the true limit and you will still win for large \(\varepsilon\), but once \(\varepsilon\) is smaller than the distance from \(L\) to the limit no \(N\) exists, which is why a limit is unique. The sequence \((-1)^n+1/n\) is bounded, yet no \(L\) wins for \(\varepsilon<1\): it diverges.

The panel on the right plots the smallest \(N\) against \(\varepsilon\), and its shape is the rate of convergence: \(1/\varepsilon\) for \(1+(-1)^n/n\), about \(1/\varepsilon^2\) for \(\sin n/\sqrt n\), and \(e^{1/\varepsilon}\) for \(1/\ln(n+1)\), which converges but almost uselessly slowly.""",
 r"""極限の定義は、二人で行うゲームです。疑う人が許容誤差 \(\varepsilon>0\) を指定し、あなたは段階 \(N\) で答えます。\(a_N\) 以降のすべての項が帯 \(L-\varepsilon<a_n<L+\varepsilon\) に入っていなければなりません。\(\varepsilon\) がどれほど小さくても必ず答えられるなら、\(a_n\to L\) です。

試す：\(\varepsilon\) をドラッグして \(N\) が大きくなる様子を見てください。

図はあなたの側に立って、うまくいく最小の \(N\) を見つけます。いくつかの項を眺めるのではなく正確な推論で求めます。大事なのは帯に最初に入る項ではなく、最後に帯から出る項だからです。

候補 \(L\) を本当の極限からずらしても、\(\varepsilon\) が大きいうちは勝てますが、\(\varepsilon\) が \(L\) と極限の距離より小さくなると \(N\) は存在しません。極限がただ一つに決まるのはそのためです。数列 \((-1)^n+1/n\) は有界ですが、\(\varepsilon<1\) ではどの \(L\) も勝てないので、発散します。

右の図は最小の \(N\) を \(\varepsilon\) に対して描いたもので、その形が収束の速さです。\(1+(-1)^n/n\) では \(1/\varepsilon\)、\(\sin n/\sqrt n\) ではおよそ \(1/\varepsilon^2\)、\(1/\ln(n+1)\) では \(e^{1/\varepsilon}\) で、最後のものは収束するとはいえ、ほとんど役に立たないほど遅いのです。""",
 [('Limit','極限',r"\begin{aligned}&a_n\to L\iff\\&\quad\forall\varepsilon>0\ \exists N\ \forall n\ge N:\ |a_n-L|<\varepsilon\end{aligned}"),
  ('Smallest stage','最小の段階',r"N(\varepsilon)=1+\max\{n:|a_n-L|\ge\varepsilon\}"),
  ('Example','例',r"\begin{aligned}&\Bigl|1+\tfrac{(-1)^n}{n}-1\Bigr|=\tfrac1n\\&\Rightarrow\ N=\lfloor1/\varepsilon\rfloor+1\end{aligned}")],
 r'For \(a_n=1+(-1)^n/n\) and \(\varepsilon=0.1\) the answer is \(N=11\): \(a_{10}=1.1\) sits exactly on the edge and fails the strict inequality. For \(\varepsilon=0.03\), \(N=34\). The sequence \((1+1/n)^n\) needs \(N=135\) for \(\varepsilon=0.01\). For \(\sin n/\sqrt n\) and \(\varepsilon=0.1\), \(N=100\), because \(a_{99}=-0.1004\) is still outside although many earlier terms were inside. For \(1/\ln(n+1)\) and \(\varepsilon=0.1\), \(N=22026\).',
 r'\(a_n=1+(-1)^n/n\)、\(\varepsilon=0.1\) では答えは \(N=11\) です。\(a_{10}=1.1\) はちょうど縁にあり、狭義の不等式を満たしません。\(\varepsilon=0.03\) では \(N=34\) です。数列 \((1+1/n)^n\) は \(\varepsilon=0.01\) で \(N=135\) が必要です。\(\sin n/\sqrt n\) で \(\varepsilon=0.1\) なら \(N=100\) です。それより前の多くの項は帯の中にあったのに、\(a_{99}=-0.1004\) がまだ外にあるからです。\(1/\ln(n+1)\) で \(\varepsilon=0.1\) なら \(N=22026\) です。',
 r'The smallest \(N\) is computed exactly: each sequence is split into pieces that are monotone, or bounded by an explicit tail estimate such as \(|\sin n/\sqrt n|\le1/\sqrt n\), so the search provably stops. The definition only asks for some \(N\), not the smallest; any larger \(N\) also works. When \(L\) lies exactly \(\varepsilon\) from the limit, an \(N\) exists only if the terms approach the limit from inside the band.',
 r'最小の \(N\) は正確に計算しています。各数列を、単調な部分か、\(|\sin n/\sqrt n|\le1/\sqrt n\) のような明示的な裾の評価で抑えられる部分に分けているので、探索は確実に止まります。定義が求めるのはある \(N\) であって、最小のものではありません。それより大きい \(N\) でもかまいません。\(L\) が極限からちょうど \(\varepsilon\) の距離にあるとき、\(N\) が存在するのは、項が帯の内側から極限に近づく場合だけです。',
 'Why can a sequence not converge to two different limits?','数列が異なる二つの極限に収束できないのはなぜですか？',
 r'If \(a_n\to L\) and \(a_n\to M\) with \(L\ne M\), take \(\varepsilon=|L-M|/2\). From some stage on every term would be within \(\varepsilon\) of both \(L\) and \(M\), so \(|L-M|\le|L-a_n|+|a_n-M|<2\varepsilon=|L-M|\), a contradiction.',
 r'\(a_n\to L\) かつ \(a_n\to M\)、\(L\ne M\) とし、\(\varepsilon=|L-M|/2\) をとります。ある段階以降のすべての項が \(L\) と \(M\) の両方から \(\varepsilon\) 以内にあることになり、\(|L-M|\le|L-a_n|+|a_n-M|<2\varepsilon=|L-M|\) となって矛盾します。',
 [c('seq','Sequence','数列',0,4,1,0,[[r'\(1+(-1)^n/n\)',r'\(1+(-1)^n/n\)'],[r'\((1+1/n)^n\)',r'\((1+1/n)^n\)'],[r'\(\sin n/\sqrt n\)',r'\(\sin n/\sqrt n\)'],[r'\(1/\ln(n+1)\)',r'\(1/\ln(n+1)\)'],[r'\((-1)^n+1/n\)',r'\((-1)^n+1/n\)']]),p('eps',r'Tolerance \(\varepsilon\)',r'許容誤差 \(\varepsilon\)',0.005,0.5,0.005,0.1),p('off',r'Candidate \(L\) minus the limit (or minus 0)',r'候補 \(L\) と極限（または 0）との差',-1,1,0.01,0)]),
L('seqser-tests','2. Convergence tests and the rearrangement theorem','2. 収束判定法と再配列定理',
 r"""A series converges when its partial sums \(S_n=a_1+\dots+a_n\) converge. The terms must then tend to zero, since \(a_n=S_n-S_{n-1}\), but that is far from enough. Each test compares the series with something already understood, and each is shown here as a picture.

Try: Choose a test and press Play to add its terms, then set a target and let the rearranged series find it.

The integral test: the terms of \(\sum1/n^p\) are heights of rectangles that fit above and below the curve \(x^{-p}\), so \(S_n\) is pinned between two integrals and the series converges exactly when \(p>1\). The ratio test: if \(a_{n+1}/a_n\to\rho<1\), the ratios eventually stay below some \(q<1\) and the tail is beaten by a geometric series. The alternating series test: when the terms alternate in sign and shrink, each partial sum overshoots the last and the sum is trapped between consecutive partial sums.

The last choice shows how delicate conditional convergence is. The alternating harmonic series sums to \(\ln2\), but its positive and negative parts both diverge, so the terms can be reordered, greedily, to converge to any target \(T\) you choose. Play adds the terms one at a time.""",
 r"""級数が収束するとは、部分和 \(S_n=a_1+\dots+a_n\) が収束することです。このとき \(a_n=S_n-S_{n-1}\) なので項は 0 に近づかなければなりませんが、それだけではまったく足りません。各判定法は級数をすでに分かっているものと比べるもので、ここではそれぞれを図で示します。

試す：判定法を選び、再生を押して項を足してください。次に目標を決めて、並べ替えた級数がそこに近づくのを見てください。

積分判定法：\(\sum1/n^p\) の項は、曲線 \(x^{-p}\) の上と下にはまる長方形の高さなので、\(S_n\) は二つの積分にはさまれ、級数が収束するのはちょうど \(p>1\) のときです。比判定法：\(a_{n+1}/a_n\to\rho<1\) なら、比はいずれある \(q<1\) より下にとどまり、残りは等比級数に負けます。交代級数の判定法：項の符号が交互に変わり大きさが縮むとき、各部分和は前の部分和を行き過ぎ、和は隣り合う部分和の間にはさまれます。

最後の選択肢は、条件収束がいかに繊細かを示します。交代調和級数の和は \(\ln2\) ですが、正の部分も負の部分も発散するので、項を貪欲に並べ替えて、選んだどんな目標 \(T\) にも収束させられます。再生ボタンで項を一つずつ足していきます。""",
 [('Integral test','積分判定法',r"\begin{aligned}\int_1^{n+1}\!x^{-p}dx&\le\sum_{k=1}^n\frac1{k^p}\\&\le1+\int_1^n\!x^{-p}dx\end{aligned}"),
  ('Ratio test','比判定法',r"\begin{aligned}&\frac{a_{k+1}}{a_k}\le q<1\ (k\ge N)\\&\Rightarrow\sum_{k\ge N}a_k\le\frac{a_N}{1-q}\end{aligned}"),
  ('Alternating series','交代級数',r"\Bigl|S-S_n\Bigr|\le a_{n+1}"),
  ('Rearranged series','並べ替えた級数',r"\frac{P}{Q}\to e^{2(T-\ln2)}")],
 r'For \(p=2\) and \(n=40\), \(S_{40}=1.62024\) lies in \([0.97561,\ 1.975]\), and the tail \(\pi^2/6-S_{40}=0.02469\) lies between \(1/41\) and \(1/40\). The harmonic series reaches only \(14.3927\) after a million terms. For \(\sum n\,(0.8)^n\) the ratios fall below \(q=0.9\) from \(N=8\), and the sum is \(0.8/0.2^2=20\). Rearranged to the target \(T=1.5\), the alternating harmonic series uses 167 positive and 33 negative terms in its first 200, a ratio of 5.06, close to \(e^{2(1.5-\ln2)}=5.021\).',
 r'\(p=2\)、\(n=40\) では \(S_{40}=1.62024\) は \([0.97561,\ 1.975]\) の中にあり、残り \(\pi^2/6-S_{40}=0.02469\) は \(1/41\) と \(1/40\) の間にあります。調和級数は 100 万項足しても \(14.3927\) にしかなりません。\(\sum n\,(0.8)^n\) では \(N=8\) から比が \(q=0.9\) より下になり、和は \(0.8/0.2^2=20\) です。目標 \(T=1.5\) に並べ替えた交代調和級数は、最初の 200 項で正の項を 167 個、負の項を 33 個使い、比は 5.06 で、\(e^{2(1.5-\ln2)}=5.021\) に近い値です。',
 r'The tests give sufficient conditions, and each can be silent: the ratio test says nothing when \(\rho=1\), which happens for every \(p\)-series, convergent or not. The rearrangement uses every term exactly once, positive terms in their original order and negative terms in theirs, so it is a genuine reordering of the same series.',
 r'判定法は十分条件を与えるもので、どれも答えを出せないことがあります。比判定法は \(\rho=1\) では何も言わず、これは収束するものもしないものも含め、すべての \(p\) 級数で起こります。並べ替えではどの項もちょうど一度ずつ、正の項はもとの順に、負の項ももとの順に使うので、同じ級数の正真正銘の並べ替えです。',
 'Why can an absolutely convergent series not be rearranged to change its sum?','絶対収束する級数は、並べ替えても和が変わらないのはなぜですか？',
 r'Given \(\varepsilon\), choose \(N\) with \(\sum_{k>N}|a_k|<\varepsilon\). A rearrangement eventually includes all of \(a_1,\dots,a_N\); after that, its partial sums differ from \(S_N\) only by terms with index above \(N\), whose absolute values add up to less than \(\varepsilon\). So both orders converge to the same sum.',
 r'\(\varepsilon\) に対し \(\sum_{k>N}|a_k|<\varepsilon\) となる \(N\) を選びます。並べ替えた級数もいずれ \(a_1,\dots,a_N\) をすべて含み、それ以降の部分和と \(S_N\) との差は番号が \(N\) より大きい項だけで、その絶対値の和は \(\varepsilon\) 未満です。したがってどちらの順序でも同じ和に収束します。',
 [c('series','Series','級数',0,3,1,0,[[r'\(\sum1/n^p\): integral test',r'\(\sum1/n^p\)：積分判定法'],[r'\(\sum n^pr^n\): ratio test',r'\(\sum n^pr^n\)：比判定法'],[r'\(\sum(-1)^{n+1}/n^p\): alternating',r'\(\sum(-1)^{n+1}/n^p\)：交代級数'],['Rearranged alternating harmonic','並べ替えた交代調和級数']]),p('p',r'Exponent \(p\)',r'指数 \(p\)',0,3,0.05,2),p('r',r'Ratio \(r\)',r'比 \(r\)',0.1,1.2,0.01,0.8),p('T',r'Target \(T\) (rearrangement)',r'目標 \(T\)（並べ替え）',-1,2.5,0.01,1.5),p('n',r'Number of terms \(n\)',r'項の数 \(n\)',5,300,1,40)]),
L('seqser-power','3. Power series: the disc of convergence','3. べき級数：収束円板',
 r"""A power series \(\sum c_kx^k\) converges in an interval \(|x|<R\) and diverges for \(|x|>R\); its partial sums are the Taylor polynomials \(T_n\). For \(e^x\) and \(\sin x\) the radius is infinite: the factorial in the coefficients beats every power of \(x\), and Lagrange’s remainder \(\frac{f^{(n+1)}(\xi)}{(n+1)!}x^{n+1}\) tends to zero for every \(x\).

Try: Raise the degree and watch the polynomials settle inside the disc and run away outside it.

For \(\ln(1+x)\) the radius is \(1\), which is no surprise, since the function itself breaks down at \(x=-1\). The puzzle is \(1/(1+x^2)\): smooth and bounded on the whole real line, yet its series \(1-x^2+x^4-\cdots\) diverges for every \(|x|\ge1\).

Drag the point into the complex plane on the right and the reason appears. The same series converges for complex \(z\) exactly in the disc \(|z|<1\), and the circle passes through the poles \(z=\pm i\), where \(1/(1+z^2)\) is infinite. The radius of convergence is always the distance to the nearest singularity in the complex plane, even when that singularity is invisible on the real line.""",
 r"""べき級数 \(\sum c_kx^k\) は区間 \(|x|<R\) で収束し、\(|x|>R\) で発散します。その部分和がテイラー多項式 \(T_n\) です。\(e^x\) と \(\sin x\) では収束半径は無限大です。係数の階乗が \(x\) のどんなべきにも勝ち、ラグランジュの剰余 \(\frac{f^{(n+1)}(\xi)}{(n+1)!}x^{n+1}\) はすべての \(x\) で 0 に近づきます。

試す：次数を上げて、多項式が円板の内側では落ち着き、外側では離れていくのを見てください。

\(\ln(1+x)\) では半径は \(1\) で、関数そのものが \(x=-1\) で壊れるので驚くことではありません。謎は \(1/(1+x^2)\) です。実数直線全体で滑らかで有界なのに、その級数 \(1-x^2+x^4-\cdots\) は \(|x|\ge1\) のすべてで発散します。

点を右の複素平面に引き出すと理由が見えてきます。同じ級数は複素数 \(z\) に対してちょうど円板 \(|z|<1\) で収束し、その円は \(1/(1+z^2)\) が無限大になる極 \(z=\pm i\) を通ります。収束半径はいつも、複素平面上で最も近い特異点までの距離です。その特異点が実数直線上から見えないときでもそうです。""",
 [('Series','級数',r"\frac1{1+x^2}=\sum_{k\ge0}(-1)^kx^{2k}\ (|x|<1)"),
  ('Error of the polynomial','多項式の誤差',r"\begin{aligned}&\frac1{1+x^2}-T_n(x)=\frac{(-1)^{m+1}x^{2m+2}}{1+x^2}\\&\ m=\lfloor n/2\rfloor\end{aligned}"),
  ('Radius of convergence','収束半径',r"\begin{aligned}R&=\frac{1}{\limsup|c_k|^{1/k}}\\&=\operatorname{dist}(0,\text{nearest singularity})\end{aligned}")],
 r'For \(1/(1+x^2)\) with \(n=10\): at \(x=0.8\), \(T_{10}(0.8)=0.56785\) against the true \(0.60976\), an error of \(0.0419=0.8^{12}/1.64\); at \(x=1.2\) the error is \(3.654\), and it grows by the factor \(1.44\) with every two degrees. On the imaginary axis the series converges more slowly: at \(z=0.9i\) the error is still \(1.49\), because \(z\) is close to the pole \(i\). For \(e^x\) at \(x=1\) with \(n=10\) the error is \(2.73\times10^{-8}\), inside the Lagrange bound \(e/11!=6.81\times10^{-8}\).',
 r'\(1/(1+x^2)\) で \(n=10\) のとき、\(x=0.8\) では \(T_{10}(0.8)=0.56785\) で本当の値は \(0.60976\)、誤差は \(0.0419=0.8^{12}/1.64\) です。\(x=1.2\) では誤差は \(3.654\) で、次数を 2 上げるごとに \(1.44\) 倍になります。虚軸上では収束はもっと遅く、\(z=0.9i\) では誤差はまだ \(1.49\) です。\(z\) が極 \(i\) に近いからです。\(e^x\) を \(x=1\)、\(n=10\) で考えると誤差は \(2.73\times10^{-8}\) で、ラグランジュの評価 \(e/11!=6.81\times10^{-8}\) の内側にあります。',
 r'The color shows the error of the polynomial at each complex point, on a logarithmic scale; it is an exact evaluation, not a sketch. For \(\ln(1+z)\) the principal branch is used, with its cut along the real axis left of \(-1\), which lies outside the disc and does not affect convergence. On the circle \(|z|=R\) itself anything can happen: the series of \(\ln(1+x)\) converges at \(x=1\) (to \(\ln2\)) but diverges at \(x=-1\).',
 r'色は各複素数点での多項式の誤差を対数目盛りで表し、略図ではなく正確な計算です。\(\ln(1+z)\) には主枝を使い、その切断は実軸上の \(-1\) より左にあります。これは円板の外にあり、収束には影響しません。円 \(|z|=R\) の上では何でも起こりえます。\(\ln(1+x)\) の級数は \(x=1\) では（\(\ln2\) に）収束しますが、\(x=-1\) では発散します。',
 r'Why does the Maclaurin series of \(1/(1+x^2)\) diverge at \(x=2\), although the function is smooth there?',r'\(1/(1+x^2)\) のマクローリン級数が、関数の滑らかな \(x=2\) で発散するのはなぜですか？',
 r'Its terms \((-1)^kx^{2k}\) do not tend to zero when \(|x|\ge1\), so the series cannot converge. The deeper reason is complex: the series also represents \(1/(1+z^2)\) for complex \(z\), which has poles at \(\pm i\), and a power series about \(0\) can converge only in a disc that avoids them, so \(R=1\).',
 r'\(|x|\ge1\) では項 \((-1)^kx^{2k}\) が 0 に近づかないので、級数は収束できません。より深い理由は複素数にあります。この級数は複素数 \(z\) に対する \(1/(1+z^2)\) も表し、それは \(\pm i\) に極をもちます。\(0\) のまわりのべき級数は極を避ける円板の中でしか収束できないので、\(R=1\) となります。',
 [c('fn','Function','関数',0,3,1,3,[[r'\(e^x\)',r'\(e^x\)'],[r'\(\sin x\)',r'\(\sin x\)'],[r'\(\ln(1+x)\)',r'\(\ln(1+x)\)'],[r'\(1/(1+x^2)\)',r'\(1/(1+x^2)\)']]),p('n',r'Degree \(n\)',r'次数 \(n\)',0,30,1,10),p('x',r'Real part \(x\)',r'実部 \(x\)',-6,6,0.05,0.8),p('y',r'Imaginary part \(y\)',r'虚部 \(y\)',-6,6,0.05,0)]),
L('seqser-uniform','4. Pointwise versus uniform convergence','4. 各点収束と一様収束',
 r"""A sequence of functions \(f_n\) converges pointwise to \(f\) when \(f_n(x)\to f(x)\) at each \(x\) separately: the \(N\) that answers a given \(\varepsilon\) may depend on \(x\). It converges uniformly when one \(N\) serves every \(x\) at once, which says exactly that \(\sup_x|f_n(x)-f(x)|\to0\): from some stage on, the whole graph of \(f_n\) lies in the tube of half-width \(\varepsilon\) around \(f\).

Try: Raise the index \(n\) and see whether the whole graph ever fits inside the tube, then make the tube narrower.

The difference matters because uniform convergence carries properties to the limit. A uniform limit of continuous functions is continuous, and on a bounded interval \(\int f_n\to\int f\). The functions \(x^n\) are continuous, yet their pointwise limit jumps at \(x=1\), so their convergence cannot be uniform: the piece of the graph beyond \(x=\varepsilon^{1/n}\) always escapes the tube.

The bump \(nx(1-x^2)^n\) tends to \(0\) at every point while its area tends to \(\tfrac12\), so a limit and an integral cannot be swapped. The bump \(x^n(1-x^n)\) shows that uniform convergence is sufficient, not necessary: its limit is continuous and its integrals behave, yet it never enters a tube narrower than \(\tfrac14\). The same idea lies behind the power series lab: by the Weierstrass M-test, \(\sum c_kx^k\) converges uniformly on every disc \(|x|\le r<R\), since there \(|c_kx^k|\le|c_k|r^k\) and \(\sum|c_k|r^k\) converges.""",
 r"""関数列 \(f_n\) が \(f\) に各点収束するとは、各 \(x\) ごとに別々に \(f_n(x)\to f(x)\) となることです。与えられた \(\varepsilon\) に答える \(N\) は \(x\) によって変わってかまいません。一様収束とは、一つの \(N\) がすべての \(x\) に同時に通用することで、これはちょうど \(\sup_x|f_n(x)-f(x)|\to0\) と同じです。ある段階から先、\(f_n\) のグラフ全体が \(f\) のまわりの半幅 \(\varepsilon\) の管に入るのです。

試す：番号 \(n\) を上げて、グラフ全体が管の中に収まるかどうかを見てください。次に、管を細くしてください。

この違いが大事なのは、一様収束が性質を極限に引き継ぐからです。連続関数の一様極限は連続で、有界な区間では \(\int f_n\to\int f\) となります。関数 \(x^n\) は連続ですが、各点での極限は \(x=1\) で跳ぶので、その収束は一様ではありえません。\(x=\varepsilon^{1/n}\) より右のグラフの部分がいつも管からはみ出します。

山 \(nx(1-x^2)^n\) は各点で \(0\) に近づくのに、その面積は \(\tfrac12\) に近づくので、極限と積分は入れ替えられません。山 \(x^n(1-x^n)\) は、一様収束が十分条件であって必要条件ではないことを示します。極限は連続で積分もふるまいがよいのに、幅が \(\tfrac14\) より狭い管には決して入りません。べき級数の実験の背後にも同じ考えがあります。ワイエルシュトラスの M 判定法により、\(\sum c_kx^k\) はどの円板 \(|x|\le r<R\) でも一様収束します。そこでは \(|c_kx^k|\le|c_k|r^k\) で、\(\sum|c_k|r^k\) が収束するからです。""",
 [('Uniform convergence','一様収束',r"\begin{aligned}&f_n\rightrightarrows f\iff\\&\|f_n-f\|_\infty=\sup_{x}|f_n(x)-f(x)|\to0\end{aligned}"),
  ('What the limit keeps','極限に残る性質',r"\begin{aligned}&f_n\in C[a,b],\ f_n\rightrightarrows f\\&\Rightarrow\ f\in C[a,b],\ \int_a^bf_n\to\int_a^bf\end{aligned}"),
  ('Height of a bump','山の高さ',r"\sup_{[0,1]}\frac{x}{1+nx^2}=\frac{1}{2\sqrt n}"),
  ('Area of a bump','山の面積',r"\int_0^1nx(1-x^2)^n\,dx=\frac{n}{2n+2}")],
 r'For \(x^n\) with \(\varepsilon=0.1\) and \(n=10\) the graph leaves the tube at \(x=0.1^{1/10}=0.7943\), and the gap \(\sup|x^n-f|\) is \(1\) for every \(n\). For \(x/(1+nx^2)\) the gap at \(n=25\) is \(0.1\), reached at \(x=0.2\), and with \(\varepsilon=0.1\) every \(f_n\) from \(N=26\) on lies inside the tube. For \(nx(1-x^2)^n\) at \(n=20\) the peak is \(1.906\) at \(x=0.1562\) and the area is \(20/42=0.4762\); at \(n=60\) the peak is \(3.315\).',
 r'\(x^n\) で \(\varepsilon=0.1\)、\(n=10\) なら、グラフは \(x=0.1^{1/10}=0.7943\) で管を出て、差 \(\sup|x^n-f|\) はどの \(n\) でも \(1\) です。\(x/(1+nx^2)\) では \(n=25\) での差は \(x=0.2\) でとる \(0.1\) で、\(\varepsilon=0.1\) なら \(N=26\) 以降のすべての \(f_n\) が管の中にあります。\(nx(1-x^2)^n\) では \(n=20\) で山の高さは \(x=0.1562\) での \(1.906\)、面積は \(20/42=0.4762\) です。\(n=60\) では山の高さは \(3.315\) です。',
 r'The sup norms and integrals are computed in closed form, not read off the picture. For \(x^n\) the supremum \(1\) is approached as \(x\to1^-\) but not attained, since at \(x=1\) itself \(f_n\) and \(f\) agree. Uniform convergence depends on the domain: \(x^n\to0\) uniformly on \([0,b]\) for each \(b<1\), though not on \([0,1)\).',
 r'sup ノルムと積分は図から読むのではなく、閉じた式で計算しています。\(x^n\) では上限 \(1\) は \(x\to1^-\) で近づくだけでとられません。\(x=1\) では \(f_n\) と \(f\) が一致するからです。一様収束は定義域によります。\(x^n\to0\) は各 \(b<1\) について \([0,b]\) 上で一様ですが、\([0,1)\) 上では一様ではありません。',
 r'Why can the functions \(x^n\) not converge uniformly on \([0,1]\)?',r'関数 \(x^n\) が \([0,1]\) 上で一様収束できないのはなぜですか？',
 r'Each \(x^n\) is continuous, and a uniform limit of continuous functions is continuous, but the pointwise limit is \(0\) on \([0,1)\) and \(1\) at \(x=1\). Directly: for any \(n\), \(x^n\) exceeds \(\tfrac12\) on \((2^{-1/n},1)\), so \(\sup|x^n-f|\ge\tfrac12\) never shrinks.',
 r'各 \(x^n\) は連続で、連続関数の一様極限は連続ですが、各点での極限は \([0,1)\) で \(0\)、\(x=1\) で \(1\) です。直接には、どの \(n\) でも \((2^{-1/n},1)\) 上で \(x^n\) は \(\tfrac12\) を超えるので、\(\sup|x^n-f|\ge\tfrac12\) は決して小さくなりません。',
 [c('fam','Sequence','関数列',0,3,1,0,[[r'\(x^n\)',r'\(x^n\)'],[r'\(x/(1+nx^2)\)',r'\(x/(1+nx^2)\)'],[r'\(nx(1-x^2)^n\)',r'\(nx(1-x^2)^n\)'],[r'\(x^n(1-x^n)\)',r'\(x^n(1-x^n)\)']]),p('n',r'Index \(n\)',r'番号 \(n\)',1,60,1,10),p('eps',r'Tube half-width \(\varepsilon\)',r'管の半幅 \(\varepsilon\)',0.02,0.5,0.01,0.1)])])
