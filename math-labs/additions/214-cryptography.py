# Addition by hand: cryptography, discrete logarithms, Diffie-Hellman and lattices (exec'd by build.py). Lab 3 is 3D.
add_expansion('cryptography','Cryptography: discrete logarithms, Diffie–Hellman and lattices','暗号理論：離散対数、ディフィー–ヘルマン鍵共有、格子',
 r"""Modern cryptography rests on problems that are easy in one direction and, as far as anyone knows, hard in the other. Multiplying two primes takes microseconds; factoring their product, if each has a thousand bits, is beyond every computer ever built. Raising \(g\) to the power \(a\) modulo a prime \(p\) takes about \(2\log_2a\) multiplications by repeated squaring; recovering \(a\) from \(g^a\bmod p\), the discrete logarithm, has no known efficient algorithm.

In 1976 Whitfield Diffie and Martin Hellman turned the second asymmetry into a way for two strangers to agree on a secret over a public channel: Alice sends \(A=g^a\), Bob sends \(B=g^b\), and each raises what they receive to their own secret, arriving at the same key \(K=g^{ab}\), while an eavesdropper sees only \(g\), \(p\), \(A\) and \(B\).

How hard is the eavesdropper's task? Trying every exponent takes about \(p\) steps, but Shanks's baby-step giant-step algorithm takes about \(\sqrt p\), and Pollard's methods match it with almost no memory, which is why real primes have thousands of bits. The same algorithms set the sizes of RSA keys, whose security needs large primes that are found by testing random numbers: Fermat's little theorem gives a quick test, and Miller and Rabin sharpened it into one that every composite fails for at least three bases in four.

Lattices, the integer combinations of a few vectors, supply the third kind of hardness. In two or three dimensions finding a short vector of a lattice is easy, and in 1982 Lenstra, Lenstra and Lovász gave an algorithm, LLL, that finds a reasonably short one in any dimension in polynomial time. LLL broke the knapsack ciphers of the late 1970s, but finding the shortest vector exactly in dimension several hundred is believed hard even for quantum computers, and the encryption standards chosen in 2024 to survive them are built on lattices.

The experiments run Diffie–Hellman in small prime fields and break it, test numbers for primality and factor them with the rho method, and reduce a lattice basis in three dimensions beside an LLL attack on a knapsack.""",
 r"""現代の暗号は、一方向にはやさしく、知られている限り逆方向には難しい問題の上に成り立っています。2 つの素数を掛けるのはマイクロ秒で済みますが、それぞれが 1000 ビットあれば、その積を因数分解することはこれまでに作られたどの計算機にもできません。素数 \(p\) を法として \(g\) を \(a\) 乗するには、繰り返し 2 乗によって約 \(2\log_2a\) 回の掛け算で足りますが、\(g^a\bmod p\) から \(a\) を取り戻す離散対数には、効率のよいアルゴリズムが知られていません。

1976 年にウィットフィールド・ディフィーとマーティン・ヘルマンは、この 2 つ目の非対称性を、見知らぬ 2 人が公開の通信路で秘密を共有する方法に変えました。アリスは \(A=g^a\) を、ボブは \(B=g^b\) を送り、受け取ったものをそれぞれ自分の秘密で累乗すると、同じ鍵 \(K=g^{ab}\) に行き着きます。盗聴者に見えるのは \(g\)、\(p\)、\(A\)、\(B\) だけです。

盗聴者の仕事はどれほど難しいのでしょうか。すべての指数を試すと約 \(p\) ステップかかりますが、シャンクスのベビーステップ・ジャイアントステップ法なら約 \(\sqrt p\) で済み、ポラードの方法はほとんどメモリを使わずにこれに並びます。実際の素数が数千ビットもあるのはそのためです。同じアルゴリズムが RSA 鍵の大きさも決めています。RSA の安全性には大きな素数が必要で、それはランダムな数を判定して見つけます。フェルマーの小定理が手早い判定を与え、ミラーとラビンはそれを、どの合成数も少なくとも 4 つに 3 つの底で失格になる判定へと研ぎ澄ましました。

いくつかのベクトルの整数係数の結合である格子は、3 つ目の種類の難しさを与えます。2 次元や 3 次元では格子の短いベクトルを見つけるのはやさしく、1982 年にレンストラ、レンストラ、ロヴァースは、どの次元でもそこそこ短いベクトルを多項式時間で見つけるアルゴリズム LLL を与えました。LLL は 1970 年代後半のナップサック暗号を破りましたが、数百次元で最短ベクトルを正確に見つけることは量子計算機にとっても難しいと信じられており、それに耐えるよう 2024 年に選ばれた暗号の標準は格子の上に作られています。

ここでの実験では、小さな素体でディフィー・ヘルマン鍵共有を行ってそれを破り、数の素数性を判定してロー法で因数分解し、3 次元で格子の基底を簡約しながら、ナップサックへの LLL 攻撃を並べて見ます。""",
 'foundations','Modular arithmetic, Fermat\'s little theorem and the Euclidean algorithm; vectors, dot products and the Gram–Schmidt process','合同算術、フェルマーの小定理とユークリッドの互除法、ベクトル、内積、グラム・シュミットの直交化',
 'D. Boneh and V. Shoup · A Graduate Course in Applied Cryptography','https://toc.cryptobook.us/',[
L('crypt-diffie-hellman','1. Diffie–Hellman in a prime field, and breaking it by baby-step giant-step','1. 素体でのディフィー・ヘルマン鍵共有と、ベビーステップ・ジャイアントステップによる解読',
 r"""Work in the multiplicative group of nonzero residues modulo a prime \(p\). It is cyclic of order \(p-1\): there is a generator \(g\) whose powers \(g^0,g^1,\ldots,g^{p-2}\) run through every nonzero residue, and \(g\) is a generator exactly when \(g^{(p-1)/q}\not\equiv1\) for every prime \(q\) dividing \(p-1\). The experiment uses safe primes, \(p=2q+1\) with \(q\) prime, and the smallest generator.

Try: Compare the scattered points on the left with the circle on the right, and find where a giant step lands on the arc.

Alice picks a secret \(a\) and publishes \(A=g^a\bmod p\); Bob picks \(b\) and publishes \(B=g^b\); Alice computes \(B^a\) and Bob \(A^b\), and both equal \(g^{ab}\). The left panel shows why this is safe for large \(p\): the points \((x,g^x\bmod p)\) scatter with no visible order, so seeing \(A\) gives no hint of where \(a\) lies. An eavesdropper who could compute discrete logarithms would recover \(a\) from \(A\) and then \(K=B^a\). The obvious attack tries \(x=0,1,2,\ldots\) and needs about \(p/2\) multiplications on average.

Shanks's baby-step giant-step does far better. Put \(m=\lceil\sqrt{p-1}\rceil\) and write the unknown \(a=im+j\) with \(0\le i,j<m\). Then \(g^a=A\) becomes \(g^j=A\,(g^{-m})^i\). Tabulate the baby steps \(g^j\) for \(j<m\) in a hash table, then walk the giant steps \(A,\,Ag^{-m},\,Ag^{-2m},\ldots\) until one lands in the table: at most \(2m\approx2\sqrt p\) group operations and \(m\) stored values. The right panel draws the search on the circle of exponents: the baby steps fill an arc of length \(m\), and the giant steps jump back from \(A\) by \(m\) at a time, so they cannot jump over the arc.

Generic algorithms, which use the group only through its operation, can never beat \(\sqrt p\) by more than a constant (Shoup, 1997), so a key of \(n\) bits gives at most about \(n/2\) bits of security; in \(\mathbb Z_p^*\) the index calculus does better still, which is why finite-field Diffie–Hellman needs primes of 2048 bits while elliptic curves of 256 bits suffice.""",
 r"""素数 \(p\) を法とする 0 でない剰余の乗法群で考えます。この群は位数 \(p-1\) の巡回群です。生成元 \(g\) があってそのべき \(g^0,g^1,\ldots,g^{p-2}\) が 0 でないすべての剰余を走り、\(g\) が生成元であるのは、\(p-1\) を割るすべての素数 \(q\) について \(g^{(p-1)/q}\not\equiv1\) となるときちょうどです。実験では安全素数 \(p=2q+1\)（\(q\) は素数）と最小の生成元を使います。

試す：左の点の散らばりと右の円を見比べ、ジャイアントステップが弧に届く場所を探してください。

アリスは秘密 \(a\) を選んで \(A=g^a\bmod p\) を公開し、ボブは \(b\) を選んで \(B=g^b\) を公開します。アリスは \(B^a\) を、ボブは \(A^b\) を計算し、どちらも \(g^{ab}\) に等しくなります。左のパネルは、\(p\) が大きいとこれが安全である理由を示しています。点 \((x,g^x\bmod p)\) は目に見える秩序なく散らばり、\(A\) を見ても \(a\) がどこにあるかの手がかりになりません。離散対数を計算できる盗聴者は \(A\) から \(a\) を取り戻し、それから \(K=B^a\) を得ます。素朴な攻撃は \(x=0,1,2,\ldots\) を試し、平均で約 \(p/2\) 回の掛け算が必要です。

シャンクスのベビーステップ・ジャイアントステップ法はずっとうまくいきます。\(m=\lceil\sqrt{p-1}\rceil\) とおき、未知の \(a\) を \(0\le i,j<m\) で \(a=im+j\) と書くと、\(g^a=A\) は \(g^j=A\,(g^{-m})^i\) となります。ベビーステップ \(g^j\)（\(j<m\)）をハッシュ表に記録し、ジャイアントステップ \(A,\,Ag^{-m},\,Ag^{-2m},\ldots\) を表に入るまでたどります。群演算は多くても \(2m\approx2\sqrt p\) 回、記憶する値は \(m\) 個です。右のパネルは探索を指数の円の上に描いています。ベビーステップが長さ \(m\) の弧を埋め、ジャイアントステップは \(A\) から \(m\) ずつ戻るので、弧を飛び越えることはできません。

群をその演算を通してしか使わない汎用アルゴリズムは、定数倍を除いて \(\sqrt p\) より速くなれません（ショウプ、1997 年）。したがって \(n\) ビットの鍵は高々約 \(n/2\) ビットの安全性しか与えません。\(\mathbb Z_p^*\) では指数計算法がさらにうまくいくので、有限体のディフィー・ヘルマンには 2048 ビットの素数が必要ですが、楕円曲線なら 256 ビットで足ります。""",
 [('Public values','公開する値',r"\begin{aligned}A&=g^a\\B&=g^b\end{aligned}"),
  ('Shared key','共有する鍵',r"K=B^a=A^b=g^{ab}\pmod p"),
  ('Baby-step giant-step','ベビーステップ・ジャイアントステップ',r"\begin{aligned}a=im+j:&\ g^j=A\,(g^{-m})^i\\&\ {}m=\lceil\sqrt{p-1}\rceil\end{aligned}")],
 r"With \(p=1019\) and \(g=2\), secrets \(a=123\) and \(b=456\) give \(A=567\), \(B=635\) and the shared key \(K=137\). Baby-step giant-step with \(m=32\) stores \(32\) baby steps; the fourth giant step, \(i=3\), equals the baby step with \(j=27\), so \(a=3\cdot32+27=123\) after \(35\) operations instead of about \(500\).",
 r"\(p=1019\)、\(g=2\) で秘密を \(a=123\)、\(b=456\) とすると、\(A=567\)、\(B=635\)、共有鍵 \(K=137\) です。\(m=32\) のベビーステップ・ジャイアントステップ法は \(32\) 個のベビーステップを記録し、4 つ目のジャイアントステップ \(i=3\) が \(j=27\) のベビーステップに一致するので、約 \(500\) 回ではなく \(35\) 回の演算で \(a=3\cdot32+27=123\) が得られます。",
 r"Textbook Diffie–Hellman has no authentication: a man in the middle can run one exchange with Alice and another with Bob. Real protocols sign the exchange and use primes of at least 2048 bits (or elliptic curves), and work in a subgroup of large prime order. The circle of exponents places each residue at its logarithm, which only the figure can know.",
 r"教科書どおりのディフィー・ヘルマン鍵共有には認証がありません。中間者がアリスと 1 回、ボブと別の 1 回の鍵交換を行えてしまいます。実際のプロトコルは交換に署名し、2048 ビット以上の素数（または楕円曲線）を使い、大きな素数位数の部分群の中で計算します。指数の円は各剰余をその対数の位置に置いていますが、それを知りうるのは図だけです。",
 r'Why does baby-step giant-step need about \(\sqrt p\) operations rather than \(p\)?',r'ベビーステップ・ジャイアントステップ法の演算回数が、\(p\) ではなく \(\sqrt p\) 程度で済むのはなぜですか？',
 r"Writing \(a=im+j\) splits one search over about \(p\) exponents into two searches over \(m\approx\sqrt p\) values each, matched through a table: a meet-in-the-middle trade of memory for time.",
 r"\(a=im+j\) と書くことで、約 \(p\) 個の指数にわたる 1 つの探索が、それぞれ \(m\approx\sqrt p\) 個の値にわたる 2 つの探索に分かれ、表を通して突き合わされます。メモリを時間と引き換える中間一致法です。",
 [c('pi',r'Safe prime \(p\)',r'安全素数 \(p\)',0,7,1,3,[[q,q] for q in ['107','263','719','1019','2579','5087','10007','20123']]),p('a',r"Alice's secret \(a\)",r'アリスの秘密 \(a\)',2,20000,1,123),p('b',r"Bob's secret \(b\)",r'ボブの秘密 \(b\)',2,20000,1,456)]),
L('crypt-primality','2. Primality and factoring: Miller–Rabin witnesses and Pollard\'s rho','2. 素数判定と素因数分解：ミラー・ラビンの証人とポラードのロー法',
 r"""Fermat's little theorem says \(a^{p-1}\equiv1\pmod p\) for a prime \(p\) and any \(a\) it does not divide, so a single \(a\) with \(a^{n-1}\not\equiv1\pmod n\) proves \(n\) composite without finding a factor. The converse fails: some composites pass for many bases, and the Carmichael numbers, the first being \(561=3\cdot11\cdot17\), pass for every base coprime to them (Korselt: \(n\) is squarefree and \(p-1\mid n-1\) for each prime \(p\mid n\)).

Try: Pick \(n\) and \(c\). The left panel colors every base of the chosen \(n\).

Miller and Rabin close the gap with one more fact about primes: modulo a prime the only square roots of \(1\) are \(\pm1\). Write \(n-1=2^sd\) with \(d\) odd and look at \(a^d,a^{2d},\ldots,a^{2^sd}\), each the square of the last. If \(n\) is prime the sequence ends at \(1\), and the term before the first \(1\) must be \(-1\) (or the sequence starts at \(1\)). A base for which this fails is a witness; a base for which it holds although \(n\) is composite is a strong liar.

Rabin proved that an odd composite \(n>9\) has at most \(\varphi(n)/4\) strong liars, so \(k\) random bases let a composite through with probability at most \(4^{-k}\), and for \(n<3.3\times10^{24}\) the first thirteen primes as bases decide primality outright.

Testing tells us \(n\) is composite but not how to split it. Pollard's rho method of 1975 iterates \(x\mapsto x^2+c\bmod n\). Seen modulo an unknown prime factor \(p\), the sequence lives in a set of only \(p\) values, so by the birthday paradox it repeats after about \(\sqrt{\pi p/2}\) steps, and from then on it cycles: a tail of length \(\mu\) and a loop of length \(\lambda\), the shape of the Greek letter \(\rho\).

Floyd's method runs a tortoise \(x_i\) and a hare \(x_{2i}\); they agree modulo \(p\) as soon as \(i\) is a multiple of \(\lambda\) past the tail, and then \(\gcd(x_i-x_{2i},n)\) is divisible by \(p\), usually equal to it. The work is about \(\sqrt p\le n^{1/4}\) steps, and when the gcd comes out as \(n\) itself one simply changes \(c\).""",
 r"""フェルマーの小定理によれば、素数 \(p\) とそれで割り切れない任意の \(a\) について \(a^{p-1}\equiv1\pmod p\) なので、\(a^{n-1}\not\equiv1\pmod n\) となる \(a\) が 1 つあれば、因数を見つけなくても \(n\) が合成数であると証明できます。逆は成り立ちません。多くの底で通ってしまう合成数があり、最初が \(561=3\cdot11\cdot17\) であるカーマイケル数は、互いに素なすべての底で通ってしまいます（コルセルト：\(n\) が平方因子をもたず、\(n\) を割る各素数 \(p\) について \(p-1\mid n-1\)）。

試す：\(n\) と \(c\) を選んでください。左のパネルは、選んだ \(n\) のすべての底を色分けしています。

ミラーとラビンは、素数についてもう 1 つの事実を使ってこの隙間を閉じました。素数を法とすると、\(1\) の平方根は \(\pm1\) だけです。\(d\) を奇数として \(n-1=2^sd\) と書き、\(a^d,a^{2d},\ldots,a^{2^sd}\) を見ます。それぞれは前の項の 2 乗です。\(n\) が素数なら数列は \(1\) で終わり、最初の \(1\) の直前の項は \(-1\) でなければなりません（あるいは数列が \(1\) から始まります）。これが成り立たない底が証人で、\(n\) が合成数なのに成り立つ底が強い偽証者です。

ラビンは、奇数の合成数 \(n>9\) の強い偽証者は高々 \(\varphi(n)/4\) 個であることを証明しました。したがってランダムな \(k\) 個の底で合成数が通り抜ける確率は高々 \(4^{-k}\) で、\(n<3.3\times10^{24}\) では最初の 13 個の素数を底にすれば素数かどうかが確定します。

判定は \(n\) が合成数であることを教えますが、どう分けるかは教えません。1975 年のポラードのロー法は \(x\mapsto x^2+c\bmod n\) を繰り返します。未知の素因数 \(p\) を法として見ると、数列は \(p\) 個の値しかない集合の中にあるので、誕生日のパラドックスにより約 \(\sqrt{\pi p/2}\) ステップで繰り返し、それ以降は周期的になります。長さ \(\mu\) の尾と長さ \(\lambda\) のループで、ギリシャ文字 \(\rho\) の形です。

フロイドの方法は亀 \(x_i\) とうさぎ \(x_{2i}\) を走らせます。両者は \(i\) が尾を越えた \(\lambda\) の倍数になったとたんに \(p\) を法として一致し、そのとき \(\gcd(x_i-x_{2i},n)\) は \(p\) で割り切れ、たいていは \(p\) そのものです。手間は約 \(\sqrt p\le n^{1/4}\) ステップで、gcd が \(n\) 自身になったときは \(c\) を変えるだけです。""",
 [('Miller–Rabin test','ミラー・ラビン判定',r"\begin{aligned}n-1=2^sd:&\ a^d\equiv1\\&\ \text{or}\ a^{2^rd}\equiv-1\ (r<s)\end{aligned}"),
  ('Number of strong liars','強い偽証者の数',r"\#\{\text{strong liars}\}\le\tfrac{\varphi(n)}4"),
  ("Pollard's rho",'ポラードのロー法',r"\begin{aligned}&x_{i+1}=x_i^2+c\\&\gcd(x_i-x_{2i},n)\end{aligned}")],
 r"\(561\): \(n-1=2^4\cdot35\). Every one of the \(320\) bases coprime to \(561\) is a Fermat liar, but only \(10\) are strong liars, far below the bound \(\varphi(561)/4=80\); base \(2\) gives \(2^{35}\equiv263\), then \(166\), \(67\), \(1\): a square root of \(1\) other than \(\pm1\), so \(561\) is composite. For \(10403=101\cdot103\) with \(c=1\) the sequence modulo \(101\) has tail \(\mu=8\) and loop \(\lambda=9\), and the tortoise and hare meet at \(i=9\), giving \(\gcd=101\).",
 r"\(561\) では \(n-1=2^4\cdot35\) です。\(561\) と互いに素な \(320\) 個の底はすべてフェルマーの偽証者ですが、強い偽証者は \(10\) 個だけで、上界 \(\varphi(561)/4=80\) を大きく下回ります。底 \(2\) では \(2^{35}\equiv263\)、続いて \(166\)、\(67\)、\(1\) となり、\(\pm1\) 以外の \(1\) の平方根が現れるので \(561\) は合成数です。\(10403=101\cdot103\) で \(c=1\) のとき、\(101\) を法とした数列の尾は \(\mu=8\)、ループは \(\lambda=9\) で、亀とうさぎは \(i=9\) で出会い、\(\gcd=101\) が得られます。",
 r"Miller–Rabin with random bases is a probabilistic test: it never calls a prime composite, but it can, with small probability, call a composite prime. The AKS test of 2002 decides primality deterministically in polynomial time but is slower in practice. The rho method finds small factors fast; numbers made of two large primes, as in RSA, need the number field sieve.",
 r"ランダムな底によるミラー・ラビン判定は確率的な判定です。素数を合成数と判定することはありませんが、小さな確率で合成数を素数と判定することがあります。2002 年の AKS 判定は素数性を決定的に多項式時間で判定しますが、実用上は遅いのです。ロー法は小さな因数を速く見つけますが、RSA のように 2 つの大きな素数からなる数には数体ふるい法が必要です。",
 r'Why is a base that makes some term of the Miller–Rabin sequence a square root of \(1\) other than \(\pm1\) a proof that \(n\) is composite?',r'ミラー・ラビン判定の数列のある項が \(\pm1\) 以外の \(1\) の平方根になる底があると、\(n\) が合成数であることの証明になるのはなぜですか？',
 r"If \(x^2\equiv1\) with \(x\not\equiv\pm1\pmod n\), then \(n\) divides \((x-1)(x+1)\) but neither factor, so \(n\) cannot be prime; in fact \(\gcd(x-1,n)\) is a proper factor.",
 r"\(x\not\equiv\pm1\pmod n\) で \(x^2\equiv1\) なら、\(n\) は \((x-1)(x+1)\) を割りますがどちらの因数も割らないので、\(n\) は素数ではありえません。実際 \(\gcd(x-1,n)\) が真の約数になります。",
 [c('ni',r'Number \(n\)',r'数 \(n\)',0,11,1,9,[['561','561'],['1105','1105'],['1729','1729'],['2047','2047'],['3277','3277'],['4033','4033'],['8911','8911'],['1003','1003'],['8051','8051'],['10403','10403'],['997','997'],['7919','7919']]),p('c',r'Rho constant \(c\)',r'ロー法の定数 \(c\)',1,9,1,1)]),
L('crypt-lattice-lll','3. Lattices and LLL: short vectors in 3D, and how reduction breaks knapsack ciphers','3. 格子と LLL：3 次元の短いベクトルと、簡約がナップサック暗号を破るしくみ',
 r"""A lattice is the set of integer combinations \(\sum n_i\mathbf b_i\) of linearly independent vectors \(\mathbf b_1,\ldots,\mathbf b_d\). The same lattice has infinitely many bases, related by integer matrices of determinant \(\pm1\), and all their cells have the same volume \(|\det B|\). Some bases are good, short and nearly orthogonal, and some are bad, long and nearly parallel; the orthogonality defect \(\prod|\mathbf b_i|/|\det B|\), which is \(1\) exactly for an orthogonal basis, measures how bad.

Try: In three dimensions the experiment shows the hidden lattice appear: drag \(\mathbf b_3\) and watch the long orange cell and the short blue one keep the same volume. Change the message and \(\delta\).

A bad basis hides the lattice's short vectors, and finding them is the shortest vector problem. In the plane Lagrange and Gauss solved it by repeatedly subtracting the nearest integer multiple of the shorter vector from the longer, a two-dimensional Euclidean algorithm. In 1982 Arjen Lenstra, Hendrik Lenstra and László Lovász extended the idea to any dimension.

LLL keeps the Gram–Schmidt vectors \(\mathbf b_i^*\) and coefficients \(\mu_{ij}=\mathbf b_i\cdot\mathbf b_j^*/|\mathbf b_j^*|^2\), size-reduces each vector so that \(|\mu_{ij}|\le\tfrac12\), and swaps neighbors whenever the Lovász condition \(|\mathbf b_k^*|^2\ge(\delta-\mu_{k,k-1}^2)|\mathbf b_{k-1}^*|^2\) fails. Each swap shrinks a positive integer potential by a factor \(\delta<1\), so the algorithm stops in polynomial time, and the first reduced vector is at most \(2^{(d-1)/2}\) times as long as the shortest (for \(\delta=\tfrac34\)); in practice it does much better.

The cryptographic use is the subset-sum, or knapsack, problem: given weights \(a_1,\ldots,a_n\) and \(s=\sum a_ix_i\) with bits \(x_i\), find the bits. Merkle and Hellman built a public-key cipher on it in 1978. Put the rows \((2\mathbf e_i,Na_i)\) and \((1,\ldots,1,Ns)\) in a lattice: the combination \(\sum x_i(\text{row }i)-(\text{last row})\) is \((2x_1-1,\ldots,2x_n-1,0)\), of length \(\sqrt n\), far shorter than anything else when the density \(n/\log_2\max a_i\) is below about \(0.94\), and LLL finds it. Shamir broke Merkle–Hellman in 1982 and lattice reduction finished off its variants.""",
 r"""格子とは、一次独立なベクトル \(\mathbf b_1,\ldots,\mathbf b_d\) の整数係数の結合 \(\sum n_i\mathbf b_i\) 全体の集合です。同じ格子には、行列式 \(\pm1\) の整数行列で互いに移り合う無数の基底があり、それらの胞の体積はすべて同じ \(|\det B|\) です。短くほぼ直交するよい基底もあれば、長くほぼ平行な悪い基底もあります。直交性の欠陥 \(\prod|\mathbf b_i|/|\det B|\) は直交基底でちょうど \(1\) になり、悪さの程度を測ります。

試す：3 次元の実験では、隠れた格子が現れる様子が見えます。\(\mathbf b_3\) をドラッグすると、長いオレンジの胞と短い青い胞が同じ体積を保つのがわかります。メッセージと \(\delta\) を変えてみてください。

悪い基底は格子の短いベクトルを隠しており、それを見つけるのが最短ベクトル問題です。平面ではラグランジュとガウスが、長いほうのベクトルから短いほうの最も近い整数倍を繰り返し引くことで解きました。2 次元のユークリッドの互除法です。1982 年にアリエン・レンストラ、ヘンドリク・レンストラ、ラースロー・ロヴァースはこの考えを任意の次元に広げました。

LLL はグラム・シュミットのベクトル \(\mathbf b_i^*\) と係数 \(\mu_{ij}=\mathbf b_i\cdot\mathbf b_j^*/|\mathbf b_j^*|^2\) を保ち、\(|\mu_{ij}|\le\tfrac12\) となるように各ベクトルを大きさについて簡約し、ロヴァースの条件 \(|\mathbf b_k^*|^2\ge(\delta-\mu_{k,k-1}^2)|\mathbf b_{k-1}^*|^2\) が破れるたびに隣どうしを入れ替えます。入れ替えのたびに正の整数のポテンシャルが \(\delta<1\) 倍に縮むので、アルゴリズムは多項式時間で止まり、簡約後の最初のベクトルは最短ベクトルの \(2^{(d-1)/2}\) 倍以内です（\(\delta=\tfrac34\) のとき）。実際にはずっとよい結果になります。

暗号での使い道は部分和、つまりナップサック問題です。重み \(a_1,\ldots,a_n\) とビット \(x_i\) による \(s=\sum a_ix_i\) が与えられたとき、ビットを求めます。マークルとヘルマンは 1978 年にこれを使って公開鍵暗号を作りました。行 \((2\mathbf e_i,Na_i)\) と \((1,\ldots,1,Ns)\) で格子を作ると、結合 \(\sum x_i(\text{第 }i\text{ 行})-(\text{最後の行})\) は長さ \(\sqrt n\) の \((2x_1-1,\ldots,2x_n-1,0)\) で、密度 \(n/\log_2\max a_i\) が約 \(0.94\) 未満なら他のどのベクトルよりもずっと短く、LLL がそれを見つけます。シャミアは 1982 年にマークル・ヘルマン暗号を破り、格子簡約がその変種にとどめを刺しました。""",
 [('Size reduction','サイズ簡約',r"|\mu_{ij}|\le\tfrac12"),
  ('Lovász condition','ロヴァース条件',r"|\mathbf b_k^*|^2\ge(\delta-\mu_{k,k-1}^2)\,|\mathbf b_{k-1}^*|^2"),
  ('Short vector of a knapsack','ナップサックの短いベクトル',r"\begin{aligned}&\sum_ix_i(2\mathbf e_i,Na_i)-(\mathbf 1,Ns)\\&\quad=(2\mathbf x-\mathbf 1,0)\end{aligned}")],
 r"With \(\mathbf b_3=(5,7,4)\) the determinant is \(2\), and the given basis has lengths \(3.74\), \(6.16\) and \(9.49\), an orthogonality defect of about \(109\). LLL with \(\delta=0.75\) needs one swap and returns \((-1,-1,0)\), \((0,1,1)\), \((1,0,1)\), each of length \(\sqrt2\), with defect \(\sqrt2\approx1.41\): the face-centered cubic lattice was hiding behind the long vectors.",
 r"\(\mathbf b_3=(5,7,4)\) のとき行列式は \(2\) で、与えられた基底の長さは \(3.74\)、\(6.16\)、\(9.49\)、直交性の欠陥は約 \(109\) です。\(\delta=0.75\) の LLL は 1 回の入れ替えで \((-1,-1,0)\)、\((0,1,1)\)、\((1,0,1)\) を返します。どれも長さ \(\sqrt2\) で、欠陥は \(\sqrt2\approx1.41\) です。長いベクトルの陰に面心立方格子が隠れていたのです。",
 r"LLL is guaranteed only to approximate the shortest vector, with a factor exponential in the dimension; in dimensions of a few hundred, as in modern lattice cryptography, no known algorithm, classical or quantum, finds short enough vectors, which is the basis of the ML-KEM and ML-DSA standards. The knapsack attack works because these weights are random and low density; the original Merkle–Hellman scheme was broken by exploiting its trapdoor structure.",
 r"LLL が保証するのは最短ベクトルの近似だけで、その倍率は次元について指数的です。現代の格子暗号のように数百次元になると、古典的にも量子的にも、十分に短いベクトルを見つける既知のアルゴリズムはありません。これが ML-KEM と ML-DSA の標準の土台です。ナップサック攻撃が成功するのは、ここでの重みがランダムで密度が低いからです。もとのマークル・ヘルマン暗号は、その落とし戸の構造を突いて破られました。",
 'Why do the given basis and the reduced basis span cells of exactly the same volume?','与えられた基底と簡約した基底が張る胞の体積が、ちょうど同じになるのはなぜですか？',
 r"Every LLL step is an integer change of basis with determinant \(\pm1\): adding an integer multiple of one vector to another leaves the determinant unchanged, and a swap changes only its sign. So \(|\det B|\), the volume of the cell, is an invariant of the lattice.",
 r"LLL の各ステップは行列式 \(\pm1\) の整数の基底変換です。あるベクトルに別のベクトルの整数倍を加えても行列式は変わらず、入れ替えは符号を変えるだけです。したがって胞の体積 \(|\det B|\) は格子の不変量です。",
 [p('x',r'\(\mathbf b_3\): \(x\)',r'\(\mathbf b_3\)：\(x\)',-8,8,1,5),p('y',r'\(\mathbf b_3\): \(y\)',r'\(\mathbf b_3\)：\(y\)',-8,8,1,7),p('z',r'\(\mathbf b_3\): \(z\)',r'\(\mathbf b_3\)：\(z\)',-8,8,1,4),p('delta',r'Lovász parameter \(\delta\)',r'ロヴァースのパラメータ \(\delta\)',0.26,0.99,0.01,0.75),p('msg','Knapsack message (as a number)','ナップサックのメッセージ（数として）',0,1023,1,589)])])
