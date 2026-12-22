# Addition by hand: computational complexity (exec'd by build.py). Lab 2 is 3D.
add_expansion('computational-complexity','Computational complexity: easy, hard, and in between','計算量理論：易しい・難しい・その間',r"""Computability asks whether a problem can be solved at all. Complexity asks what it costs: how the number of steps grows with the size of the input. That growth splits problems into families.

Some, like sorting or shortest paths, take a polynomial number of steps and stay solvable as inputs grow. Others, as far as anyone knows, need time that grows exponentially, so that a computer the size of the universe running since the Big Bang would still not finish a modest instance.

Between them sits a huge class, NP, of problems whose solutions may be hard to find but are easy to check once found: a coloring of a map, a satisfying assignment of a logical formula, a schedule. Whether finding is genuinely harder than checking, the question P versus NP, has been open since 1971.

These experiments measure growth against a real time budget, watch a real search algorithm struggle exactly where random formulas change from solvable to unsolvable, and turn a graph coloring into a logical formula to see what a certificate and a reduction are.""",r"""計算可能性の理論は、問題がそもそも解けるかどうかを問います。計算量理論が問うのはその代価、つまり入力が大きくなるにつれて手順の数がどう増えるかです。この増え方によって、問題はいくつかの族に分かれます。

並べ替えや最短経路のような問題は多項式回の手順で済み、入力が大きくなっても解けるままです。別の問題は、知られている限り指数的に増える時間を必要とし、宇宙ほどの大きさの計算機がビッグバンから動き続けても、ほどほどの大きさの例すら終わりません。

その間に NP という巨大なクラスがあります。解を見つけるのは難しいかもしれないけれど、見つかった解を確かめるのは易しい問題の集まりです。地図の塗り分け、論理式を充足する割り当て、時間割などがそうです。見つけることが確かめることより本当に難しいのかどうか、つまり P 対 NP の問題は、1971 年以来未解決のままです。

ここでは、現実の時間の予算に対して増え方を測り、ランダムな論理式が解けるものから解けないものへ変わるちょうどその場所で本物の探索アルゴリズムが苦しむ様子を観察し、グラフの彩色を論理式に翻訳して、証明書と帰着とは何かを確かめます。""",'foundations','Logic and computability (Turing machines), graphs, and logarithms','論理と計算可能性（チューリング機械）、グラフ、対数','S. Arora and B. Barak · Computational Complexity: A Modern Approach, Cambridge University Press (2009)','https://theory.cs.princeton.edu/complexity/',[
L('growth-race','1. Growth rates against a time budget','1. 時間の予算に対する増え方の競争',
 r"""Count the elementary steps an algorithm takes as a function of the input size \(n\). Constant factors matter in practice, but what decides whether a problem stays solvable as inputs grow is the shape of the growth.

Try: Raise the time budget, then choose a faster machine, and compare how far each kind of growth can reach.

Fix a budget \(B\) of operations, say \(10^9\) per second for a given time, and ask for the largest input that fits. For \(n^d\) the answer is \(B^{1/d}\); for \(2^n\) it is \(\log_2 B\).

The difference shows when the machine gets faster: multiplying \(B\) by \(k\) multiplies the reach of a polynomial algorithm by \(k^{1/d}\), but only adds \(\log_2 k\) to the reach of an exponential one. That robustness is why the class \(\mathrm{P}\) of problems solvable in polynomial time is taken as the formal meaning of “efficiently solvable”, independent of the machine.""",
 r"""アルゴリズムが行う基本的な手順の数を、入力の大きさ \(n\) の関数として数えます。実際には定数倍も大切ですが、入力が大きくなっても問題が解けるままかどうかを決めるのは増え方の形です。

試す：時間の予算を増やし、次に計算機を速くして、それぞれの増え方でどこまで届くかを比べてください。

演算回数の予算 \(B\)、たとえば毎秒 \(10^9\) 回をある時間だけ、を決めて、収まる最大の入力を求めます。\(n^d\) なら答えは \(B^{1/d}\)、\(2^n\) なら \(\log_2 B\) です。

違いは計算機が速くなったときに表れます。\(B\) を \(k\) 倍すると、多項式時間のアルゴリズムの届く範囲は \(k^{1/d}\) 倍になりますが、指数時間のアルゴリズムの範囲には \(\log_2 k\) が足されるだけです。この頑健さがあるので、多項式時間で解ける問題のクラス \(\mathrm{P}\) が、計算機によらない「効率よく解ける」の正式な意味とされています。""",
 [('Largest input, polynomial','最大の入力：多項式',r"n^d\le B\iff n\le B^{1/d}"),
  ('Largest input, exponential','最大の入力：指数',r"2^n\le B\iff n\le\log_2 B"),
  ('With a faster machine','計算機が速くなると',r"\begin{aligned}n_{\max}(kB)={}&k^{1/d}\,n_{\max}(B)\\&\text{ vs. }\ n_{\max}(B)+\log_2 k\end{aligned}"),
  ('Growth of a factorial','階乗の増え方',r"\log n!=n\log n-n+O(\log n)")],
 r'At \(10^9\) operations per second for one second, an \(n^2\) algorithm handles \(n=31{,}622\), a \(2^n\) algorithm \(n=29\) and an \(n!\) algorithm \(n=12\). For a whole day the numbers are 9,295,160, 46 and 16. For the age of the universe, \(4.4\times10^{17}\) s, they are \(2.1\times10^{13}\), 88 and 26. A machine 1000 times faster lets the \(n^2\) algorithm go about 31.6 times further and the \(2^n\) algorithm 10 further.',
 r'毎秒 \(10^9\) 回で 1 秒間なら、\(n^2\) のアルゴリズムは \(n=31{,}622\)、\(2^n\) のアルゴリズムは \(n=29\)、\(n!\) のアルゴリズムは \(n=12\) まで扱えます。丸一日なら 9,295,160、46、16 です。宇宙の年齢 \(4.4\times10^{17}\) 秒なら \(2.1\times10^{13}\)、88、26 です。1000 倍速い計算機では、\(n^2\) のアルゴリズムは約 31.6 倍先まで、\(2^n\) のアルゴリズムは 10 先まで進めます。',
 r'Running times here are exact operation counts with constant 1, and \(10^9\) per second is only a round figure. Polynomial does not always mean practical (\(n^{100}\) is not), and some exponential-time methods are fast on the inputs people actually meet; the simplex method is the classic example. The theory is about worst cases as inputs grow.',
 r'ここでの実行時間は定数を 1 とした正確な演算回数で、毎秒 \(10^9\) 回は大まかな目安にすぎません。多項式時間がいつも実用的とは限らず（\(n^{100}\) は実用的ではありません）、指数時間の方法でも実際に出会う入力では速いものがあります。単体法がその代表例です。この理論が扱うのは、入力が大きくなるときの最悪の場合です。',
 'Why does a faster computer help a polynomial algorithm much more than an exponential one?','速い計算機が、指数時間のアルゴリズムより多項式時間のアルゴリズムをはるかに助けるのはなぜですか？',
 r'If the budget grows by a factor \(k\), the largest \(n\) with \(n^d\le B\) grows by the factor \(k^{1/d}\), while the largest \(n\) with \(2^n\le B\) grows only by \(\log_2 k\). A thousandfold speed-up adds about 10 to the size an exponential algorithm can handle.',
 r'予算が \(k\) 倍になると、\(n^d\le B\) を満たす最大の \(n\) は \(k^{1/d}\) 倍になりますが、\(2^n\le B\) を満たす最大の \(n\) は \(\log_2 k\) だけしか増えません。1000 倍の高速化でも、指数時間のアルゴリズムが扱える大きさは約 10 増えるだけです。',
 [p('t',r'Time budget: \(\log_{10}\) seconds',r'時間の予算：\(\log_{10}\) 秒',0,17.64,0.01,0),p('r',r'Machine: \(\log_{10}\) operations per second',r'計算機：毎秒の演算回数の \(\log_{10}\)',3,15,1,9),p('k',r'Faster machine: \(\log_{10}\) of the speed-up',r'速い計算機：高速化の倍率の \(\log_{10}\)',0,6,1,3)]),
L('sat-threshold','2. Random 3-SAT: the phase transition where problems are hardest','2. ランダム 3-SAT：問題が最も難しくなる相転移',
 r"""A 3-SAT formula is an AND of clauses, each an OR of three literals such as \(x_2\lor\lnot x_5\lor x_7\). Deciding whether some assignment of true and false makes every clause true is NP-complete (Cook and Levin, 1971; Karp, 1972), so no polynomial algorithm is known.

Try: Move the clause ratio through 4.27, raise the number of variables, and switch the height between the fraction satisfiable and the search cost.

Make formulas at random with \(n\) variables and \(m=\alpha n\) clauses. With few clauses almost every formula is satisfiable; with many, almost none is. Experiments around 1992 found the change is sharp, near \(\alpha\approx4.27\), and that it is exactly there that search algorithms take longest.

This experiment runs a real DPLL solver, unit propagation plus backtracking, on thousands of seeded random formulas in your browser and plots both the fraction satisfiable and the median search effort over the plane of \(\alpha\) and \(n\).""",
 r"""3-SAT の論理式は、\(x_2\lor\lnot x_5\lor x_7\) のような三つのリテラルの OR でできた節を AND でつないだものです。すべての節を真にする真偽の割り当てがあるかどうかを判定する問題は NP 完全です（クックとレヴィン、1971 年、カープ、1972 年）。したがって多項式時間のアルゴリズムは知られていません。

試す：節の比を 4.27 の前後で動かし、変数の個数を増やしてください。高さの表示を、充足可能な割合と探索の手間とで切り替えてください。

変数 \(n\) 個、節 \(m=\alpha n\) 個の論理式をランダムに作ります。節が少なければほとんどの論理式は充足可能で、多ければほとんどが充足不能です。1992 年ごろの実験で、この変化は \(\alpha\approx4.27\) のあたりで急に起こり、探索アルゴリズムが最も時間を要するのがまさにそこであることが分かりました。

この実験では、本物の DPLL ソルバー（単位伝播とバックトラック）で、種を固定した何千ものランダムな論理式をブラウザの中で解き、充足可能な割合と探索の手間の中央値を \(\alpha\) と \(n\) の平面の上に描きます。""",
 [('Sharp threshold','急な変わり目',r"\Pr[\text{sat}]\xrightarrow[n\to\infty]{}\begin{cases}1,&\alpha<\alpha_c\\0,&\alpha>\alpha_c\end{cases}"),
  ('Expected solutions','解の個数の期待値',r"\begin{aligned}&\mathbb E[\#\text{solutions}]=2^n\bigl(\tfrac78\bigr)^{\alpha n}\to0\\&\quad\text{ for }\ \alpha>\frac{\ln2}{\ln(8/7)}\approx5.19\end{aligned}"),
  ('Where the threshold lies','変わり目の位置',r"\begin{aligned}&3.52\le\alpha_c\le4.49\\&\alpha_c\approx4.267\end{aligned}")],
 r'At \(n=40\) the satisfiable fraction falls from 0.98 at \(\alpha=3.8\) to 0.10 at \(\alpha=5\). The median search takes 24 nodes at \(\alpha=2\), 91 at \(\alpha=4.2\) and 33 at \(\alpha=7\); at \(n=50\) the peak is 157. Exhaustive search would face \(2^{40}\approx1.1\times10^{12}\) assignments. The first-moment bound: at \(n=20\), \(\alpha=6\) the expected number of solutions is \(2^{20}(7/8)^{120}=0.115\), so at most 11.5% of such formulas are satisfiable.',
 r'\(n=40\) では、充足可能な割合は \(\alpha=3.8\) の 0.98 から \(\alpha=5\) の 0.10 まで落ちます。探索の中央値は \(\alpha=2\) で 24 ノード、\(\alpha=4.2\) で 91 ノード、\(\alpha=7\) で 33 ノードです。\(n=50\) では山の高さは 157 です。総当たりなら \(2^{40}\approx1.1\times10^{12}\) 通りの割り当てを調べることになります。一次モーメントの評価：\(n=20\)、\(\alpha=6\) では解の個数の期待値は \(2^{20}(7/8)^{120}=0.115\) なので、そのような論理式のうち充足可能なのは多くても 11.5% です。',
 r'The value 4.267 is not a theorem: it comes from the cavity method of statistical physics (Mézard, Parisi and Zecchina, 2002; Mertens, Mézard and Zecchina, 2006) and agrees with experiments. Friedgut proved in 1999 that the transition is sharp, but for 3-SAT its location is only known to lie between about 3.52 and 4.49. At sizes a browser can sweep, the 50% point still sits above 4.267 and drifts down as \(n\) grows. Search cost depends on the solver; the peak at the threshold is what is robust. Hard random formulas say nothing about P versus NP, which is open.',
 r"4.267 という値は定理ではありません。統計物理のキャビティ法（メザール、パリージ、ゼッキーナ、2002 年、メルテンス、メザール、ゼッキーナ、2006 年）から得られた値で、実験と一致しています。フリードグートは 1999 年に転移が急であることを証明しましたが、3-SAT についてその位置が分かっているのは、およそ 3.52 から 4.49 の間ということだけです。ブラウザで調べられる大きさでは、50% の点はまだ 4.267 より上にあり、\(n\) が大きくなるにつれて下がっていきます。探索のコストはソルバーによって変わりますが、しきい値に山があることは変わりません。ランダムな難しい論理式は、未解決の P 対 NP の問題について何も教えてくれません。",
 'Why are random 3-SAT formulas hardest near the threshold?','ランダム 3-SAT の論理式がしきい値の近くで最も難しくなるのはなぜですか？',
 r'Far below the threshold there are so many solutions that a search finds one almost at once; far above it the clauses contradict each other so quickly that short branches all fail. Near the threshold a formula is barely satisfiable or barely not, and the search must explore many long branches before it finds the one solution or exhausts them all.',
 r'しきい値よりずっと下では解がたくさんあるので、探索はほとんどすぐに解を見つけます。ずっと上では節がすぐに互いに矛盾するので、短い枝がすべて失敗します。しきい値の近くでは論理式はぎりぎり充足可能か、ぎりぎり充足不能なので、探索は唯一の解を見つけるか、すべてを調べ尽くすまでに、長い枝をたくさん調べなければなりません。',
 [p('a',r'Clause ratio \(\alpha=m/n\)',r'節の比 \(\alpha=m/n\)',2,7,0.2,4.2),p('n',r'Variables \(n\)',r'変数の個数 \(n\)',10,50,5,40),c('h','Height','高さ',0,1,1,0,[['fraction satisfiable','充足可能な割合'],['search cost','探索コスト']])]),
L('colouring-certificate','3. Certificates and reductions: 3-coloring as SAT','3. 証明書と帰着：SAT としての 3 彩色',
 r"""A problem is in \(\mathrm{NP}\) when every “yes” instance has a certificate that can be checked in polynomial time. For 3-coloring a graph the certificate is the coloring itself: check each of the \(m\) edges. Finding one is another matter; blind search has \(3^n\) candidates.

Try: Check a given coloring edge by edge, then search for one yourself, and compare the graphs.

A reduction translates one problem into another in polynomial time. Here a graph becomes a SAT formula with a variable \(x_{v,c}\) for “vertex \(v\) gets color \(c\)”: each vertex gets at least one color and at most one, and the two ends of an edge never share one. The formula is satisfiable exactly when the graph is 3-colorable, so a fast SAT algorithm would color graphs fast. Cook and Levin showed every NP problem reduces to SAT, and SAT reduces back to 3-coloring, as Lovász and Stockmeyer showed in 1973, a year after Karp's list of such problems: they are equally hard, NP-complete.""",
 r"""すべての「はい」の例が多項式時間で確かめられる証明書をもつとき、その問題は \(\mathrm{NP}\) に属します。グラフの 3 彩色では、証明書は彩色そのものです。\(m\) 本の辺を一本ずつ確かめれば済みます。見つけるのは別の話で、やみくもに探せば候補は \(3^n\) 通りあります。

試す：与えられた彩色を辺ごとに確かめ、次に自分で彩色を探して、グラフどうしを比べてください。

帰着とは、ある問題を多項式時間で別の問題に翻訳することです。ここではグラフを、「頂点 \(v\) の色は \(c\)」を表す変数 \(x_{v,c}\) をもつ SAT の論理式に翻訳します。各頂点は少なくとも一色、高々一色をもち、辺の両端は同じ色を共有しません。論理式が充足可能であるのはグラフが 3 彩色可能なときに限るので、SAT の速いアルゴリズムがあればグラフも速く彩色できます。クックとレヴィンはすべての NP の問題が SAT に帰着することを示し、カープの一覧の翌年 1973 年に、ロヴァースとストックマイヤーが SAT は逆に 3 彩色に帰着することを示しました。両者は同じだけ難しい、NP 完全な問題です。""",
 [('Membership in NP','NP に属する条件',r"\begin{aligned}&L\in\mathrm{NP}\iff\exists\,V\in\mathrm{P},\ p\ \text{polynomial}:\\&\quad\ x\in L\Leftrightarrow\exists y,\ |y|\le p(|x|),\\&\quad\ V(x,y)=1\end{aligned}"),
  ('3-coloring as a formula','論理式にした 3 彩色',r"\begin{aligned}&\bigwedge_v(x_{v1}\lor x_{v2}\lor x_{v3})\\&\wedge\bigwedge_{v,\,i<j}(\lnot x_{vi}\lor\lnot x_{vj})\\&\wedge\bigwedge_{uv\in E,\,c}(\lnot x_{uc}\lor\lnot x_{vc})\end{aligned}")],
 r'The Petersen graph has 10 vertices and 15 edges, so its formula has 30 variables and \(4\cdot10+3\cdot15=85\) clauses; 120 of its \(3^{10}=59{,}049\) colorings are proper, and checking any one takes 15 comparisons. The Grötzsch graph has 11 vertices, 20 edges and no triangle, yet it cannot be 3-colored: backtracking tries 1,848 colors before it can say so.',
 r'ピーターセングラフは頂点 10 個、辺 15 本なので、その論理式は変数 30 個、節 \(4\cdot10+3\cdot15=85\) 個です。\(3^{10}=59{,}049\) 通りの彩色のうち 120 通りが正しく、どれか一つを確かめるには 15 回の比較で済みます。グレッチュグラフは頂点 11 個、辺 20 本で三角形をもちませんが、3 彩色できません。バックトラック探索はそう結論するまでに 1,848 回色を試します。',
 r'Whether P equals NP is open; it is one of the Clay Millennium Problems. Certificates are asymmetric: a coloring proves “yes” quickly, but no short proof of “no” is known for general graphs, and finding one for every graph would show \(\mathrm{NP}=\mathrm{coNP}\). Two colors are easy: a graph is 2-colorable exactly when it has no odd cycle, which breadth-first search checks in linear time. The number of colors the search tries depends on the order of the vertices.',
 r'P と NP が等しいかどうかは未解決で、クレイ研究所のミレニアム問題の一つです。証明書は非対称です。彩色は「はい」をすぐに証明しますが、一般のグラフで「いいえ」を短く証明する方法は知られておらず、すべてのグラフについてそれが見つかれば \(\mathrm{NP}=\mathrm{coNP}\) が示されることになります。2 色なら易しく、グラフが 2 彩色可能であるのは奇数長の閉路をもたないときに限り、幅優先探索で線形時間で確かめられます。探索が試す色の数は頂点の順序によって変わります。',
 'Why is a proper coloring called a certificate?','正しい彩色が証明書と呼ばれるのはなぜですか？',
 r'Because anyone can check it in polynomial time, comparing the colors at the two ends of each of the \(m\) edges, without redoing the search that found it. That is the defining property of NP: solutions may be hard to find but are easy to verify.',
 r'見つけるための探索をやり直さなくても、\(m\) 本の辺のそれぞれで両端の色を比べるだけで、誰でも多項式時間で確かめられるからです。これが NP を定める性質です。解を見つけるのは難しいかもしれませんが、確かめるのは易しいのです。',
 [c('g','Graph','グラフ',0,3,1,1,[['wheel','車輪'],['Petersen','ピーターセン'],['Grötzsch','グレッチュ'],['dodecahedron','正十二面体']]),c('mode','Mode','モード',0,1,1,0,[['check a coloring','彩色を確かめる'],['search for one','探索する']])])])
