# Addition by hand: algorithms (exec'd by build.py).
add_expansion('algorithms','Algorithms: recurrences, divide and conquer and dynamic programming','アルゴリズム：漸化式、分割統治法、動的計画法',r"An algorithm is a finite recipe whose cost can be counted, and three ideas, splitting a problem into smaller copies of itself, tabulating subproblems that overlap and letting chance choose, explain the running times of most of the algorithms in daily use.",r"アルゴリズムとは費用を数えられる有限の手順のことで、問題を自分自身の小さな写しに分けること、重なり合う部分問題を表にすること、偶然に選ばせることという三つの考え方が、日常で使われるアルゴリズムの実行時間のほとんどを説明します。",'foundations',r"Proof by induction, sums of geometric series, logarithms, big-O and \(\Theta\) notation, and expectation with its linearity",r"数学的帰納法、等比級数の和、対数、O 記法と \(\Theta\) 記法、期待値とその線形性",'E. Demaine, J. Ku, J. Solomon · Introduction to Algorithms (MIT OpenCourseWare 6.006, Spring 2020)','https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',[
L('algo-master','1. The master theorem as a recursion tree','1. 再帰木で見るマスター定理',
 r"""Divide and conquer solves a problem of size \(n\) by splitting it into \(a\) smaller problems of size \(n/b\), solving each recursively, and combining the answers in time proportional to \(n^d\). Its running time therefore satisfies the recurrence \(T(n)=aT(n/b)+n^d\).

Try: Press Play to grow the tree row by row, and choose Custom to set \(a\), \(b\) and \(d\) yourself.

Merge sort halves a list, sorts both halves and merges them in linear time: \(a=2\), \(b=2\), \(d=1\). Karatsuba noticed in 1960 that two \(n\)-digit numbers can be multiplied with three half-size products instead of four, because the cross terms are \(x_1y_0+x_0y_1=\) \((x_1+x_0)(y_1+y_0)-x_1y_1-x_0y_0\): \(a=3\), \(b=2\), \(d=1\). Strassen (1969) multiplied \(2\times2\) block matrices with seven block products instead of eight: \(a=7\), \(b=2\), \(d=2\).

Unrolling the recurrence draws a tree. Row \(j\) has \(a^j\) subproblems of size \(n/b^j\), each costing \((n/b^j)^d\), so the row costs \(n^d(a/b^d)^j\): the rows form a geometric series with ratio \(r=a/b^d\), and the tree has \(\log_b n+1\) rows. Everything follows from which end of the series is largest.

If \(r<1\), equivalently \(d>\log_b a\), the root dominates and \(T(n)=\Theta(n^d)\). If \(r=1\), every row costs \(n^d\) and \(T(n)=\Theta(n^d\log n)\). If \(r>1\), the leaves dominate, and since there are \(a^{\log_b n}=n^{\log_b a}\) of them, \(T(n)=\Theta(n^{\log_b a})\). This is the master theorem. The critical exponent \(\log_b a\) measures how fast the subproblems multiply against how fast they shrink. Karatsuba's three products give \(n^{\log_2 3}\approx n^{1.585}\) instead of the schoolbook \(n^2\), and Strassen's seven give \(n^{\log_2 7}\approx n^{2.807}\) instead of \(n^3\). Saving one subproblem changes the exponent, while a faster combine step changes nothing once the leaves dominate.""",
 r"""分割統治法は、大きさ \(n\) の問題を大きさ \(n/b\) の小さな問題 \(a\) 個に分け、それぞれを再帰的に解き、答えを \(n^d\) に比例する時間で組み合わせて解きます。そのため実行時間は漸化式 \(T(n)=aT(n/b)+n^d\) を満たします。

試す：再生を押すと木が一段ずつ育ちます。「カスタム」を選ぶと \(a\)、\(b\)、\(d\) を自分で決められます。

マージソートはリストを半分に分け、両方を整列し、線形時間で併合します。\(a=2\)、\(b=2\)、\(d=1\) です。カラツバは 1960 年に、交差項が \(x_1y_0+x_0y_1=\) \((x_1+x_0)(y_1+y_0)-x_1y_1-x_0y_0\) となるので、\(n\) 桁の二つの数は半分の大きさの積四つではなく三つで掛けられることに気づきました。\(a=3\)、\(b=2\)、\(d=1\) です。シュトラッセン（1969 年）は \(2\times2\) のブロック行列を、ブロックの積八つではなく七つで掛けました。\(a=7\)、\(b=2\)、\(d=2\) です。

漸化式を展開すると木が描けます。\(j\) 段目には大きさ \(n/b^j\) の部分問題が \(a^j\) 個あり、それぞれ \((n/b^j)^d\) かかるので、段の費用は \(n^d(a/b^d)^j\) です。段の費用は比 \(r=a/b^d\) の等比数列をなし、木には \(\log_b n+1\) 段あります。すべては級数のどちらの端が最大かで決まります。

\(r<1\)、つまり \(d>\log_b a\) なら根が支配的で \(T(n)=\Theta(n^d)\) です。\(r=1\) ならどの段も \(n^d\) で \(T(n)=\Theta(n^d\log n)\) です。\(r>1\) なら葉が支配的で、葉は \(a^{\log_b n}=n^{\log_b a}\) 個あるので \(T(n)=\Theta(n^{\log_b a})\) です。これがマスター定理です。臨界指数 \(\log_b a\) は、部分問題が増える速さと縮む速さの釣り合いを測ります。カラツバの三つの積は筆算の \(n^2\) の代わりに \(n^{\log_2 3}\approx n^{1.585}\) を与え、シュトラッセンの七つの積は \(n^3\) の代わりに \(n^{\log_2 7}\approx n^{2.807}\) を与えます。部分問題を一つ減らすと指数が変わりますが、葉が支配的なら組み合わせの段階を速くしても何も変わりません。""",
 [('Recurrence','漸化式',r"T(n)=a\,T(n/b)+n^d"),
  ('Cost of row j','j 段目の費用',r"\begin{aligned}a^j\Big(\frac{n}{b^j}\Big)^{d}&=n^d\,r^j\\r&=\frac{a}{b^d}\end{aligned}"),
  ('Master theorem','マスター定理',r"T(n)=\begin{cases}\Theta(n^d)&d>\log_b a\\ \Theta(n^d\log n)&d=\log_b a\\ \Theta(n^{\log_b a})&d<\log_b a\end{cases}")],
 r"Karatsuba has \(a=3\), \(b=2\), \(d=1\), so \(r=3/2>1\) and the leaves dominate: \(T(n)=\Theta(n^{\log_2 3})=\Theta(n^{1.585})\). With \(T(1)=1\) the sum is exact, \(T(2^k)=3^{k+1}-2^{k+1}\), so at \(n=64\) it is \(2187-128=2059\), about half the \(4096\) digit products of the schoolbook method. Merge sort at \(n=64\) gives \(T=7\cdot64=448\): seven rows of \(64\) each.",
 r"カラツバ法は \(a=3\)、\(b=2\)、\(d=1\) なので \(r=3/2>1\) で、葉が支配的です。\(T(n)=\Theta(n^{\log_2 3})=\Theta(n^{1.585})\) です。\(T(1)=1\) とすると和は厳密に \(T(2^k)=3^{k+1}-2^{k+1}\) となり、\(n=64\) では \(2187-128=2059\) で、筆算の桁の積 \(4096\) 回のおよそ半分です。マージソートは \(n=64\) で \(T=7\cdot64=448\) で、\(64\) ずつの段が七つあります。",
 r"The theorem needs subproblems of equal size and a combine cost that is a power of \(n\); recurrences such as \(T(n)=T(n/3)+T(2n/3)+n\) need the Akra–Bazzi method. Here \(n\) is an exact power of \(b\) and \(T(1)=1\); floors and ceilings change only constants. \(\Theta\) hides constants that matter in practice: Strassen's method pays off only for large matrices.",
 r"この定理は、部分問題の大きさがそろっていて、組み合わせの費用が \(n\) のべき乗であることを必要とします。\(T(n)=T(n/3)+T(2n/3)+n\) のような漸化式にはアクラ・バッツィの方法が要ります。ここでは \(n\) は \(b\) のべき乗ちょうどで \(T(1)=1\) とします。切り捨てや切り上げは定数を変えるだけです。\(\Theta\) は実際には重要な定数を隠しています。シュトラッセンの方法が得になるのは大きな行列だけです。",
 'Why does replacing four half-size products by three change the exponent of multiplication?','半分の大きさの積四つを三つに置き換えると、掛け算の指数が変わるのはなぜですか？',
 r"With four products \(\log_2 4=2>1\), so the leaves dominate, and there are \(a^{\log_2 n}=n^{\log_2 a}\) of them. Lowering \(a\) from 4 to 3 lowers the exponent from \(2\) to \(\log_2 3\approx1.585\). The extra additions only cost \(O(n)\) per node and live in the rows near the root, which carry a vanishing share of the total.",
 r"積が四つなら \(\log_2 4=2>1\) で葉が支配的で、葉は \(a^{\log_2 n}=n^{\log_2 a}\) 個あります。\(a\) を 4 から 3 に下げると指数は \(2\) から \(\log_2 3\approx1.585\) に下がります。増えた足し算は各節点で \(O(n)\) しかかからず、根に近い段にあって、全体に占める割合は 0 に近づきます。",
 [c('rec','Recurrence','漸化式',0,4,1,0,[['Merge sort','マージソート'],['Karatsuba','カラツバ法'],['Strassen','シュトラッセン法'],['Binary search','二分探索'],['Custom','カスタム']]),p('a',r'Subproblems \(a\)',r'部分問題の数 \(a\)',1,8,1,4),p('b',r'Shrink factor \(b\)',r'縮小率 \(b\)',2,4,1,2),p('d',r'Combine exponent \(d\)',r'組み合わせの指数 \(d\)',0,3,0.5,1),p('k',r'Depth \(k\), \(n=b^k\)',r'深さ \(k\)、\(n=b^k\)',1,12,1,6)]),
L('algo-dp','2. Dynamic programming: edit distance and knapsack tables','2. 動的計画法：編集距離とナップサックの表',
 r"""Dynamic programming applies when a problem breaks into subproblems that overlap: the same smaller question is asked again and again by different branches of a naive recursion, which therefore takes exponential time. Instead of recomputing, store each answer in a table, fill the table in an order in which every entry's ingredients are already there, and read the answer from the last cell. Bellman named the method in the 1950s. Its correctness rests on optimal substructure: an optimal solution is assembled from optimal solutions of its parts.

Try: Drag the gold cursor to see which cells an entry reads, and press Play to watch the table fill.

The edit distance between two strings is the fewest insertions, deletions and substitutions that turn one into the other (Levenshtein, 1965). Let \(D_{i,j}\) be the distance between the first \(i\) letters of \(s\) and the first \(j\) letters of \(t\). The last step of an optimal edit either deletes \(s_i\), inserts \(t_j\), or aligns \(s_i\) with \(t_j\), at cost \(0\) if they agree and the substitution cost \(c\) otherwise, so \(D_{i,j}\) is the minimum of three neighboring cells plus the cost of that step.

For strings of lengths \(m\) and \(n\) the table has \((m+1)(n+1)\) cells, each filled in constant time, against the exponentially many alignments a search would try. Walking back from the corner through cells that achieved the minimum, the traceback, recovers an optimal alignment. Spell checkers, the diff utility and DNA sequence alignment (Needleman and Wunsch, Smith and Waterman) all run this recurrence with different costs.

The 0/1 knapsack chooses items of weight \(w_i\) and value \(v_i\) to maximize the total value within a capacity \(W\). Let \(K_{i,w}\) be the best value from the first \(i\) items within capacity \(w\): either item \(i\) is left out, giving \(K_{i-1,w}\), or it is taken, giving \(K_{i-1,w-w_i}+v_i\). The table has \(n+1\) rows and \(W+1\) columns. Choosing greedily by value per unit of weight can fail, because a good item may leave an awkward gap.""",
 r"""動的計画法は、問題が重なり合う部分問題に分かれるときに使えます。素朴な再帰では同じ小さな問いが別々の枝から何度も問われ、そのため指数時間がかかります。計算し直す代わりに、答えを表に記録し、どの項目もその材料がすでにそろっている順に表を埋め、最後のセルから答えを読みます。この方法は 1950 年代にベルマンが名づけました。正しさは最適部分構造、つまり最適解が部分の最適解から組み立てられることに基づきます。

試す：金色のカーソルをドラッグすると、項目がどのセルを読むかがわかります。再生を押すと表が埋まっていく様子を見られます。

二つの文字列の編集距離とは、一方を他方に変える挿入、削除、置換の最少回数です（レーベンシュタイン、1965 年）。\(s\) の最初の \(i\) 文字と \(t\) の最初の \(j\) 文字の距離を \(D_{i,j}\) とします。最適な編集の最後の一手は、\(s_i\) を削除するか、\(t_j\) を挿入するか、\(s_i\) と \(t_j\) をそろえるかで、そろえる費用は一致すれば \(0\)、そうでなければ置換の費用 \(c\) です。ですから \(D_{i,j}\) は隣り合う三つのセルにその一手の費用を足したものの最小値です。

長さ \(m\) と \(n\) の文字列では表のセルは \((m+1)(n+1)\) 個で、どれも定数時間で埋まります。探索なら指数個の整列を試すことになります。最小値を与えたセルをたどって角から戻ること、つまりトレースバックで、最適な整列が一つ得られます。スペルチェッカー、diff ユーティリティ、DNA の配列アラインメント（ニードルマンとウンシュ、スミスとウォーターマン）は、どれも費用を変えてこの漸化式を計算しています。

0/1 ナップサック問題は、重さ \(w_i\)、価値 \(v_i\) の品物を選んで、容量 \(W\) 以内で価値の合計を最大にする問題です。最初の \(i\) 個の品物から容量 \(w\) 以内で得られる最大の価値を \(K_{i,w}\) とします。品物 \(i\) を入れなければ \(K_{i-1,w}\)、入れれば \(K_{i-1,w-w_i}+v_i\) です。表は \(n+1\) 行 \(W+1\) 列です。重さあたりの価値で貪欲に選ぶ方法は失敗することがあります。良い品物が半端なすき間を残すことがあるからです。""",
 [('Edit distance','編集距離',r"\begin{aligned}D_{i,j}=\min\big\{&\ {}D_{i-1,j}+1,\\&\ D_{i,j-1}+1,\\&\ D_{i-1,j-1}+c\,[s_i\ne t_j]\big\}\end{aligned}"),
  ('Knapsack','ナップサック',r"K_{i,w}=\max\big\{K_{i-1,w},\ K_{i-1,w-w_i}+v_i\big\}")],
 r"From kitten to sitting the table has \(7\times8=56\) cells and the corner holds \(3\): substitute k by s, substitute e by i, and insert g. With substitution priced at \(2\) the distance becomes \(6+7-2\cdot4=5\), because the longest common subsequence is i, t, t, n, of length \(4\). For the knapsack with capacity \(W=10\) the best value is \(14\), from items \(2,4,5\) of weights \(3+5+2=10\).",
 r"kitten から sitting への表は \(7\times8=56\) セルで、角には \(3\) が入ります。k を s に置換し、e を i に置換し、g を挿入します。置換の費用を \(2\) にすると、最長共通部分列が長さ \(4\) の i, t, t, n なので、距離は \(6+7-2\cdot4=5\) になります。容量 \(W=10\) のナップサックでは最大の価値は \(14\) で、重さ \(3+5+2=10\) の品物 \(2,4,5\) から得られます。",
 r"The knapsack table is polynomial in the capacity \(W\), not in the length of the input, which writes \(W\) with about \(\log_2 W\) bits: the problem is NP-hard and this is a pseudo-polynomial algorithm. Memory can be cut to two rows when only the value is wanted, but the traceback then needs the full table or Hirschberg's divide-and-conquer refinement.",
 r"ナップサックの表は容量 \(W\) について多項式ですが、入力の長さについてはそうではありません。入力は \(W\) をおよそ \(\log_2 W\) ビットで書くからです。この問題は NP 困難で、これは擬多項式時間のアルゴリズムです。値だけが欲しいならメモリは 2 行で足りますが、そのときトレースバックには表全体か、ハーシュバーグの分割統治による工夫が必要です。",
 'Why is choosing by value per unit of weight not optimal for the 0/1 knapsack?','0/1 ナップサック問題で、重さあたりの価値の順に選ぶ方法が最適でないのはなぜですか？',
 r"At \(W=9\) the greedy rule takes item 5 (ratio \(1.5\)) and item 4 (\(1.4\)), weight \(7\); items 2 and 3 no longer fit, so it adds item 1 and stops at value \(11\) with one unit unused. The table finds items \(2,3,5\), weight exactly \(9\), value \(12\). Items cannot be split, so the best ratio need not lead to the best packing.",
 r"\(W=9\) では、貪欲法は品物 5（比 \(1.5\)）と品物 4（\(1.4\)）を取って重さ \(7\) になり、品物 2 と 3 はもう入らないので品物 1 を足して価値 \(11\) で止まり、1 単位が余ります。表は重さちょうど \(9\)、価値 \(12\) の品物 \(2,3,5\) を見つけます。品物は分けられないので、比が最良でも詰め方が最良とは限りません。",
 [c('mode','Problem','問題',0,1,1,0,[['Edit distance','編集距離'],['Knapsack','ナップサック']]),c('pair','Word pair (edit distance)','単語の組（編集距離）',0,3,1,0,[['kitten, sitting','kitten, sitting'],['sunday, saturday','sunday, saturday'],['intention, execution','intention, execution'],['algorithm, altruistic','algorithm, altruistic']]),c('sub','Substitution cost','置換の費用',0,1,1,0,[['1 (Levenshtein)','1（レーベンシュタイン）'],['2 (no substitution)','2（置換なし）']]),p('cap',r'Knapsack capacity \(W\)',r'ナップサックの容量 \(W\)',1,14,1,10)]),
L('algo-quicksort','3. Randomized quicksort: expected comparisons against the worst case','3. 乱択クイックソート：比較回数の期待値と最悪の場合',
 r"""Quicksort (Hoare, 1959) picks a pivot, splits the other keys into those smaller and those larger by comparing each with the pivot, and sorts the two parts recursively. A partition of \(m\) keys costs \(m-1\) comparisons.

Try: Change the run number to draw a new random experiment, and try a sorted input with the first key as pivot.

If the pivot always lands near the middle, the recursion is the merge-sort tree and costs about \(n\log_2 n\) comparisons. If it is always the smallest key, the parts have sizes \(0\) and \(m-1\) and the total is \((n-1)+(n-2)+\dots+1=n(n-1)/2\). That worst case is exactly what happens when an already sorted list is split around its first key. Choosing the pivot uniformly at random removes the dependence on the input. The expected count \(C_n\) satisfies \(C_n=n-1+\frac2n\sum_{k<n}C_k\), whose solution is \(C_n=2(n+1)H_n-4n\) with \(H_n\) the harmonic number, so \(C_n\approx2n\ln n\approx1.386\,n\log_2 n\).

There is a shorter proof by linearity of expectation. Label the keys by rank \(1,\dots,n\). Keys \(i<j\) are compared at most once, and only if one of them is the pivot that first separates them, that is, the first pivot chosen from the block \(i,i+1,\dots,j\). Each of the \(j-i+1\) keys of the block is equally likely to be that first pivot, so the probability is \(2/(j-i+1)\), and summing over all pairs gives \(C_n\). Neighbors in rank are always compared and distant keys rarely, which is the triangle in the figure.

No comparison sort can beat \(\log_2 n!\approx n\log_2 n-1.44\,n\) comparisons, since it must tell \(n!\) orderings apart with yes or no answers, so randomized quicksort is within about 39 percent of optimal on average. The counts also concentrate: the standard deviation grows only like \(n\), so the relative spread shrinks as \(n\) grows.""",
 r"""クイックソート（ホーア、1959 年）は軸を一つ選び、残りのキーを軸と比べて小さいものと大きいものに分け、二つの部分を再帰的に整列します。\(m\) 個のキーの分割には \(m-1\) 回の比較がかかります。

試す：実行番号を変えると新しい無作為な実験になります。整列済みの入力で先頭のキーを軸にする場合も試してください。

軸がいつも真ん中あたりに来れば、再帰はマージソートの木になり、比較はおよそ \(n\log_2 n\) 回です。軸がいつも最小のキーなら、部分の大きさは \(0\) と \(m-1\) で、合計は \((n-1)+(n-2)+\dots+1=n(n-1)/2\) です。整列済みのリストを先頭のキーで分けると、ちょうどこの最悪の場合になります。軸を一様に無作為に選ぶと、入力への依存がなくなります。比較回数の期待値 \(C_n\) は \(C_n=n-1+\frac2n\sum_{k<n}C_k\) を満たし、その解は調和数 \(H_n\) を使って \(C_n=2(n+1)H_n-4n\) です。ですから \(C_n\approx2n\ln n\approx1.386\,n\log_2 n\) です。

期待値の線形性を使うともっと短い証明があります。キーに順位 \(1,\dots,n\) をつけます。キー \(i<j\) が比べられるのはたかだか一回で、それは二つを最初に引き離す軸がそのどちらかであるとき、つまりブロック \(i,i+1,\dots,j\) から最初に選ばれる軸がそのどちらかであるときだけです。ブロックの \(j-i+1\) 個のキーはどれも等しい確率でその最初の軸になるので、確率は \(2/(j-i+1)\) で、すべての組について足すと \(C_n\) が得られます。順位が隣り合うキーは必ず比べられ、離れたキーはまれにしか比べられません。それが図の三角形です。

比較ソートはどれも \(n!\) 通りの並びをはいかいいえの答えで区別しなければならないので、\(\log_2 n!\approx n\log_2 n-1.44\,n\) 回より少なくはできません。乱択クイックソートは平均して最適からおよそ 39 パーセント以内にあります。比較回数は集中してもいます。標準偏差は \(n\) 程度でしか増えないので、相対的なばらつきは \(n\) とともに小さくなります。""",
 [('Expected comparisons','比較回数の期待値',r"\begin{aligned}C_n&=n-1+\frac2n\sum_{k=0}^{n-1}C_k\\&=2(n+1)H_n-4n\end{aligned}"),
  ('Chance that two keys meet','二つのキーが比べられる確率',r"\Pr[\,i,j\text{ compared}\,]=\frac{2}{j-i+1}"),
  ('Growth','増え方',r"C_n\sim2n\ln n")],
 r"For \(n=10\), \(H_{10}=7381/2520\approx2.929\) and \(C_{10}=22\cdot2.929-40\approx24.44\). The pair sum agrees: distance-1 pairs contribute \(9\cdot1\), distance-2 pairs \(8\cdot\tfrac23\), and so on down to \(1\cdot\tfrac15\), totalling \(24.44\). The worst case is \(45\), and the information bound is \(\log_2 10!\approx21.79\).",
 r"\(n=10\) では \(H_{10}=7381/2520\approx2.929\) で、\(C_{10}=22\cdot2.929-40\approx24.44\) です。組の和も一致します。距離 1 の組が \(9\cdot1\)、距離 2 の組が \(8\cdot\tfrac23\)、と続いて \(1\cdot\tfrac15\) までで、合計は \(24.44\) です。最悪の場合は \(45\)、情報量の下界は \(\log_2 10!\approx21.79\) です。",
 r"The randomness is in the algorithm, not in the input: the expectation holds for every input. Keys are assumed distinct; with many equal keys a two-way partition degrades and a three-way partition is needed. Only key comparisons are counted here, not swaps or memory traffic, and library sorts switch to insertion sort on small parts and guard against bad pivots (introsort).",
 r"無作為さは入力ではなくアルゴリズムの中にあります。期待値はどんな入力についても成り立ちます。キーは相異なると仮定しています。等しいキーが多いと二分割は劣化し、三分割が必要になります。ここで数えるのはキーの比較だけで、交換やメモリの読み書きは数えません。ライブラリの整列は小さな部分では挿入ソートに切り替え、悪い軸に備えています（イントロソート）。",
 'Why are two keys never compared twice?','二つのキーが二度比べられることがないのはなぜですか？',
 r"Every comparison involves the current pivot. After the partition the pivot is in its final place and takes part in no later call, so the pair cannot meet again.",
 r"どの比較もそのときの軸を含みます。分割のあと軸は最終的な位置にあり、それ以降の呼び出しには加わらないので、その組が再び出会うことはありません。",
 [p('n',r'Keys \(n\)',r'キーの数 \(n\)',4,256,1,64),c('input','Input','入力',0,1,1,0,[['Random order','無作為な順序'],['Already sorted','整列済み']]),c('pivot','Pivot','軸',0,1,1,0,[['Random key','無作為なキー'],['First key','先頭のキー']]),p('run','Run','実行番号',1,40,1,1)])])
