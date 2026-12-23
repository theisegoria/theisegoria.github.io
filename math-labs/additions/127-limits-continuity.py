

# Addition by hand: continuity and the Riemann integral (exec'd by build.py). All three labs are flat: the objects are functions of one real variable and sets of real numbers.
add_expansion('limits-continuity','Continuity and the Riemann integral','連続性とリーマン積分',r"""Calculus uses three facts about continuous functions on an interval so often that they become invisible: a continuous function on \([a,b]\) takes every value between \(f(a)\) and \(f(b)\) (the intermediate value theorem), it has a largest and a smallest value (the extreme value theorem), and it can be integrated.

None of them is a fact about formulas. Each rests on the completeness of the real numbers, the least upper bound property, and each fails as soon as one hypothesis is dropped: a jump leaves a gap in the values, an open interval or an unbounded function loses the maximum, and a function that jumps everywhere has upper and lower sums that never meet.

This entry takes the three theorems apart. The first experiment computes the exact image \(f(I)\) of an interval, with its endpoints marked as attained or only approached, beside the number of solutions of \(f(x)=c\) for every level \(c\). The second separates continuity at each point from uniform continuity by plotting the best \(\delta\) for a given \(\varepsilon\) as the point moves: the function is uniformly continuous exactly when that curve stays away from zero.

The third builds the Riemann integral from Darboux upper and lower sums and watches them squeeze together for a smooth function, a step, and Thomae’s function, which is discontinuous at every rational and still integrable, while Dirichlet’s function keeps them apart forever. The integral that does handle Dirichlet’s function is the subject of measure theory.""",r"""微積分では、区間上の連続関数についての三つの事実があまりに頻繁に使われるので、意識されなくなっています。\([a,b]\) 上の連続関数は \(f(a)\) と \(f(b)\) の間のすべての値をとり（中間値の定理）、最大値と最小値をもち（最大値・最小値の定理）、積分できます。

どれも式についての事実ではありません。いずれも実数の完備性、つまり上限性質に支えられていて、仮定を一つ外すとたちまち成り立たなくなります。跳びがあると値にすき間ができ、開区間や有界でない関数では最大値が失われ、いたるところで跳ぶ関数では上の和と下の和がいつまでも一致しません。

この項目では三つの定理を分解して調べます。一つ目の実験では、区間の像 \(f(I)\) を、端が実際にとられる値か近づくだけの値かを区別して正確に求め、そのそばにすべての水準 \(c\) についての \(f(x)=c\) の解の個数を描きます。二つ目は、与えられた \(\varepsilon\) に対する最良の \(\delta\) を点を動かしながら描き、各点での連続性と一様連続性を区別します。関数が一様連続であるのは、その曲線が \(0\) から離れているときです。

三つ目はダルブーの上の和と下の和からリーマン積分を組み立て、滑らかな関数、階段関数、そしてすべての有理数で不連続なのに積分可能なトマエの関数で、両者がはさみこまれていく様子を見ます。ディリクレの関数では両者は決して近づきません。この関数も扱える積分は測度論の主題です。""",'analysis','Calculus: limits and the epsilon and delta definition, and the real numbers with their least upper bound property','微積分：極限と ε-δ 論法、および上限性質をもつ実数','MIT OpenCourseWare · 18.100A Real Analysis (Casey Rodriguez)','https://ocw.mit.edu/courses/18-100a-real-analysis-fall-2020/',[
L('lc-image','1. Continuous images of intervals: intermediate and extreme values','1. 区間の連続像：中間値と最大値・最小値',
 r"""The image of an interval \(I\) under \(f\) is the set \(f(I)=\{f(x):x\in I\}\) of values that \(f\) takes there. For a continuous \(f\) the two great theorems are statements about this set.

Try: Compare the cubic on a closed and on an open interval, then choose the fractional part and look for gaps in the gold bar.

The intermediate value theorem says that \(f(I)\) is again an interval: if \(f\) takes two values it takes everything in between, so \(f(x)=c\) has a solution for every \(c\) between \(f(a)\) and \(f(b)\). The extreme value theorem says that when \(I=[a,b]\) is closed and bounded, \(f(I)\) is closed and bounded too, a closed interval \([m,M]\) whose ends are attained. Both proofs use the least upper bound property: bisection traps a solution in nested intervals, and a sequence of points whose values approach \(\sup f\) has a convergent subsequence by the Bolzano and Weierstrass theorem.

The figure draws \(f(I)\) exactly as a gold bar, with a filled end where the value is attained and a hollow end where it is only approached, and on the right the number \(N(c)\) of solutions of \(f(x)=c\) in \(I\) for every level \(c\): the image is precisely where \(N(c)\ge1\).

The cubic \(x^3-3x\) shows both theorems at work, and what an open interval costs. The fractional part shows that without continuity the image can have gaps and the supremum can be missed even on a closed interval. \(\tfrac1x\) with \(f(0)=0\) is unbounded on any interval reaching \(0\). And \(\sin\tfrac1x\) with \(f(0)=0\) is discontinuous at \(0\) yet still maps every interval onto an interval: taking intermediate values does not imply continuity.""",
 r"""区間 \(I\) の \(f\) による像は、\(f\) がそこでとる値の集合 \(f(I)=\{f(x):x\in I\}\) です。連続な \(f\) について、二つの大定理はこの集合についての主張です。

試す：三次式を閉区間と開区間で比べ、次に小数部分を選んで、金色の棒にできるすき間を探してください。

中間値の定理は、\(f(I)\) がまた区間であることを述べます。\(f\) が二つの値をとれば、その間のすべての値をとるので、\(f(a)\) と \(f(b)\) の間のどの \(c\) についても \(f(x)=c\) は解をもちます。最大値・最小値の定理は、\(I=[a,b]\) が閉じていて有界なら \(f(I)\) も閉じていて有界で、端がとられる閉区間 \([m,M]\) になることを述べます。どちらの証明も上限性質を使います。二分法は縮小区間で解を追いつめ、値が \(\sup f\) に近づく点列はボルツァーノ・ワイエルシュトラスの定理により収束する部分列をもちます。

図は \(f(I)\) を金色の棒として正確に描き、値がとられる端は塗りつぶし、近づくだけの端は白抜きにします。右には、すべての水準 \(c\) について \(I\) の中での \(f(x)=c\) の解の個数 \(N(c)\) を描きます。像はちょうど \(N(c)\ge1\) となるところです。

三次式 \(x^3-3x\) は両方の定理の働きと、開区間にすると何が失われるかを示します。小数部分は、連続性がなければ像にすき間ができ、閉区間でも上限がとられないことがあるのを示します。\(f(0)=0\) とした \(\tfrac1x\) は、\(0\) に達するどの区間でも有界ではありません。そして \(f(0)=0\) とした \(\sin\tfrac1x\) は、\(0\) で不連続なのに、どの区間も区間に写します。中間の値をとることは連続性を意味しないのです。""",
 [('Image of a closed interval','閉区間の像',r"\begin{aligned}&f\in C[a,b]\ \Rightarrow\ f([a,b])=[m,M]\\&m=\min_{[a,b]}f,\ M=\max_{[a,b]}f\end{aligned}"),
  ('Counting solutions','解の個数',r"\begin{aligned}N(c)&=\#\{x\in I:f(x)=c\}\\f(I)&=\{c:N(c)\ge1\}\end{aligned}")],
 r'For \(x^3-3x\) on \([-0.6,2]\) the candidates are the ends and the turning point \(x=1\): the values are \(1.584\), \(2\) and \(-2\), so \(f(I)=[-2,2]\) with the maximum attained at \(x=2\). On the open interval \((-0.6,2)\) the image is \([-2,2)\): the supremum \(2\) is approached as \(x\to2\) but never reached. The level \(c=1\) has \(N(1)=2\) solutions, \(x=-0.34730\) and \(x=1.87939\), given by \(x=2\cos\frac{\theta+2\pi k}{3}\) with \(\cos\theta=\tfrac c2\). The fractional part on \([0.8,1.2]\) has image \([0,0.2]\cup[0.8,1)\): \(c=0.5\) lies between \(f(0.8)=0.8\) and \(f(1.2)=0.2\) but has no solution. \(\sin\tfrac1x=0\) has six solutions in \([0.05,1]\), \(x=\tfrac1{k\pi}\) for \(k=1,\ldots,6\), and infinitely many in any interval reaching \(0\).',
 r'\([-0.6,2]\) 上の \(x^3-3x\) では、候補は両端と極値の点 \(x=1\) で、値は \(1.584\)、\(2\)、\(-2\) です。したがって \(f(I)=[-2,2]\) で、最大値は \(x=2\) でとられます。開区間 \((-0.6,2)\) では像は \([-2,2)\) です。上限 \(2\) には \(x\to2\) で近づきますが、決して達しません。水準 \(c=1\) の解は \(N(1)=2\) 個で、\(\cos\theta=\tfrac c2\) として \(x=2\cos\frac{\theta+2\pi k}{3}\) から \(x=-0.34730\) と \(x=1.87939\) です。\([0.8,1.2]\) 上の小数部分の像は \([0,0.2]\cup[0.8,1)\) です。\(c=0.5\) は \(f(0.8)=0.8\) と \(f(1.2)=0.2\) の間にありますが、解はありません。\(\sin\tfrac1x=0\) は \([0.05,1]\) に \(k=1,\ldots,6\) についての \(x=\tfrac1{k\pi}\) の六つの解をもち、\(0\) に達する区間では無限個の解をもちます。',
 r'The image is computed, not sampled: each continuous piece of \(f\) on \(I\) contributes the interval between its smallest and largest value among finitely many candidates (the ends and the critical points inside), and the pieces are merged with attention to which ends are attained. Solutions come from closed forms. The panel \(N(c)\) is drawn on 360 levels, so an isolated value such as \(f(0)=0\) for \(\tfrac1x\) is marked with a dot. Near \(0\) the oscillations of \(\sin\tfrac1x\) are finer than a pixel and are drawn as the band they fill.',
 r'像は標本をとって求めるのではなく計算しています。\(I\) 上の \(f\) の連続な部分ごとに、有限個の候補（両端と内部の臨界点）の中での最小値と最大値の間の区間を求め、どの端がとられるかに注意しながらつなぎ合わせます。解は閉じた式から求めます。\(N(c)\) の図は 360 の水準で描いているので、\(\tfrac1x\) の \(f(0)=0\) のような孤立した値は点で示しています。\(0\) の近くでの \(\sin\tfrac1x\) の振動は画素より細かいので、それが埋め尽くす帯として描いています。',
 r'Does every continuous function on the open interval \((0,1)\) attain a maximum?',r'開区間 \((0,1)\) 上の連続関数は、必ず最大値をとりますか？',
 r'No. \(f(x)=x\) has supremum \(1\) on \((0,1)\) but never reaches it, and \(f(x)=\tfrac1x\) is not even bounded there. The extreme value theorem needs a closed bounded interval.',
 r'いいえ。\(f(x)=x\) は \((0,1)\) で上限 \(1\) をもちますが決して達しませんし、\(f(x)=\tfrac1x\) はそこで有界ですらありません。最大値・最小値の定理には閉じた有界区間が必要です。',
 [c('fn','Function','関数',0,3,1,0,[[r'\(x^3-3x\)',r'\(x^3-3x\)'],[r'\(x-\lfloor x\rfloor\)',r'\(x-\lfloor x\rfloor\)'],[r'\(\tfrac1x\)',r'\(\tfrac1x\)'],[r'\(\sin\tfrac1x\)',r'\(\sin\tfrac1x\)']]),p('a',r'Left end \(a\)',r'左端 \(a\)',-2,2,0.01,-0.6),p('b',r'Right end \(b\)',r'右端 \(b\)',-2,2,0.01,2),c('ends','Interval','区間',0,1,1,0,[['Closed [a, b]','閉区間 [a, b]'],['Open (a, b)','開区間 (a, b)']]),p('c',r'Level \(c\)',r'水準 \(c\)',-4.5,4.5,0.01,1)]),
L('lc-uniform','2. Uniform continuity: one delta for every point','2. 一様連続性：すべての点に一つの δ',
 r"""A function is continuous on a set \(D\) when for every point \(x_0\in D\) and every \(\varepsilon>0\) there is a \(\delta>0\) with \(|f(x)-f(x_0)|<\varepsilon\) whenever \(|x-x_0|<\delta\). The order of the quantifiers lets \(\delta\) depend on \(x_0\). Uniform continuity asks for more: one \(\delta\), depending only on \(\varepsilon\), that works at every point at once.

Try: Move the gold point \(x_0\) and compare the \(\delta\) window on the left with the curve on the right.

The figure makes the difference visible. On the left the gold point \(x_0\) carries an \(\varepsilon\) band and the largest \(\delta\) window that keeps the graph inside it. On the right that largest \(\delta(\varepsilon,x_0)\) is drawn as a function of \(x_0\), and its infimum is the best uniform \(\delta\). The function is uniformly continuous on \(D\) exactly when this infimum is positive for every \(\varepsilon\).

For \(x^2\) the curve sinks as \(x_0\) grows, because the graph steepens; on \([0,R]\) the infimum is positive but tends to \(0\) as \(R\to\infty\). For \(\tfrac1x\) on \([\tfrac1R,3]\) it collapses like \(\varepsilon/R^2\) as the domain reaches towards \(0\). For \(\sqrt x\), whose slope is infinite at \(0\), the infimum is \(\varepsilon^2\) whatever \(R\) is: uniformly continuous on \([0,\infty)\) without being Lipschitz. \(\sin(x^2)\) is bounded but oscillates ever faster, and its uniform \(\delta\) shrinks roughly like \(1/R\).

The Heine and Cantor theorem says that on a closed bounded interval continuity is automatically uniform, and that is the property that makes every continuous function integrable.""",
 r"""関数が集合 \(D\) 上で連続であるとは、各点 \(x_0\in D\) と各 \(\varepsilon>0\) に対して、\(|x-x_0|<\delta\) ならば \(|f(x)-f(x_0)|<\varepsilon\) となる \(\delta>0\) があることです。量化子の順序により、\(\delta\) は \(x_0\) によってよいことになります。一様連続性はそれ以上を求めます。\(\varepsilon\) だけによって決まり、すべての点で同時に使える一つの \(\delta\) です。

試す：金色の点 \(x_0\) を動かして、左の \(\delta\) の窓と右の曲線を見比べてください。

図はこの違いを目に見えるようにします。左では金色の点 \(x_0\) に \(\varepsilon\) の帯と、グラフをその中にとどめる最大の \(\delta\) の窓がついています。右ではその最大の \(\delta(\varepsilon,x_0)\) を \(x_0\) の関数として描き、その下限が最良の一様な \(\delta\) です。関数が \(D\) 上で一様連続であるのは、どの \(\varepsilon\) でもこの下限が正であるときで、そのときに限ります。

\(x^2\) では、グラフが急になるので \(x_0\) が大きくなるにつれて曲線が沈みます。\([0,R]\) では下限は正ですが、\(R\to\infty\) で \(0\) に近づきます。\([\tfrac1R,3]\) 上の \(\tfrac1x\) では、定義域が \(0\) に向かって伸びると \(\varepsilon/R^2\) のようにつぶれます。\(0\) で傾きが無限大の \(\sqrt x\) では、\(R\) によらず下限は \(\varepsilon^2\) です。リプシッツ連続ではないのに \([0,\infty)\) で一様連続なのです。\(\sin(x^2)\) は有界ですがどんどん速く振動し、一様な \(\delta\) はおよそ \(1/R\) のように小さくなります。

ハイネ・カントールの定理は、閉じた有界区間では連続性が自動的に一様になることを述べ、これがすべての連続関数を積分可能にする性質です。""",
 [('Largest window at a point','点での最大の窓',r"\begin{aligned}\delta(\varepsilon,x_0)=\inf\{&|x-x_0|:x\in D,\\&|f(x)-f(x_0)|\ge\varepsilon\}\end{aligned}"),
  ('Uniform continuity','一様連続性',r"\begin{aligned}&f\text{ uniformly continuous on }D\\&\quad\iff\forall\varepsilon>0:\ \inf_{x_0\in D}\delta(\varepsilon,x_0)>0\end{aligned}")],
 r'With \(\varepsilon=0.4\): for \(x^2\) at \(x_0=2\) the graph leaves the band at \(x=\sqrt{4.4}=2.09762\) on the right and \(x=\sqrt{3.6}=1.89737\) on the left, so \(\delta(0.4,2)=0.09762\). On \([0,3]\) the infimum is \(3-\sqrt{8.6}=0.06742\), attained at \(x_0=\sqrt{8.6}\), close to \(\varepsilon/(2R)=0.0667\). For \(\tfrac1x\) on \([\tfrac13,3]\) it is \(\frac{0.4}{3\cdot2.6}=0.05128\), at the left end. For \(\sqrt x\) it is \(\varepsilon^2=0.16\) on every \([0,R]\). For \(\sin(x^2)\) it is \(0.3214\) on \([0,1.5]\) and \(0.0801\) on \([0,3]\).',
 r'\(\varepsilon=0.4\) とします。\(x^2\) で \(x_0=2\) なら、グラフは右では \(x=\sqrt{4.4}=2.09762\)、左では \(x=\sqrt{3.6}=1.89737\) で帯を出るので、\(\delta(0.4,2)=0.09762\) です。\([0,3]\) での下限は \(3-\sqrt{8.6}=0.06742\) で、\(x_0=\sqrt{8.6}\) でとられ、\(\varepsilon/(2R)=0.0667\) に近い値です。\([\tfrac13,3]\) 上の \(\tfrac1x\) では左端でとられる \(\frac{0.4}{3\cdot2.6}=0.05128\) です。\(\sqrt x\) ではどの \([0,R]\) でも \(\varepsilon^2=0.16\) です。\(\sin(x^2)\) では \([0,1.5]\) で \(0.3214\)、\([0,3]\) で \(0.0801\) です。',
 r'For \(x^2\), \(\tfrac1x\) and \(\sqrt x\) the crossing points are exact inverses and the infimum is a closed form. For \(\sin(x^2)\) the crossings are found by scanning outward from \(x_0\), with every step that the bound \(|f\prime|\le2R\) shows cannot reach the band edge skipped and every other step bisected, so no crossing is missed; its infimum is the smallest of 321 sampled values refined near the minimum. Only points of \(D\) count: outside the domain the graph is drawn dashed and imposes nothing.',
 r'\(x^2\)、\(\tfrac1x\)、\(\sqrt x\) では帯を出る点は逆関数で正確に求まり、下限は閉じた式です。\(\sin(x^2)\) では \(x_0\) から外側へ調べ、評価 \(|f\prime|\le2R\) から帯の縁に届かないとわかる刻みは飛ばし、それ以外の刻みは二分するので、交差を見落とすことはありません。その下限は 321 点の標本の最小値を、最小値の近くで細かく求め直したものです。数えるのは \(D\) の点だけです。定義域の外ではグラフを破線で描き、何の制約も課しません。',
 r'Is \(f(x)=x^2\) uniformly continuous on \(\mathbb R\)?',r'\(f(x)=x^2\) は \(\mathbb R\) 上で一様連続ですか？',
 r'No. For \(\varepsilon=1\) and any \(\delta>0\), take \(x_0=1/\delta\) and \(x=x_0+\delta/2\): then \(|x-x_0|<\delta\) but \(x^2-x_0^2=1+\delta^2/4>1\).',
 r'いいえ。\(\varepsilon=1\) とし、どんな \(\delta>0\) に対しても \(x_0=1/\delta\)、\(x=x_0+\delta/2\) ととると、距離は \(\delta\) より小さいのに \(x^2-x_0^2=1+\delta^2/4>1\) です。',
 [c('fn','Function','関数',0,3,1,0,[[r'\(x^2\) on \([0,R]\)',r'\([0,R]\) 上の \(x^2\)'],[r'\(\tfrac1x\) on \([\tfrac1R,3]\)',r'\([\tfrac1R,3]\) 上の \(\tfrac1x\)'],[r'\(\sqrt x\) on \([0,R]\)',r'\([0,R]\) 上の \(\sqrt x\)'],[r'\(\sin(x^2)\) on \([0,R]\)',r'\([0,R]\) 上の \(\sin(x^2)\)']]),p('x0',r'Point \(x_0\)',r'点 \(x_0\)',0,4,0.01,2),p('eps',r'Tolerance \(\varepsilon\)',r'許容誤差 \(\varepsilon\)',0.05,1,0.01,0.4),p('R',r'Domain size \(R\)',r'定義域の大きさ \(R\)',1,4,0.1,3)]),
L('lc-darboux','3. Darboux sums: upper and lower sums squeeze the integral','3. ダルブー和：上の和と下の和が積分をはさむ',
 r"""Riemann defined the integral with sums of rectangles whose heights are values of \(f\) at chosen points; Darboux made the definition cleaner by taking the worst and best choices at once. For a partition \(P\) of \([a,b]\) into pieces \([x_{k-1},x_k]\), let \(M_k\) and \(m_k\) be the supremum and infimum of \(f\) on the \(k\)th piece.

Try: Refine the partition and watch the orange boxes shrink, first for a smooth function, then for a jump.

The upper sum \(U(P)=\sum M_k\,\Delta x_k\) overestimates any Riemann sum and the lower sum \(L(P)=\sum m_k\,\Delta x_k\) underestimates it. Refining a partition lowers \(U\) and raises \(L\), so every lower sum lies below every upper sum, and a bounded \(f\) is integrable when the two can be squeezed together: for every \(\varepsilon>0\) some partition has \(U(P)-L(P)<\varepsilon\).

The orange boxes in the figure have total area \(U-L\). For a smooth function they shrink like \(1/n\), with \(U-L\) at most the total variation times the width \((b-a)/n\) of a box; a continuous function always passes, because uniform continuity makes every \(M_k-m_k\) small at once. A jump costs one box whose width shrinks to \(0\).

Thomae’s function, \(\tfrac1q\) at each fraction \(\tfrac pq\) in lowest terms and \(0\) at irrationals, is discontinuous at every rational, yet only finitely many points rise above any level \(\varepsilon\), so the upper sums fall to \(0\) while the lower sums are always \(0\). Dirichlet’s function, \(1\) on the rationals and \(0\) elsewhere, has \(U=1\) and \(L=0\) for every partition: no Riemann integral exists. Lebesgue’s criterion sums this up: a bounded function is Riemann integrable exactly when its set of discontinuities has measure zero.""",
 r"""リーマンは、選んだ点での \(f\) の値を高さとする長方形の和で積分を定義しました。ダルブーは、最悪の選び方と最良の選び方を同時にとることで定義をすっきりさせました。\([a,b]\) を小区間 \([x_{k-1},x_k]\) に分ける分割 \(P\) について、\(M_k\) と \(m_k\) を \(k\) 番目の区間での \(f\) の上限と下限とします。

試す：分割を細かくして、オレンジの箱が縮む様子を、まず滑らかな関数で、次に跳びのある関数で見てください。

上の和 \(U(P)=\sum M_k\,\Delta x_k\) はどのリーマン和よりも大きく、下の和 \(L(P)=\sum m_k\,\Delta x_k\) はどのリーマン和よりも小さくなります。分割を細かくすると \(U\) は下がり \(L\) は上がるので、どの下の和もどの上の和以下です。有界な \(f\) が積分可能であるのは、両者をはさみこめるとき、つまりどの \(\varepsilon>0\) に対してもある分割で \(U(P)-L(P)<\varepsilon\) となるときです。

図のオレンジの箱の面積の合計が \(U-L\) です。滑らかな関数では箱は \(1/n\) のように縮み、\(U-L\) は全変動に箱の幅 \((b-a)/n\) を掛けたもの以下です。連続関数はいつも合格します。一様連続性によりすべての \(M_k-m_k\) が同時に小さくなるからです。跳びは幅が \(0\) に縮む箱一つ分の代償です。

既約分数 \(\tfrac pq\) で \(\tfrac1q\)、無理数で \(0\) となるトマエの関数は、すべての有理数で不連続ですが、どの水準 \(\varepsilon\) を超える点も有限個しかないので、下の和はいつも \(0\) のまま上の和が \(0\) に下がります。有理数で \(1\)、それ以外で \(0\) となるディリクレの関数は、どの分割でも \(U=1\)、\(L=0\) で、リーマン積分は存在しません。ルベーグの判定法がこれをまとめます。有界な関数がリーマン積分可能であるのは、不連続点の集合が測度 \(0\) のときで、そのときに限ります。""",
 [('Upper and lower sums','上の和と下の和',r"\begin{aligned}U(P)&=\sum_k M_k\,\Delta x_k\\L(P)&=\sum_k m_k\,\Delta x_k\end{aligned}"),
  ('Integrability','積分可能性',r"\begin{aligned}f\in\mathcal R[a,b]&\iff\forall\varepsilon>0\ \exists P:\\&\quad\ U(P)-L(P)<\varepsilon\end{aligned}"),
  ('The integral','積分',r"\int_a^bf=\inf_PU(P)=\sup_PL(P)")],
 r'On the partition of \([0,1]\) into \(n=12\) equal pieces: for \(\tfrac12+\tfrac25\sin2\pi x\), \(U=0.56667\) and \(L=0.43333\), so \(U-L=1.6/12=0.13333\) (since \(4\mid n\), every piece is monotone). For the step from \(0.3\) to \(0.8\) at \(\tfrac1{\sqrt2}\), \(U=0.46667\), \(L=0.425\) and \(U-L=0.5/12\), around the integral \(0.3\cdot\tfrac1{\sqrt2}+0.8\,(1-\tfrac1{\sqrt2})=0.44645\). For Thomae’s function \(U_{12}=0.43056\), \(U_{24}=0.29871\), \(U_{48}=0.20376\) and \(U_{96}=0.13809\), while \(L=0\) throughout. For Dirichlet’s function \(U=1\) and \(L=0\) for every \(n\).',
 r'\([0,1]\) を \(n=12\) 等分する分割で、\(\tfrac12+\tfrac25\sin2\pi x\) では \(U=0.56667\)、\(L=0.43333\) なので \(U-L=1.6/12=0.13333\) です（\(4\mid n\) なのでどの区間でも単調です）。\(\tfrac1{\sqrt2}\) で \(0.3\) から \(0.8\) に跳ぶ階段関数では \(U=0.46667\)、\(L=0.425\)、\(U-L=0.5/12\) で、積分 \(0.3\cdot\tfrac1{\sqrt2}+0.8\,(1-\tfrac1{\sqrt2})=0.44645\) をはさみます。トマエの関数では \(U_{12}=0.43056\)、\(U_{24}=0.29871\)、\(U_{48}=0.20376\)、\(U_{96}=0.13809\) で、\(L\) はずっと \(0\) です。ディリクレの関数ではどの \(n\) でも \(U=1\)、\(L=0\) です。',
 r'Every supremum and infimum is exact: the smooth function uses its ends and turning points, and on Thomae’s function the supremum of a piece \([\tfrac kn,\tfrac{k+1}n]\) is \(\tfrac1q\) for the smallest denominator \(q\) of a fraction in it, found in integer arithmetic. Only the uniform partitions are shown, but the theory needs only some sequence of partitions with \(U-L\to0\). Thomae’s upper sums fall slowly (\(U_{1000}=0.0374\)); the figure plots the first 120 and draws the fractions with denominators up to 36.',
 r'上限と下限はすべて正確です。滑らかな関数では両端と極値の点を使い、トマエの関数では区間 \([\tfrac kn,\tfrac{k+1}n]\) での上限は、そこにある分数の最小の分母 \(q\) についての \(\tfrac1q\) で、整数演算で求めます。示しているのは等分割だけですが、理論が必要とするのは \(U-L\to0\) となる何らかの分割の列だけです。トマエの関数の上の和はゆっくり下がります（\(U_{1000}=0.0374\)）。図は最初の 120 個を描き、分母が 36 までの分数を描いています。',
 r'Is a function on \([0,1]\) that is discontinuous at every rational number necessarily not Riemann integrable?',r'\([0,1]\) 上ですべての有理数で不連続な関数は、必ずリーマン積分可能でないといえますか？',
 r'No. Thomae’s function is discontinuous at every rational and continuous at every irrational, and it is integrable with integral \(0\): the rationals are countable, a set of measure zero.',
 r'いいえ。トマエの関数はすべての有理数で不連続、すべての無理数で連続で、積分可能で積分は \(0\) です。有理数全体は可算で、測度 \(0\) の集合だからです。',
 [c('fn','Function','関数',0,3,1,2,[['Smooth','滑らかな関数'],['Step','階段関数'],['Thomae','トマエの関数'],['Dirichlet','ディリクレの関数']]),p('n',r'Pieces \(n\)',r'分割数 \(n\)',1,120,1,24)])])
