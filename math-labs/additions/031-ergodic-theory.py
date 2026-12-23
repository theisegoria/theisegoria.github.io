# Addition by hand: ergodic theory (exec'd by build.py after batch-six.py).
add_expansion('ergodic-theory','Ergodic theory: when time averages equal space averages','エルゴード理論：時間平均が空間平均に等しくなるとき','Ergodic theory asks what a single orbit of a dynamical system does in the long run. If a map preserves area or probability and cannot be split into two invariant pieces, then for almost every starting point the fraction of time the orbit spends in a region equals the size of that region. That one idea explains why an irrational rotation fills the circle evenly, why chaotic maps forget where they started, and why the powers of 2 begin with a 1 nearly a third of the time.','エルゴード理論は、力学系の一本の軌道が長い目で見て何をするかを問います。写像が面積や確率を保ち、二つの不変な部分に分けられないなら、ほとんどすべての出発点について、軌道がある領域で過ごす時間の割合はその領域の大きさに等しくなります。この一つの考えが、無理数回転が円を一様に満たす理由、カオス的な写像が出発点を忘れる理由、そして 2 のべきのおよそ三分の一が 1 で始まる理由を説明します。','analysis','Measure theory and dynamical systems','測度論と力学系','Manfred Einsiedler and Thomas Ward · Ergodic Theory: with a view towards Number Theory (Springer, 2011)','https://link.springer.com/book/10.1007/978-0-85729-021-2',[
L('irrational-rotation','1. Rotating a circle by an irrational angle','1. 円を無理数の角度で回す',
 r"""Turn a circle of circumference 1 by a fixed amount α again and again, and mark where the point 0 lands. If α is a fraction p/q the marks repeat after q turns. If α is irrational they never repeat, and something stronger happens: every arc of the circle receives a share of the marks equal to its length, a fact Weyl proved in 1916.

Try: Add points one by one, watch the gaps between them, and move the arc to test the equidistribution.

This is the simplest ergodic system: the rotation preserves length, and no arc other than the whole circle and nothing is carried exactly onto itself.""",
 r"""円周 1 の円を一定の量 α だけ繰り返し回し、点 0 がどこに着くかに印を付けます。α が分数 p/q なら印は q 回で繰り返します。α が無理数なら印は決して繰り返さず、さらに強いことが起こります。円のどの弧も、その長さに等しい割合の印を受け取るのです。これは 1916 年にワイルが証明しました。

試す：点を一つずつ加え、点の間のすきまを見て、弧を動かして一様分布を確かめてください。

これが最も単純なエルゴード系です。回転は長さを保ち、円全体と空集合以外のどの弧もそれ自身にぴったり写されることはありません。""",
 [('Rotation','回転',r"x_{n}=x_0+n\alpha \bmod 1"),
  ('Equidistribution','一様分布',r"\begin{aligned}&\lim_{N\to\infty}\frac{\#\{0\le n<N:\ x_n\in A\}}{N}\\&\quad=|A|\quad(\alpha\notin\mathbb Q)\end{aligned}"),
  ('Discrepancy','食い違い度',r"D^*_N=\sup_{0\le t\le1}\Big|\frac{\#\{n<N:x_n<t\}}{N}-t\Big|")],
 r'Take the golden mean \(\alpha=(\sqrt5-1)/2\approx0.618\). The first four points \(0,0.618,0.236,0.854\) cut the circle into gaps of lengths 0.146, 0.236 and 0.382, and \(0.382=0.146+0.236\); the fifth, 0.472, splits the longest gap and leaves only two lengths. After 100 points the arc \([0.1,0.35)\), of length 0.25, holds exactly 25 of them, and the star discrepancy is about 0.02, close to the best possible for any sequence.',
 r'黄金比 \(\alpha=(\sqrt5-1)/2\approx0.618\) をとります。最初の四点 \(0,0.618,0.236,0.854\) は円を長さ 0.146、0.236、0.382 のすきまに分け、\(0.382=0.146+0.236\) です。五点目の 0.472 は最長のすきまを分け、長さは二種類だけになります。100 点の後、長さ 0.25 の弧 \([0.1,0.35)\) にはちょうど 25 点が入り、スター・ディスクレパンシーはおよそ 0.02 で、どんな数列でもほぼ最良の値です。',
 r'Equidistribution is a statement about the limit; how fast it happens depends on how well α can be approximated by fractions. The golden mean is the worst-approximable number and gives the most even spread, while \(\pi-3\) lies very close to 1/7, so its first fifty points bunch into seven clusters before spreading out. The points are computed in floating point, which is exact enough here.',
 r'一様分布は極限についての主張で、どれだけ速く起こるかは α が分数でどれだけよく近似できるかで決まります。黄金比は最も近似しにくい数で、最も均等に広がります。一方 \(\pi-3\) は 1/7 にとても近いので、最初の五十点は七つのかたまりに集まってから広がります。点は浮動小数点で計算しており、ここでは十分に正確です。',
 'Why are there never more than three different gap lengths?','なぜすきまの長さは三種類を超えないのですか？',
 r'Because the gaps are all made by the same rotation. Each gap starts at some point \(x_i\); shifting it by \(-\alpha\) gives the gap at \(x_{i-1}\), unless that step would leave the set, which can happen at only a few points (the newest point and those next to 0). So all gaps are copies of at most three, and the three-gap theorem, conjectured by Steinhaus and proved in the 1950s, shows the longest is the sum of the other two.',
 r'すきまはすべて同じ回転で作られるからです。各すきまはある点 \(x_i\) から始まり、それを \(-\alpha\) だけずらすと \(x_{i-1}\) のすきまになります。ただしその一歩で集合からはみ出す場合は別で、それが起こるのはごく少数の点（最新の点と 0 の隣）だけです。だからすきまはすべて高々三つの写しで、シュタインハウスが予想し 1950 年代に証明された三間隙定理は、最長のものが他の二つの和であることを示します。',
 [c('al','Rotation α','回転 α',0,4,1,0,[['(√5−1)/2','(√5−1)/2'],['√2−1','√2−1'],['π−3','π−3'],['e−2','e−2'],['3/8','3/8']]),p('n','Points n','点の数 n',1,400,1,60),p('len','Length of the arc A','弧 A の長さ',0.05,0.5,0.01,0.25)]),
L('mixing-maps','2. Mixing: the cat map and the baker’s map','2. 混合：猫写像とパン屋の写像',
 r"""Ergodicity says a single orbit visits everything fairly. Mixing is stronger: any blob of initial conditions spreads until it is evenly smeared over the whole space, so that knowing which blob you started in tells you nothing about where you are later.

Try: Move the disc, step the map, and compare it with a rotation of the torus, which is ergodic but never mixes.

Arnold’s cat map does this on the torus with an integer matrix of determinant 1, which preserves area while stretching in one direction and squeezing in another.""",
 r"""エルゴード性は、一本の軌道がすべてを公平に訪れることをいいます。混合はより強い性質で、初期条件のどんな塊も、空間全体に一様に塗り広げられるまで広がるので、どの塊から出発したかを知っても後でどこにいるかについて何もわかりません。

試す：円板を動かし、写像を一歩ずつ施し、エルゴード的だが決して混合しないトーラスの回転と比べてください。

アーノルドの猫写像はトーラスの上でこれを行います。行列式 1 の整数行列で、面積を保ちながら一方向に伸ばし別の方向に縮めます。""",
 [('Cat map','猫写像',r"T\begin{pmatrix}x\\y\end{pmatrix}=\begin{pmatrix}2&1\\1&1\end{pmatrix}\begin{pmatrix}x\\y\end{pmatrix}\bmod 1"),
  ('Stretch and squeeze','伸びと縮み',r"\lambda_\pm=\frac{3\pm\sqrt5}{2}=\varphi^{\pm2}"),
  ('Mixing','混合',r"\lim_{k\to\infty}\mu\big(T^{-k}A\cap B\big)=\mu(A)\,\mu(B)")],
 r'The matrix has eigenvalues \(2.618\) and \(0.382\), whose product is the determinant 1. A disc of radius 0.17 is stretched by 2.618 per step, so after 6 steps a filament of the disc is \(2.618^6\approx320\) times longer and wraps the torus dozens of times. With a test square of area 0.09, the fraction of the disc inside it is 0 at the start and stays within 0.01 of 0.09 from step 3 on.',
 r'この行列の固有値は \(2.618\) と \(0.382\) で、その積は行列式の 1 です。半径 0.17 の円板は一歩ごとに 2.618 倍に伸ばされるので、6 歩後には円板の糸は \(2.618^6\approx320\) 倍の長さになり、トーラスに何十回も巻きつきます。面積 0.09 の検査用の正方形に入る円板の割合は、はじめは 0 で、3 歩目からは 0.09 から 0.01 以内に留まります。',
 r'The picture is drawn by pulling each pixel back through the inverse map, so once the filaments are thinner than a pixel the image shows a fine gray-gold texture rather than the true filaments: the evenness you see is real, the texture is sampling. The curve counts 6000 sample points of the disc. On a finite grid of rational points the cat map is a permutation and pictures return after a fixed number of steps, which is not a contradiction: those points have measure zero.',
 r'図は各画素を逆写像でたどって描いているので、糸が画素より細くなると、本当の糸ではなく細かい灰色と金色の模様が見えます。見える一様さは本物で、模様は標本化によるものです。曲線は円板の 6000 個の標本点を数えています。有理点の有限格子の上では猫写像は置換で、絵は決まった歩数で戻りますが、矛盾ではありません。それらの点の測度は 0 だからです。',
 'Why does the rotation of the torus never mix, even though it is ergodic?','トーラスの回転はエルゴード的なのに、なぜ決して混合しないのですか？',
 r'A rotation is an isometry: it moves the disc without changing its shape, so the disc stays a disc of the same radius forever. The fraction of it inside the square is then 0 whenever the disc is elsewhere and large when it passes through, and those values keep recurring. Ergodicity only needs the long-run average of that fraction to be \(\mu(A)\mu(B)\); mixing needs the fraction itself to converge, which requires stretching.',
 r'回転は等長写像です。円板の形を変えずに動かすので、円板はいつまでも同じ半径の円板のままです。正方形に入る割合は、円板が別の場所にあるときは 0、通り抜けるときは大きくなり、その値が繰り返し現れます。エルゴード性に必要なのはその割合の長期平均が \(\mu(A)\mu(B)\) になることだけで、混合には割合そのものが収束することが必要で、それには引き伸ばしが要ります。',
 [c('map','Map','写像',0,2,1,0,[['Cat map','猫写像'],['Baker’s map','パン屋の写像'],['Rotation','回転']]),p('k','Steps k','歩数 k',0,20,1,3)]),
L('birkhoff-averages','3. Birkhoff averages and Benford’s law','3. バーコフ平均とベンフォードの法則',
 r"""Birkhoff’s ergodic theorem says that for an ergodic map preserving a probability measure μ, the time average of any integrable quantity along almost every orbit converges to its average over space.

Try: Choose a system, drag the starting point and lengthen the orbit.

The measure decides what “fair” means: for the doubling map it is length, for the logistic map at r = 4 it is the arcsine distribution, which crowds near the ends. The same theorem, applied to a rotation by log₁₀ 2, explains why the powers of 2 obey Benford’s law.""",
 r"""バーコフのエルゴード定理によれば、確率測度 μ を保つエルゴード的な写像では、積分可能な量のほとんどすべての軌道に沿った時間平均は、その空間平均に収束します。

試す：系を選び、出発点をドラッグし、軌道を長くしてください。

何が「公平」かは測度が決めます。倍写像では長さ、r = 4 のロジスティック写像では両端に集まる逆正弦分布です。同じ定理を log₁₀ 2 による回転に当てはめると、2 のべきがベンフォードの法則に従う理由がわかります。""",
 [("Birkhoff's theorem",'バーコフの定理',r"\begin{aligned}&\lim_{N\to\infty}\frac1N\sum_{k=0}^{N-1}f\big(T^kx\big)\\&\quad=\int f\,d\mu\ \ \text{for }\mu\text{-a.e. }x\end{aligned}"),
  ('Logistic measure','ロジスティック写像の測度',r"d\mu_{\rm logistic}=\frac{dx}{\pi\sqrt{x(1-x)}}"),
  ("Benford's law",'ベンフォードの法則',r"\Pr(\text{first digit}=d)=\log_{10}\!\Big(1+\frac1d\Big)")],
 r'For the logistic map, \(\int_0^1x^2\,\frac{dx}{\pi\sqrt{x(1-x)}}=\frac38\), while the uniform average would be \(\frac13\): an orbit of \(10^4\) steps from almost any start lands within about 0.005 of 0.375. Among the first \(10^4\) powers of 2, 3010 begin with a 1, against \(10^4\log_{10}2=3010.3\), and 458 begin with a 9, against 457.6.',
 r'ロジスティック写像では \(\int_0^1x^2\,\frac{dx}{\pi\sqrt{x(1-x)}}=\frac38\) で、一様分布での平均なら \(\frac13\) になるところです。ほとんどどの出発点からでも \(10^4\) 歩の軌道は 0.375 からおよそ 0.005 以内に入ります。2 のべきの最初の \(10^4\) 個のうち 1 で始まるのは 3010 個で、\(10^4\log_{10}2=3010.3\) と比べられます。9 で始まるのは 458 個で、457.6 と比べられます。',
 r'The theorem says almost every starting point, not every one: \(x_0=1/3\) under the doubling map cycles between 1/3 and 2/3 and averages 5/18 for \(x^2\). The doubling orbits here are generated as shifts of binary digits, with the first 30 digits from the chosen \(x_0\) and the rest random, because repeated doubling in floating point reaches 0 after 53 steps. The logistic orbit is iterated in floating point; it is not the exact orbit of \(x_0\) after a few dozen steps, but it stays close to some true orbit.',
 r'定理がいうのはすべての出発点ではなく、ほとんどすべての出発点です。倍写像のもとで \(x_0=1/3\) は 1/3 と 2/3 の間を回り、\(x^2\) の平均は 5/18 になります。ここでの倍写像の軌道は二進数の桁のずらしとして作っており、最初の 30 桁を選んだ \(x_0\) から取り、残りはランダムです。浮動小数点で二倍を繰り返すと 53 歩で 0 になってしまうからです。ロジスティック写像の軌道は浮動小数点で反復しています。数十歩を過ぎると \(x_0\) の厳密な軌道ではなくなりますが、ある本当の軌道の近くに留まります。',
 'Why do the logistic map’s orbits pile up near 0 and 1?','なぜロジスティック写像の軌道は 0 と 1 の近くに集まるのですか？',
 r'Near \(x=1/2\) the map is flat, since its derivative \(4-8x\) vanishes there, so a whole interval of points near 1/2 is sent into a tiny interval near 1, and from there into a tiny interval near 0. Orbits therefore return to the ends far more often than an even spread would suggest. The substitution \(x=\sin^2(\pi\theta/2)\) turns the map into the tent map, which spreads \(\theta\) evenly, and the arcsine density is the image of that even spread.',
 r'\(x=1/2\) の近くで写像は平らで、導関数 \(4-8x\) がそこで 0 になります。そのため 1/2 の近くの区間全体が 1 の近くの小さな区間に送られ、そこから 0 の近くの小さな区間に送られます。だから軌道は一様に広がる場合よりはるかに頻繁に両端へ戻ります。置き換え \(x=\sin^2(\pi\theta/2)\) で写像はテント写像になり、テント写像は \(\theta\) を一様に広げます。逆正弦密度はその一様な広がりの像です。',
 [c('sys','System','系',0,2,1,1,[['Doubling','倍写像'],['Logistic','ロジスティック'],['Powers bⁿ','べき bⁿ']]),p('lgN','Orbit length log₁₀ N','軌道の長さ log₁₀ N',2,5,0.1,4)])])
