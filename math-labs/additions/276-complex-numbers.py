# Addition by hand: complex numbers (exec'd by build.py). Lab 1 is flat, as the plane is; labs 2 and 3 are 3D.
add_expansion('complex-numbers','Complex numbers: arithmetic that turns the plane','複素数：平面を回す算術',r"""Every number you have used so far sits on a line. Multiplying by \(2\) stretches the line, and multiplying by \(-1\) turns it half way round, so that every number lands on the opposite side of zero. That second fact holds the idea of this entry. If \(-1\) is a half turn, there ought to be a number that makes a quarter turn. Do it twice and you have a half turn, so its square is \(-1\).

A quarter turn takes you off the line, so the numbers have to fill a plane. Call the number that makes the quarter turn \(i\) and draw it one step above zero. Every point of the plane is then \(a+bi\): go \(a\) steps to the right and \(b\) steps up. These are the complex numbers. You add them as you add arrows. You multiply them with the ordinary rules of algebra, and whenever \(i^2\) turns up you replace it by \(-1\).

The word imaginary is an old insult that stuck. A complex number is as real as a point on a map. It is simply a number with a length and a direction, and this is why it appears wherever something turns or swings: in alternating current, in sound, in the waves of quantum mechanics.

Nothing more is needed later. With this one new number every polynomial equation has a solution, which is false on the line, where even \(x^2+1=0\) has none.

The experiments multiply two numbers and watch the plane turn, follow \(e^{it}\) round a circle and along a coil of wire, and look for the roots of a number as the low points of a landscape.""",r"""これまで使ってきた数は、すべて 1 本の直線の上に並んでいます。\(2\) を掛けると直線は伸び、\(-1\) を掛けると半回転して、どの数も \(0\) の反対側へ移ります。この項目の考え方は、この 2 つ目の事実に含まれています。\(-1\) が半回転なら、4 分の 1 回転させる数もあるはずです。それを 2 回行えば半回転なので、その数の 2 乗は \(-1\) です。

4 分の 1 回転すると直線から外れるので、数は平面を埋めなければなりません。4 分の 1 回転させる数を \(i\) と呼び、\(0\) の 1 つ上に描きます。すると平面のどの点も \(a+bi\) と書けます。右へ \(a\)、上へ \(b\) 進んだ点です。これが複素数です。足し算は矢印の足し算と同じです。掛け算は普通の計算規則に従い、\(i^2\) が出てきたら \(-1\) に置き換えます。

「虚数」という名前は、昔の人が疑ってつけたものがそのまま残っただけです。複素数は地図の上の点と同じくらい確かなものです。長さと向きをもつ数なので、何かが回ったり揺れたりするところには必ず現れます。交流、音、量子力学の波がその例です。

この先、新しい数を付け加える必要はありません。この 1 つの数を加えるだけで、どの多項式の方程式にも解があります。直線の上ではそうはいかず、\(x^2+1=0\) にさえ解がありません。

ここでの実験では、2 つの数を掛けて平面が回る様子を見て、\(e^{it}\) を円の上と針金のらせんの上で追い、ある数の累乗根を地形の低いところとして探します。""",'analysis','Coordinates in the plane, sine and cosine, and the rules of algebra','平面の座標、正弦と余弦、文字式の計算規則','R. Feynman · The Feynman Lectures on Physics, Volume I, chapter 22: Algebra','https://www.feynmanlectures.caltech.edu/I_22.html',[
L('cn-multiply','1. Multiplying turns and stretches','1. 掛け算は回転と拡大',
 r"""Pick two complex numbers and multiply them. The answer can be worked out by ordinary algebra, but there is a quicker way to see where it lands: add the two angles and multiply the two lengths.

Try: Drag the blue point \(z\) onto \(i\), straight above zero, and watch what happens to the orange point and to the little house.

Start with \(z=i\). It sends \(1\) to \(i\) and \(i\) to \(i^2=-1\). Each of these is a quarter turn to the left, and because multiplication respects addition, every other point makes the same quarter turn. A general \(z=a+bi\) sends \(1\) to \(z\) itself. So the arrow from \(0\) to \(1\), which has length \(1\) and points right, is turned through the angle of \(z\) and stretched by the length of \(z\). Every other arrow is treated in the same way.

This is why the two shaded triangles always have the same shape. The first has its corners at \(0\), \(1\) and \(z\). Multiply all three corners by \(w\) and you get \(0\), \(w\) and \(zw\).

The length \(|z|\) is found by Pythagoras. The mirror image \(\bar z=a-bi\) has the same length and the opposite angle, so \(z\bar z\) has angle zero: it is the real number \(|z|^2\). That is how to divide. Multiply above and below by \(\bar w\), and the denominator becomes an ordinary number.""",
 r"""複素数を 2 つ選んで掛けます。答えは普通の計算でも求まりますが、どこに来るかはもっと早くわかります。2 つの角を足し、2 つの長さを掛ければよいのです。

試す：青い点 \(z\) を \(0\) の真上の \(i\) までドラッグし、オレンジの点と小さな家がどう動くかを見てください。

まず \(z=i\) とします。\(1\) は \(i\) に、\(i\) は \(i^2=-1\) に移ります。どちらも左への 4 分の 1 回転です。掛け算は足し算を保つので、ほかの点もすべて同じように 4 分の 1 回転します。一般の \(z=a+bi\) は \(1\) を \(z\) 自身に移します。つまり、長さ \(1\) で右を向いた \(0\) から \(1\) への矢印は、\(z\) の角だけ回り、\(z\) の長さだけ伸びます。ほかの矢印も同じように回って伸びます。

影をつけた 2 つの三角形がいつも同じ形なのはこのためです。1 つ目の頂点は \(0\)、\(1\)、\(z\) です。3 つの頂点に \(w\) を掛けると \(0\)、\(w\)、\(zw\) になります。

長さ \(|z|\) は三平方の定理で求まります。鏡に映した \(\bar z=a-bi\) は長さが同じで角の符号が逆なので、\(z\bar z\) の角は \(0\)、つまり実数 \(|z|^2\) です。割り算はこれを使います。分母と分子に \(\bar w\) を掛ければ、分母は普通の数になります。""",
 [('By algebra','計算で',r"\begin{aligned}&(a+bi)(c+di)\\&\quad{}=(ac-bd)+(ad+bc)\,i\end{aligned}"),
  ('Lengths multiply','長さは掛け算',r"|zw|=|z|\,|w|"),
  ('Angles add','角は足し算',r"\arg(zw)=\arg z+\arg w"),
  ('Mirror image','共役',r"z\bar z=a^2+b^2=|z|^2"),
  ('Dividing','割り算',r"\frac zw=\frac{z\,\bar w}{|w|^2}")],
 r"Take \(z=1.2+0.9i\) and \(w=0.8-0.6i\). By algebra, \(zw=(0.96+0.54)+(-0.72+0.72)i=1.5\). By geometry, \(|z|=1.5\) and \(|w|=1\), so the length is \(1.5\). The angles are \(36.87^\circ\) and \(-36.87^\circ\) and add to zero. The product lies on the real line, at \(1.5\).",
 r"\(z=1.2+0.9i\)、\(w=0.8-0.6i\) とします。計算すると \(zw=(0.96+0.54)+(-0.72+0.72)i=1.5\) です。図形で考えると、\(|z|=1.5\)、\(|w|=1\) なので長さは \(1.5\) です。角は \(36.87^\circ\) と \(-36.87^\circ\) で、足すと \(0\) です。積は実数の直線の上の \(1.5\) にあります。",
 r"Angles are only fixed up to whole turns, so \(\arg z+\arg w\) may leave the usual range from \(-180^\circ\) to \(180^\circ\) and has to be brought back by \(360^\circ\). A calculator's \(\arctan(b/a)\) gives the wrong angle whenever \(a<0\): check in which quarter of the plane the point lies. And there is no order: neither \(i>0\) nor \(i<0\) can be true, so only lengths can be compared.",
 r"角は 1 回転の違いを区別しないので、\(\arg z+\arg w\) は普通の範囲 \(-180^\circ\) から \(180^\circ\) を出ることがあり、そのときは \(360^\circ\) だけ戻します。電卓の \(\arctan(b/a)\) は、\(a<0\) のとき正しい角になりません。点が平面のどの 4 分の 1 にあるかを確かめてください。また、複素数に大小はありません。\(i>0\) も \(i<0\) も成り立たないので、比べられるのは長さだけです。",
 'What does multiplying by \\(i\\) four times do?','\\(i\\) を 4 回掛けるとどうなりますか？',
 r"Four quarter turns make a full turn, so nothing has changed: \(i^4=1\).",
 r"4 分の 1 回転を 4 回行うと 1 回転なので、元に戻ります。\(i^4=1\) です。",
 [p('a',r'\(z\): real part',r'\(z\) の実部',-2,2,.05,1.2),p('b',r'\(z\): imaginary part',r'\(z\) の虚部',-2,2,.05,.7),p('c',r'\(w\): real part',r'\(w\) の実部',-2,2,.05,.9),p('d',r'\(w\): imaginary part',r'\(w\) の虚部',-2,2,.05,1)]),
L('cn-euler',"2. Euler's formula: a circle drawn by an exponential",'2. オイラーの公式：指数関数が描く円',
 r"""The function \(e^{t}\) grows at a rate equal to its own size. Now let the rate be \(i\) times its size instead. What moves like that?

Try: Slide the time \(t\) forward and compare the bead on the wire with its two shadows. Then lower the number of steps \(n\) to \(4\).

Multiplying by \(i\) is a quarter turn, so the velocity \(i\,z\) of the point is always at a right angle to the arrow from \(0\) to \(z\). A point that only ever moves sideways to its own arrow keeps its distance from \(0\). It runs round a circle. It starts at \(1\), its speed is \(|z|=1\), and so after the time \(t\) it has gone a distance \(t\) along the unit circle. The point at that place is \(\cos t+i\sin t\).

You can also take the exponential apart. Interest paid \(n\) times gives \((1+x/n)^n\), which approaches \(e^x\). With \(x=it\) each payment is one small step sideways. The steps in the figure form a chain of similar triangles. With few steps the chain spirals outward, and with many it hugs the circle.

Pull the circle out along a time axis and it becomes a coil. Seen from above, the coil is a cosine; seen from the side, it is a sine. If the rate also has a real part \(\sigma\), the coil narrows or widens as \(e^{\sigma t}\). A ringing bell and a swinging door behave like this, so \(e^{(\sigma+i\omega)t}\) is the natural language of everything that oscillates and dies away.""",
 r"""関数 \(e^{t}\) は、自分の大きさに等しい速さで増えます。では、速さが自分の \(i\) 倍だとしたら、どんな動きになるでしょうか。

試す：時刻 \(t\) を進めて、針金の上の玉とその 2 つの影を比べてください。次に、歩数 \(n\) を \(4\) まで減らしてください。

\(i\) を掛けることは 4 分の 1 回転なので、点の速度 \(i\,z\) は、\(0\) から \(z\) への矢印といつも直角です。矢印に対して横にしか動かない点は、\(0\) からの距離を変えません。つまり円の上を回ります。出発点は \(1\)、速さは \(|z|=1\) なので、時刻 \(t\) には単位円に沿って長さ \(t\) だけ進んでいます。そこにある点が \(\cos t+i\sin t\) です。

指数関数を細かく分けて見ることもできます。利子を \(n\) 回に分けてつけると \((1+x/n)^n\) となり、これは \(e^x\) に近づきます。\(x=it\) なら、1 回分の利子は横への小さな一歩です。図の歩みは、相似な三角形の連なりになります。歩数が少ないと外へ広がるらせんになり、多いと円にぴったり沿います。

円を時間の軸に沿って引き伸ばすと、コイルになります。上から見れば余弦、横から見れば正弦です。速さに実部 \(\sigma\) もあれば、コイルは \(e^{\sigma t}\) のように細くなったり太くなったりします。鳴っている鐘や揺れる扉の動きがこれです。\(e^{(\sigma+i\omega)t}\) は、振動しながら消えていくものを表す自然な言葉です。""",
 [("Euler's formula",'オイラーの公式',r"e^{it}=\cos t+i\sin t"),
  ('Polar form','極形式',r"z=|z|\,e^{i\arg z}"),
  ('In small steps','小さな歩みで',r"e^{it}=\lim_{n\to\infty}\Bigl(1+\frac{it}n\Bigr)^n"),
  ('Cosine and sine back again','余弦と正弦に戻す',r"\begin{aligned}\cos t&=\tfrac12\bigl(e^{it}+e^{-it}\bigr)\\\sin t&=\tfrac1{2i}\bigl(e^{it}-e^{-it}\bigr)\end{aligned}"),
  ('Adding angles','加法定理',r"e^{i(s+t)}=e^{is}e^{it}")],
 r"At \(t=\pi/3\) the point is \(\cos60^\circ+i\sin60^\circ=0.5+0.8660i\). With \(n=4\) steps the product is \((1+i\,\pi/12)^4\). Each factor has length \(\sqrt{1+0.0685}=1.0337\) and angle \(\arctan0.2618=14.67^\circ\), so the chain ends at length \(1.0337^4=1.1418\) and angle \(58.68^\circ\). With \(40\) steps the length is \(1.0138\) and the angle \(59.99^\circ\).",
 r"\(t=\pi/3\) では、点は \(\cos60^\circ+i\sin60^\circ=0.5+0.8660i\) です。\(n=4\) 歩なら積は \((1+i\,\pi/12)^4\) です。1 つの因子の長さは \(\sqrt{1+0.0685}=1.0337\)、角は \(\arctan0.2618=14.67^\circ\) なので、終点の長さは \(1.0337^4=1.1418\)、角は \(58.68^\circ\) です。\(40\) 歩なら長さ \(1.0138\)、角 \(59.99^\circ\) になります。",
 r"The angle in \(e^{it}\) is measured in radians. In degrees the formula is false, because then the point would not move at unit speed. Also, \(e^{it}\) repeats after \(2\pi\), so a complex number has infinitely many logarithms, \(\ln|z|+i(\arg z+2\pi k)\), and rules such as \((e^{a})^{b}=e^{ab}\) can fail when the exponents are complex.",
 r"\(e^{it}\) の角はラジアンで測ります。度で測ると、点の速さが \(1\) にならないので公式は成り立ちません。また \(e^{it}\) は \(2\pi\) ごとに同じ値に戻るため、複素数の対数は \(\ln|z|+i(\arg z+2\pi k)\) と無数にあります。\((e^{a})^{b}=e^{ab}\) のような規則は、指数が複素数だと成り立たないことがあります。",
 'What is \\(e^{i\\pi}+1\\)?','\\(e^{i\\pi}+1\\) はいくつですか？',
 r"After the time \(\pi\) the point has gone half way round, to \(-1\). So the sum is \(0\).",
 r"時刻 \(\pi\) に点は半周して \(-1\) に着きます。したがって和は \(0\) です。",
 [p('t',r'Time \(t\)',r'時刻 \(t\)',0,12.56,.02,2.1),p('s',r'Growth rate \(\sigma\)',r'増える割合 \(\sigma\)',-.3,.05,.01,0),p('n',r'Steps \(n\)',r'歩数 \(n\)',1,40,1,6)]),
L('cn-roots','3. The roots of a number stand on a circle','3. 累乗根は円の上に並ぶ',
 r"""Which numbers have the cube \(1\)? On the line there is one answer, \(1\) itself. In the plane there are three, and they stand at the corners of an equilateral triangle.

Try: Drag the orange point \(a\) once all the way round zero and follow the gold root. It does not come home.

To find the solutions of \(z^n=a\), use lengths and angles. The length of \(z\) has to be the ordinary root \(\sqrt[n]{|a|}\). The angle of \(z\), taken \(n\) times, has to agree with the angle of \(a\), but only up to full turns. So \(\arg z=(\arg a+360^\circ k)/n\), and the values \(k=0,1,\dots,n-1\) give \(n\) different directions, spaced evenly.

The landscape shows the same thing without any formula. Its height above the point \(z\) is \(|z^n-a|\), the distance by which \(z\) misses. The surface never dips below zero and touches it only at the roots, so a marble let go on the slope rolls into one of them. There are no other hollows: from any other point some direction leads down. The same argument works for every polynomial, and it is the heart of the proof that each of them has a root.

For \(a=1\) the roots are the powers of one number, \(\omega=e^{2\pi i/n}\). Their sum is zero, because turning the whole figure by one step does not change it, and only the centre stays put. This cancelling is what makes the Fourier transform work.""",
 r"""3 乗すると \(1\) になる数はいくつあるでしょうか。直線の上では \(1\) だけです。平面には 3 つあり、正三角形の頂点に並んでいます。

試す：オレンジの点 \(a\) を \(0\) のまわりにちょうど 1 周ドラッグし、金色の根を目で追ってください。元の場所には戻りません。

\(z^n=a\) の解は、長さと角で求めます。\(z\) の長さは普通の累乗根 \(\sqrt[n]{|a|}\) でなければなりません。\(z\) の角を \(n\) 倍したものは \(a\) の角に一致しますが、1 回転の違いは許されます。したがって \(\arg z=(\arg a+360^\circ k)/n\) で、\(k=0,1,\dots,n-1\) が等間隔の \(n\) 個の向きを与えます。

地形を見れば、式を使わなくても同じことがわかります。点 \(z\) での高さは \(|z^n-a|\)、つまり \(z\) がどれだけ外れているかです。面は \(0\) より下には行かず、\(0\) に触れるのは根のところだけです。斜面でビー玉を放すと、どれかの根に転がり込みます。ほかにくぼみはありません。根以外のどの点からも、必ず下る向きがあるからです。同じ議論はどの多項式にも使え、多項式には必ず根があるという定理の証明の核心になっています。

\(a=1\) なら、根はすべて 1 つの数 \(\omega=e^{2\pi i/n}\) の累乗です。和は \(0\) です。図全体を 1 つ分だけ回しても変わらず、動かない点は中心しかないからです。フーリエ変換がうまくいくのは、この打ち消しのおかげです。""",
 [('The roots','累乗根',r"\begin{aligned}z_k&=\sqrt[n]{|a|}\;e^{i(\arg a+2\pi k)/n}\\k&=0,1,\dots,n-1\end{aligned}"),
  ('Roots of unity','1 の累乗根',r"\omega^k=e^{2\pi ik/n}"),
  ('They cancel','和は 0',r"1+\omega+\dots+\omega^{n-1}=0"),
  ('Factors','因数分解',r"z^n-a=\prod_{k=0}^{n-1}(z-z_k)")],
 r"Solve \(z^3=8i\). The length is \(\sqrt[3]8=2\). The angle of \(8i\) is \(90^\circ\), so the angles are \(30^\circ\), \(150^\circ\) and \(270^\circ\). The roots are \(\sqrt3+i\), \(-\sqrt3+i\) and \(-2i\). They add to zero. Check the last one: \((-2i)^3=-8i^3=8i\).",
 r"\(z^3=8i\) を解きます。長さは \(\sqrt[3]8=2\) です。\(8i\) の角は \(90^\circ\) なので、根の角は \(30^\circ\)、\(150^\circ\)、\(270^\circ\) です。根は \(\sqrt3+i\)、\(-\sqrt3+i\)、\(-2i\) で、和は \(0\) です。最後の根を確かめると \((-2i)^3=-8i^3=8i\) です。",
 r"The sign \(\sqrt{\phantom a}\) means one chosen root, and in the plane no choice works everywhere. Drag \(a\) once round zero and the two square roots have changed places. This is why \(\sqrt a\sqrt b=\sqrt{ab}\) can fail: \(\sqrt{-1}\sqrt{-1}=-1\), but \(\sqrt{(-1)(-1)}=1\). In the figure the heights are squeezed, so that the steep outer slopes stay in the frame. The places of the low points are exact.",
 r"記号 \(\sqrt{\phantom a}\) は根のうちの 1 つを選んだものですが、平面全体でうまくいく選び方はありません。\(a\) を \(0\) のまわりに 1 周させると、2 つの平方根は入れ替わっています。\(\sqrt a\sqrt b=\sqrt{ab}\) が成り立たないことがあるのはこのためです。\(\sqrt{-1}\sqrt{-1}=-1\) ですが、\(\sqrt{(-1)(-1)}=1\) です。図では、外側の急な斜面が枠に収まるように高さを縮めています。低いところの位置は正確です。",
 'How many fourth roots does \\(-16\\) have, and is any of them real?','\\(-16\\) の 4 乗根はいくつありますか。実数のものはありますか？',
 r"Four, of length \(2\), at \(45^\circ\), \(135^\circ\), \(225^\circ\) and \(315^\circ\). None lies on the real line.",
 r"長さ \(2\)、角 \(45^\circ\)、\(135^\circ\)、\(225^\circ\)、\(315^\circ\) の 4 つです。実数の直線の上にあるものはありません。",
 [p('n',r'Which root, \(n\)',r'何乗根か、\(n\)',2,8,1,3),p('r',r'Length of \(a\)',r'\(a\) の長さ',.1,2,.05,1),p('g',r'Angle of \(a\) (°)',r'\(a\) の角（°）',-180,360,1,0)])])
