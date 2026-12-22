
# Addition by hand: automata and formal languages (exec'd by build.py).
add_expansion('automata-languages','Automata and formal languages: regular, context-free and the pumping lemma','オートマトンと形式言語：正規言語、文脈自由言語、反復補題',r"""A formal language is a set of strings over a finite alphabet, and the theory of computation begins by asking which machines can recognize which languages. The simplest machine is a finite automaton: a finite set of states, a start state, some accepting states and a transition for each state and symbol. It reads the input once, left to right, with no memory beyond its current state, and accepts if it ends in an accepting state.

The languages it recognizes are the regular languages, and they have three equivalent descriptions, a robustness that marks a natural class: deterministic automata, nondeterministic ones, which may have several moves or none and accept if any run accepts (Rabin and Scott, 1959), and regular expressions built from letters by union, concatenation and star (Kleene, 1956). The subset construction turns an NFA with \(n\) states into a DFA whose states are sets of NFA states, at most \(2^n\) of them, and the bound is attained.

The Myhill–Nerode theorem characterizes regularity without any machine: call two strings equivalent when no continuation distinguishes them; the language is regular exactly when there are finitely many classes, and their number is the size of the smallest DFA, which is unique and can be computed by merging indistinguishable states.

Finite memory has limits. The pumping lemma says that every long enough word of a regular language contains a short piece near its start that can be repeated or deleted without leaving the language, because a run longer than the number of states must revisit a state; it shows at once that \(\{a^nb^n\}\) is not regular.

Context-free grammars, rewriting rules such as \(S\to aSb\mid\varepsilon\), go one step further: they generate nested structure, are recognized by automata with a stack, and describe the syntax of programming languages, but they too pump, now in two places at once, and so cannot generate \(\{a^nb^nc^n\}\). This hierarchy, from regular through context-free to the languages of Turing machines, is Chomsky's (1956). The experiments run and minimize a DFA for divisibility, convert an NFA by the subset construction and count the blow-up, and play the pumping lemma as a game beside a parse tree.""",r"""形式言語とは有限のアルファベット上の文字列の集合で、計算の理論は、どの機械がどの言語を認識できるかを問うところから始まります。最も単純な機械は有限オートマトンです。有限個の状態、開始状態、いくつかの受理状態、そして各状態と各記号に対する遷移からなります。入力を左から右へ一度だけ読み、現在の状態のほかに記憶はなく、受理状態で読み終えれば受理します。

認識できる言語が正規言語で、互いに同値な三つの記述をもちます。このような頑健さは自然なクラスのしるしです。決定性オートマトン、非決定性オートマトン（いくつかの動きがあってもなくてもよく、どれかの動きが受理すれば受理する。ラビンとスコット、1959 年）、そして文字から和、連接、スターで作る正規表現（クリーネ、1956 年）です。部分集合構成法は、\(n\) 状態の NFA を、NFA の状態の集合を状態とする DFA に変換します。状態数は高々 \(2^n\) で、この上界は達成されます。

マイヒル・ネローデの定理は、機械を使わずに正規性を特徴づけます。どんな続きでも区別できない二つの文字列を同値とよぶと、言語が正規であるのは同値類が有限個のときちょうどで、その個数が最小の DFA の大きさです。最小の DFA は一意で、区別できない状態をまとめて計算できます。

有限の記憶には限界があります。反復補題によれば、正規言語の十分長い語はどれも、その始まり近くに、繰り返しても取り除いても言語から出ない短い部分を含みます。状態数より長い動きは同じ状態を二度訪れるからです。これから直ちに \(\{a^nb^n\}\) が正規でないことがわかります。

\(S\to aSb\mid\varepsilon\) のような書き換え規則である文脈自由文法はもう一歩進みます。入れ子の構造を生成し、スタックをもつオートマトンで認識され、プログラミング言語の構文を記述します。しかしこれも反復でき、今度は二か所で同時に反復するので、\(\{a^nb^nc^n\}\) は生成できません。正規から文脈自由を経てチューリング機械の言語へと至るこの階層は、チョムスキー（1956 年）によるものです。ここでの実験では、割り切れることを判定する DFA を動かして最小化し、NFA を部分集合構成法で変換して状態の増え方を数え、反復補題をゲームとして構文木と並べて遊びます。""",'foundations',r"Sets, functions and relations; equivalence relations and their classes; proof by induction and by contradiction; strings and binary numbers; directed graphs",r"集合、関数、関係、同値関係とその同値類、帰納法と背理法による証明、文字列と二進数、有向グラフ",'M. Sipser · Theory of Computation (MIT OpenCourseWare 18.404J, Fall 2020)','https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/',[
L('dfa-minimize','1. A DFA for divisibility, and its minimization','1. 割り切れることを判定する DFA とその最小化',
 r"""Which binary numbers are multiples of \(k\)? A finite automaton can decide this while reading the bits once, most significant first, keeping only the remainder. If the bits read so far represent \(v\), appending a bit \(b\) gives \(2v+b\), so the remainder moves from \(r\) to \(2r+b \bmod k\).

Try: Drag the read head along the tape, or press Play, and watch the remainder move on both automata at once.

The automaton has the \(k\) residues as states, starts at \(0\) (the empty prefix has value \(0\)), and accepts in state \(0\). Formally a DFA is a quintuple \((Q,\Sigma,\delta,q_0,F)\) with a transition function \(\delta:Q\times\Sigma\to Q\), and it accepts \(w\) when \(\hat\delta(q_0,w)\in F\).

But are \(k\) states needed? Two states \(p,q\) are equivalent when every continuation \(u\) leads both to acceptance or both to rejection, and equivalent states can be merged. Moore's algorithm finds them by refinement: start from the partition {accepting, non-accepting}, and repeatedly split any block whose states move, on some symbol, into different blocks; when nothing splits, the blocks are the states of the minimal DFA. The Myhill–Nerode theorem says this minimal automaton is unique up to renaming, its states being the classes of strings that no continuation can tell apart.

For divisibility the answer is arithmetic. If \(k\) is odd, multiplication by \(2\) is invertible modulo \(k\), so from distinct residues the same continuation always leads to distinct residues, one of them eventually \(0\) and the other not: all \(k\) states are needed. If \(k=2^am\) with \(m\) odd, the part of the remainder modulo \(2^a\) only matters through the last \(a\) bits, and the minimal DFA has \(m+a\) states. For \(k=6\) the states \(1\) and \(4\) merge, as do \(2\) and \(5\): after one more bit each pair lands in the same place.""",
 r"""どの二進数が \(k\) の倍数でしょうか。有限オートマトンは、ビットを最上位から一度だけ読み、余りだけを覚えておくことでこれを判定できます。ここまでに読んだビットが \(v\) を表すなら、ビット \(b\) を付け加えると \(2v+b\) になるので、余りは \(r\) から \(2r+b \bmod k\) に移ります。

試す：テープに沿って読み取りヘッドをドラッグするか再生を押して、二つのオートマトンの上で余りが同時に動く様子を見てください。

オートマトンは \(k\) 個の剰余を状態とし、\(0\) から出発し（空の接頭辞の値は \(0\)）、状態 \(0\) で受理します。形式的には DFA は遷移関数 \(\delta:Q\times\Sigma\to Q\) をもつ五つ組 \((Q,\Sigma,\delta,q_0,F)\) で、\(\hat\delta(q_0,w)\in F\) のとき \(w\) を受理します。

では \(k\) 個の状態が必要でしょうか。二つの状態 \(p,q\) は、どんな続き \(u\) も両方を受理に導くか両方を拒否に導くとき同値であり、同値な状態はまとめられます。ムーアのアルゴリズムは細分によってそれを見つけます。分割 {受理, 非受理} から始め、ある記号で異なるブロックへ移る状態を含むブロックを繰り返し分けます。もう分けられなくなったら、ブロックが最小 DFA の状態です。マイヒル・ネローデの定理によれば、この最小オートマトンは名前の付け替えを除いて一意で、その状態はどんな続きでも区別できない文字列の類です。

割り切れる場合の答えは算術的です。\(k\) が奇数なら 2 を掛けることは \(k\) を法として可逆なので、異なる剰余から同じ続きを読むと常に異なる剰余に着き、やがて一方は \(0\) に、他方はそうでない状態になります。\(k\) 個の状態がすべて必要です。\(k=2^am\)（\(m\) は奇数）なら、余りのうち \(2^a\) を法とする部分は最後の \(a\) ビットを通してしか効かず、最小 DFA の状態は \(m+a\) 個です。\(k=6\) では状態 \(1\) と \(4\) がまとまり、\(2\) と \(5\) もまとまります。あと 1 ビット読むと、どちらの組も同じ所に着きます。""",
 [('Next state','次の状態',r"\delta(r,b)=2r+b\bmod k"),
  ('State after a word','語を読んだあとの状態',r"\hat\delta(0,w)=\mathrm{val}_2(w)\bmod k"),
  ('Equivalent states','同値な状態',r"\begin{aligned}&p\equiv q\iff\forall u:\\&\quad\hat\delta(p,u)\in F\Leftrightarrow\hat\delta(q,u)\in F\end{aligned}"),
  ('Size of the minimal DFA','最小 DFA の状態数',r"|Q_{\min}|=b+a\ \ (k=2^ab)")],
 r"With \(k=6\) and \(N=42=101010_2\) the remainders are \(0\to1\to2\to5\to4\to3\to0\): accepted, since \(42=7\cdot6\). Moore's refinement starts from \(\{0\}\) and \(\{1,2,3,4,5\}\); state \(3\) reads \(0\) into \(0\), so it splits off; then \(1,4\) (which read \(1\) into \(3\)) separate from \(2,5\). The result has the four classes \(\{0\},\{3\},\{1,4\},\{2,5\}\), matching \(m+a=3+1\).",
 r"\(k=6\)、\(N=42=101010_2\) では余りは \(0\to1\to2\to5\to4\to3\to0\) と動き、\(42=7\cdot6\) なので受理されます。ムーアの細分は \(\{0\}\) と \(\{1,2,3,4,5\}\) から始まります。状態 \(3\) は \(0\) を読むと \(0\) に移るので分かれ、次に \(1\) を読むと \(3\) に移る \(1,4\) が \(2,5\) から分かれます。結果は四つの類 \(\{0\},\{3\},\{1,4\},\{2,5\}\) で、\(m+a=3+1\) と一致します。",
 r"The input is shown without leading zeros, and the automaton accepts the empty string because its value is \(0\). The diagram draws the states on a circle for clarity; merging is shown by shading and dashes rather than by moving states. Reading the bits least significant first needs a different automaton, though for odd \(k\) also one with \(k\) states.",
 r"入力は先頭の 0 を除いて示しています。空の文字列の値は \(0\) なので、オートマトンはそれを受理します。図では見やすさのために状態を円周上に並べ、まとめられる状態は動かさずに網掛けと破線で示しています。ビットを最下位から読むには別のオートマトンが必要ですが、\(k\) が奇数ならそれも \(k\) 状態です。",
 'Why does the DFA for multiples of 8 need only 4 states?','8 の倍数の DFA が 4 状態で足りるのはなぜですか？',
 r"A binary number is a multiple of 8 exactly when its last three bits are 000. The automaton only has to count the trailing zeros seen so far, 0, 1, 2 or at least 3, and that count is all a continuation can ever detect. So the residues fall into four classes: \(\{1,3,5,7\}\), \(\{2,6\}\), \(\{4\}\) and \(\{0\}\).",
 r"二進数が 8 の倍数であるのは、最後の 3 ビットが 000 のときちょうどです。オートマトンはそれまでに見た末尾の 0 の個数、0、1、2、3 以上を数えるだけでよく、続きの文字列が見分けられるのはその個数だけです。ですから剰余は四つの類 \(\{1,3,5,7\}\)、\(\{2,6\}\)、\(\{4\}\)、\(\{0\}\) に分かれます。",
 [p('k',r'Divisor \(k\)',r'除数 \(k\)',2,12,1,6),p('N',r'Input number \(N\)',r'入力の数 \(N\)',0,1023,1,42),p('pos','Bits read','読んだビット数',0,10,1,10)]),
L('nfa-subset','2. From NFA to DFA: the subset construction and its blow-up','2. NFA から DFA へ：部分集合構成法と状態の爆発',
 r"""A nondeterministic finite automaton may have several transitions, or none, for the same state and symbol, and it accepts a word if at least one of its possible runs ends in an accepting state. Nondeterminism looks like extra power, a machine that guesses correctly, but for finite automata it adds none: Rabin and Scott showed in 1959 that every NFA has an equivalent DFA.

Try: Press Play to build the DFA step by step.

The proof is the subset construction. While reading a word, keep track of the set \(S\subseteq Q\) of all states the NFA could be in; that set is the state of the DFA. It starts at \(\{q_0\}\), moves on symbol \(c\) to \(\delta(S,c)=\bigcup_{q\in S}\delta(q,c)\), and accepts when \(S\) contains an accepting state. Only the subsets reachable from \(\{q_0\}\) need to be built, which the experiment does breadth first, one transition at a time.

The price can be exponential, and the language “the \(k\)-th symbol from the end is \(a\)” shows that it must be paid. An NFA needs only \(k+1\) states: it waits in state \(0\), guesses on some \(a\) that this is the one, and counts \(k-1\) further symbols. The subset construction produces exactly \(2^k\) states, one for each pattern of \(a\)'s among the last \(k\) symbols, because the state set records precisely where the guessed \(a\)'s were. No smaller DFA exists.

Take two different words of length \(k\); at some position one has \(a\) and the other \(b\), and appending enough letters to move that position to \(k\)-th from the end makes one word accepted and the other not. So all \(2^k\) words lie in different Myhill–Nerode classes.

Not every language behaves this way: for “contains \(abb\)” the subset construction builds six states, and minimization reduces them to four, one for each prefix of the pattern matched so far, the same idea as the Knuth–Morris–Pratt string search. The gap between NFAs and DFAs matters in practice, in regular-expression engines that compile to automata and in model checking.""",
 r"""非決定性有限オートマトンは、同じ状態と記号に対して遷移がいくつあっても、一つもなくてもかまいません。可能な動きのうち少なくとも一つが受理状態で終われば、その語を受理します。非決定性は、正しく推測する機械という余分な力のように見えますが、有限オートマトンでは力は増えません。ラビンとスコットは 1959 年に、どの NFA にも同値な DFA があることを示しました。

試す：再生を押して DFA を一歩ずつ作ってください。

証明が部分集合構成法です。語を読みながら、NFA がいる可能性のあるすべての状態の集合 \(S\subseteq Q\) を追跡し、その集合を DFA の状態とします。\(\{q_0\}\) から出発し、記号 \(c\) で \(\delta(S,c)=\bigcup_{q\in S}\delta(q,c)\) に移り、\(S\) が受理状態を含むとき受理します。作る必要があるのは \(\{q_0\}\) から到達できる部分集合だけで、実験では幅優先で遷移を一本ずつ作ります。

代償は指数的になることがあり、言語「末尾から \(k\) 番目の記号が \(a\)」は、それを払わなければならないことを示しています。NFA なら \(k+1\) 状態で足ります。状態 \(0\) で待ち、ある \(a\) で「これがそうだ」と推測し、さらに \(k-1\) 個の記号を数えます。部分集合構成法はちょうど \(2^k\) 個の状態を作ります。状態の集合は推測した \(a\) がどこにあったかを正確に記録するので、最後の \(k\) 個の記号の中の \(a\) の並び方ごとに一つの状態があるのです。これより小さい DFA はありません。

長さ \(k\) の異なる二つの語をとると、ある位置で一方は \(a\)、他方は \(b\) です。その位置が末尾から \(k\) 番目になるまで文字を付け加えると、一方は受理され他方は受理されません。ですから \(2^k\) 個の語はすべて異なるマイヒル・ネローデ類にあります。

すべての言語がこうなるわけではありません。「\(abb\) を含む」では部分集合構成法は 6 個の状態を作り、最小化すると 4 個になります。これまでに一致したパターンの接頭辞ごとに一つで、クヌース・モリス・プラットの文字列探索と同じ考え方です。NFA と DFA の差は、オートマトンにコンパイルする正規表現エンジンやモデル検査で実際に問題になります。""",
 [('Transition between sets','集合の遷移',r"\delta_D(S,c)=\bigcup_{q\in S}\delta_N(q,c)"),
  ('Start state','開始状態',r"S_0=\{q_0\}"),
  ('Accepting states','受理状態',r"F_D=\{S: S\cap F_N\ne\varnothing\}"),
  ('Bound on the size','状態数の上界',r"|Q_D|\le2^{|Q_N|}"),
  ('Worst case','最悪の場合',r"\begin{aligned}L_k:\ &|Q_N|=k+1\\&|Q_{D,\min}|=2^k\end{aligned}")],
 r"For \(k=3\) the NFA has states \(0,1,2,3\). From \(\{0\}\), reading \(a\) gives \(\{0,1\}\) and reading \(b\) stays at \(\{0\}\); from \(\{0,1\}\), \(a\) gives \(\{0,1,2\}\) and \(b\) gives \(\{0,2\}\). Continuing, every subset of \(\{1,2,3\}\) together with \(0\) appears, \(8\) states in all, and the four containing \(3\) are accepting. The word \(abb\) leads to \(\{0,3\}\), accepted, while \(bab\) leads to \(\{0,2\}\), rejected.",
 r"\(k=3\) では NFA の状態は \(0,1,2,3\) です。\(\{0\}\) から \(a\) を読むと \(\{0,1\}\)、\(b\) を読むと \(\{0\}\) のままです。\(\{0,1\}\) から \(a\) で \(\{0,1,2\}\)、\(b\) で \(\{0,2\}\) になります。続けると、\(\{1,2,3\}\) のすべての部分集合に \(0\) を加えたものが現れ、全部で \(8\) 状態で、\(3\) を含む四つが受理状態です。語 \(abb\) は \(\{0,3\}\) に導かれて受理され、\(bab\) は \(\{0,2\}\) に導かれて拒否されます。",
 r"The NFAs here have no \(\varepsilon\)-moves; with them the construction first closes each set under \(\varepsilon\)-transitions. For \(k\ge4\) the DFA states are named by the last \(k\) letters they remember (oldest first) instead of by their subsets, which would not fit. The construction never builds the unreachable subsets, which is why the count can stay far below \(2^{k+1}\).",
 r"ここでの NFA には \(\varepsilon\) 遷移がありません。あれば、構成ではまず各集合を \(\varepsilon\) 遷移について閉じます。\(k\ge4\) では、DFA の状態に部分集合の名前は収まらないので、覚えている最後の \(k\) 文字（古いものから順に）で名前をつけています。構成は到達できない部分集合を作らないので、状態数は \(2^{k+1}\) よりずっと少なくてすみます。",
 'Why is state \\(0\\) in every subset built for the language of words whose \\(k\\)-th symbol from the end is \\(a\\)?','末尾から \\(k\\) 番目の記号が \\(a\\) である語の言語で作られるどの部分集合にも状態 \\(0\\) が含まれるのはなぜですか？',
 r"State \(0\) loops on both letters, so whatever has been read, the NFA may still be waiting there for the \(a\) it will guess later. Hence every reachable set contains \(0\), and the reachable sets are exactly \(\{0\}\cup T\) for the \(2^k\) subsets \(T\subseteq\{1,\dots,k\}\).",
 r"状態 \(0\) は両方の文字でループするので、何を読んでいても NFA はあとで推測する \(a\) をまだそこで待っている可能性があります。ですから到達可能なすべての集合は \(0\) を含み、到達可能な集合はちょうど、\(2^k\) 個の部分集合 \(T\subseteq\{1,\dots,k\}\) についての \(\{0\}\cup T\) です。",
 [c('lang','Language','言語',0,1,1,0,[[r'\(k\)-th symbol from the end is \(a\)',r'末尾から \(k\) 番目の記号が \(a\)'],[r'contains \(abb\)',r'\(abb\) を含む']]),p('k',r'\(k\)',r'\(k\)',1,5,1,3)]),
L('pumping-game','3. The pumping lemma as a game, and a grammar that beats it','3. ゲームとしての反復補題と、それを破る文法',
 r"""If a DFA with \(p\) states accepts a word \(w\) of length at least \(p\), then while reading the first \(p\) letters it visits \(p+1\) states, so some state repeats. The letters read between the two visits form a piece \(y\) that takes the automaton round a loop, and the loop can be traversed any number of times.

Try: Drag the two gold bars to choose the split and set \(i\) to pump.

That is the pumping lemma: if \(L\) is regular there is a \(p\) such that every \(w\in L\) with \(|w|\ge p\) splits as \(w=xyz\) with \(|xy|\le p\), \(|y|\ge1\) and \(xy^iz\in L\) for every \(i\ge0\). Its quantifiers alternate, so a proof that a language is not regular reads best as a game. The opponent, defending regularity, names \(p\). You choose a word \(w\in L\) with \(|w|\ge p\). The opponent splits it, respecting \(|xy|\le p\) and \(|y|\ge1\). You choose \(i\). If \(xy^iz\notin L\) you win, and if you can always win, \(L\) is not regular.

Against \(L=\{a^nb^n\}\) the winning move is \(w=a^pb^p\): the condition \(|xy|\le p\) forces \(y\) into the block of \(a\)'s, so \(y=a^j\) with \(j\ge1\), and pumping with \(i=0\) or \(i=2\) changes the number of \(a\)'s but not of \(b\)'s. Intuitively a finite automaton cannot count to an unbounded \(n\).

A context-free grammar can: \(S\to aSb\mid\varepsilon\) generates exactly \(\{a^nb^n\}\), each application adding one \(a\) on the left and one \(b\) on the right. Its parse trees have a long spine of \(S\)'s, and the context-free pumping lemma comes from the same pigeonhole argument applied to that spine: a nonterminal repeats on a long path, and the subtree between the repeats can be copied or removed, pumping two pieces \(v\) and \(x\) at once, \(uv^iwx^iy\in L\). Here \(v=a\) and \(x=b\), so pumping keeps the balance. Applied to \(\{a^nb^nc^n\}\), where two pumped pieces cannot keep three counts equal, the same game shows that some languages are not even context free.""",
 r"""\(p\) 状態の DFA が長さ \(p\) 以上の語 \(w\) を受理するなら、最初の \(p\) 文字を読むあいだに \(p+1\) 個の状態を訪れるので、ある状態が繰り返されます。二度の訪問のあいだに読んだ文字は、オートマトンをループに沿って一周させる部分 \(y\) をなし、そのループは何周してもかまいません。

試す：金色の二本の棒をドラッグして分け方を選び、\(i\) を決めて反復してください。

これが反復補題です。\(L\) が正規なら、ある \(p\) があって、\(|w|\ge p\) のどの \(w\in L\) も、\(|xy|\le p\)、\(|y|\ge1\) で、すべての \(i\ge0\) について \(xy^iz\in L\) となるように \(w=xyz\) と分けられます。量化子が交互に並ぶので、言語が正規でないことの証明はゲームとして読むとわかりやすくなります。正規性を守る相手が \(p\) を指定します。あなたは \(|w|\ge p\) となる語 \(w\in L\) を選びます。相手は \(|xy|\le p\) と \(|y|\ge1\) を守ってそれを分けます。あなたが \(i\) を選びます。\(xy^iz\notin L\) ならあなたの勝ちで、いつでも勝てるなら \(L\) は正規ではありません。

\(L=\{a^nb^n\}\) に対する勝ち手は \(w=a^pb^p\) です。条件 \(|xy|\le p\) により \(y\) は \(a\) の並びの中に入るので、\(j\ge1\) として \(y=a^j\) となり、\(i=0\) や \(i=2\) で反復すると \(a\) の個数は変わりますが \(b\) の個数は変わりません。直観的には、有限オートマトンは際限のない \(n\) まで数えられないのです。

文脈自由文法は数えられます。\(S\to aSb\mid\varepsilon\) はちょうど \(\{a^nb^n\}\) を生成し、規則を一回使うたびに左に \(a\) を一つ、右に \(b\) を一つ加えます。その構文木には \(S\) の長い背骨があり、文脈自由言語の反復補題は同じ鳩の巣論法をその背骨に当てはめて得られます。長い道の上で非終端記号が繰り返され、繰り返しのあいだの部分木は複製することも取り除くこともでき、二つの部分 \(v\) と \(x\) が同時に反復されて \(uv^iwx^iy\in L\) となります。ここでは \(v=a\)、\(x=b\) なので、反復しても釣り合いは保たれます。\(\{a^nb^nc^n\}\) に当てはめると、反復する二つの部分では三つの個数を等しく保てないので、同じゲームから、文脈自由ですらない言語があることがわかります。""",
 [('Pumping lemma','反復補題',r"\begin{aligned}&L\ \text{regular}\Rightarrow\exists p\ \forall w\in L,\ |w|\ge p\\&\quad\exists\, w=xyz:\ |xy|\le p,\ |y|\ge1,\\&\quad\forall i\ge0:\ xy^iz\in L\end{aligned}"),
  ('Grammar','文法',r"S\to aSb\mid\varepsilon")],
 r"With \(p=4\), \(w=aaaabbbb\). If the opponent splits \(x=a\), \(y=aa\), \(z=abbbb\), then \(i=2\) gives \(xy^2z=a^6b^4\notin L\) and \(i=0\) gives \(a^2b^4\notin L\). Whatever the split, \(y=a^j\) with \(1\le j\le4\), and \(xy^iz=a^{4+(i-1)j}b^4\) is in \(L\) only for \(i=1\). In the grammar, pumping the repeated \(S\) with \(i=2\) turns the tree for \(a^4b^4\) into one for \(a^5b^5\).",
 r"\(p=4\) では \(w=aaaabbbb\) です。相手が \(x=a\)、\(y=aa\)、\(z=abbbb\) と分けるなら、\(i=2\) で \(xy^2z=a^6b^4\notin L\)、\(i=0\) で \(a^2b^4\notin L\) です。どう分けても \(1\le j\le4\) として \(y=a^j\) で、\(xy^iz=a^{4+(i-1)j}b^4\) が \(L\) に入るのは \(i=1\) のときだけです。文法では、繰り返す \(S\) を \(i=2\) で反復すると、\(a^4b^4\) の構文木が \(a^5b^5\) の構文木になります。",
 r"The pumping lemma is a necessary condition only: some non-regular languages satisfy it, and Myhill–Nerode is then the sharper tool. The game must be won for every split the opponent can make, not just one. The tree is drawn with each \(a\) and \(b\) at the depth where it is generated and dotted lines down to the word it yields; the gold band marks the copies added by pumping, and with \(i=0\) one layer is removed.",
 r"反復補題は必要条件にすぎず、正規でないのにこれを満たす言語もあります。そのときはマイヒル・ネローデの定理がより鋭い道具です。ゲームには、相手が選べるどの分け方に対しても勝たなければならず、一つだけでは足りません。構文木では各 \(a\) と \(b\) を生成される深さに描き、生成される語まで点線で下ろしています。金色の帯は反復で加わった複製を示し、\(i=0\) では層が一つ取り除かれます。",
 'Why must \\(y\\) consist of \\(a\\)\u2019s only when \\(w=a^pb^p\\)?','\\(w=a^pb^p\\) のとき、\\(y\\) が \\(a\\) だけからなるのはなぜですか？',
 r"The split must satisfy \(|xy|\le p\), and the first \(p\) letters of \(a^pb^p\) are all \(a\). So \(x\) and \(y\) lie in that block, \(y=a^j\) with \(j\ge1\), and pumping changes the count of \(a\)'s while leaving the \(b\)'s alone.",
 r"分け方は \(|xy|\le p\) を満たさなければならず、\(a^pb^p\) の最初の \(p\) 文字はすべて \(a\) です。ですから \(x\) と \(y\) はその並びの中にあり、\(j\ge1\) として \(y=a^j\) で、反復すると \(a\) の個数は変わりますが \(b\) はそのままです。",
 [p('p',r'Pumping length \(p\)',r'反復長 \(p\)',2,8,1,4),p('x',r'\(|x|\)',r'\(|x|\)',0,7,1,1),p('y',r'\(|y|\)',r'\(|y|\)',1,8,1,2),p('i',r'Pump count \(i\)',r'反復回数 \(i\)',0,4,1,2)])])
