# Addition by hand: proofs (exec'd by build.py). Flat by nature: no 3D lab.
add_expansion('proofs','Proof: how mathematicians argue','証明：数学者はどう論じるか',r"""A proof is a finite chain of statements, each of which is an assumption, a definition, a theorem already proved, or a consequence of earlier lines by a rule of logic, ending in the statement to be proved. Almost every theorem has the shape \(\forall x\,(P(x)\Rightarrow Q(x))\): for every object that satisfies the hypothesis \(P\), the conclusion \(Q\) holds. Reading a proof starts there. Find the hypothesis and the conclusion, find the objects being quantified over, and before the first line ask what kind of proof is coming, because the opening sentence announces the strategy.

A direct proof begins “Let \(x\) be such that \(P(x)\)” and works forward to \(Q(x)\). A proof of the contrapositive begins “Suppose \(Q(x)\) is false” and works toward \(\neg P(x)\); it proves the same theorem, because \(P\Rightarrow Q\) and \(\neg Q\Rightarrow\neg P\) are false in exactly the same cases. A proof by contradiction begins “Suppose, for a contradiction, that” the theorem fails, and derives something impossible. A proof by induction checks a base case and then proves a step that turns each case into the next. To disprove a statement about all \(x\), one counterexample is enough, and it is the only thing that is enough: no number of confirming examples proves a universal statement.

Writing a proof uses the same grammar. Introduce every variable before using it (“Let \(n\) be an odd integer, so \(n=2k+1\) for some integer \(k\)”), say which strategy you are using, justify each step by naming the definition or result it rests on, keep the reader told what is assumed and what is still to be shown, and finish by saying the goal has been reached. The test of a written proof is that a skeptical reader who knows the definitions can check every line without guessing what you meant.

The three experiments train the three moves that most first proofs use: the logic of implication and its relatives, with real statements about integers; induction, ordinary and strong, watched as dominoes falling on a tiling and a postage problem; and contradiction by infinite descent, the oldest proof that \(\sqrt2\) is irrational, drawn as squares that keep shrinking.""",r"""証明とは、有限個の文の列です。各文は仮定、定義、すでに証明された定理のいずれかか、それより前の行から論理の規則で導かれるもので、列は証明すべき命題で終わります。ほとんどの定理は \(\forall x\,(P(x)\Rightarrow Q(x))\) という形をしています。仮定 \(P\) を満たすどの対象についても、結論 \(Q\) が成り立つということです。証明を読むときはそこから始めます。仮定と結論を見つけ、どの対象について「すべての」と言っているのかを確かめ、最初の行を読む前に、どの種類の証明が来るのかを考えます。最初の一文が戦略を告げるからです。

直接証明は「\(P(x)\) を満たす \(x\) をとる」で始まり、前向きに \(Q(x)\) まで進みます。対偶による証明は「\(Q(x)\) が偽だと仮定する」で始まり、\(\neg P(x)\) を目指します。\(P\Rightarrow Q\) と \(\neg Q\Rightarrow\neg P\) はまったく同じ場合にだけ偽になるので、これで同じ定理が証明されます。背理法は「矛盾を導くために、定理が成り立たないと仮定する」で始まり、ありえないことを導きます。帰納法は基底を確かめ、次に各場合を次の場合へ移す段階を証明します。すべての \(x\) についての命題を否定するには、反例が一つあれば十分で、しかも十分なのはそれだけです。主張に合う例をいくら集めても、全称命題の証明にはなりません。

証明を書くときも同じ文法を使います。変数は使う前に必ず導入し（「\(n\) を奇数とする。すると、ある整数 \(k\) について \(n=2k+1\) である」）、どの戦略を使うかを述べ、各段階がどの定義や結果に基づくかを示し、何を仮定していて何がまだ示されていないのかを読者に伝え続け、最後に目標に達したことを述べます。書かれた証明の試金石は、定義を知っている疑い深い読者が、意図を推測することなくすべての行を確かめられることです。

三つの実験では、初めての証明の大半が使う三つの手を練習します。整数についての本物の命題を使った含意とその仲間の論理、敷き詰めと切手の問題の上でドミノが倒れていく様子として見る通常の帰納法と強い帰納法、そして縮み続ける正方形として描いた、\(\sqrt2\) が無理数であることの最古の証明である無限降下による背理法です。""",'foundations','Sets and set notation, functions, integers and divisibility, even and odd numbers','集合と集合の記法、関数、整数と割り算、偶数と奇数','R. Hammack · Book of Proof, 3rd edition','https://richardhammack.github.io/BookOfProof/',[
L('pf-implication','1. Implication, converse and contrapositive','1. 含意、逆、対偶',
 r"""A statement \(P\Rightarrow Q\) makes one promise: whenever \(P\) is true, \(Q\) is true. It is broken only when \(P\) is true and \(Q\) is false, and it is true, vacuously, whenever \(P\) is false. Three relatives are built from it. The converse \(Q\Rightarrow P\) swaps the parts, the inverse \(\neg P\Rightarrow\neg Q\) negates them, and the contrapositive \(\neg Q\Rightarrow\neg P\) does both.

Try: Choose a pair of statements about integers and a form.

The contrapositive is broken by exactly the same cases as the statement (\(Q\) false and \(P\) true), so the two are logically equivalent and a proof of one is a proof of the other. The converse and the inverse are broken by the other cell (\(Q\) true and \(P\) false), so they are equivalent to each other and say something different.

The grid colors every \(n\) up to \(N\) by its truth values and frames each counterexample; the table counts the four cells; the truth table below shows which columns agree. Some pairs are equivalences, such as \(n^2\) even and \(n\) even, which is the classic place to prove the contrapositive. One is false, primes are odd, and a single number refutes it.""",
 r"""命題 \(P\Rightarrow Q\) がする約束は一つです。\(P\) が真なら必ず \(Q\) も真である、ということです。約束が破られるのは \(P\) が真で \(Q\) が偽のときだけで、\(P\) が偽のときは、いつでも（空虚に）真です。ここから三つの仲間が作られます。逆 \(Q\Rightarrow P\) は前後を入れ替え、裏 \(\neg P\Rightarrow\neg Q\) は両方を否定し、対偶 \(\neg Q\Rightarrow\neg P\) はその両方を行います。

試す：整数についての命題の組と形を選んでください。

対偶が破られるのは元の命題とまったく同じ場合（\(Q\) が偽で \(P\) が真）なので、二つは論理的に同値で、一方の証明は他方の証明になります。逆と裏が破られるのはもう一つのマス（\(Q\) が真で \(P\) が偽）なので、この二つは互いに同値で、元の命題とは別のことを述べています。

格子は \(N\) までのすべての \(n\) を真偽で色分けし、反例を枠で囲みます。表は四つのマスの個数を数え、下の真理値表はどの列が一致するかを示します。\(n^2\) が偶数であることと \(n\) が偶数であることのように同値な組もあり、これは対偶で証明する典型的な例です。「素数は奇数」という組は偽で、ただ一つの数がそれを否定します。""",
 [('Contrapositive','対偶',r"P\Rightarrow Q\ \equiv\ \neg P\lor Q\ \equiv\ \neg Q\Rightarrow\neg P"),
  ('Converse and inverse','逆と裏',r"Q\Rightarrow P\ \equiv\ \neg P\Rightarrow\neg Q"),
  ('Counterexample','反例',r"\begin{aligned}&\neg\,\forall n\,\bigl(P(n)\Rightarrow Q(n)\bigr)\\&\quad\equiv\ \exists n\,\bigl(P(n)\land\neg Q(n)\bigr)\end{aligned}")],
 r"Theorem: if \(n^2\) is even, then \(n\) is even. A direct proof stalls, since \(n^2=2k\) says little about \(n\). Prove the contrapositive instead: suppose \(n\) is odd, so \(n=2k+1\) for an integer \(k\). Then \(n^2=4k^2+4k+1=2(2k^2+2k)+1\) is odd. That proves \(\neg Q\Rightarrow\neg P\), hence the theorem. The converse (if \(n\) is even then \(n^2\) is even) is a separate, easier statement: \(n=2k\) gives \(n^2=2(2k^2)\). Together they prove \(n^2\) even \(\Leftrightarrow\) \(n\) even. In the same way, for odd \(n=2k+1\), \(n^2-1=4k(k+1)\) and \(k(k+1)\) is even, so \(8\mid n^2-1\).",
 r"定理：\(n^2\) が偶数ならば \(n\) は偶数である。直接証明はうまく進みません。\(n^2=2k\) からは \(n\) についてほとんど何もわからないからです。代わりに対偶を証明します。\(n\) が奇数だと仮定すると、ある整数 \(k\) について \(n=2k+1\) です。すると \(n^2=4k^2+4k+1=2(2k^2+2k)+1\) は奇数です。これで \(\neg Q\Rightarrow\neg P\) が示され、したがって定理が示されました。逆（\(n\) が偶数なら \(n^2\) は偶数）は別の、もっとやさしい命題で、\(n=2k\) から \(n^2=2(2k^2)\) です。二つを合わせると、\(n^2\) が偶数 \(\Leftrightarrow\) \(n\) が偶数、が証明されます。同じように、奇数 \(n=2k+1\) では \(n^2-1=4k(k+1)\) で、\(k(k+1)\) は偶数なので \(8\mid n^2-1\) です。",
 r"Checking every \(n\) up to \(N\) is evidence, not proof: the grid stops, the theorem does not. Do not mistake the inverse for the contrapositive; the inverse is equivalent to the converse. In everyday speech “if” is often meant as “if and only if”, but in mathematics \(P\Rightarrow Q\) never promises anything when \(P\) is false.",
 r"\(N\) までのすべての \(n\) を確かめることは証拠であって証明ではありません。格子はそこで終わりますが、定理は終わりません。裏を対偶と取り違えないでください。裏は逆と同値です。日常の言葉では「もし」が「そのときに限り」の意味で使われることがよくありますが、数学では \(P\) が偽のとき \(P\Rightarrow Q\) は何も約束しません。",
 'Why does proving the contrapositive prove the original statement?','対偶を証明すると元の命題が証明されるのはなぜですか？',
 r"Both \(P\Rightarrow Q\) and \(\neg Q\Rightarrow\neg P\) are false in exactly one case, \(P\) true and \(Q\) false, so they have the same truth table and the same counterexamples.",
 r"\(P\Rightarrow Q\) も \(\neg Q\Rightarrow\neg P\) も、偽になるのは \(P\) が真で \(Q\) が偽という同じ一つの場合だけなので、真理値表も反例もまったく同じだからです。",
 [c('pair','Statements','命題の組',0,5,1,1,[['Multiples of 4','4 の倍数'],['Even squares','偶数の平方'],['Primes are odd','素数は奇数'],['Odd squares','奇数の平方'],['Squares and divisors','平方数と約数'],['Sums of two squares','二つの平方数の和']]),c('form','Form tested','調べる形',0,3,1,0,[['Statement','元の命題'],['Converse','逆'],['Contrapositive','対偶'],['Inverse','裏']]),p('N',r'Range \(1\le n\le N\)',r'範囲 \(1\le n\le N\)',20,120,10,60)]),
L('pf-induction','2. Induction: ordinary and strong','2. 帰納法：通常の帰納法と強い帰納法',
 r"""To prove \(P(n)\) for every integer \(n\ge n_0\), ordinary induction asks for two things: the base case \(P(n_0)\), and the inductive step, a proof that \(P(n)\Rightarrow P(n+1)\) for an arbitrary \(n\ge n_0\). Then every \(P(n)\) follows, as a row of dominoes falls once the first is pushed and each one knocks over the next.

Try: Drag \(n_0\) and watch which dominoes fall.

The step is one argument that works for all \(n\) at once, and inside it \(P(n)\) is the induction hypothesis, assumed only to reach \(P(n+1)\). In the first mode the claim is that a \(2^n\times2^n\) board with any one square removed can be tiled by L-shaped trominoes. The step cuts a \(2^{n+1}\) board into four \(2^n\) quarters; the hole lies in one of them, and a single tromino at the center covers one square of each of the other three. Now all four quarters are \(2^n\) boards with one square missing, which the hypothesis says can be tiled.

Strong induction lets the step use every earlier case, \(P(n_0),\dots,P(n-1)\), and so it needs as many base cases as the step reaches back. In the second mode stamps of \(a\) and \(b\) cents pay every amount from \(n_0\) on: if \(n-a\) can be paid, add one \(a\) stamp. That step reaches back \(a\) places, so the base cases are \(n_0,\dots,n_0+a-1\).""",
 r"""整数 \(n\ge n_0\) のすべてについて \(P(n)\) を証明するために、通常の帰納法は二つのことを求めます。基底 \(P(n_0)\) と、帰納段階、つまり任意の \(n\ge n_0\) について \(P(n)\Rightarrow P(n+1)\) であることの証明です。そうすれば、最初の一枚を押せばドミノの列が倒れ、各ドミノが次を倒していくように、すべての \(P(n)\) が従います。

試す：\(n_0\) をドラッグして、どのドミノが倒れるかを見てください。

段階はすべての \(n\) に一度に通用する一つの議論で、その中で \(P(n)\) は帰納法の仮定であり、\(P(n+1)\) にたどり着くためだけに仮定されます。最初のモードでの主張は、\(2^n\times2^n\) の盤からどの 1 マスを除いても、L 字形のトロミノで敷き詰められるということです。段階では \(2^{n+1}\) の盤を四つの \(2^n\) の区画に切ります。穴はそのうちの一つにあり、中央に置いた 1 個のトロミノが残り三つの区画から 1 マスずつを覆います。すると四つの区画はどれも 1 マス欠けた \(2^n\) の盤になり、仮定によって敷き詰められます。

強い帰納法では、段階がそれ以前のすべての場合 \(P(n_0),\dots,P(n-1)\) を使えます。そのため、段階がさかのぼる幅と同じ数の基底が必要です。二つ目のモードでは、\(a\) 円と \(b\) 円の切手で \(n_0\) 以上のすべての金額が払えることを示します。\(n-a\) が払えるなら \(a\) 円の切手を 1 枚足せばよいのです。この段階は \(a\) 個さかのぼるので、基底は \(n_0,\dots,n_0+a-1\) です。""",
 [('Ordinary induction','通常の帰納法',r"\begin{aligned}&\Bigl(P(n_0)\ \land\ \forall n\ge n_0\,\bigl(P(n)\Rightarrow P(n+1)\bigr)\Bigr)\\&\quad\Rightarrow\forall n\ge n_0\,P(n)\end{aligned}"),
  ('Strong induction','強い帰納法',r"\begin{aligned}&\forall n\ge n_0\,\Bigl(\bigl(\forall k,\ n_0\le k<n:\ P(k)\bigr)\\&\qquad\Rightarrow P(n)\Bigr)\Rightarrow\forall n\ge n_0\,P(n)\end{aligned}"),
  ('Number of trominoes','トロミノの個数',r"T(n)=\frac{4^n-1}{3}"),
  ('Largest unpayable amount','払えない最大の金額',r"\max\{m:\ m\ne ia+jb\}=ab-a-b")],
 r"Stamps of 3 and 5: claim, every \(n\ge8\) can be paid. Base cases: \(8=3+5\), \(9=3\cdot3\), \(10=5+5\). Step: let \(n\ge11\) and assume every amount from 8 to \(n-1\) can be paid. Then \(8\le n-3\le n-1\), so \(n-3\) can be paid, and one more 3 cent stamp pays \(n\). By strong induction every \(n\ge8\) can be paid, and 7 cannot (\(7-5=2\) and \(7\) are not multiples of 3), so 8 is the best start. Trominoes: a \(4\times4\) board needs \((4^2-1)/3=5\) pieces, one from the step and one in each \(2\times2\) quarter.",
 r"3 円と 5 円の切手で、\(n\ge8\) のどの金額も払えることを示します。基底：\(8=3+5\)、\(9=3\cdot3\)、\(10=5+5\)。段階：\(n\ge11\) とし、8 から \(n-1\) までのすべての金額が払えると仮定します。すると \(8\le n-3\le n-1\) なので \(n-3\) は払え、3 円の切手をもう 1 枚足せば \(n\) が払えます。強い帰納法により \(n\ge8\) のすべての金額が払えます。7 は払えない（\(7-5=2\) も \(7\) も 3 の倍数でない）ので、8 が最良の出発点です。トロミノでは、\(4\times4\) の盤に \((4^2-1)/3=5\) 個が必要で、段階で置く 1 個と、各 \(2\times2\) の区画に 1 個ずつです。",
 r"A step without a base case proves nothing: \(n=n+1\) implies \(n+1=n+2\), and yet no \(n\) satisfies it. The step must work for every \(n\), including the smallest: the famous argument that all horses have the same color fails only at the step from 1 to 2, where the two groups of horses do not overlap. With a step that reaches back \(a\) places, fewer than \(a\) base cases leave a gap. Never assume the statement you are proving; assume \(P(n)\) for a fixed \(n\) and prove \(P(n+1)\).",
 r"基底のない段階は何も証明しません。\(n=n+1\) からは \(n+1=n+2\) が出ますが、それを満たす \(n\) はありません。段階は最小のものを含むすべての \(n\) で正しくなければなりません。すべての馬は同じ色だという有名な議論は、1 から 2 への段階でだけ破れています。そこでは二つの馬の組が重ならないからです。\(a\) 個さかのぼる段階に対して基底が \(a\) 個より少ないと、すき間が残ります。証明しようとしている命題そのものを仮定してはいけません。固定した \(n\) について \(P(n)\) を仮定し、\(P(n+1)\) を証明します。",
 'Why does the strong induction for stamps of 3 and 5 need three base cases?','3 円と 5 円の切手についての強い帰納法に、基底が三つ必要なのはなぜですか？',
 r"The step proves \(n\) from \(n-3\), so it only links amounts in the same residue class modulo 3. Each of the three classes needs its own starting domino: 8, 9 and 10.",
 r"段階は \(n-3\) から \(n\) を示すので、3 で割った余りが等しい金額どうししかつなぎません。三つの余りの類のそれぞれに、最初のドミノ 8、9、10 が必要です。",
 [c('mode','Proof','証明',0,1,1,0,[['Ordinary: trominoes','通常の帰納法：トロミノ'],['Strong: stamps','強い帰納法：切手']]),p('n',r'Board size \(2^n\), \(n\)',r'盤の大きさ \(2^n\) の \(n\)',1,5,1,3),p('hx','Missing square, column','欠けたマスの列',0,31,1,5),p('hy','Missing square, row','欠けたマスの行',0,31,1,2),p('a',r'Stamp \(a\)',r'切手 \(a\)',3,7,1,3),p('b',r'Stamp \(b\)',r'切手 \(b\)',4,9,1,5),p('n0',r'Claimed start \(n_0\)',r'主張の出発点 \(n_0\)',0,66,1,8)]),
L('pf-descent','3. Contradiction and infinite descent','3. 背理法と無限降下',
 r"""A proof by contradiction assumes that the statement is false and derives something impossible, so the assumption cannot stand. Fermat's infinite descent is a sharp form of it for statements about positive integers: show that any solution would produce a strictly smaller solution. Then there would be an endless decreasing sequence of positive integers, which the well-ordering principle forbids, since every non-empty set of positive integers has a least element.

Try: Drag the starting pair.

The irrationality of \(\sqrt2\) is the model case. Suppose \(a^2=2b^2\) with positive integers. Then \(b<a<2b\), and Tennenbaum's picture finishes the argument: put two squares of side \(b\) in opposite corners of a square of side \(a\). Their areas add up to the big square's, so the doubly covered square in the middle, of side \(2b-a\), has the same area as the two uncovered corners, of side \(a-b\): \((2b-a)^2=2(a-b)^2\), a smaller solution.

The same step works for any \(k\) that is not a perfect square, with \(m=\lfloor\sqrt k\rfloor\): \((a,b)\mapsto(kb-ma,\ a-mb)\). Near misses such as \(99/70\) descend for a while and then stop, because their defect \(a^2-kb^2\) is not 0; a true solution would never stop. For \(k=4\) the step produces \(b'=0\), which shows exactly where the proof needs \(k\) not to be a square.""",
 r"""背理法は、命題が偽だと仮定してありえないことを導き、その仮定は成り立ちえないと結論します。フェルマーの無限降下は、正の整数についての命題に対するその鋭い形です。どんな解からも真に小さい解が作れることを示すのです。そうすると正の整数の限りない減少列ができてしまいますが、空でない正の整数の集合には必ず最小元があるという整列性がそれを禁じます。

試す：出発点の組をドラッグしてください。

\(\sqrt2\) の無理性はその手本です。正の整数で \(a^2=2b^2\) と仮定します。すると \(b<a<2b\) で、あとはテネンバウムの図が議論を完成させます。一辺 \(a\) の正方形の向かい合う隅に、一辺 \(b\) の正方形を二つ置きます。二つの面積の和は大きな正方形の面積に等しいので、中央で二重に覆われた一辺 \(2b-a\) の正方形の面積は、覆われずに残る一辺 \(a-b\) の二つの隅の面積と同じです。つまり \((2b-a)^2=2(a-b)^2\) で、より小さな解ができます。

平方数でない任意の \(k\) について、\(m=\lfloor\sqrt k\rfloor\) とすると同じ段階 \((a,b)\mapsto(kb-ma,\ a-mb)\) が使えます。\(99/70\) のような惜しい組はしばらく降下してから止まります。欠損 \(a^2-kb^2\) が 0 でないからです。本当の解ならけっして止まりません。\(k=4\) では段階が \(b'=0\) を生み、証明のどこで \(k\) が平方数でないことが必要なのかがはっきりわかります。""",
 [('Descent step','降下の段階',r"\begin{aligned}&a^2=kb^2,\ \ m=\lfloor\sqrt k\rfloor\\&\quad\Longrightarrow\ a'=kb-ma,\ \ b'=a-mb\end{aligned}"),
  ('Again a solution','再び解になる',r"\begin{aligned}a'^2-kb'^2&=(m^2-k)\,(a^2-kb^2)\\&=0\end{aligned}"),
  ('Strictly smaller','真に小さい',r"m<\sqrt k<m+1\ \Longrightarrow\ 0<b'<b"),
  ("Tennenbaum's picture",'テネンバウムの図',r"\begin{aligned}k=2:\ &(2b-a)^2-2(a-b)^2\\&\quad=2b^2-a^2\end{aligned}")],
 r"Start from \((a,b)=(99,70)\), for which \(99^2-2\cdot70^2=9801-9800=1\). The step \((2b-a,\ a-b)\) gives \((41,29)\), then \((17,12)\), \((7,5)\), \((3,2)\) and \((1,1)\), with defects \(-1,1,-1,1,-1\): each step flips the sign and keeps the size. At \((1,1)\) the next \(b\) would be \(a-b=0\), so the chain stops. A genuine solution would have defect 0 at every stage and \(0<b'<b\) every time, so it could never stop. Since no strictly decreasing sequence of positive integers is infinite, no solution exists, and \(\sqrt2\) is irrational.",
 r"\((a,b)=(99,70)\) から始めます。\(99^2-2\cdot70^2=9801-9800=1\) です。段階 \((2b-a,\ a-b)\) によって \((41,29)\)、続いて \((17,12)\)、\((7,5)\)、\((3,2)\)、\((1,1)\) が得られ、欠損は \(-1,1,-1,1,-1\) です。各段階は符号を反転させ、大きさを保ちます。\((1,1)\) では次の \(b\) が \(a-b=0\) になるので、鎖は止まります。本当の解なら、どの段階でも欠損は 0 で、毎回 \(0<b'<b\) となるので、けっして止まりません。正の整数の真に減少する列は無限には続かないので解は存在せず、\(\sqrt2\) は無理数です。",
 r"A proof by contradiction must derive the contradiction from the assumption; a chain that stops for near misses proves nothing by itself, it only shows what a solution would have to do. Contradiction and contrapositive are different: the contrapositive proves \(\neg Q\Rightarrow\neg P\) directly, with no impossible statement along the way. The square picture is special to \(k=2\); for other \(k\) the bar chart shows the sizes \(b_j\) instead.",
 r"背理法では、仮定から矛盾を導かなければなりません。惜しい組で鎖が止まることはそれだけでは何も証明せず、解ならどうなるはずかを見せているだけです。背理法と対偶は別のものです。対偶は \(\neg Q\Rightarrow\neg P\) を直接証明し、途中にありえない命題は現れません。正方形の図は \(k=2\) に特有のもので、ほかの \(k\) では代わりに棒グラフで大きさ \(b_j\) を示します。",
 'Why can the descent not go on forever?','降下が限りなく続けられないのはなぜですか？',
 r"Each step gives a strictly smaller positive integer \(b\). A strictly decreasing sequence of positive integers starting at \(b\) has at most \(b\) terms, because the set of its terms would otherwise have no least element.",
 r"各段階で、真に小さい正の整数 \(b\) が得られます。\(b\) から始まる正の整数の真に減少する列の項は高々 \(b\) 個です。そうでなければ、項の集合に最小元がないことになるからです。",
 [c('k','Number under the root','根号の中の数',0,4,1,0,[['2','2'],['3','3'],['5','5'],['7','7'],['4, a square','4（平方数）']]),p('a',r'Numerator \(a\)',r'分子 \(a\)',1,99,1,99),p('b',r'Denominator \(b\)',r'分母 \(b\)',1,70,1,70)])])
