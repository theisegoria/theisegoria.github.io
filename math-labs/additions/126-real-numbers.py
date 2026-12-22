# Addition by hand: the real numbers, completeness and the least upper bound (exec'd by build.py). All three labs are flat: the subject is the number line itself.
add_expansion('real-numbers','The real numbers: completeness and the least upper bound','実数：完備性と上限',r"""The rational numbers already crowd every stretch of the line: between any two of them lies another. Yet they leave holes. No fraction \(a/b\) has square \(2\), since \(a^2=2b^2\) would give the prime \(2\) an odd exponent on one side and an even one on the other, so the line of rationals has a gap exactly where \(\sqrt2\) should be.

The real numbers are the rationals with every such gap filled, and the precise statement of "no gaps" is the completeness axiom: every non-empty set of reals that is bounded above has a least upper bound, its supremum. Dedekind built the reals from the rationals by taking the gaps themselves as the new numbers: a cut splits the rationals into a lower set \(A\) and an upper set \(B\), and \(\sqrt2\) is the cut \(A=\{q:q<0\text{ or }q^2<2\}\), where neither \(A\) has a largest element nor \(B\) a smallest.

Completeness has several equivalent faces, and each one is what makes analysis work: a bounded monotone sequence converges, nested closed bounded intervals always share a point, and a Cauchy sequence, whose terms eventually crowd together, always has a limit. In \(\mathbb Q\) all of these fail, and they fail at the same holes.

These experiments place the rationals by denominator and watch a cut slip between them, test candidate upper bounds against the definition of the supremum, and close nested intervals on a point that exists in \(\mathbb R\) but not in \(\mathbb Q\).""",r"""有理数はすでに直線のどの部分にもぎっしり詰まっていて、どの二つの間にも別の有理数があります。それでも穴が残ります。2 乗して \(2\) になる分数 \(a/b\) はありません。\(a^2=2b^2\) とすると、素数 \(2\) の指数が片方では奇数、もう片方では偶数になるからです。したがって有理数の直線には、ちょうど \(\sqrt2\) があるべき場所にすきまがあります。

実数とは、そうしたすきまをすべて埋めた有理数のことで、「すきまがない」ことを正確に述べたものが完備性公理です。上に有界な空でない実数の集合は、必ず最小上界、つまり上限をもちます。デデキントは、すきまそのものを新しい数とみなして、有理数から実数をつくりました。切断は有理数を下の集合 \(A\) と上の集合 \(B\) に分けるもので、\(\sqrt2\) とは切断 \(A=\{q:q<0\text{ または }q^2<2\}\) のことです。そこでは \(A\) に最大元がなく、\(B\) にも最小元がありません。

完備性にはいくつかの同値な顔があり、どれも解析学を成り立たせているものです。有界な単調数列は収束し、有界な閉区間の入れ子は必ず共通点をもち、項がいずれ互いに寄り集まるコーシー列は必ず極限をもちます。\(\mathbb Q\) ではこれらがすべて成り立たず、しかも同じ穴で成り立たなくなります。

ここでの実験では、有理数を分母ごとに並べて切断がその間をすり抜ける様子を見て、上界の候補を上限の定義に照らして調べ、\(\mathbb R\) にはあっても \(\mathbb Q\) にはない一点へ入れ子の区間を縮めていきます。""",'analysis','Sets and inequalities, sequences and their limits','集合と不等式、数列とその極限','Jiří Lebl · Basic Analysis I, Chapter 1: Real Numbers','https://www.jirka.org/ra/',[
L('rn-cuts','1. Dedekind cuts: the gap where the square root of 2 should be','1. デデキントの切断：√2 があるべきすきま',
 r"""Every rational number \(a/b\) in lowest terms is drawn at height \(b\), so each row holds the fractions with one denominator. The cut of \(\sqrt m\) colors a fraction blue when \(a^2<mb^2\) (the lower set \(A\)) and orange when \(a^2>mb^2\) (the upper set \(B\)); the test uses integers only, so no square root is ever computed. Equality never happens, because \(mb^2\) is not a perfect square, and so no dot sits on the dashed line.

Try: Grab the gold point and drag it to any fraction \(q\).

The arrow shows \(f(q)=\frac{m(q+1)}{q+m}\), which is again a fraction on the same side of the cut and strictly closer to it. Since \(f\) moves every element of \(A\) up, \(A\) has no largest element; since it moves every element of \(B\) down, \(B\) has no smallest.

The right panel applies \(f\) repeatedly: the distance to the cut shrinks by a fixed factor, yet a rational never lands on it. The fourth choice is a cut made by the rational \(\tfrac75\), for contrast: there \(B\) has a smallest element, \(\tfrac75\) itself. Dedekind defined a real number to be a cut, and the irrational numbers are exactly the cuts where neither side has an end.""",
 r"""既約分数 \(a/b\) をすべて高さ \(b\) に描いたので、各行には同じ分母の分数が並びます。\(\sqrt m\) の切断は、\(a^2<mb^2\) となる分数を青（下の集合 \(A\)）、\(a^2>mb^2\) となる分数をオレンジ（上の集合 \(B\)）に塗ります。判定は整数だけで行うので、平方根を計算することは一度もありません。\(mb^2\) は平方数ではないので等号は決して起こらず、破線の上に乗る点はありません。

試す：金色の点をつかんで、好きな分数 \(q\) までドラッグしてください。

矢印は \(f(q)=\frac{m(q+1)}{q+m}\) を示します。これもまた切断の同じ側にある分数で、切断に真に近づいています。\(f\) は \(A\) のどの元も上へ動かすので \(A\) に最大元はなく、\(B\) のどの元も下へ動かすので \(B\) に最小元はありません。

右の図は \(f\) をくり返し当てはめたものです。切断までの距離は一定の割合で縮みますが、有理数が切断の上に乗ることはありません。4 番目の選択肢は、比較のために有理数 \(\tfrac75\) でつくった切断です。そこでは \(B\) に最小元 \(\tfrac75\) そのものがあります。デデキントは実数を切断として定義しました。無理数とは、ちょうどどちらの側にも端がない切断のことです。""",
 [('Lower set of the cut','切断の下の集合',r"A_m=\{q\in\mathbb Q:q<0\ \text{or}\ q^2<m\}"),
  ('Integer test','整数による判定',r"\frac ab\in A_m\iff a^2<mb^2\ (a\ge0)"),
  ('The map','写像',r"f(x)=\frac{m(x+1)}{x+m}"),
  ('Closer to the cut','切断に近づく',r"\begin{aligned}f(x)-x&=\frac{m-x^2}{x+m}\\[4pt]m-f(x)^2&=\frac{m(m-1)(m-x^2)}{(x+m)^2}\end{aligned}")],
 r'For \(\sqrt2\) and \(q=\tfrac43\): \(4^2=16<2\cdot3^2=18\), so \(\tfrac43\in A\). Then \(f(\tfrac43)=\tfrac75\), \(f(\tfrac75)=\tfrac{24}{17}\), \(f(\tfrac{24}{17})=\tfrac{41}{29}\), with distances to \(\sqrt2\) of \(0.0809\), \(0.01421\), \(0.002449\) and \(0.000420\), each about \(0.17\) times the last, close to \(\frac{\sqrt2-1}{\sqrt2+1}=0.1716\). Among fractions with denominator at most \(12\) the nearest are \(\tfrac75<\sqrt2<\tfrac{17}{12}\); with denominator at most \(30\), \(\tfrac{41}{29}<\sqrt2<\tfrac{17}{12}\).',
 r'\(\sqrt2\) と \(q=\tfrac43\) では、\(4^2=16\) と \(2\cdot3^2=18\) を比べて \(16<18\) なので \(\tfrac43\in A\) です。すると \(f(\tfrac43)=\tfrac75\)、\(f(\tfrac75)=\tfrac{24}{17}\)、\(f(\tfrac{24}{17})=\tfrac{41}{29}\) で、\(\sqrt2\) までの距離は \(0.0809\)、\(0.01421\)、\(0.002449\)、\(0.000420\) です。どれも前の約 \(0.17\) 倍で、\(\frac{\sqrt2-1}{\sqrt2+1}=0.1716\) に近い値です。分母が \(12\) 以下の分数で最も近いのは \(\tfrac75<\sqrt2<\tfrac{17}{12}\)、分母が \(30\) 以下なら \(\tfrac{41}{29}<\sqrt2<\tfrac{17}{12}\) です。',
 r'Membership in \(A\) and \(B\) and every step of \(f\) are exact integer arithmetic, not decimal approximations; the distances are computed as \(\frac{mb^2-a^2}{b(b\sqrt m+a)}\), which avoids cancellation. The map \(f\) is one convenient choice, not the only one; any rule that always produces a larger element of \(A\) proves the same point. The rows show only fractions in lowest terms, so each rational appears once.',
 r'\(A\) と \(B\) への所属も \(f\) の各段階も、小数の近似ではなく正確な整数計算です。距離は \(\frac{mb^2-a^2}{b(b\sqrt m+a)}\) として計算しているので、桁落ちが起こりません。写像 \(f\) は便利な選び方の一つにすぎません。いつも \(A\) のもっと大きい元をつくる規則なら、何でも同じことを示せます。各行には既約分数だけを描いているので、どの有理数も一度だけ現れます。',
 r'Why does the lower set \(\{q:q<0\text{ or }q^2<2\}\) have no largest element?',r'下の集合 \(\{q:q<0\text{ または }q^2<2\}\) に最大元がないのはなぜですか？',
 r'If \(q\ge0\) and \(q^2<2\), then \(f(q)=\frac{2(q+1)}{q+2}\) is rational, \(f(q)-q=\frac{2-q^2}{q+2}>0\), and \(2-f(q)^2=\frac{2(2-q^2)}{(q+2)^2}>0\). So \(f(q)\) is a larger element of the same set, and no element can be the largest.',
 r'\(q\ge0\) かつ \(q^2<2\) なら、\(f(q)=\frac{2(q+1)}{q+2}\) は有理数で、\(f(q)-q=\frac{2-q^2}{q+2}>0\)、\(2-f(q)^2=\frac{2(2-q^2)}{(q+2)^2}>0\) です。したがって \(f(q)\) は同じ集合のもっと大きい元で、どの元も最大にはなれません。',
 [c('tgt','Cut','切断',0,3,1,0,[[r'\(\sqrt2\)',r'\(\sqrt2\)'],[r'\(\sqrt3\)',r'\(\sqrt3\)'],[r'\(\sqrt5\)',r'\(\sqrt5\)'],[r'\(\tfrac75\) (rational)',r'\(\tfrac75\)（有理数）']]),p('a',r'Numerator \(a\)',r'分子 \(a\)',0,80,1,4),p('b',r'Denominator \(b\)',r'分母 \(b\)',1,30,1,3),p('D',r'Largest denominator shown',r'表示する最大の分母',2,30,1,16)]),
L('rn-sup','2. The least upper bound: testing a candidate','2. 最小上界：候補を試す',
 r"""An upper bound of a set \(S\) is a number \(u\) with \(s\le u\) for every \(s\in S\). The supremum \(\sup S\) is the least of them, and the definition splits into two tests that the figure plays out.

Try: Drag the gold line up and down and make \(\varepsilon\) smaller, and see which of the two tests fails.

First, no element may lie above \(u\): drag the gold line down and orange dots appear, each one a witness that \(u\) is too small. Second, nothing smaller than \(u\) may be an upper bound, which says that for every \(\varepsilon>0\) some element lies in the teal band \(u-\varepsilon<s\le u\). Raise \(u\) above the supremum and the first test still passes, but the band empties once \(\varepsilon\) is small, so \(u\) is an upper bound but not the least. Only \(u=\sup S\) passes both tests for every \(\varepsilon\).

The supremum need not belong to the set: \(1-\tfrac1n\) and \(\sin n\) never reach their supremum \(1\), while \(\tfrac{4n}{n^2+4}\) does, at \(n=2\), where it is a maximum. The last set, the decimal truncations \(1, 1.4, 1.41,\dots\) of \(\sqrt2\), consists of rationals and is bounded, yet switch to \(\mathbb Q\) and it has no least upper bound at all: the rational upper bounds are the rationals above \(\sqrt2\), and there is no least among them. The completeness axiom of \(\mathbb R\) states that this never happens for real numbers.""",
 r"""集合 \(S\) の上界とは、すべての \(s\in S\) について \(s\le u\) となる数 \(u\) のことです。上限 \(\sup S\) はそのうち最小のもので、定義は二つの判定に分かれます。図はそれを実演します。

試す：金色の線を上下にドラッグし、\(\varepsilon\) を小さくして、二つの判定のどちらに落ちるかを確かめてください。

第一に、\(u\) より上に元があってはいけません。金色の線を下げるとオレンジの点が現れ、どれも \(u\) が小さすぎることの証拠になります。第二に、\(u\) より小さい数は上界であってはいけません。これは、どんな \(\varepsilon>0\) に対しても青緑の帯 \(u-\varepsilon<s\le u\) に元があるということです。\(u\) を上限より上に上げると第一の判定には合格しますが、\(\varepsilon\) が小さくなると帯は空になるので、\(u\) は上界ではあっても最小ではありません。すべての \(\varepsilon\) で二つの判定に合格するのは \(u=\sup S\) だけです。

上限が集合に属するとは限りません。\(1-\tfrac1n\) や \(\sin n\) は上限 \(1\) に決して届きませんが、\(\tfrac{4n}{n^2+4}\) は \(n=2\) で届き、そこでは上限は最大値です。最後の集合、\(\sqrt2\) を小数で切り捨てた \(1, 1.4, 1.41,\dots\) は有理数からなる有界な集合ですが、\(\mathbb Q\) に切り替えると最小上界がまったくありません。有理数の上界は \(\sqrt2\) より大きい有理数で、その中に最小のものはないのです。\(\mathbb R\) の完備性公理は、実数ではこれが決して起こらないことを述べています。""",
 [('Supremum','上限',r"\begin{aligned}&u=\sup S\iff\\&\begin{cases}s\le u&\text{for all }s\in S,\\ \forall\varepsilon>0\ \exists s\in S:\ s>u-\varepsilon,\end{cases}\end{aligned}"),
  ('Completeness','完備性',r"\begin{aligned}&\varnothing\ne S\subset\mathbb R\text{ bounded above}\\&\quad\Rightarrow\sup S\in\mathbb R\ \text{exists}\end{aligned}")],
 r'For \(S=\{1-\tfrac1n\}\) and \(u=1\): with \(\varepsilon=0.03\) the first element in the band is \(a_{34}=0.97059\), since \(\tfrac1n<0.03\) needs \(n>33.3\). With \(u=0.9\) the element \(a_{11}=0.90909\) lies above \(u\). With \(u=1.05\) every band of width \(\varepsilon\le0.05\) is empty. For \(\{\sin n\}\) and \(u=1\), the first element within \(0.01\) of \(1\) is \(\sin14=0.99061\), and the first within \(10^{-6}\) is \(\sin35489\). For the decimals of \(\sqrt2\) with \(u=1.415\) and \(\varepsilon=0.002\), the first element in the band is \(a_4=1.414\).',
 r'\(S=\{1-\tfrac1n\}\)、\(u=1\) のとき、\(\varepsilon=0.03\) では帯に入る最初の元は \(a_{34}=0.97059\) です。\(\tfrac1n<0.03\) には \(n>33.3\) が必要だからです。\(u=0.9\) では元 \(a_{11}=0.90909\) が \(u\) より上にあります。\(u=1.05\) では幅 \(\varepsilon\le0.05\) の帯はすべて空です。\(\{\sin n\}\) で \(u=1\) なら、\(1\) から \(0.01\) 以内に入る最初の元は \(\sin14=0.99061\)、\(10^{-6}\) 以内に入る最初の元は \(\sin35489\) です。\(\sqrt2\) の小数で \(u=1.415\)、\(\varepsilon=0.002\) なら、帯に入る最初の元は \(a_4=1.414\) です。',
 r'The tests are computed from the exact gaps \(\sup S-a_n\): \(\tfrac1n\), \(\frac{(n-2)^2}{n^2+4}\), \(1-\sin n\), and for the decimals of \(\sqrt2\) a 60-digit integer square root, so nothing is read off the picture. The witness for \(\sin n\) is found by search, and it exists because the multiples of \(1\) are dense modulo \(2\pi\). The slider moves \(u\) in steps of \(0.001\), so with the decimals of \(\sqrt2\) it can never hit the supremum exactly, which is the point: in \(\mathbb Q\) there is nothing there to hit.',
 r'判定は正確な差 \(\sup S-a_n\) から計算しています。\(\tfrac1n\)、\(\frac{(n-2)^2}{n^2+4}\)、\(1-\sin n\)、そして \(\sqrt2\) の小数では 60 桁の整数平方根を使うので、図から読み取っているものはありません。\(\sin n\) の証拠は探索で見つけています。それが存在するのは、\(1\) の倍数が \(2\pi\) を法として稠密だからです。スライダーは \(u\) を \(0.001\) 刻みで動かすので、\(\sqrt2\) の小数では上限にちょうど一致させることはできません。それこそが要点で、\(\mathbb Q\) ではそこに一致させるべき数がないのです。',
 r'Why does \(\{q\in\mathbb Q:q^2<2\}\) have no least upper bound in \(\mathbb Q\)?',r'\(\{q\in\mathbb Q:q^2<2\}\) が \(\mathbb Q\) に最小上界をもたないのはなぜですか？',
 r'A rational upper bound \(u\) must have \(u^2>2\), since \(u^2=2\) is impossible and \(u^2<2\) would leave larger elements. But then \(f(u)=\frac{2(u+1)}{u+2}\) is a smaller rational with \(f(u)^2>2\), still an upper bound. So every rational upper bound has a smaller one.',
 r'有理数の上界 \(u\) は \(u^2>2\) を満たさなければなりません。\(u^2=2\) はありえず、\(u^2<2\) ならもっと大きい元が残るからです。しかしそのとき \(f(u)=\frac{2(u+1)}{u+2}\) は \(f(u)^2>2\) を満たすもっと小さい有理数で、やはり上界です。したがって、どの有理数の上界にもそれより小さい上界があります。',
 [c('set','Set','集合',0,3,1,0,[[r'\(\{1-\tfrac1n\}\)',r'\(\{1-\tfrac1n\}\)'],[r'\(\{\tfrac{4n}{n^2+4}\}\)',r'\(\{\tfrac{4n}{n^2+4}\}\)'],[r'\(\{\sin n\}\)',r'\(\{\sin n\}\)'],[r'Decimals of \(\sqrt2\)',r'\(\sqrt2\) の小数']]),c('field','Number system','数の体系',0,1,1,0,[[r'\(\mathbb R\)',r'\(\mathbb R\)'],[r'\(\mathbb Q\)',r'\(\mathbb Q\)']]),p('u',r'Candidate upper bound \(u\)',r'上界の候補 \(u\)',-1.2,2,0.001,1.05),p('eps',r'Band width \(\varepsilon\)',r'帯の幅 \(\varepsilon\)',0.001,0.5,0.001,0.1),p('n',r'Terms shown',r'表示する項の数',10,200,1,60)]),
L('rn-nested','3. Nested intervals and Cauchy sequences','3. 区間の入れ子とコーシー列',
 r"""Bisection hunts for \(\sqrt m\) with intervals: start from \([r,r+1]\) with \(r^2\le m<(r+1)^2\), test the midpoint \(c\), and keep the half \([a,c]\) or \([c,b]\) that still has \(a^2\le m<b^2\). Each interval lies inside the last and has half its length.

Try: Play zooms in one step at a time.

In \(\mathbb R\) the nested interval property says that such a sequence of closed bounded intervals always has a common point, and since the lengths tend to \(0\) there is exactly one: \(\sqrt m\). The proof is completeness in disguise, because the left ends increase and are bounded by every right end, so their supremum lies in every interval. Switch to \(\mathbb Q\) and the same intervals, all with rational ends, have empty intersection, because the one point they close on is missing.

The right panel shows the other face of the same fact. The left ends \(c_k\) form a Cauchy sequence: from some stage \(N(\varepsilon)\) on, all of them lie within \(\varepsilon\) of each other. In \(\mathbb R\) every Cauchy sequence converges; in \(\mathbb Q\) this one does not.

The decimal intervals and the intervals \(\bigl[(1+\tfrac1n)^n,(1+\tfrac1n)^{n+1}\bigr]\), which close on \(e\), behave the same way. The open intervals \((0,2^{-k})\) are a warning: they are nested and shrink to nothing, yet their intersection is empty even in \(\mathbb R\), so the theorem needs closed intervals.""",
 r"""二分法は区間を使って \(\sqrt m\) を探します。\(r^2\le m<(r+1)^2\) となる \([r,r+1]\) から始め、中点 \(c\) を調べて、\(a^2\le m<b^2\) を保つほうの半分 \([a,c]\) または \([c,b]\) を残します。どの区間も前の区間の中にあり、長さは半分です。

試す：再生すると一段ずつ拡大します。

\(\mathbb R\) では、区間の入れ子の性質により、このような有界閉区間の列は必ず共通点をもち、長さが \(0\) に近づくのでその点はちょうど一つ、\(\sqrt m\) です。その証明は完備性の言い換えです。左端は増加し、どの右端によっても上から抑えられるので、その上限はすべての区間に入ります。\(\mathbb Q\) に切り替えると、端点がすべて有理数の同じ区間の共通部分は空になります。区間が迫っていくただ一つの点が欠けているからです。

右の図は同じ事実のもう一つの顔です。左端 \(c_k\) はコーシー列をなし、ある段階 \(N(\varepsilon)\) から先はすべて互いに \(\varepsilon\) 以内にあります。\(\mathbb R\) ではコーシー列はすべて収束しますが、\(\mathbb Q\) ではこの列は収束しません。

小数の区間や、\(e\) に迫る区間 \(\bigl[(1+\tfrac1n)^n,(1+\tfrac1n)^{n+1}\bigr]\) も同じようにふるまいます。開区間 \((0,2^{-k})\) は注意のための例です。入れ子になっていて縮んで消えていきますが、共通部分は \(\mathbb R\) でも空なので、定理には閉区間が必要です。""",
 [('Nested intervals','区間の入れ子',r"\begin{aligned}&I_0\supset I_1\supset\cdots,\ \ I_k=[a_k,b_k]\\&\ b_k-a_k\to0\\&\quad\Rightarrow\ \bigcap_kI_k=\{\sup_ka_k\}\ \text{in }\mathbb R\end{aligned}"),
  ('Cauchy sequence','コーシー列',r"\begin{aligned}(c_k)\ \text{Cauchy}&\iff\forall\varepsilon>0\ \exists N\\&\qquad\forall j,k\ge N:\ |c_j-c_k|\le\varepsilon\end{aligned}")],
 r'Bisection for \(\sqrt2\) from \([1,2]\) gives \([1,1.5]\), \([1.25,1.5]\), \([1.375,1.5]\), \([1.375,1.4375]\), and after \(10\) steps \(I_{10}=[\tfrac{1448}{1024},\tfrac{1449}{1024}]=[1.4140625,\ 1.4150391]\), whose left end is \(0.000151\) below \(\sqrt2\). The left ends are within \(\varepsilon=10^{-3}\) of each other from \(N=7\) on, and within \(10^{-6}\) from \(N=19\). For \(e\) the first intervals are \([2,4]\), \([2.25,3.375]\) and \([2.4414,3.0518]\).',
 r'\([1,2]\) から始める \(\sqrt2\) の二分法では \([1,1.5]\)、\([1.25,1.5]\)、\([1.375,1.5]\)、\([1.375,1.4375]\) となり、10 段階後は \(I_{10}=[\tfrac{1448}{1024},\tfrac{1449}{1024}]=[1.4140625,\ 1.4150391]\) で、左端は \(\sqrt2\) より \(0.000151\) 小さい値です。左端どうしは \(N=7\) から先で互いに \(\varepsilon=10^{-3}\) 以内、\(N=19\) から先で \(10^{-6}\) 以内にあります。\(e\) の最初の区間は \([2,4]\)、\([2.25,3.375]\)、\([2.4414,3.0518]\) です。',
 r'The endpoints are exact: bisection keeps them as integers over \(2^k\), the decimal intervals come from an exact integer square root, and distances to the limit are computed to about \(60\) digits, so the magnified picture is faithful even at step \(30\). The left figure magnifies automatically so that the last few intervals are visible; its horizontal axis is \(x\) minus the limit, in the units shown. When \(m\) is a perfect square the common point is rational and the intervals meet in \(\mathbb Q\) too.',
 r'端点は正確です。二分法では \(2^k\) を分母とする整数として保ち、小数の区間は正確な整数平方根から求め、極限までの距離は約 \(60\) 桁で計算しているので、段階 \(30\) で拡大しても図は正確です。左の図は最後のいくつかの区間が見えるように自動で拡大し、横軸は \(x\) から極限を引いた値を、示した単位で表しています。\(m\) が平方数のときは共通点が有理数なので、\(\mathbb Q\) でも区間は共通点をもちます。',
 r'Why do nested closed bounded intervals in \(\mathbb R\) always have a common point?',r'\(\mathbb R\) の有界閉区間の入れ子が必ず共通点をもつのはなぜですか？',
 r'The left ends \(a_k\) form a set bounded above by every right end \(b_j\), so by completeness \(s=\sup_ka_k\) exists. Then \(a_k\le s\) for every \(k\), and \(s\le b_j\) for every \(j\) because each \(b_j\) is an upper bound. So \(s\in[a_k,b_k]\) for all \(k\).',
 r'左端 \(a_k\) の集合はどの右端 \(b_j\) によっても上から抑えられるので、完備性により \(s=\sup_ka_k\) が存在します。すると、すべての \(k\) で \(a_k\le s\) であり、各 \(b_j\) は上界なので、すべての \(j\) で \(s\le b_j\) です。したがって、すべての \(k\) で \(s\in[a_k,b_k]\) です。',
 [c('fam','Intervals','区間',0,3,1,0,[[r'Bisection for \(\sqrt m\)',r'\(\sqrt m\) の二分法'],[r'Decimals of \(\sqrt m\)',r'\(\sqrt m\) の小数'],[r'Intervals for \(e\)',r'\(e\) の区間'],[r'Open \((0,2^{-k})\)',r'開区間 \((0,2^{-k})\)']]),p('m',r'\(m\) in \(\sqrt m\)',r'\(\sqrt m\) の \(m\)',2,12,1,2),p('K',r'Steps \(K\)',r'段階 \(K\)',1,30,1,12),c('field','Number system','数の体系',0,1,1,0,[[r'\(\mathbb R\)',r'\(\mathbb R\)'],[r'\(\mathbb Q\)',r'\(\mathbb Q\)']]),p('j',r'Tolerance \(\varepsilon=10^{-j}\), \(j\)',r'許容誤差 \(\varepsilon=10^{-j}\) の \(j\)',1,8,0.5,3)])])
