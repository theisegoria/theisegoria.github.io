# Addition by hand: techniques of integration (exec'd by build.py). Labs 1 to 3 are graphs and areas in a plane, so they are flat; lab 4 is 3D.
add_expansion('integration-techniques','Techniques of integration: substitution, parts and partial fractions','積分の技法：置換、部分積分、部分分数',r"""To differentiate, you follow rules, and they always work. Integration has no such rules. You are handed the answer of a differentiation and asked for the question. Still, a few methods settle most of the integrals you will meet, and each of them is a rule of differentiation read backwards.

Substitution is the chain rule backwards: change the variable, and a tangled integral becomes a plain one. Integration by parts is the product rule backwards: it trades one integral for another that may be easier. Partial fractions is algebra: any fraction of two polynomials splits into a few simple pieces, and each piece integrates to a power, a logarithm or an arctangent.

A picture goes with each method, and I think the pictures are worth more than the formulas. In the first, thin strips are stretched and squashed without changing their areas. In the second, a curve cuts a rectangle in two. In the third, a wild-looking graph turns out to be two simple graphs added together.

The last experiment uses all this on something you can touch. A chain hangs between two posts. How long is it? Measure it with short straight pieces and let the pieces shrink, and the length becomes an integral. For a hanging chain that integral comes out exactly.""",r"""微分には規則があり、それに従えば必ずできます。積分にはそのような規則がありません。微分の答えを渡されて、もとの問題を当てるようなものです。それでも、いくつかの方法で、出会う積分のほとんどは片づきます。どの方法も、微分の規則を逆向きに読んだものです。

置換積分は合成関数の微分を逆に読んだものです。変数を取り替えると、込み入った積分が簡単な積分に変わります。部分積分は積の微分を逆に読んだもので、ある積分を、より易しいかもしれない別の積分と交換します。部分分数分解は代数です。多項式どうしの分数は必ずいくつかの簡単な部分に分かれ、それぞれの積分は、べき、対数、逆正接になります。

どの方法にも絵があり、式よりも絵のほうが役に立つと私は思います。1 つ目では、細い短冊を伸ばしたり縮めたりしても面積が変わりません。2 つ目では、曲線が長方形を 2 つに分けます。3 つ目では、複雑に見えるグラフが、簡単なグラフ 2 つの和だとわかります。

最後の実験では、これらを手で触れられるものに使います。2 本の柱の間に鎖が垂れています。長さはどれだけでしょうか。短いまっすぐな部分で測り、部分をどんどん短くすると、長さは積分になります。垂れた鎖では、その積分がぴったり求まります。""",'analysis','Derivatives, the chain and product rules, and the integral as an area','微分、合成関数と積の微分の規則、面積としての積分','OpenStax · Calculus Volume 2, chapter 3: Techniques of Integration','https://openstax.org/books/calculus-volume-2/pages/3-introduction',[
L('it-substitution','1. Substitution: the same strips in new clothes','1. 置換積分：同じ短冊を別の姿で',
 r"""Look at \(\int e^{-x^2}\,2x\,dx\). The part \(x^2\) sits inside, and its derivative \(2x\) stands outside as a factor. Whenever you see that pair, call the inside \(u\), and the integral becomes \(\int e^{-u}\,du\), which you can do at once.

Try: Drag the gold point along the first graph and compare the two gold strips. Then choose \(\sin^2x\,\cos x\) and slide the upper end past \(\pi/2\).

Why is this allowed? Cut the area in the first graph into thin strips of equal width \(\Delta x\). Moving from \(x\) to \(u=g(x)\) stretches each strip sideways by the slope \(g'(x)\) at that place. The height drops by the same factor, because \(g'(x)\) has been taken out of it. Width times height stays what it was. Every strip keeps its area, so the total does too.

The ends change as well. When \(x\) runs from \(0\) to \(b\), \(u\) runs from \(g(0)\) to \(g(b)\), and those are the new limits. If \(g\) turns round on the way, some strips are laid down backwards and cancel others. You need not worry about them: only the two ends count.

The third example runs the idea in reverse. To find \(\int\sqrt{1-u^2}\,du\), put \(u=\sin x\). The root becomes \(\cos x\), and what is left is \(\int\cos^2x\,dx\). This is called a trigonometric substitution.""",
 r"""\(\int e^{-x^2}\,2x\,dx\) を見てください。\(x^2\) が内側にあり、その微分 \(2x\) が外側に掛かっています。この組を見つけたら、内側を \(u\) と置きます。すると積分は \(\int e^{-u}\,du\) になり、すぐに計算できます。

試す：1 つ目のグラフに沿って金色の点をドラッグし、2 つの金色の短冊を比べてください。次に \(\sin^2x\,\cos x\) を選び、上端を \(\pi/2\) の先まで動かしてください。

なぜこれでよいのでしょうか。1 つ目のグラフの面積を、同じ幅 \(\Delta x\) の細い短冊に切ります。\(x\) から \(u=g(x)\) へ移ると、どの短冊もその場所の傾き \(g'(x)\) の分だけ横に伸びます。高さは同じ倍率で縮みます。高さから \(g'(x)\) が取り除かれたからです。幅と高さの積は変わりません。どの短冊も面積を保つので、合計も変わりません。

両端も変わります。\(x\) が \(0\) から \(b\) まで動くとき、\(u\) は \(g(0)\) から \(g(b)\) まで動き、これが新しい上端と下端になります。\(g\) が途中で折り返すと、逆向きに置かれた短冊がほかの短冊を打ち消します。気にする必要はありません。大切なのは両端だけです。

3 つ目の例は、この考えを逆に使っています。\(\int\sqrt{1-u^2}\,du\) を求めるには \(u=\sin x\) と置きます。根号は \(\cos x\) になり、残るのは \(\int\cos^2x\,dx\) です。これを三角関数による置換といいます。""",
 [('Substitution','置換積分',r"\int_a^b f(g(x))\,g'(x)\,dx=\int_{g(a)}^{g(b)}f(u)\,du"),
  ('What replaces dx','dx の置き換え',r"u=g(x),\qquad du=g'(x)\,dx"),
  ('One strip','短冊 1 本',r"\Delta u\approx g'(x)\,\Delta x"),
  ('Trigonometric substitution','三角関数による置換',r"\begin{aligned}&u=\sin x:\\&\sqrt{1-u^2}\,du=\cos^2x\,dx\end{aligned}")],
 r"Take \(\int_0^{1.5}2x\,e^{-x^2}dx\). With \(u=x^2\) and \(du=2x\,dx\) the limits \(0\) and \(1.5\) become \(0\) and \(2.25\). So the integral is \(\int_0^{2.25}e^{-u}du=1-e^{-2.25}=0.8946\). There was no need to go back to \(x\).",
 r"\(\int_0^{1.5}2x\,e^{-x^2}dx\) を求めます。\(u=x^2\)、\(du=2x\,dx\) とすると、両端の \(0\) と \(1.5\) は \(0\) と \(2.25\) になります。したがって積分は \(\int_0^{2.25}e^{-u}du=1-e^{-2.25}=0.8946\) です。\(x\) に戻る必要はありませんでした。",
 r"The factor \(g'(x)\) has to be there. \(\int e^{-x^2}dx\) looks simpler than the example, but nothing outside matches the inside, and no combination of familiar functions gives its antiderivative. A missing constant is harmless: write \(x\,dx=\tfrac12\,du\). And change the limits together with the variable. Old limits on a new variable are the most common mistake.",
 r"因数 \(g'(x)\) がなければなりません。\(\int e^{-x^2}dx\) は例より簡単に見えますが、内側に合うものが外側になく、なじみのある関数の組み合わせではその原始関数を書けません。定数が足りないだけなら問題はなく、\(x\,dx=\tfrac12\,du\) と書けます。また、変数といっしょに両端も変えてください。新しい変数に古い両端を残すのが、最もよくある間違いです。",
 r'Why do the strips past \(x=\pi/2\) cancel earlier ones when \(u=\sin x\)?',r'\(u=\sin x\) のとき、\(x=\pi/2\) より先の短冊が前の短冊を打ち消すのはなぜですか？',
 r"There the sine is falling, so \(du\) is negative. The strips cover values of \(u\) that were covered on the way up, with the opposite sign.",
 r"そこでは正弦が減っているので \(du\) が負になります。短冊は、増えるときに通った \(u\) の値を、反対の符号でもう一度覆います。",
 [['ex','Integral','積分',0,2,1,0,[[r'\(2x\,e^{-x^2}\)',r'\(2x\,e^{-x^2}\)'],[r'\(\sin^2x\,\cos x\)',r'\(\sin^2x\,\cos x\)'],[r'\(\sqrt{1-\sin^2x}\,\cos x\)',r'\(\sqrt{1-\sin^2x}\,\cos x\)']]],p('b',r'Upper end \(b\)',r'上端 \(b\)',.1,3.1,.05,1.5),p('n','Number of strips','短冊の数',2,24,1,10)]),
L('it-parts','2. Integration by parts: two halves of a rectangle','2. 部分積分：長方形を 2 つに分ける',
 r"""Draw a point whose coordinates are two functions, \(u(x)\) across and \(v(x)\) up. As \(x\) grows it traces a curve, and at each moment it is the corner of a rectangle with area \(u\,v\).

Try: Drag the gold point and watch how the curve divides the rectangle. Then look at the logarithm, where the second piece is as simple as an area can be.

The curve cuts the rectangle in two. The piece below the curve is \(\int v\,du\), a sum of thin upright strips. The piece to its left is \(\int u\,dv\), a sum of thin flat strips. Together they fill the rectangle, so \(\int u\,dv=uv-\int v\,du\). That is integration by parts.

It helps when the second integral is easier than the first. In \(\int x\cos x\,dx\), choose \(u=x\) and \(dv=\cos x\,dx\). Then \(du\) is just \(dx\), the factor \(x\) has gone, and what remains is \(\int\sin x\,dx\). So let \(u\) be the factor that gets simpler when you differentiate it, such as \(x\), \(x^2\) or \(\ln x\).

You may choose any \(v\) with the right derivative. For \(\int\ln(1+x)\,dx\) the choice \(v=1+x\) instead of \(v=x\) makes the second integral \(\int1\,dx\).""",
 r"""横の座標が \(u(x)\)、縦の座標が \(v(x)\) である点を描きます。\(x\) が増えると点は曲線を描き、どの瞬間にも、面積 \(u\,v\) の長方形の角になっています。

試す：金色の点をドラッグして、曲線が長方形をどう分けるかを見てください。次に対数を選ぶと、2 つ目の部分がとても簡単な面積になります。

曲線は長方形を 2 つに分けます。曲線の下の部分は \(\int v\,du\) で、細い縦の短冊の和です。左の部分は \(\int u\,dv\) で、細い横の短冊の和です。合わせると長方形になるので、\(\int u\,dv=uv-\int v\,du\) です。これが部分積分です。

2 つ目の積分が初めの積分より易しいときに役立ちます。\(\int x\cos x\,dx\) では \(u=x\)、\(dv=\cos x\,dx\) とします。すると \(du\) はただの \(dx\) で、因数 \(x\) が消え、残るのは \(\int\sin x\,dx\) です。ですから、\(x\)、\(x^2\)、\(\ln x\) のように、微分すると簡単になる因数を \(u\) に選びます。

\(v\) は、微分が合っていれば何でもかまいません。\(\int\ln(1+x)\,dx\) では、\(v=x\) のかわりに \(v=1+x\) を選ぶと、2 つ目の積分は \(\int1\,dx\) になります。""",
 [('Product rule, read backwards','積の微分を逆に読む',r"u\,v'=(u\,v)'-u'\,v"),
  ('Integration by parts','部分積分',r"\int_a^b u\,dv=\Bigl[u\,v\Bigr]_a^b-\int_a^b v\,du"),
  ('First example','1 つ目の例',r"\begin{aligned}\int x\cos x\,dx&=x\sin x-\int\sin x\,dx\\&=x\sin x+\cos x+C\end{aligned}"),
  ('Logarithm','対数',r"\int\ln x\,dx=x\ln x-x+C")],
 r"For \(\int_0^{1.5}x\cos x\,dx\) take \(u=x\) and \(v=\sin x\). The rectangle has area \(1.5\,\sin1.5=1.4962\). The piece under the curve is \(\int_0^{1.5}\sin x\,dx=1-\cos1.5=0.9293\). What is left is the answer, \(1.4962-0.9293=0.5670\).",
 r"\(\int_0^{1.5}x\cos x\,dx\) では \(u=x\)、\(v=\sin x\) とします。長方形の面積は \(1.5\,\sin1.5=1.4962\) です。曲線の下の部分は \(\int_0^{1.5}\sin x\,dx=1-\cos1.5=0.9293\) です。残りが答えで、\(1.4962-0.9293=0.5670\) です。",
 r"The wrong choice makes matters worse. With \(u=\cos x\) and \(dv=x\,dx\) the example turns into an integral with \(x^2\) in it. If that happens, go back and swap the roles. In the figure \(u\) starts at \(0\), so the lower end adds nothing. In general subtract \(u(a)\,v(a)\) as well, which removes a small rectangle in the corner.",
 r"選び方を間違えると、かえって難しくなります。\(u=\cos x\)、\(dv=x\,dx\) とすると、例の積分は \(x^2\) を含む積分に変わります。そうなったら戻って、役割を入れ替えてください。図では \(u\) が \(0\) から始まるので、下端は何も足しません。一般には \(u(a)\,v(a)\) も引きます。隅の小さな長方形を取り除くことにあたります。",
 r'Both \(v=x\) and \(v=1+x\) have the derivative \(1\). Why do they give the same answer?',r'\(v=x\) も \(v=1+x\) も微分は \(1\) です。同じ答えになるのはなぜですか？',
 r"Adding a constant \(c\) to \(v\) adds \(c\,u\) to the product \(uv\) and also \(\int c\,du=c\,u\) to the integral that is taken away. The two cancel.",
 r"\(v\) に定数 \(c\) を足すと、積 \(uv\) に \(c\,u\) が加わり、引かれる積分にも \(\int c\,du=c\,u\) が加わります。2 つは打ち消し合います。",
 [['ex','Integral','積分',0,2,1,0,[[r'\(x\cos x\)',r'\(x\cos x\)'],[r'\(\ln(1+x)\)',r'\(\ln(1+x)\)'],[r'\(x\,e^{-x}\)',r'\(x\,e^{-x}\)']]],p('b',r'Upper end \(b\)',r'上端 \(b\)',.2,3,.05,1.5)]),
L('it-partial','3. Partial fractions: one graph from two','3. 部分分数：2 つのグラフから 1 つのグラフ',
 r"""You know how to add \(\frac{2}{x-1}\) and \(\frac{-1}{x+2}\): bring them over one denominator and get \(\frac{x+5}{(x-1)(x+2)}\). Partial fractions goes the other way. It takes the finished fraction apart, because the pieces are easy to integrate and the whole is not.

Try: Drag the two poles towards each other and watch the pieces grow. Then slide \(d\) below \(0\), where the poles leave the line.

The figure shows \(\frac{x-c}{x^2-d}\). For positive \(d\) the denominator is zero at \(r\) and at \(-r\), where \(r=\sqrt d\). These places are called poles. Close to one of them its own piece is huge and the other is not, so the amount belonging to that pole can be read off there. Cover up the factor \(x-r\) in the fraction and put \(x=r\) into what remains: that is \(A\). Each piece integrates to a logarithm.

When the poles merge at \(d=0\), the pieces turn into \(\frac1x\) and \(\frac{-c}{x^2}\). A double pole always needs both kinds. When \(d\) is negative, no real number makes the denominator zero, and it cannot be split. Write \(d=-q^2\). The piece with \(x\) on top integrates to a logarithm, and the one with a constant on top to an arctangent.

Every fraction of polynomials comes apart into pieces of these three kinds. So every one of them can be integrated.""",
 r"""\(\frac{2}{x-1}\) と \(\frac{-1}{x+2}\) の足し算はご存じでしょう。通分すると \(\frac{x+5}{(x-1)(x+2)}\) になります。部分分数分解はその逆です。できあがった分数をばらばらにします。全体の積分は難しくても、部分の積分は易しいからです。

試す：2 つの極を近づけて、それぞれの部分が大きくなるようすを見てください。次に \(d\) を \(0\) より小さくすると、極が直線から離れます。

図は \(\frac{x-c}{x^2-d}\) です。\(d\) が正なら、\(r=\sqrt d\) として、分母は \(r\) と \(-r\) で \(0\) になります。この場所を極といいます。極のそばでは、その極の部分だけが非常に大きくなり、もう一方は大きくなりません。だから、その極の量をそこで読み取れます。分数の因数 \(x-r\) を隠し、残りに \(x=r\) を入れた値が \(A\) です。どちらの部分も積分すると対数になります。

\(d=0\) で極が 1 つになると、2 つの部分は \(\frac1x\) と \(\frac{-c}{x^2}\) に変わります。2 重の極には、必ずこの 2 種類が必要です。\(d\) が負なら、分母を \(0\) にする実数はなく、これ以上分けられません。\(d=-q^2\) と書きます。分子が \(x\) の部分の積分は対数に、分子が定数の部分の積分は逆正接になります。

多項式どうしの分数は、どれもこの 3 種類の部分に分かれます。ですから、どれも積分できます。""",
 [('Two poles','2 つの極',r"\frac{x-c}{(x-r)(x+r)}=\frac{A}{x-r}+\frac{B}{x+r}"),
  ('The amounts','それぞれの量',r"A=\frac{r-c}{2r},\qquad B=\frac{r+c}{2r}"),
  ('One double pole','2 重の極',r"\frac{x-c}{x^2}=\frac1x-\frac{c}{x^2}"),
  ('No real pole','実の極なし',r"\int\frac{dx}{x^2+q^2}=\frac1q\arctan\frac xq+C")],
 r"Take \(\frac{x+5}{(x-1)(x+2)}\). Cover \(x-1\) and put \(x=1\): \(A=\frac{6}{3}=2\). Cover \(x+2\) and put \(x=-2\): \(B=\frac{3}{-3}=-1\). So the integral is \(2\ln|x-1|-\ln|x+2|+C\), and from \(2\) to \(4\) it is \(2\ln3-\ln\frac64=\ln6=1.7918\).",
 r"\(\frac{x+5}{(x-1)(x+2)}\) を分けます。\(x-1\) を隠して \(x=1\) を入れると \(A=\frac{6}{3}=2\) です。\(x+2\) を隠して \(x=-2\) を入れると \(B=\frac{3}{-3}=-1\) です。したがって積分は \(2\ln|x-1|-\ln|x+2|+C\) で、\(2\) から \(4\) までなら \(2\ln3-\ln\frac64=\ln6=1.7918\) です。",
 r"The numerator must have a lower degree than the denominator. If it does not, divide first and split only the remainder. Covering up a factor gives the amount for a simple pole; at a double pole it gives only the amount of the squared piece. And never integrate across a pole: the area there is infinite, although the formula with logarithms will happily return a number.",
 r"分子の次数は分母より低くなければなりません。そうでなければ、先に割り算をして、余りだけを分けます。因数を隠す方法で量が求まるのは 1 重の極です。2 重の極では、2 乗の部分の量だけが求まります。また、極をまたいで積分してはいけません。そこでは面積が無限大ですが、対数の式は平気で数を返してしまいます。",
 r'As the poles come together, \(A\) and \(B\) grow without limit. Why does the fraction itself stay tame away from them?',r'極が近づくと \(A\) と \(B\) は限りなく大きくなります。それでも、極から離れたところで分数の値が大きくならないのはなぜですか？',
 r"The two amounts have opposite signs and always add up to \(1\). Away from the poles the two pieces nearly cancel, and what remains tends to \(\frac1x-\frac c{x^2}\).",
 r"2 つの量は符号が反対で、和はいつも \(1\) です。極から離れたところでは 2 つの部分がほとんど打ち消し合い、残りは \(\frac1x-\frac c{x^2}\) に近づきます。",
 [p('d',r'Constant \(d\) in \(x^2-d\)',r'\(x^2-d\) の定数 \(d\)',-4,4,.05,1),p('c',r'Zero of the numerator, \(c\)',r'分子の零点 \(c\)',-3,3,.1,2),p('x',r'Place \(x\) to compare',r'比べる場所 \(x\)',-5,5,.1,3)]),
L('it-arc','4. Arc length: how long is a hanging chain?','4. 弧の長さ：垂れた鎖はどれだけ長いか',
 r"""A chain hangs between two posts. You cannot lay a ruler along it, but you can measure it piece by piece. Put pins in the chain, join them with straight rods and add up the rods.

Try: Start with one piece, then use more and watch the shortfall. After that let the chain sag further.

Each rod is the long side of a right triangle with sides \(\Delta x\) and \(\Delta y\), so its length is \(\sqrt{\Delta x^2+\Delta y^2}\). Take \(\Delta x\) outside the root and it reads \(\sqrt{1+(\Delta y/\Delta x)^2}\,\Delta x\). As the pieces shrink, \(\Delta y/\Delta x\) becomes the slope \(y'\) and the sum becomes an integral. The root tells you how many meters of chain lie above each meter of ground.

Most such integrals cannot be done exactly, because the root gets in the way. The hanging chain is a lucky exception. Its shape, called a catenary, is \(y=a\cosh(x/a)\), where \(\cosh t=\tfrac12(e^t+e^{-t})\). The slope is \(\sinh(x/a)\), with \(\sinh t=\tfrac12(e^t-e^{-t})\). Since \(1+\sinh^2t=\cosh^2t\), the root disappears, and the substitution \(t=x/a\) finishes the job.

A small \(a\) means a deep sag. A nearly tight chain has a large \(a\), and then it is hardly longer than the gap between the posts.""",
 r"""2 本の柱の間に鎖が垂れています。定規をあてることはできませんが、部分に分けて測ることはできます。鎖のところどころにピンを刺し、まっすぐな棒で結び、棒の長さを足します。

試す：1 本の棒から始めて数を増やし、不足がどう変わるかを見てください。その後、鎖をもっと深く垂らしてください。

どの棒も、2 辺が \(\Delta x\) と \(\Delta y\) の直角三角形の斜辺なので、長さは \(\sqrt{\Delta x^2+\Delta y^2}\) です。\(\Delta x\) を根号の外に出すと \(\sqrt{1+(\Delta y/\Delta x)^2}\,\Delta x\) となります。部分を短くしていくと \(\Delta y/\Delta x\) は傾き \(y'\) に、和は積分になります。根号の値は、地面 1 メートルの上に鎖が何メートルあるかを表します。

根号がじゃまをするので、この種の積分はほとんどぴったり求まりません。垂れた鎖は幸運な例外です。その形は懸垂線（カテナリー）と呼ばれ、\(\cosh t=\tfrac12(e^t+e^{-t})\) を使って \(y=a\cosh(x/a)\) と書けます。傾きは \(\sinh(x/a)\) で、\(\sinh t=\tfrac12(e^t-e^{-t})\) です。\(1+\sinh^2t=\cosh^2t\) なので根号が消え、\(t=x/a\) と置換すれば終わりです。

\(a\) が小さいほど深く垂れます。ぴんと張った鎖では \(a\) が大きく、長さは柱の間隔とほとんど変わりません。""",
 [('One straight piece','まっすぐな部分 1 本',r"\sqrt{\Delta x^2+\Delta y^2}"),
  ('Arc length','弧の長さ',r"L=\int_a^b\sqrt{1+y'(x)^2}\;dx"),
  ('Hanging chain','垂れた鎖',r"y=a\cosh\frac xa,\qquad y'=\sinh\frac xa"),
  ('Its length between −h and h','−h から h までの長さ',r"L=\int_{-h}^{h}\cosh\frac xa\,dx=2a\sinh\frac ha")],
 r"The posts are \(2\,\mathrm m\) apart, so \(h=1\), and let \(a=1\). The chain sags by \(\cosh1-1=0.543\) meters and its length is \(2\sinh1=2.3504\) meters. Four straight pieces give \(2.3322\), short by \(18\) mm. Eight give \(2.3459\), short by \(4.5\) mm, a quarter of that.",
 r"柱の間隔は \(2\,\mathrm m\) なので \(h=1\) で、\(a=1\) とします。鎖は \(\cosh1-1=0.543\) メートルだけ垂れ、長さは \(2\sinh1=2.3504\) メートルです。まっすぐな部分 4 本では \(2.3322\) で \(18\) mm 足りません。8 本では \(2.3459\) で、不足は \(4.5\) mm、つまり 4 分の 1 です。",
 r"Adding up only the steps \(\Delta x\) gives the gap between the posts, however fine the steps are. The slope has to be in the sum. The straight pieces must also have both ends on the curve: a staircase of level and upright steps can hug the chain as closely as you like and still be too long. The chain here is drawn with links of about \(6\) cm, and the curve runs through their middles.",
 r"\(\Delta x\) だけを足すと、どんなに細かくしても柱の間隔にしかなりません。和には傾きが必要です。また、まっすぐな部分の両端は曲線の上になければなりません。水平と垂直の段からなる階段は、鎖にいくらでも近づけられますが、長すぎるままです。図の鎖の輪は約 \(6\) cm で、曲線はその中心を通ります。",
 'Why are the straight pieces never longer than the chain?','まっすぐな部分の合計が鎖より長くならないのはなぜですか？',
 r"Between two pins the straight rod is the shortest way. The chain takes a detour in every piece, so each rod is at most as long as its part of the chain.",
 r"2 本のピンの間では、まっすぐな棒が最短の道です。鎖はどの部分でも回り道をするので、どの棒も、対応する鎖の部分より長くなりません。",
 [p('sag',r'Sag in the middle (m)',r'中央のたるみ (m)',.04,.8,.02,.54),p('n','Number of straight pieces','まっすぐな部分の数',1,16,1,4)])])
