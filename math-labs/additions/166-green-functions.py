
# Addition by hand: Green's functions (exec'd by build.py). Lab 3 is 3D.
add_expansion('green-functions',"Green's functions: solving with a point source","グリーン関数：点源から解く",r"""A Green's function is the response of a linear system to a single point source, and because the system is linear, the response to any source is the sum, or integral, of these point responses. For a linear differential operator \(\mathcal L\) with boundary conditions, \(G(x,s)\) solves \(\mathcal L_xG(x,s)=\delta(x-s)\) and satisfies the boundary conditions in \(x\); then \(u(x)=\int G(x,s)f(s)\,ds\) solves \(\mathcal Lu=f\), since \(\mathcal L\) passes through the integral and the delta picks out \(f(x)\).

The idea is George Green's, in his 1828 essay on electricity and magnetism, and it turns a differential equation into a single integral that can be read physically: \(G(x,s)\) is the influence of a unit cause at \(s\) on the effect at \(x\). Away from the source \(G\) solves the homogeneous equation, and the delta fixes how it is joined at the source: for a second-order operator the function is continuous and its derivative jumps, which is the kink of a string under a point load.

Symmetric operators have symmetric Green's functions, \(G(x,s)=G(s,x)\), the reciprocity that engineers know as Maxwell and Betti's theorem: the deflection at \(x\) from a load at \(s\) equals the deflection at \(s\) from the same load at \(x\). In time the natural condition is causality: the response cannot precede the cause, so \(G(t,\tau)=0\) for \(t<\tau\), and for a system that does not change with time \(G\) depends only on \(t-\tau\) and the solution is a convolution.

In space without boundaries the Green's functions are the fundamental solutions, such as the heat kernel \(e^{-|x|^2/4t}/4\pi t\) and the logarithmic potential \(-\tfrac{1}{2\pi}\ln|x|\) in the plane; boundaries can sometimes be handled by placing mirror sources outside the domain, the method of images. Green's functions are the delta function at work, and the distributions entry in this encyclopedia makes that precise.

The experiments load a string with point weights and build any load from their kinks, drive a damped oscillator and watch its response form as a sliding convolution, and release heat and charge near a wall to see how an image source enforces the boundary condition.""",r"""グリーン関数とは、線形な系のただ一つの点源に対する応答です。系が線形なので、どんな源に対する応答も、この点源の応答の和、あるいは積分になります。境界条件つきの線形微分作用素 \(\mathcal L\) について、\(G(x,s)\) は \(\mathcal L_xG(x,s)=\delta(x-s)\) を満たし、\(x\) について境界条件を満たします。すると \(u(x)=\int G(x,s)f(s)\,ds\) は \(\mathcal Lu=f\) の解です。\(\mathcal L\) は積分の中に入り、デルタが \(f(x)\) を取り出すからです。

この考え方は、ジョージ・グリーンが 1828 年に電気と磁気について書いた論文にさかのぼります。微分方程式をただ一つの積分に変え、それを物理的に読めるようにするのです。\(G(x,s)\) は、\(s\) にある単位の原因が \(x\) での結果に及ぼす影響です。源から離れたところでは \(G\) は斉次方程式を満たし、源でのつなぎ方はデルタが決めます。2 階の作用素では関数は連続で、導関数が跳びます。点荷重を受けた弦の折れ目がこれです。

対称な作用素のグリーン関数は対称で \(G(x,s)=G(s,x)\) となります。技術者がマクスウェル・ベッティの定理として知っている相反性で、\(s\) の荷重による \(x\) でのたわみは、同じ荷重を \(x\) に置いたときの \(s\) でのたわみに等しいということです。時間については、因果律が自然な条件です。応答は原因より先には起こらないので、\(t<\tau\) では \(G(t,\tau)=0\) です。時間とともに変わらない系では \(G\) は \(t-\tau\) だけにより、解はたたみ込みになります。

境界のない空間では、グリーン関数は基本解です。熱核 \(e^{-|x|^2/4t}/4\pi t\) や平面の対数ポテンシャル \(-\tfrac{1}{2\pi}\ln|x|\) などです。境界は、領域の外に鏡像の源を置く鏡像法で扱えることがあります。グリーン関数はデルタ関数が働いている姿であり、この百科事典の超関数の項目がそれを厳密にしています。

ここでの実験では、弦に点のおもりを載せてその折れ目からどんな荷重もつくり、減衰振動子を駆動してその応答がずれていくたたみ込みとしてできあがる様子を見、壁の近くで熱と電荷を放って鏡像の源が境界条件をどう実現するかを見ます。""",'analysis','Distributions and the delta function; linear ordinary differential equations and the damped oscillator; the heat and Laplace equations; convolution','超関数とデルタ関数、線形常微分方程式と減衰振動子、熱方程式とラプラス方程式、たたみ込み','S. G. Johnson · Linear Partial Differential Equations: Analysis and Numerics, MIT OpenCourseWare 18.303','https://ocw.mit.edu/courses/18-303-linear-partial-differential-equations-analysis-and-numerics-fall-2014/',[
L('green-string','1. A string under point loads: the kink and the superposition','1. 点荷重を受けた弦：折れ目と重ね合わせ',
 r"""A taut string of unit length under unit tension, fixed at both ends, sags under a transverse load \(f(x)\) by \(u(x)\), where \(-u''=f\), \(u(0)=u(1)=0\). Put a single unit weight at \(s\).

Try: Drag the gold load along the string.

On either side of it the string carries no load, so \(u''=0\) and it is straight; at \(s\) the two straight pieces meet at a kink, and the vertical balance of the tension says that the slope drops by exactly the weight, \(u'(s^+)-u'(s^-)=-1\). With the ends fixed this determines the tent \(G(x,s)=x(1-s)\) for \(x\le s\) and \(s(1-x)\) for \(x\ge s\). That is the Green's function: \(-\partial_x^2G(x,s)=\delta(x-s)\).

Any load is a continuum of such weights, so \(u(x)=\int_0^1G(x,s)f(s)\,ds\), and the experiment shows this literally: it replaces the load by \(N\) point weights \(f(s_i)/N\) at the midpoints \(s_i\) and adds their tents. The sum is a polygon with a kink under every weight, and it converges to the smooth solution at the rate \(1/N^2\) of the midpoint rule. Play builds the sum one tent at a time.

The lower panel is the whole function \(G(x,s)\) on the unit square: the horizontal slice at the load position is the tent above, and the picture is symmetric about the diagonal. That symmetry is reciprocity, \(G(x,s)=G(s,x)\): the sag at \(x\) caused by a weight at \(s\) equals the sag at \(s\) caused by the same weight at \(x\), a consequence of \(-d^2/dx^2\) being self-adjoint with these boundary conditions.

Change the boundary condition to a free right end, \(u'(1)=0\), where the string is attached to a ring sliding on a frictionless rod: the Green's function becomes \(G=\min(x,s)\), still symmetric, and the uniform load gives \(u=x-x^2/2\).""",
 r"""長さ 1、張力 1 で両端を固定した弦は、横向きの荷重 \(f(x)\) を受けて \(u(x)\) だけたわみます。ここで \(-u''=f\)、\(u(0)=u(1)=0\) です。\(s\) に単位の重りを一つ置きます。

試す：金色の荷重を弦に沿ってドラッグしてください。

その両側では弦は荷重を受けないので \(u''=0\)、つまりまっすぐです。\(s\) では 2 本のまっすぐな部分が折れ目で出会い、張力の鉛直方向の釣り合いから、傾きはちょうど重りの分だけ下がります。\(u'(s^+)-u'(s^-)=-1\) です。両端が固定されていることから、テント形 \(G(x,s)\) が決まります。\(x\le s\) では \(x(1-s)\)、\(x\ge s\) では \(s(1-x)\) です。これがグリーン関数で、\(-\partial_x^2G(x,s)=\delta(x-s)\) を満たします。

どんな荷重もこのような重りの連続体なので、\(u(x)=\int_0^1G(x,s)f(s)\,ds\) となります。実験はこれを文字どおりに見せます。荷重を、中点 \(s_i\) に置いた \(N\) 個の点の重り \(f(s_i)/N\) で置き換え、そのテントを足し合わせるのです。和は重りの下ごとに折れ目をもつ折れ線で、中点則の速さ \(1/N^2\) で滑らかな解に収束します。再生すると、テントを 1 つずつ足して和をつくります。

下の図は単位正方形上の関数 \(G(x,s)\) 全体です。荷重の位置での水平な切り口が上のテントで、図は対角線について対称です。この対称性が相反性 \(G(x,s)=G(s,x)\) です。\(s\) の重りによる \(x\) でのたわみは、同じ重りを \(x\) に置いたときの \(s\) でのたわみに等しいのです。これは、この境界条件のもとで \(-d^2/dx^2\) が自己共役であることの帰結です。

境界条件を右端自由 \(u'(1)=0\) に変えてみてください。弦の端が、摩擦のない棒の上をすべる輪についている場合です。グリーン関数は \(G=\min(x,s)\) となり、やはり対称で、一様な荷重は \(u=x-x^2/2\) を与えます。""",
 [('String under a load','荷重を受けた弦',r"\begin{aligned}&-\frac{d^2u}{dx^2}=f\\&u(0)=u(1)=0\end{aligned}"),
  ("Green's function",'グリーン関数',r"G(x,s)=\begin{cases}x(1-s),&x\le s\\ s(1-x),&x\ge s\end{cases}"),
  ('Superposition','重ね合わせ',r"\begin{aligned}u(x)&=\int_0^1G(x,s)f(s)\,ds\\&\approx\sum_{i=1}^N\frac{f(s_i)}{N}\,G(x,s_i)\end{aligned}")],
 r"A unit weight at \(s=0.3\) gives the tent with peak \(G(0.3,0.3)=0.3\cdot0.7=0.21\) under the weight, slope \(0.7\) to its left and \(-0.3\) to its right: the slope drops by \(1\). For the uniform load \(f=1\) the exact sag is \(x(1-x)/2\), so \(u(0.3)=0.105\). Four weights of \(\tfrac14\) at \(\tfrac18,\tfrac38,\tfrac58,\tfrac78\) give \(u(0.3)=0.10625\), about \(1\%\) high, and exactly \(0.125=u(0.5)\) at the middle.",
 r"\(s=0.3\) に置いた単位の重りは、重りの下で山の高さ \(G(0.3,0.3)=0.3\cdot0.7=0.21\)、左側の傾き \(0.7\)、右側の傾き \(-0.3\) のテントを与えます。傾きは \(1\) だけ下がります。一様な荷重 \(f=1\) の厳密なたわみは \(x(1-x)/2\) なので \(u(0.3)=0.105\) です。\(\tfrac18,\tfrac38,\tfrac58,\tfrac78\) に置いた \(\tfrac14\) の重り 4 つでは \(u(0.3)=0.10625\) で約 \(1\%\) 大きく、中央ではちょうど \(0.125=u(0.5)\) です。",
 r"The string equation \(-u''=f\) is the small-slope limit; for large sag the tension changes and the problem becomes nonlinear, and superposition fails. Not every boundary problem has a Green's function: with both ends free, \(u'(0)=u'(1)=0\), the constant solves the homogeneous problem, and a load has a solution only if its total is zero (the string would otherwise accelerate as a whole). Sag is drawn downward and magnified for visibility.",
 r"弦の方程式 \(-u''=f\) は傾きが小さい極限です。たわみが大きいと張力が変わって問題は非線形になり、重ね合わせは成り立ちません。どの境界値問題にもグリーン関数があるわけではありません。両端とも自由 \(u'(0)=u'(1)=0\) だと定数が斉次問題を満たし、荷重の合計が 0 のときしか解がありません（そうでなければ弦全体が加速してしまいます）。たわみは下向きに、見やすく拡大して描いています。",
 'Why must the tent G(x, s) have a kink at s rather than a jump?','テント形 G(x, s) が s で跳ぶのではなく折れ曲がらなければならないのはなぜですか？',
 r"A jump in \(u\) would make \(u'\) contain a delta and \(u''\) a derivative of a delta, which the single delta on the right cannot balance. So \(u\) is continuous and \(u'\) jumps by \(-1\): the string cannot tear, but it can bend sharply under a point weight.",
 r"\(u\) が跳ぶと \(u'\) にデルタが、\(u''\) にデルタの導関数が現れ、右辺のただ一つのデルタでは釣り合いがとれません。したがって \(u\) は連続で、\(u'\) が \(-1\) だけ跳びます。弦はちぎれることはできませんが、点の重りの下では鋭く曲がることができます。",
 [c('load','Load','荷重',0,3,1,0,[['One point weight','点の重り 1 つ'],['Uniform','一様'],['Sine','正弦'],['Triangle','三角形']]),p('s',r'Weight position \(s\)',r'重りの位置 \(s\)',0.02,0.98,0.01,0.3),p('N',r'Point weights \(N\)',r'点の重りの数 \(N\)',1,40,1,4),c('bc','Right end','右端',0,1,1,0,[['Fixed','固定'],['Free (sliding ring)','自由（すべる輪）']])]),
L('green-oscillator','2. The damped oscillator: causality and convolution','2. 減衰振動子：因果律とたたみ込み',
 r"""A mass on a spring with a dashpot obeys \(\ddot x+2\zeta\omega_0\dot x+\omega_0^2x=f(t)\), force per unit mass on the right. Strike it with a unit impulse at time \(\tau\): before the blow nothing happens, and at the blow the velocity jumps by \(1\) while the position does not.

Try: Drag the gold marker to set \(t\).

After it the mass rings down freely, so the response is \(G(t-\tau)\) with \(G(t)=0\) for \(t<0\) and, for \(\zeta<1\), \(G(t)=e^{-\zeta\omega_0t}\sin(\omega_dt)/\omega_d\), where \(\omega_d=\omega_0\sqrt{1-\zeta^2}\). At critical damping \(\zeta=1\) it is \(te^{-\omega_0t}\), and above it a difference of two decaying exponentials. This is the causal Green's function, also called the impulse response.

A general force is a succession of small impulses \(f(\tau)\,d\tau\), each followed by its own decaying ring, so \(x(t)=\int_{-\infty}^{t}G(t-\tau)f(\tau)\,d\tau=(G*f)(t)\). The upper chart draws the force and, at the time \(t\) marked in gold, the kernel \(G(t-\tau)\) flipped and slid along the \(\tau\) axis; the shaded product is the integrand, its area is \(x(t)\), and \(G(t-\tau)\) vanishes for \(\tau>t\), so the future never contributes. Play slides \(t\) forward and the response below is traced out point by point; it is checked against a direct Runge–Kutta solution of the equation.

Choose the force: a single kick returns \(G\) itself; a step settles at \(1/\omega_0^2\) after an overshoot of \(e^{-\pi\zeta/\sqrt{1-\zeta^2}}\); a rectangular pulse is a step up followed by a step down, and the two ringing tails can cancel; a sinusoid switched on at \(t=0\) grows into a steady oscillation of amplitude \(1/\sqrt{(\omega_0^2-\Omega^2)^2+(2\zeta\omega_0\Omega)^2}\), which at resonance is reached only on the time scale \(1/\zeta\omega_0\).""",
 r"""ダッシュポットつきのばねにつながれた質量は \(\ddot x+2\zeta\omega_0\dot x+\omega_0^2x=f(t)\) に従います。右辺は単位質量あたりの力です。時刻 \(\tau\) に単位の撃力を加えます。打つ前には何も起こらず、打った瞬間に速度は \(1\) だけ跳びますが、位置は跳びません。

試す：金色の印をドラッグして \(t\) を決めてください。

その後、質量は自由に減衰振動するので、応答は \(G(t-\tau)\) です。\(t<0\) では \(G(t)=0\)、\(\zeta<1\) では \(G(t)=e^{-\zeta\omega_0t}\sin(\omega_dt)/\omega_d\)、ただし \(\omega_d=\omega_0\sqrt{1-\zeta^2}\) です。臨界減衰 \(\zeta=1\) では \(te^{-\omega_0t}\)、それより上では減衰する 2 つの指数関数の差になります。これが因果的なグリーン関数で、インパルス応答とも呼ばれます。

一般の力は小さな撃力 \(f(\tau)\,d\tau\) の連続で、それぞれの後にそれ自身の減衰振動が続くので、\(x(t)=\int_{-\infty}^{t}G(t-\tau)f(\tau)\,d\tau=(G*f)(t)\) となります。上の図は力と、金色で示した時刻 \(t\) での核 \(G(t-\tau)\) を描いています。核は裏返されて \(\tau\) 軸に沿ってずらされています。網かけの積が被積分関数で、その面積が \(x(t)\) です。\(\tau>t\) では \(G(t-\tau)\) は 0 なので、未来が寄与することはありません。再生すると \(t\) が進み、下の応答が 1 点ずつ描かれていきます。応答は方程式をルンゲ・クッタ法で直接解いたものと照合しています。

力を選んでください。一回の打撃は \(G\) そのものを返します。階段状の力は \(e^{-\pi\zeta/\sqrt{1-\zeta^2}}\) だけ行き過ぎたあと \(1/\omega_0^2\) に落ち着きます。矩形のパルスは上りの階段と下りの階段の組で、2 つの振動の尾が打ち消し合うことがあります。\(t=0\) で入れた正弦波の力は、振幅 \(1/\sqrt{(\omega_0^2-\Omega^2)^2+(2\zeta\omega_0\Omega)^2}\) の定常振動に育ちますが、共振のときその振幅に達するには \(1/\zeta\omega_0\) 程度の時間がかかります。""",
 [('Equation of motion','運動方程式',r"\ddot x+2\zeta\omega_0\dot x+\omega_0^2x=f(t)"),
  ('Impulse response','インパルス応答',r"\begin{aligned}G(t)&=H(t)\,\frac{e^{-\zeta\omega_0t}\sin\omega_dt}{\omega_d}\\\omega_d&=\omega_0\sqrt{1-\zeta^2}\end{aligned}"),
  ('Convolution','たたみ込み',r"x(t)=\int_{-\infty}^{t}G(t-\tau)\,f(\tau)\,d\tau")],
 r"Take \(\omega_0=2\pi\) (one cycle per second) and \(\zeta=0.1\). Then \(\omega_d=6.252\) rad/s and a unit kick produces a ring of first amplitude about \(1/\omega_d=0.16\). A unit step settles at \(1/\omega_0^2=0.0253\) and first overshoots to \(1.729\) times that, since \(e^{-\pi\cdot0.1/\sqrt{0.99}}=0.729\). Driven at resonance, \(\Omega=\omega_0\), the steady amplitude is \(1/2\zeta\omega_0^2=0.127\), five times the static deflection, and the envelope grows as \(1-e^{-\zeta\omega_0t}\), reaching \(95\%\) after about \(4.8\) s.",
 r"\(\omega_0=2\pi\)（毎秒 1 周期）、\(\zeta=0.1\) とします。すると \(\omega_d=6.252\) rad/s で、単位の打撃は最初の振幅がおよそ \(1/\omega_d=0.16\) の振動を生みます。単位の階段状の力は \(1/\omega_0^2=0.0253\) に落ち着き、最初はその \(1.729\) 倍まで行き過ぎます。\(e^{-\pi\cdot0.1/\sqrt{0.99}}=0.729\) だからです。共振 \(\Omega=\omega_0\) で駆動すると定常振幅は \(1/2\zeta\omega_0^2=0.127\) で静的なたわみの 5 倍になり、包絡線は \(1-e^{-\zeta\omega_0t}\) のように育って、約 \(4.8\) 秒で \(95\%\) に達します。",
 r"The convolution formula needs the system to be linear and time invariant and to start at rest; initial displacement or velocity add a free solution. The response to a force that has acted forever, such as a sinusoid since \(t=-\infty\), is the steady state alone, and its Fourier transform is the transfer function \(\hat G(\Omega)=1/(\omega_0^2-\Omega^2+2i\zeta\omega_0\Omega)\). The kernel in the upper chart is scaled to share the axis with the force.",
 r"たたみ込みの公式には、系が線形で時間不変であり、静止状態から始まることが必要です。初期の変位や速度があれば、自由解が加わります。\(t=-\infty\) から続く正弦波のように、永遠に働いてきた力への応答は定常状態だけで、そのフーリエ変換が伝達関数 \(\hat G(\Omega)=1/(\omega_0^2-\Omega^2+2i\zeta\omega_0\Omega)\) です。上の図の核は、力と同じ軸に収まるように縮尺しています。",
 'Why is G(t) zero for t < 0, and what would a nonzero value there mean?','t < 0 で G(t) が 0 なのはなぜですか？ そこで 0 でなかったら何を意味しますか？',
 r"\(G(t)\) is the motion at time \(t\) after an impulse at time \(0\). A nonzero value for \(t<0\) would be motion before the blow, an effect preceding its cause. Causality is imposed by choosing, among all solutions of \(\mathcal LG=\delta\), the one at rest before the impulse.",
 r"\(G(t)\) は、時刻 \(0\) の撃力の後の時刻 \(t\) での運動です。\(t<0\) で 0 でなければ、打つ前に動くこと、つまり原因に先立つ結果を意味します。\(\mathcal LG=\delta\) のすべての解の中から、撃力の前に静止しているものを選ぶことで因果律を課しています。",
 [c('force','Force','力',0,3,1,1,[['Kick','打撃'],['Step','階段'],['Pulse','パルス'],['Sine switched on','正弦波を入れる']]),p('zeta',r'Damping ratio \(\zeta\)',r'減衰比 \(\zeta\)',0.02,1.5,0.01,0.1),p('W',r'Drive frequency \(\Omega/\omega_0\)',r'駆動周波数 \(\Omega/\omega_0\)',0.2,2,0.01,1),p('t',r'Time \(t\) (s)',r'時刻 \(t\)（秒）',0,6,0.01,6)]),
L('green-images','3. Heat and charge near a wall: kernels and the method of images','3. 壁の近くの熱と電荷：核と鏡像法',
 r"""In the whole plane a unit of heat released at the point \(s\) at time \(0\) spreads as the heat kernel \(K_t(x-s)=e^{-|x-s|^2/4t}/4\pi t\), a Gaussian of variance \(2t\) in each direction that always carries total heat \(1\); it solves \(\partial_tu=\Delta u\) with \(u\to\delta_s\) as \(t\to0\). A unit point charge in the plane has the potential \(\Phi(x)=-\tfrac{1}{2\pi}\ln|x-s|\), the solution of \(-\Delta\Phi=\delta_s\).

Try: Drag the gold source.

Now put a wall along the line \(x_2=0\) and keep only the upper half-plane. If the wall is held at temperature \(0\), heat touching it is lost; place an image source of opposite sign at the mirror point \(s^*=(s_1,-s_2)\). The difference \(K_t(x-s)-K_t(x-s^*)\) still solves the heat equation in the upper half-plane, starts as the single delta there, and vanishes on the wall by symmetry, so it is the Green's function of the half-plane. The heat remaining is \(\operatorname{erf}(s_2/2\sqrt t)\), falling as the wall absorbs it.

If instead the wall is insulated, \(\partial_{x_2}u=0\), the image has the same sign, the two Gaussians meet with zero slope at the wall, and the heat stays \(1\) for all time, with the wall reflecting what reaches it.

For the charge above a grounded plane the image is a charge of opposite sign: \(G(x,s)=\tfrac{1}{2\pi}\ln(|x-s^*|/|x-s|)\) vanishes on the wall, and the charge induced there has density \(-\partial_{x_2}G\big|_{x_2=0}=P(x_1)=\tfrac{1}{\pi}\,s_2/((x_1-s_1)^2+s_2^2)\), the Poisson kernel of the half-plane. It integrates to exactly one unit, so the wall carries all the image charge, and it is also the recipe for any boundary problem: the harmonic function with boundary values \(g\) is \(u(x)=\int P\,g\). The 3D view shows the solution as a surface over the half-plane, with the wall as a plate and the image as a ghost behind it.""",
 r"""平面全体で、時刻 \(0\) に点 \(s\) から放った単位の熱は熱核 \(K_t(x-s)=e^{-|x-s|^2/4t}/4\pi t\) として広がります。各方向の分散が \(2t\) のガウス関数で、熱の総量はつねに \(1\) です。これは \(\partial_tu=\Delta u\) を満たし、\(t\to0\) で \(u\to\delta_s\) となります。平面上の単位の点電荷のポテンシャルは \(\Phi(x)=-\tfrac{1}{2\pi}\ln|x-s|\) で、\(-\Delta\Phi=\delta_s\) の解です。

試す：金色の源をドラッグしてください。

ここで直線 \(x_2=0\) に沿って壁を置き、上半平面だけを残します。壁が温度 \(0\) に保たれていれば、壁に触れた熱は失われます。鏡に映した点 \(s^*=(s_1,-s_2)\) に符号が逆の鏡像の源を置きます。差 \(K_t(x-s)-K_t(x-s^*)\) は上半平面で熱方程式を満たし、そこでは単独のデルタから始まり、対称性によって壁の上で 0 になるので、半平面のグリーン関数です。残っている熱は \(\operatorname{erf}(s_2/2\sqrt t)\) で、壁が熱を吸い取るにつれて減っていきます。

壁が断熱されている \(\partial_{x_2}u=0\) のときは、鏡像は同じ符号で、2 つのガウス関数は壁で傾き 0 で出会い、熱は壁に届いた分が跳ね返されて、いつまでも \(1\) のままです。

接地された平面の上の電荷では、鏡像は符号が逆の電荷です。\(G(x,s)=\tfrac{1}{2\pi}\ln(|x-s^*|/|x-s|)\) は壁の上で 0 になり、壁に誘導される電荷の密度は \(-\partial_{x_2}G\big|_{x_2=0}=P(x_1)=\tfrac{1}{\pi}\,s_2/((x_1-s_1)^2+s_2^2)\) で、これが半平面のポアソン核です。積分するとちょうど 1 単位になり、鏡像の電荷はすべて壁が担っています。これはどんな境界値問題の処方でもあり、境界値 \(g\) をもつ調和関数は \(u(x)=\int P\,g\) です。3D 図は解を半平面上の曲面として描き、壁を板として、鏡像をその向こうの影として示しています。""",
 [('Heat kernel','熱核',r"K_t(x)=\frac{e^{-|x|^2/4t}}{4\pi t}"),
  ('Image source','鏡像の源',r"\begin{aligned}u&=K_t(x-s)\mp K_t(x-s^*)\\s^*&=(s_1,-s_2)\end{aligned}"),
  ("Green's function",'グリーン関数',r"G(x,s)=\frac{1}{2\pi}\ln\frac{|x-s^*|}{|x-s|}"),
  ('Poisson kernel','ポアソン核',r"P(x_1)=\frac{1}{\pi}\,\frac{s_2}{(x_1-s_1)^2+s_2^2}")],
 r"A source at height \(s_2=0.4\) next to a cold wall keeps, at \(t=0.08\), the fraction \(\operatorname{erf}(0.4/2\sqrt{0.08})=\operatorname{erf}(0.7071)=0.6827\) of its heat: exactly the probability that a normal variable lies within one standard deviation, because the distance to the wall equals the standard deviation \(\sqrt{2t}=0.4\). A unit charge at the same height above a grounded plane induces the density \(P=0.4/\pi(x_1^2+0.16)\), with peak \(1/0.4\pi=0.796\) under the charge, and half of the induced charge lies within \(|x_1|<0.4\).",
 r"冷たい壁の横の高さ \(s_2=0.4\) にある源は、\(t=0.08\) で熱の \(\operatorname{erf}(0.4/2\sqrt{0.08})=\operatorname{erf}(0.7071)=0.6827\) を保っています。正規分布する量が標準偏差 1 つ分の範囲に入る確率そのものです。壁までの距離が標準偏差 \(\sqrt{2t}=0.4\) に等しいからです。同じ高さで接地された平面の上にある単位電荷は密度 \(P=0.4/\pi(x_1^2+0.16)\) を誘導し、電荷の真下での山は \(1/0.4\pi=0.796\)、誘導電荷の半分は \(|x_1|<0.4\) の中にあります。",
 r"Images work only for special geometries: half-planes, wedges of angle \(\pi/n\), discs and spheres (with inversion). The plane problem stands for a long line source in three dimensions, which is why the potential is logarithmic. Heights in the 3D view are scaled to the peak of each picture, so a narrow early heat kernel and a broad late one look equally tall; the readout gives the true peak.",
 r"鏡像が使えるのは、半平面、角度 \(\pi/n\) のくさび、円板や球（反転を使います）など特別な形だけです。平面の問題は 3 次元の長い線状の源を表していて、そのためポテンシャルが対数になります。3D 図の高さはそれぞれの図の山に合わせて縮尺しているので、早い時刻の細い熱核も遅い時刻の広い熱核も同じ高さに見えます。本当の山の高さは読み取り欄にあります。",
 'Why does the heat in the half-plane stay equal to 1 when the wall is insulated?','壁が断熱されているとき、半平面の熱が 1 のままなのはなぜですか？',
 r"With an image of the same sign, the solution in the upper half-plane is the restriction of a whole-plane solution of total heat \(2\) that is symmetric about the wall; by symmetry exactly half, \(1\), lies on each side for all time. Physically, no heat crosses an insulated wall.",
 r"同じ符号の鏡像を置くと、上半平面の解は、壁について対称で熱の総量が \(2\) の全平面の解を制限したものです。対称性から、どの時刻でもちょうど半分の \(1\) がそれぞれの側にあります。物理的には、断熱された壁を熱は横切りません。",
 [c('mode','Problem','問題',0,2,1,0,[['Heat, cold wall','熱・冷たい壁'],['Heat, insulated wall','熱・断熱壁'],['Charge, grounded wall','電荷・接地した壁']]),p('t',r'Time \(t\)',r'時刻 \(t\)',0.01,0.6,0.01,0.08),p('sx',r'Source \(s_1\)',r'源 \(s_1\)',-1,1,0.01,0),p('sy',r'Source height \(s_2\)',r'源の高さ \(s_2\)',0.1,1.2,0.01,0.4)])])
