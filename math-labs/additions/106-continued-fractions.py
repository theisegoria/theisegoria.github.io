# Addition by hand: continued fractions (exec'd by build.py). All three labs are flat: the subject is a line and a plane.
add_expansion('continued-fractions','Continued fractions: the best rational approximations','連分数：最良の有理近似',r"""Every real number can be written as \(x=a_0+\cfrac{1}{a_1+\cfrac{1}{a_2+\cdots}}\), written \([a_0;a_1,a_2,\dots]\), with whole numbers \(a_k\ge1\) after the first. The digits come from Euclid’s algorithm: take the integer part, invert what is left, repeat. The expansion stops exactly when \(x\) is rational, repeats exactly when \(x\) is a root of a quadratic equation (Lagrange), and otherwise runs on forever.

Cutting it off gives the convergents \(p_n/q_n\), which approach \(x\) from alternate sides with error below \(1/q_n^2\), and each one beats every fraction with a smaller denominator. That is why \(22/7\) and \(355/113\) are such good values of \(\pi\), why \(\sqrt2\) is approximated by \(3/2,7/5,17/12,\dots\) whose numerators and denominators solve Pell’s equation, and why the golden ratio, whose digits are all 1, is the hardest number of all to approximate.

The same expansion is a dynamical system: the Gauss map \(x\mapsto1/x-\lfloor1/x\rfloor\) shifts the digits one place, and its invariant density \(1/((1+x)\ln2)\) predicts how often each digit occurs in a typical number. These experiments cut squares from a rectangle, stand a circle on every fraction, and iterate the Gauss map.""",r"""どんな実数も \(x=a_0+\cfrac{1}{a_1+\cfrac{1}{a_2+\cdots}}\) の形に書けます。これを \([a_0;a_1,a_2,\dots]\) と書き、最初以外の \(a_k\) は 1 以上の整数です。数字はユークリッドの互除法から得られます。整数部分をとり、残りの逆数をとることを繰り返すのです。展開が止まるのは \(x\) が有理数のときに限り、繰り返すのは \(x\) が二次方程式の根のときに限り（ラグランジュ）、それ以外では限りなく続きます。

途中で打ち切ると近似分数 \(p_n/q_n\) が得られます。近似分数は \(x\) に左右から交互に近づき、誤差は \(1/q_n^2\) より小さく、分母がそれより小さいどの分数よりも \(x\) に近くなります。\(22/7\) と \(355/113\) が \(\pi\) のよい値であること、\(\sqrt2\) が \(3/2,7/5,17/12,\dots\) で近似され、その分子と分母がペル方程式を解くこと、数字がすべて 1 の黄金比が最も近似しにくい数であることは、どれもここから来ています。

同じ展開は力学系でもあります。ガウス写像 \(x\mapsto1/x-\lfloor1/x\rfloor\) は数字を一つずらし、その不変密度 \(1/((1+x)\ln2)\) は、典型的な数で各数字がどれほどの頻度で現れるかを予言します。ここでの実験では、長方形から正方形を切り取り、すべての分数の上に円を立て、ガウス写像を繰り返します。""",'foundations','Fractions, Euclid’s algorithm, sequences and limits','分数、ユークリッドの互除法、数列と極限','Allen Hatcher · Topology of Numbers (Cornell University, book draft)','https://pi.math.cornell.edu/~hatcher/TN/TNbook.pdf',[
L('cfrac-euclid','1. Squares cut from a rectangle: convergents and their errors','1. 長方形から切り取る正方形：近似分数とその誤差',
 r"""Take a rectangle of width \(x\) and height 1 and cut off as many unit squares as fit: there are \(a_0=\lfloor x\rfloor\) of them, and a strip of width \(x-a_0<1\) is left. Turn the strip and cut off as many squares of side \(x-a_0\) as fit: there are \(a_1\). Repeat.

Try: Choose a number and count the squares of each size, then step through the convergents and compare their errors.

This is Euclid’s algorithm drawn as a picture, and the counts are the digits of \(x=[a_0;a_1,a_2,\dots]\). The leftover rectangle at each stage has the proportions of the tail \(x_n=[a_n;a_{n+1},\dots]\), so the picture repeats itself one level down.

The convergents \(p_n/q_n=[a_0;a_1,\dots,a_n]\) follow from a two-term recurrence, and their error is known exactly: \(|x-p_n/q_n|=1/\bigl(q_n(x_{n+1}q_n+q_{n-1})\bigr)\). In particular it is less than \(1/(a_{n+1}q_n^2)\), so a large next digit means an outstanding approximation now.""",
 r"""幅 \(x\)、高さ 1 の長方形から、入るだけの単位正方形を切り取ります。それは \(a_0=\lfloor x\rfloor\) 個で、幅 \(x-a_0<1\) の帯が残ります。帯の向きを変え、辺 \(x-a_0\) の正方形を入るだけ切り取ると \(a_1\) 個です。これを繰り返します。

試す：数を選んで、大きさごとに正方形の個数を数えてください。次に近似分数を順に進めて、誤差を比べてください。

これはユークリッドの互除法を絵にしたもので、個数が \(x=[a_0;a_1,a_2,\dots]\) の数字です。各段階で残る長方形の縦横比は残りの部分 \(x_n=[a_n;a_{n+1},\dots]\) なので、絵は一段下でも同じように繰り返されます。

近似分数 \(p_n/q_n=[a_0;a_1,\dots,a_n]\) は二項の漸化式から得られ、その誤差は厳密に \(|x-p_n/q_n|=1/\bigl(q_n(x_{n+1}q_n+q_{n-1})\bigr)\) と分かります。特にこれは \(1/(a_{n+1}q_n^2)\) より小さいので、次の数字が大きければ、いまの近似は際立ってよくなります。""",
 [('Recurrence','漸化式',r"\begin{aligned}p_n&=a_np_{n-1}+p_{n-2}\\q_n&=a_nq_{n-1}+q_{n-2}\end{aligned}"),
  ('Neighboring convergents','隣り合う近似分数',r"p_nq_{n-1}-p_{n-1}q_n=(-1)^{n-1}"),
  ('Size of the error','誤差の大きさ',r"\begin{aligned}\frac{1}{q_n(q_n+q_{n+1})}&<\Bigl|x-\frac{p_n}{q_n}\Bigr|\\&<\frac{1}{q_nq_{n+1}}\le\frac{1}{a_{n+1}q_n^2}\end{aligned}")],
 r'For \(\pi=[3;7,15,1,292,\dots]\) the convergents are \(3,\ 22/7,\ 333/106,\ 355/113,\ 103993/33102\). The error of \(22/7\) is \(0.00126\), well inside \(1/7^2=0.0204\). The error of \(355/113\) is \(2.67\times10^{-7}\), and \(113^2\) times it is \(0.00341\), between \(1/294\) and \(1/292\): the digit 292 that follows is what makes \(355/113\) so good. For the golden ratio every digit is 1 and \(8^2\,|\varphi-13/8|=0.446\), already close to the limit \(1/\sqrt5=0.447\).',
 r'\(\pi=[3;7,15,1,292,\dots]\) の近似分数は \(3,\ 22/7,\ 333/106,\ 355/113,\ 103993/33102\) です。\(22/7\) の誤差は \(0.00126\) で、\(1/7^2=0.0204\) より十分に小さくなります。\(355/113\) の誤差は \(2.67\times10^{-7}\) で、その \(113^2\) 倍は \(0.00341\) となり、\(1/294\) と \(1/292\) の間にあります。次に続く数字 292 が、\(355/113\) をこれほどよい近似にしているのです。黄金比では数字がすべて 1 で、\(8^2\,|\varphi-13/8|=0.446\) はすでに極限 \(1/\sqrt5=0.447\) に近い値です。',
 r'The free slider moves \(x\) in steps of 0.001, so a free \(x\) is always rational and its expansion ends; the named numbers use their known digits. Squares smaller than about a pixel are not drawn, although the algorithm continues. The best-approximation property holds from \(n=1\) on; at \(n=0\) the integer \(a_0+1\) can be closer than \(a_0\).',
 r'自由なスライダーは \(x\) を 0.001 刻みで動かすので、自由な \(x\) はいつも有理数で、展開は終わります。名前のある数では、知られている数字を使っています。およそ 1 画素より小さい正方形は描いていませんが、アルゴリズムはその先も続きます。最良近似の性質は \(n=1\) から成り立ちます。\(n=0\) では整数 \(a_0+1\) の方が \(a_0\) より近いことがあります。',
 'Why does the expansion of a rational number always stop?','有理数の展開が必ず止まるのはなぜですか？',
 r'For \(x=P/Q\) each step replaces the pair \((P,Q)\) by \((Q,\,P\bmod Q)\), and the remainder is a smaller whole number every time. A strictly decreasing sequence of positive integers cannot go on forever, so a remainder of 0 is reached, and the rectangle is used up exactly by squares of side \(\gcd(P,Q)\).',
 r'\(x=P/Q\) では、各段階で組 \((P,Q)\) が \((Q,\,P\bmod Q)\) に置き換わり、余りは毎回より小さい整数になります。正の整数の真に減少する列は限りなく続けられないので、いずれ余り 0 に達し、長方形は辺 \(\gcd(P,Q)\) の正方形でちょうど使い切られます。',
 [c('num','Number','数',0,4,1,4,[[r'Free \(x\)',r'自由な \(x\)'],[r'\(\varphi\)',r'\(\varphi\)'],[r'\(1+\sqrt2\)',r'\(1+\sqrt2\)'],[r'\(e\)',r'\(e\)'],[r'\(\pi\)',r'\(\pi\)']]),p('x',r'Width \(x\) (free)',r'幅 \(x\)（自由）',1,4.5,0.001,2.4),p('n',r'Convergent \(n\)',r'近似分数 \(n\)',0,10,1,3)]),
L('cfrac-ford','2. Ford circles and the Stern–Brocot walk','2. フォードの円とスターン・ブロコ木の歩み',
 r"""Stand a circle on every fraction \(p/q\) in lowest terms, touching the axis, with diameter \(1/q^2\). Two of these Ford circles never overlap, and they touch exactly when \(|ad-bc|=1\), when \(a/b\) and \(c/d\) are Farey neighbors.

Try: Choose a number, walk toward it step by step and zoom in, and see which circles the vertical line cuts.

In the gap between two touching circles the largest circle belongs to the mediant \((a+c)/(b+d)\), and it touches both, so the whole picture is built by taking mediants for ever: that is the Stern–Brocot tree.

To home in on \(x\), start from \(0/1\) and \(1/1\), take the mediant, keep the half that contains \(x\), and repeat. The turns come in runs whose lengths are the digits of \(x\). The vertical line through \(x\) cuts the circle of \(p/q\) exactly when \(|x-p/q|<1/(2q^2)\), and Legendre proved that every fraction that close is a convergent.""",
 r"""既約分数 \(p/q\) のそれぞれの上に、軸に接する直径 \(1/q^2\) の円を立てます。このフォードの円は二つが重なることはなく、接するのはちょうど \(|ad-bc|=1\)、つまり \(a/b\) と \(c/d\) がファレイ隣接のときです。

試す：数を選び、一歩ずつ近づきながら拡大して、縦の線がどの円を切るかを見てください。

接する二つの円のすきまで最大の円は中間数 \((a+c)/(b+d)\) のもので、両方に接します。したがって図全体は、中間数をとり続けることで組み上がります。これがスターン・ブロコ木です。

\(x\) に迫るには、\(0/1\) と \(1/1\) から始めて中間数をとり、\(x\) を含む側を残すことを繰り返します。曲がる向きは連続して現れ、その長さが \(x\) の数字です。\(x\) を通る縦の線が \(p/q\) の円を切るのは \(|x-p/q|<1/(2q^2)\) のときに限り、それほど近い分数は必ず近似分数であることをルジャンドルが証明しました。""",
 [('Ford circle','フォードの円',r"C_{p/q}:\ \text{center}\ \Bigl(\frac pq,\frac1{2q^2}\Bigr),\ r=\frac1{2q^2}"),
  ('When circles touch','円が接する条件',r"C_{a/b}\cap C_{c/d}\ne\varnothing\iff|ad-bc|=1"),
  ('Legendre’s theorem','ルジャンドルの定理',r"\Bigl|x-\frac pq\Bigr|<\frac1{2q^2}\ \Rightarrow\ \frac pq=\frac{p_n}{q_n}"),
  ('Turns of the walk','歩みの曲がり方',r"\mathrm L^{a_1-1}\mathrm R^{a_2}\mathrm L^{a_3}\cdots")],
 r'Take \(x=\pi-3=[0;7,15,1,292,\dots]\). The line through it cuts the circle of \(1/7\) (distance \(0.00126\), radius \(1/98=0.0102\)), misses the circle of \(15/106\) (distance \(8.3\times10^{-5}\), radius \(4.45\times10^{-5}\)), and cuts the circle of \(16/113\) (distance \(2.7\times10^{-7}\), radius \(3.9\times10^{-5}\)). The walk turns left 6 times, right 15 times, left once and right 292 times. The circles of the Farey neighbors \(1/7\) and \(2/15\) touch, since \(1\cdot15-2\cdot7=1\), and the circle of their mediant \(3/22\) sits in the gap touching both.',
 r'\(x=\pi-3=[0;7,15,1,292,\dots]\) をとります。それを通る線は、\(1/7\) の円を切り（距離 \(0.00126\)、半径 \(1/98=0.0102\)）、\(15/106\) の円は通らず（距離 \(8.3\times10^{-5}\)、半径 \(4.45\times10^{-5}\)）、\(16/113\) の円を切ります（距離 \(2.7\times10^{-7}\)、半径 \(3.9\times10^{-5}\)）。歩みは左に 6 回、右に 15 回、左に 1 回、右に 292 回曲がります。ファレイ隣接の \(1/7\) と \(2/15\) の円は \(1\cdot15-2\cdot7=1\) なので接し、その中間数 \(3/22\) の円がすきまに両方と接して収まります。',
 r'The converse of Legendre’s theorem fails: a convergent need not be within \(1/(2q^2)\), as \(15/106\) shows, but of any two consecutive convergents at least one is. The zoom keeps the circles round (equal scales); circles smaller than about a pixel are omitted. The walk is drawn for \(x\) in \((0,1)\), where it starts from \(0/1\) and \(1/1\).',
 r'ルジャンドルの定理の逆は成り立ちません。\(15/106\) が示すように、近似分数が \(1/(2q^2)\) 以内にあるとは限りません。ただし、連続する二つの近似分数の少なくとも一方はそうなります。拡大しても縦横の目盛りは等しく、円は円のままです。およそ 1 画素より小さい円は省いています。歩みは \((0,1)\) の \(x\) について、\(0/1\) と \(1/1\) から始めて描いています。',
 'Why can two Ford circles never overlap?','二つのフォードの円が決して重ならないのはなぜですか？',
 r'The square of the distance between the centers of the circles on \(a/b\) and \(c/d\), minus the square of the sum of the radii, works out to \((ad-bc)^2/(b^2d^2)-1/(b^2d^2)\). Since \(ad-bc\) is a non-zero integer, \((ad-bc)^2\ge1\), so this is never negative: the circles are disjoint, or touch when \(|ad-bc|=1\).',
 r'\(a/b\) と \(c/d\) の円の中心間の距離の 2 乗から半径の和の 2 乗を引くと、\((ad-bc)^2/(b^2d^2)-1/(b^2d^2)\) になります。\(ad-bc\) は 0 でない整数なので \((ad-bc)^2\ge1\) で、この値は負になりません。円は離れているか、\(|ad-bc|=1\) のとき接します。',
 [c('num','Number','数',0,4,1,4,[[r'Free \(x\)',r'自由な \(x\)'],[r'\(\varphi-1\)',r'\(\varphi-1\)'],[r'\(\sqrt2-1\)',r'\(\sqrt2-1\)'],[r'\(e-2\)',r'\(e-2\)'],[r'\(\pi-3\)',r'\(\pi-3\)']]),p('x',r'\(x\) (free)',r'\(x\)（自由）',0.0001,0.9999,0.0001,0.4142),p('zoom',r'Zoom, \(\log_2\) of the magnification',r'拡大率の \(\log_2\)',0,14,0.5,3),p('k',r'Walk step \(k\)',r'歩みのステップ \(k\)',0,15,1,6)]),
L('cfrac-gauss','3. The Gauss map: digits as a dynamical system','3. ガウス写像：力学系としての数字',
 r"""The Gauss map \(G(x)=1/x-\lfloor1/x\rfloor\) on \((0,1)\) removes the first digit: \(G([0;a_1,a_2,\dots])=[0;a_2,a_3,\dots]\), and \(a_1\) is the number of the branch the point sits on. Rational points reach 0 (Euclid’s algorithm again); quadratic irrationals land on a periodic orbit (Lagrange), and for \(\sqrt D\) the period produces the solutions of Pell’s equation \(p^2-Dq^2=\pm1\).

Try: Start the map from a quadratic irrational and then from a typical point, and compare the two orbits.

For typical points the orbit wanders, and Gauss found the density it settles into: \(g(x)=1/((1+x)\ln2)\) is unchanged by \(G\). Kuzmin proved that if \(x_0\) is chosen uniformly the density of \(x_n\) converges to \(g\), and Wirsing found the rate: the error shrinks by the factor \(0.3037\) at each step. Consequently, in almost every number the digit \(k\) occurs with frequency \(-\log_2\bigl(1-1/(k+1)^2\bigr)\): 41.5% ones, 17.0% twos, 9.3% threes.""",
 r"""\((0,1)\) 上のガウス写像 \(G(x)=1/x-\lfloor1/x\rfloor\) は最初の数字を取り除きます：\(G([0;a_1,a_2,\dots])=[0;a_2,a_3,\dots]\)。\(a_1\) は点が乗っている枝の番号です。有理数の点は 0 に達し（これもユークリッドの互除法です）、二次無理数は周期軌道に乗り（ラグランジュ）、\(\sqrt D\) ではその周期からペル方程式 \(p^2-Dq^2=\pm1\) の解が得られます。

試す：二次無理数と典型的な点のそれぞれから写像を始めて、二つの軌道を比べてください。

典型的な点では軌道はさまよい、ガウスはそれが落ち着く密度を見つけました。\(g(x)=1/((1+x)\ln2)\) は \(G\) で変わりません。クズミンは、\(x_0\) を一様に選ぶと \(x_n\) の密度が \(g\) に収束することを証明し、ウィルジングはその速さを求めました。誤差は一歩ごとに \(0.3037\) 倍になります。その結果、ほとんどすべての数で、数字 \(k\) は頻度 \(-\log_2\bigl(1-1/(k+1)^2\bigr)\) で現れます。1 が 41.5%、2 が 17.0%、3 が 9.3% です。""",
 [('Gauss map','ガウス写像',r"G(x)=\frac1x-\Bigl\lfloor\frac1x\Bigr\rfloor"),
  ('How a density moves','密度の移り方',r"(\mathcal Pf)(x)=\sum_{k\ge1}\frac{1}{(k+x)^2}\,f\Bigl(\frac1{k+x}\Bigr)"),
  ('Invariant density','不変密度',r"\mathcal Pg=g=\frac{1}{(1+x)\ln2}"),
  ('Speed of convergence','収束の速さ',r"\mathcal P^n1-g=O(0.3037^n)"),
  ('Frequency of a digit','数字の頻度',r"P(a=k)=-\log_2\Bigl(1-\frac1{(k+1)^2}\Bigr)")],
 r'For \(\sqrt{13}=[3;\overline{1,1,1,1,6}]\) the orbit of \(\sqrt{13}-3\) closes after 5 steps. The convergent \(18/5\) at the end of the first period gives \(18^2-13\cdot5^2=-1\), and the end of the second period gives \(649^2-13\cdot180^2=1\), the smallest solution of Pell’s equation for 13. Starting from the uniform density, \(x_1\) has density \(\sum_k(k+x)^{-2}\), which is \(\pi^2/6=1.645\) at 0 against \(1/\ln2=1.443\) for the limit; by \(n=4\) the largest gap is below \(0.005\).',
 r'\(\sqrt{13}=[3;\overline{1,1,1,1,6}]\) では、\(\sqrt{13}-3\) の軌道は 5 歩で閉じます。一周期目の終わりの近似分数 \(18/5\) は \(18^2-13\cdot5^2=-1\) を与え、二周期目の終わりは \(649^2-13\cdot180^2=1\) を与えます。これが 13 に対するペル方程式の最小の解です。一様な密度から始めると、\(x_1\) の密度は \(\sum_k(k+x)^{-2}\) で、0 での値は \(\pi^2/6=1.645\)、極限は \(1/\ln2=1.443\) です。\(n=4\) では最大の差が \(0.005\) を下回ります。',
 r'The orbits of the quadratic irrationals are computed exactly in integers; floating-point arithmetic would lose the period within about fifteen steps, because \(G\) stretches errors by roughly a factor of ten per step on average. The histogram uses 20 000 fixed random starting points, so it carries sampling noise of about one percent; the teal curve is the exact density, computed by applying the transfer operator. The frequencies hold for almost every number, but have not been proved for any specific number such as \(\pi\) or \(e\) (for \(e\) the digits follow a known pattern instead).',
 r'二次無理数の軌道は整数で厳密に計算しています。浮動小数点で計算すると、\(G\) は誤差を一歩あたり平均でおよそ 10 倍に引き伸ばすので、15 歩ほどで周期が失われてしまいます。ヒストグラムは固定した 20 000 個の乱数の出発点を使っているので、1% 程度の標本のゆらぎを含みます。青緑の曲線は、転送作用素を施して求めた厳密な密度です。頻度はほとんどすべての数で成り立ちますが、\(\pi\) や \(e\) のような特定の数については一つも証明されていません（\(e\) の数字はかわりに既知の規則に従います）。',
 'Why is the digit 1 more common than any other?','数字 1 がほかのどの数字よりも多く現れるのはなぜですか？',
 r'The digit is 1 when the current point lies in \((1/2,1]\), the widest branch of the Gauss map. Its Gauss measure is \(\log_2\frac{1+1}{1+1/2}=\log_2\frac43=0.415\), and by the ergodic theorem that is the long-run fraction of time a typical orbit spends there. The branch for \(k\) has width \(1/(k(k+1))\), so large digits are ever rarer.',
 r'数字が 1 になるのは、いまの点がガウス写像の最も広い枝 \((1/2,1]\) にあるときです。そのガウス測度は \(\log_2\frac{1+1}{1+1/2}=\log_2\frac43=0.415\) で、エルゴード定理により、これが典型的な軌道がそこで過ごす時間の長期的な割合です。\(k\) の枝の幅は \(1/(k(k+1))\) なので、大きな数字ほどまれになります。',
 [c('start',r'Starting point \(x_0\)',r'出発点 \(x_0\)',0,5,1,4,[[r'Free',r'自由'],[r'\(\sqrt2-1\)',r'\(\sqrt2-1\)'],[r'\(\sqrt3-1\)',r'\(\sqrt3-1\)'],[r'\(\sqrt7-2\)',r'\(\sqrt7-2\)'],[r'\(\sqrt{13}-3\)',r'\(\sqrt{13}-3\)'],[r'\(\pi-3\)',r'\(\pi-3\)']]),p('x0',r'Free \(x_0\)',r'自由な \(x_0\)',0.0001,0.9999,0.0001,0.2718),p('n',r'Steps \(n\) (right panel)',r'歩数 \(n\)（右の図）',0,8,1,1),c('view','Right panel','右の図',0,1,1,0,[[r'Density of \(x_n\)',r'\(x_n\) の密度'],['Digit frequencies','数字の頻度']])])])
