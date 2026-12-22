# Addition by hand: p-adic numbers (exec'd by build.py). Lab 1 is 3D.
add_expansion('p-adic-numbers','p-adic numbers: a different way to be close','p 進数：もう一つの「近さ」',r"""Fix a prime \(p\). Every nonzero rational can be written \(x=p^{v}\,\tfrac ab\) with \(a,b\) prime to \(p\), and the exponent \(v=v_p(x)\) is its \(p\)-adic valuation. The \(p\)-adic absolute value is \(|x|_p=p^{-v_p(x)}\), with \(|0|_p=0\): a number is small when it is divisible by a high power of \(p\), so \(|p^n|_p=p^{-n}\to0\) while \(|1/p|_p=p\).

It is multiplicative, \(|xy|_p=|x|_p|y|_p\), and it satisfies a stronger triangle inequality than the usual one, \(|x+y|_p\le\max(|x|_p,|y|_p)\), with equality whenever \(|x|_p\ne|y|_p\). An absolute value with that property is called non-Archimedean, or ultrametric, and its geometry is strange: every triangle is isosceles with its two longest sides equal, every point of a disc is a center of it, and two discs are either nested or disjoint. Ostrowski's theorem says that, up to equivalence, the ordinary absolute value and the \(|\cdot|_p\) are the only nontrivial absolute values on \(\mathbb Q\), and they are tied together by the product formula \(|x|\prod_p|x|_p=1\).

Completing \(\mathbb Q\) for \(|\cdot|\) gives \(\mathbb R\); completing it for \(|\cdot|_p\) gives the field \(\mathbb Q_p\) of \(p\)-adic numbers. Its elements are the series \(\sum_{i\ge v}d_ip^i\) with digits \(d_i\in\{0,\dots,p-1\}\), infinite to the left instead of to the right, and they are added and multiplied with carries exactly as in school arithmetic. Those with \(v\ge0\) form the ring \(\mathbb Z_p=\{x:|x|_p\le1\}\), the \(p\)-adic integers, which is compact and is the limit of the finite rings \(\mathbb Z/p^k\). A series converges in \(\mathbb Q_p\) exactly when its terms tend to zero, so \(1+p+p^2+\cdots=\tfrac1{1-p}\) and \(-1=\dots(p-1)(p-1)\). The rationals are the eventually periodic expansions.

Solving equations is done one digit at a time: a solution mod \(p\) at which the derivative does not vanish lifts uniquely to \(\mathbb Z_p\) (Hensel's lemma), and Newton's method converges quadratically there just as over \(\mathbb R\). This is how number theorists turn congruences modulo every power of \(p\) into a single equation in a complete field, the local half of the local-global principle. The experiments draw \(\mathbb Z_p\) as a tree and as nested discs, lift square roots digit by digit, and run one series under the two absolute values at once.""",r"""素数 \(p\) を一つ固定します。0 でない有理数はどれも、\(a,b\) を \(p\) と素な整数として \(x=p^{v}\,\tfrac ab\) と書けます。この指数 \(v=v_p(x)\) が \(p\) 進付値です。\(p\) 進絶対値を \(|x|_p=p^{-v_p(x)}\)、\(|0|_p=0\) と定めます。数は \(p\) の高いべきで割り切れるほど小さくなるので、\(|p^n|_p=p^{-n}\to0\) となり、一方で \(|1/p|_p=p\) です。

この絶対値は乗法的で \(|xy|_p=|x|_p|y|_p\) を満たし、さらに通常よりも強い三角不等式 \(|x+y|_p\le\max(|x|_p,|y|_p)\) が成り立ちます。\(|x|_p\ne|y|_p\) なら等号です。この性質をもつ絶対値を非アルキメデス的、あるいは超距離的といい、その幾何は奇妙です。どの三角形も最も長い 2 辺が等しい二等辺三角形で、円板のどの点もその円板の中心であり、二つの円板は入れ子になるか交わらないかのどちらかです。オストロフスキーの定理によれば、同値なものを除いて \(\mathbb Q\) 上の自明でない絶対値は通常の絶対値と \(|\cdot|_p\) だけで、それらは積公式 \(|x|\prod_p|x|_p=1\) で結ばれています。

\(\mathbb Q\) を \(|\cdot|\) で完備化すると \(\mathbb R\) が、\(|\cdot|_p\) で完備化すると \(p\) 進数体 \(\mathbb Q_p\) が得られます。その元は、桁 \(d_i\in\{0,\dots,p-1\}\) をもつ級数 \(\sum_{i\ge v}d_ip^i\) で、右ではなく左へ無限に続き、学校で習う筆算とまったく同じように繰り上がりをつけて足したり掛けたりします。\(v\ge0\) のものが環 \(\mathbb Z_p=\{x:|x|_p\le1\}\)、つまり \(p\) 進整数で、コンパクトであり、有限環 \(\mathbb Z/p^k\) の極限になっています。\(\mathbb Q_p\) では、級数は項が 0 に近づくときちょうど収束するので、\(1+p+p^2+\cdots=\tfrac1{1-p}\) や \(-1=\dots(p-1)(p-1)\) が成り立ちます。有理数は、桁がいずれ周期的になる展開にちょうど対応します。

方程式は 1 桁ずつ解いていきます。導関数が 0 にならない \(p\) を法とする解は \(\mathbb Z_p\) の解へただ一通りに持ち上がり（ヘンゼルの補題）、そこではニュートン法が \(\mathbb R\) と同じように 2 次収束します。こうして整数論では、\(p\) のあらゆるべきを法とする合同式を、完備な体の中の一つの方程式に変えます。局所大域原理の局所の側です。ここでの実験では、\(\mathbb Z_p\) を木と入れ子の円板として描き、平方根を 1 桁ずつ持ち上げ、一つの級数を二つの絶対値で同時に眺めます。""",'foundations','Congruences and modular arithmetic, writing numbers in base b, convergence of sequences and series, geometric series, the completeness of the real numbers','合同式と剰余の計算、b 進法による数の表し方、数列と級数の収束、等比級数、実数の完備性','K. Conrad · Expository papers on p-adic numbers and Hensel’s lemma (University of Connecticut)','https://kconrad.math.uconn.edu/blurbs/',[
L('padic-ultrametric','1. The ultrametric tree of the p-adic integers','1. p 進整数の超距離的な木',
 r"""Two integers are \(p\)-adically close when their difference is divisible by a high power of \(p\), that is, when their base-\(p\) expansions agree in many final digits. Picture \(\mathbb Z_p\) as a tree.

Try: Drag the beads to choose \(x\), \(y\), \(z\), in the tree or in the disc picture, and change \(p\).

The root is all of \(\mathbb Z_p\); its \(p\) children are the classes mod \(p\), one for each last digit; each of those splits into \(p\) classes mod \(p^2\), and so on forever. An integer, or any \(p\)-adic integer, is a path down the tree read off from its digits, last digit first. Two paths run together as long as the digits agree and part at level \(v_p(x-y)\), so \(|x-y|_p=p^{-(\text{level where they part})}\).

Each node is a closed disc \(\{t:|t-c|_p\le p^{-k}\}\), and seen from below the tree becomes a picture of discs inside discs. The strong triangle inequality is then obvious: the paths of \(x\) and \(z\) part no higher than the higher of the two places where \(x,y\) and \(y,z\) part.""",
 r"""二つの整数が \(p\) 進的に近いのは、差が \(p\) の高いべきで割り切れるとき、つまり \(p\) 進表示の末尾の桁が多く一致するときです。\(\mathbb Z_p\) を木として思い描いてください。

試す：玉をドラッグして木や円板の図の上で \(x\)、\(y\)、\(z\) を選び、\(p\) も変えてみてください。

根は \(\mathbb Z_p\) 全体で、その \(p\) 個の子は \(p\) を法とする類、つまり末尾の桁ごとの類です。それぞれがさらに \(p^2\) を法とする \(p\) 個の類に分かれ、これが永遠に続きます。整数、さらに一般の \(p\) 進整数は、末尾の桁から順に読んだ桁で決まる、木を下る道です。二つの道は桁が一致するあいだ一緒に進み、段 \(v_p(x-y)\) で分かれるので、\(|x-y|_p=p^{-(\text{分かれる段})}\) です。

各節点は閉円板 \(\{t:|t-c|_p\le p^{-k}\}\) で、木を下から見ると円板の中に円板がある図になります。強い三角不等式はここでは明らかです。\(x\) と \(z\) の道が分かれる段は、\(x,y\) が分かれる段と \(y,z\) が分かれる段のうち高い方より上にはなりません。""",
 [('Absolute value','絶対値',r"|x|_p=p^{-v_p(x)}"),
  ('Strong triangle inequality','強い三角不等式',r"|x+y|_p\le\max\bigl(|x|_p,|y|_p\bigr)"),
  ('Distance from the digits','桁から決まる距離',r"\begin{aligned}&x=\sum_{i\ge0}d_ip^i\\&\Rightarrow\ |x-y|_p=p^{-\min\{i:\ d_i(x)\ne d_i(y)\}}\end{aligned}"),
  ('Disc','円板',r"B(c,p^{-k})=c+p^k\mathbb Z_p")],
 r"Take \(p=3\), \(x=7=21_{(3)}\), \(y=34=1021_{(3)}\), \(z=16=121_{(3)}\). Written with four digits, \(x=0021\), \(y=1021\), \(z=0121\). The paths of \(x\) and \(y\) agree in three digits and part at level 3: \(x-y=-27\), so \(|x-y|_3=3^{-3}\). The path of \(z\) leaves both at level 2: \(x-z=-9\) and \(y-z=18=2\cdot9\), so \(|x-z|_3=|y-z|_3=3^{-2}\). The sides are \(\tfrac1{27},\tfrac19,\tfrac19\): isosceles, with the two longest equal.",
 r"\(p=3\)、\(x=7=21_{(3)}\)、\(y=34=1021_{(3)}\)、\(z=16=121_{(3)}\) とします。4 桁で書くと \(x=0021\)、\(y=1021\)、\(z=0121\) です。\(x\) と \(y\) の道は 3 桁一致し、段 3 で分かれます。\(x-y=-27\) なので \(|x-y|_3=3^{-3}\) です。\(z\) の道は段 2 で両方から離れます。\(x-z=-9\)、\(y-z=18=2\cdot9\) なので \(|x-z|_3=|y-z|_3=3^{-2}\) です。3 辺は \(\tfrac1{27},\tfrac19,\tfrac19\) で、最も長い 2 辺が等しい二等辺三角形です。",
 r"The drawing stops after a few levels, so each leaf stands for a whole disc \(c+p^K\mathbb Z_p\), and integers that agree in their last \(K\) digits share a leaf; the readout still reports the exact valuation. The positions of the discs in the plane are a picture, not a metric: Euclidean distance on the screen does not measure \(|x-y|_p\), only the level at which two paths part does. \(\mathbb Z_p\) itself is the set of infinite paths, the boundary of the tree, which is a Cantor set.",
 r"図は数段で止めているので、各葉は円板 \(c+p^K\mathbb Z_p\) 全体を表し、末尾 \(K\) 桁が一致する整数は同じ葉に入ります。それでも表示欄は正確な付値を示します。平面上の円板の位置は絵であって距離ではありません。画面上のユークリッド距離は \(|x-y|_p\) を測らず、二つの道が分かれる段だけがそれを測ります。\(\mathbb Z_p\) そのものは無限に続く道の全体、つまり木の境界で、カントール集合です。",
 'Why is every point of a p-adic disc a center of it?','p 進の円板のどの点もその中心になるのはなぜですか？',
 r"If \(|b-c|_p\le r\), then for every \(t\) we have \(|t-b|_p\le\max(|t-c|_p,|c-b|_p)\), which is at most \(r\) when \(|t-c|_p\le r\), and the same argument runs backwards. So the disc of radius \(r\) about \(b\) equals the disc about \(c\).",
 r"\(|b-c|_p\le r\) なら、どの \(t\) についても \(|t-b|_p\le\max(|t-c|_p,|c-b|_p)\) で、\(|t-c|_p\le r\) ならこれは \(r\) 以下です。逆向きにも同じ議論が使えます。したがって \(b\) を中心とする半径 \(r\) の円板は、\(c\) を中心とする円板と同じです。",
 [c('p',r'Prime \(p\)',r'素数 \(p\)',0,3,1,1,[['2','2'],['3','3'],['5','5'],['7','7']]),p('x',r'Integer \(x\)',r'整数 \(x\)',-999,999,1,7),p('y',r'Integer \(y\)',r'整数 \(y\)',-999,999,1,34),p('z',r'Integer \(z\)',r'整数 \(z\)',-999,999,1,16)]),
L('padic-hensel','2. Hensel lifting: square roots one digit at a time','2. ヘンゼルの持ち上げ：平方根を 1 桁ずつ',
 r"""To find \(\sqrt a\) in \(\mathbb Z_p\), solve \(x^2\equiv a\) modulo \(p\), then modulo \(p^2\), \(p^3\), and so on. If \(x_k\) works modulo \(p^k\), try \(x_{k+1}=x_k+t\,p^k\) with a digit \(t\).

Try: Choose a prime and a number, pick a starting root and lift it digit by digit, then try a number that is not a square mod p.

Expanding, \((x_k+tp^k)^2-a\equiv(x_k^2-a)+2x_k\,t\,p^k\pmod{p^{k+1}}\), and \(x_k^2-a\) is already divisible by \(p^k\), so the condition is one linear congruence for \(t\) modulo \(p\). When \(p\) is odd and \(p\nmid a\) the coefficient \(2x_k\) is a unit, so there is exactly one digit \(t\) at every step: the root mod \(p\) determines a unique \(p\)-adic root, and the digits found never change. That is Hensel's lemma for \(f(x)=x^2-a\), and the same argument works for any polynomial at a simple root.

The lifting stops before it starts if \(a\) is not a square mod \(p\). It also needs care in two cases the figure lets you try: if \(p\mid a\), the valuation of \(a\) must be even and one first divides by \(p^{2m}\); if \(p=2\), the derivative \(2x\) is never a unit and an odd \(a\) is a square exactly when \(a\equiv1\pmod 8\). Newton's method \(x\mapsto x-\frac{x^2-a}{2x}\), run in \(\mathbb Z_p\), takes bigger strides: the number of correct digits doubles at each step.""",
 r"""\(\mathbb Z_p\) で \(\sqrt a\) を求めるには、\(x^2\equiv a\) を \(p\) を法として解き、次に \(p^2\)、\(p^3\) を法として解く、と続けます。\(x_k\) が \(p^k\) を法とする解なら、桁 \(t\) を使って \(x_{k+1}=x_k+t\,p^k\) を試します。

試す：素数と数を選び、出発点の根から 1 桁ずつ持ち上げてください。次に、p を法として平方でない数を試してください。

展開すると \((x_k+tp^k)^2-a\equiv(x_k^2-a)+2x_k\,t\,p^k\pmod{p^{k+1}}\) で、\(x_k^2-a\) はすでに \(p^k\) で割り切れるので、条件は \(t\) についての \(p\) を法とする 1 次合同式一つになります。\(p\) が奇素数で \(p\nmid a\) なら係数 \(2x_k\) は単数なので、どの段でも桁 \(t\) はちょうど一つです。\(p\) を法とする根がただ一つの \(p\) 進の根を決め、一度求めた桁は二度と変わりません。これが \(f(x)=x^2-a\) に対するヘンゼルの補題で、同じ議論はどの多項式の単根でも成り立ちます。

\(a\) が \(p\) を法として平方でなければ、持ち上げは始まる前に止まります。図で試せる二つの場合には注意が必要です。\(p\mid a\) なら \(a\) の付値は偶数でなければならず、まず \(p^{2m}\) で割ります。\(p=2\) では導関数 \(2x\) が決して単数にならず、奇数 \(a\) が平方数になるのはちょうど \(a\equiv1\pmod 8\) のときです。\(\mathbb Z_p\) の中で実行するニュートン法 \(x\mapsto x-\frac{x^2-a}{2x}\) はもっと大股に進み、正しい桁数が 1 歩ごとに 2 倍になります。""",
 [('Next digit','次の桁',r"\begin{aligned}&x_{k+1}=x_k+t\,p^k\\&\frac{x_k^2-a}{p^k}+2x_k\,t\equiv0\pmod p\end{aligned}"),
  ('Hensel’s lemma','ヘンゼルの補題',r"\begin{aligned}&f(x_0)\equiv0,\ f'(x_0)\not\equiv0\pmod p\\&\Rightarrow\ \exists!\,\alpha\in\mathbb Z_p:\ f(\alpha)=0,\ \alpha\equiv x_0\end{aligned}"),
  ('Newton’s method','ニュートン法',r"\begin{aligned}&x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)}:\\&\quad|x_{n+1}-\alpha|_p\le|x_n-\alpha|_p^2\end{aligned}")],
 r"\(\sqrt2\) in \(\mathbb Z_7\). Mod 7: \(3^2=9\equiv2\), so \(x_1=3\). Mod 49: \(x_2=3+7t\) needs \(\frac{9-2}{7}+6t=1+6t\equiv0\pmod7\), so \(t=1\) and \(x_2=10\); check \(10^2-2=98=2\cdot49\). Mod 343: \(\frac{100-2}{49}+20t=2+20t\equiv2+6t\equiv0\pmod7\), so \(t=2\) and \(x_3=10+2\cdot49=108\); check \(108^2-2=11662=34\cdot343\). The digits so far are \(3,1,2\), and \(\sqrt2\) continues as \(3+1\cdot7+2\cdot7^2+6\cdot7^3+\cdots=\dots6213_{(7)}\).",
 r"\(\mathbb Z_7\) での \(\sqrt2\) です。7 を法とすると \(3^2=9\equiv2\) なので \(x_1=3\) です。49 を法とすると、\(x_2=3+7t\) には \(\frac{9-2}{7}+6t=1+6t\equiv0\pmod7\) が必要なので \(t=1\)、\(x_2=10\) です。確かめると \(10^2-2=98=2\cdot49\) です。343 を法とすると \(\frac{100-2}{49}+20t=2+20t\equiv2+6t\equiv0\pmod7\) なので \(t=2\)、\(x_3=10+2\cdot49=108\) です。確かめると \(108^2-2=11662=34\cdot343\) です。ここまでの桁は \(3,1,2\) で、\(\sqrt2\) は \(3+1\cdot7+2\cdot7^2+6\cdot7^3+\cdots\) と続きます。",
 r"There are two square roots, \(\alpha\) and \(-\alpha\), one for each root mod \(p\) (for \(p=2\), one for each root mod 4). A square root in \(\mathbb Z_p\) is not a real number: \(\sqrt2\) exists in \(\mathbb Z_7\) but not in \(\mathbb Q\), and \(\sqrt{-1}\) exists in \(\mathbb Z_5\) although it has no real value. Hensel's lemma needs \(f'(x_0)\not\equiv0\); at a multiple root a solution mod \(p\) may lift in several ways or in none.",
 r"平方根は \(\alpha\) と \(-\alpha\) の二つあり、\(p\) を法とする根のそれぞれに一つずつ対応します（\(p=2\) なら 4 を法とする根のそれぞれに対応します）。\(\mathbb Z_p\) の平方根は実数ではありません。\(\sqrt2\) は \(\mathbb Z_7\) にありますが \(\mathbb Q\) にはなく、\(\sqrt{-1}\) は実数の値をもたないのに \(\mathbb Z_5\) にあります。ヘンゼルの補題には \(f'(x_0)\not\equiv0\) が必要で、重根では \(p\) を法とする解がいくつもの持ち上げをもつことも、一つももたないこともあります。",
 'Why does each Hensel step find exactly one new digit?','ヘンゼルの持ち上げの各段で、新しい桁がちょうど一つ見つかるのはなぜですか？',
 r"Modulo \(p^{k+1}\) the condition on \(x_k+tp^k\) reduces to the linear congruence \(\frac{f(x_k)}{p^k}+f'(x_k)\,t\equiv0\pmod p\). When \(f'(x_k)\) is a unit mod \(p\) it has exactly one solution \(t\in\{0,\dots,p-1\}\), and the lower digits are untouched.",
 r"\(p^{k+1}\) を法とすると、\(x_k+tp^k\) についての条件は 1 次合同式 \(\frac{f(x_k)}{p^k}+f'(x_k)\,t\equiv0\pmod p\) になります。\(f'(x_k)\) が \(p\) を法として単数なら、解 \(t\in\{0,\dots,p-1\}\) はちょうど一つで、下の桁には触れません。",
 [c('p',r'Prime \(p\)',r'素数 \(p\)',0,5,1,3,[['2','2'],['3','3'],['5','5'],['7','7'],['11','11'],['13','13']]),p('a',r'Number \(a\)',r'数 \(a\)',-40,60,1,2),c('root',r'Starting root mod \(p\)',r'\(p\) を法とする出発点の根',0,1,1,0,[['first','1 つ目'],['second','2 つ目']]),p('n',r'Digits \(N\)',r'桁数 \(N\)',2,12,1,8)]),
L('padic-expansions','3. Expansions of rationals: one series, two absolute values','3. 有理数の展開：一つの級数、二つの絶対値',
 r"""A rational \(r=a/b\) with \(p\nmid b\) has a \(p\)-adic expansion \(r=\sum_{i\ge0}d_ip^i\). Its digits come from a division algorithm run from the bottom: \(d_0\equiv ab^{-1}\pmod p\), then replace \(r\) by \((r-d_0)/p\) and repeat. The numerators stay bounded, so they eventually repeat and the digits become periodic, with period the order of \(p\) modulo \(b\); conversely an eventually periodic expansion sums, as a geometric series, to a rational.

Try: Choose a fraction, a prime and the number of terms; a denominator divisible by \(p\) moves the \(p\)-adic point.

The expansion is purely periodic exactly when \(-1\le r\le0\), so \(-1=\dots(p-1)(p-1)(p-1)\) and \(\tfrac1{1-p}=\dots111\) repeat from the first digit while \(\tfrac13\) in \(\mathbb Z_5\), \(\dots13132\), has one digit before the period.

Now look at the partial sums \(S_k=\sum_{i<k}d_ip^i\). Unless \(r\) is a non-negative integer, they are integers growing like \(p^k\), so in the real absolute value they run away; but \(S_k-r\) is divisible by \(p^k\), so \(|S_k-r|_p\le p^{-k}\) and the same sequence converges to \(r\) \(p\)-adically. The two plots show one sequence under the two absolute values.""",
 r"""\(p\nmid b\) となる有理数 \(r=a/b\) は \(p\) 進展開 \(r=\sum_{i\ge0}d_ip^i\) をもちます。桁は下から行う割り算で求まります。\(d_0\equiv ab^{-1}\pmod p\) とし、\(r\) を \((r-d_0)/p\) に置き換えてくり返します。分子は有界なままなので、いずれくり返し、桁は周期的になります。周期は \(b\) を法とする \(p\) の位数です。逆に、いずれ周期的になる展開は、等比級数として和をとると有理数になります。

試す：分数、素数、項の数を選んでください。分母が \(p\) で割り切れると \(p\) 進の小数点が動きます。

展開が純粋に周期的になるのはちょうど \(-1\le r\le0\) のときなので、\(-1=\dots(p-1)(p-1)(p-1)\) や \(\tfrac1{1-p}=\dots111\) は最初の桁からくり返し、\(\mathbb Z_5\) での \(\tfrac13=\dots13132\) には周期の前に 1 桁あります。

次に部分和 \(S_k=\sum_{i<k}d_ip^i\) を見てください。これは \(p^k\) のように大きくなる正の整数なので、実数の絶対値では逃げていきます。しかし \(S_k-r\) は \(p^k\) で割り切れるので \(|S_k-r|_p\le p^{-k}\) で、同じ数列が \(p\) 進的には \(r\) に収束します。二つの図は一つの数列を二つの絶対値で見たものです。""",
 [('Expansion of a fraction','分数の展開',r"r=\frac ab=\sum_{i\ge0}d_ip^i"),
  ('First digit','最初の桁',r"d_0\equiv ab^{-1}\pmod p"),
  ('Partial sums','部分和',r"\begin{aligned}&S_k=\sum_{i<k}d_ip^i\\&|S_k-r|_p\le p^{-k},\quad |S_k-r|\to\infty\end{aligned}"),
  ('Geometric series','等比級数',r"\sum_{n\ge0}p^n=\frac1{1-p}"),
  ('Length of the period','周期の長さ',r"\text{period}=\operatorname{ord}_b(p)")],
 r"\(\tfrac13\) in \(\mathbb Z_5\): \(3^{-1}\equiv2\pmod5\), so \(d_0=2\), and \(\bigl(\tfrac13-2\bigr)/5=-\tfrac13\). For \(-\tfrac13\): \(d=3\) (since \(3\cdot3=9\equiv-1\)), and \(\bigl(-\tfrac13-3\bigr)/5=-\tfrac23\). For \(-\tfrac23\): \(d=1\), and \(\bigl(-\tfrac23-1\bigr)/5=-\tfrac13\) again. So \(\tfrac13=\dots13132_{(5)}\), period 2, the order of 5 mod 3. With two terms \(S_2=2+3\cdot5=17\), and \(17-\tfrac13=\tfrac{50}3\): \(|S_2-r|_5=5^{-2}\) while \(|S_2-r|\approx16.7\).",
 r"\(\mathbb Z_5\) での \(\tfrac13\) です。\(3^{-1}\equiv2\pmod5\) なので \(d_0=2\) で、\(\bigl(\tfrac13-2\bigr)/5=-\tfrac13\) です。\(-\tfrac13\) では \(3\cdot3=9\equiv-1\) より \(d=3\) で、\(\bigl(-\tfrac13-3\bigr)/5=-\tfrac23\) です。\(-\tfrac23\) では \(d=1\) で、\(\bigl(-\tfrac23-1\bigr)/5=-\tfrac13\) に戻ります。したがって \(\tfrac13=\dots13132_{(5)}\) で、周期は 3 を法とする 5 の位数 2 です。2 項までの部分和は \(S_2=2+3\cdot5=17\) で、\(17-\tfrac13=\tfrac{50}3\) なので、\(|S_2-r|_5=5^{-2}\) ですが \(|S_2-r|\approx16.7\) です。",
 r"Convergence depends on the absolute value, not on the series: the same partial sums diverge in \(\mathbb R\) and converge in \(\mathbb Q_p\), and the limit \(\tfrac1{1-p}\) is negative although every term is positive. The real distance in the plot is computed exactly from the rational \(S_k-r\). A terminating expansion, that of a non-negative integer, reaches \(r\) after finitely many terms, and both distances drop to zero.",
 r"収束するかどうかは級数ではなく絶対値で決まります。同じ部分和が \(\mathbb R\) では発散し \(\mathbb Q_p\) では収束し、項がすべて正なのに極限 \(\tfrac1{1-p}\) は負です。図の実数の距離は有理数 \(S_k-r\) から正確に計算しています。有限で終わる展開、つまり 0 以上の整数の展開は有限個の項で \(r\) に達し、二つの距離はどちらも 0 になります。",
 'In which absolute value does 1 + 2 + 4 + 8 + ... converge, and to what?','1 + 2 + 4 + 8 + ... はどの絶対値で収束し、何に収束しますか？',
 r"In the 2-adic absolute value, because \(|2^n|_2=2^{-n}\to0\). The partial sums are \(2^n-1\), and \(|(2^n-1)-(-1)|_2=2^{-n}\), so the sum is \(-1\), which is \(\tfrac1{1-2}\).",
 r"2 進絶対値で収束します。\(|2^n|_2=2^{-n}\to0\) だからです。部分和は \(2^n-1\) で、\(|(2^n-1)-(-1)|_2=2^{-n}\) なので、和は \(-1\)、つまり \(\tfrac1{1-2}\) です。",
 [c('p',r'Prime \(p\)',r'素数 \(p\)',0,3,1,2,[['2','2'],['3','3'],['5','5'],['7','7']]),p('num',r'Numerator \(a\)',r'分子 \(a\)',-50,50,1,1),p('den',r'Denominator \(b\)',r'分母 \(b\)',1,50,1,3),p('k',r'Terms \(k\)',r'項の数 \(k\)',1,20,1,6)])])
