# Addition by hand: quantum mechanics II (exec'd by build.py). Three 2D labs: the subject here is one-dimensional.
add_expansion('quantum-mechanics-ii','Quantum mechanics II: wells, tunneling, oscillators and perturbations','量子力学 II：井戸、トンネル効果、振動子、摂動',r"""Three problems carry most of practical quantum mechanics, because almost every real system is close to one of them. A particle in a finite well is the electron in a semiconductor quantum well, a nucleon in a nucleus, an atom in an optical trap: it has a definite number of bound states, and each one leaks into the walls where classical mechanics forbids it to go.

A particle meeting a barrier can pass straight through it, which is how alpha particles leave nuclei, how a scanning tunneling microscope sees single atoms and how flash memory stores a bit; above the barrier, conversely, it can bounce back. And the harmonic oscillator is the shape of every potential near its minimum, so molecules, phonons and the modes of the electromagnetic field are all oscillators, and whatever does not quite fit is handled as a small perturbation.

These experiments solve each problem exactly: the bound states of a well from the matching conditions, the passage of a wave packet through a barrier from the exact time-dependent solution, and the levels of a perturbed oscillator by diagonalizing the Hamiltonian, set against the perturbation series that approximates them.""",r"""実際に使われる量子力学の大部分は、3 つの問題で支えられています。現実の系のほとんどが、そのどれかに近いからです。有限の井戸の中の粒子は、半導体の量子井戸の中の電子であり、原子核の中の核子であり、光のわなの中の原子です。束縛状態の数は決まっていて、どの状態も、古典力学では入れないはずの壁の中にしみ出します。

障壁に当たった粒子は、そのまま通り抜けることがあります。アルファ粒子が原子核から出ていくのも、走査トンネル顕微鏡が原子を一つずつ見るのも、フラッシュメモリーがビットを記憶するのも、このしくみです。逆に障壁より高いエネルギーでも、はね返されることがあります。そして調和振動子は、どんなポテンシャルでも極小の近くでとる形なので、分子も、フォノンも、電磁場のモードもすべて振動子であり、そこからのわずかなずれは小さな摂動として扱われます。

ここでの実験では、それぞれの問題を厳密に解きます。井戸の束縛状態は接続条件から、障壁を通る波束は時間に依存する厳密解から、摂動を受けた振動子の準位はハミルトニアンの対角化から求め、それを近似する摂動級数と比べます。""",'physics','Quantum mechanics (the Schrödinger equation, wavefunctions, probability), linear algebra (eigenvalues), ordinary differential equations','量子力学（シュレーディンガー方程式、波動関数、確率）、線形代数（固有値）、常微分方程式','D. Tong · Lectures on Quantum Mechanics, University of Cambridge','https://www.damtp.cam.ac.uk/user/tong/quantum.html',[
L('qmtwo-finite-well','1. Bound states of a finite well','1. 有限の井戸の束縛状態',
 r"""An electron in a well of depth \(V_0\) and width \(w=2a\) oscillates inside like \(\cos kx\) or \(\sin kx\) and decays outside like \(e^{-\kappa|x|}\). The two pieces must join smoothly at the walls, and that single requirement quantizes the energy.

Try: Deepen or widen the well and watch the circle grow until it meets another branch and a new bound state appears.

In the variables \(z=ka\) and \(\eta=\kappa a\) it says \(\eta=z\tan z\) for even states and \(\eta=-z\cot z\) for odd ones, while energy conservation puts every state on the circle \(z^2+\eta^2=z_0^2\), with \(z_0=a\sqrt{2mV_0}/\hbar\). The bound states are where the circle crosses the branches.

Since a new branch begins at every multiple of \(\pi/2\), a well holds exactly \(\lceil 2z_0/\pi\rceil\) bound states: always at least one, however shallow, and one more each time \(z_0\) passes a multiple of \(\pi/2\). The depth and width enter only through \(z_0\). Deepen the well and the crossings climb towards \(z=(n+1)\pi/2\), the infinite well; make it shallow and the last state spreads far into the walls.""",
 r"""深さ \(V_0\)、幅 \(w=2a\) の井戸の中の電子は、中では \(\cos kx\) や \(\sin kx\) のように振動し、外では \(e^{-\kappa|x|}\) のように減衰します。2 つの部分は壁のところで滑らかにつながらなければならず、このただ一つの条件がエネルギーを量子化します。

試す：井戸を深くするか広くして、円が大きくなり、次の枝と交わって新しい束縛状態が現れるのを見てください。

\(z=ka\)、\(\eta=\kappa a\) という変数で書くと、条件は偶の状態で \(\eta=z\tan z\)、奇の状態で \(\eta=-z\cot z\) となり、エネルギーの関係からどの状態も円 \(z^2+\eta^2=z_0^2\)（\(z_0=a\sqrt{2mV_0}/\hbar\)）の上にあります。束縛状態は、円と枝の交点です。

\(\pi/2\) の倍数ごとに新しい枝が始まるので、井戸がもつ束縛状態はちょうど \(\lceil 2z_0/\pi\rceil\) 個です。どんなに浅くても少なくとも 1 つあり、\(z_0\) が \(\pi/2\) の倍数を越えるたびに 1 つ増えます。深さと幅は \(z_0\) を通してしか効きません。井戸を深くすると交点は無限に深い井戸の \(z=(n+1)\pi/2\) に向かって上がり、浅くすると一番上の状態は壁の奥まで広がります。""",
 [('Strength of the well','井戸の強さ',r"z_0=\frac{w}{2}\frac{\sqrt{2mV_0}}{\hbar}"),
  ('Joining at the walls','壁での接続',r"\begin{aligned}\eta&=z\tan z&&(\text{even})\\\eta&=-z\cot z&&(\text{odd})\end{aligned}"),
  ('Energy circle','エネルギーの円',r"z^2+\eta^2=z_0^2"),
  ('Energy levels','エネルギー準位',r"E_n=-V_0\frac{\eta_n^2}{z_0^2}"),
  ('Number of bound states','束縛状態の数',r"N=\Bigl\lceil\frac{2z_0}{\pi}\Bigr\rceil")],
 r'An electron in a well 1.00 nm wide and 2.00 eV deep has \(z_0=0.5\sqrt{2.00/0.0381}=3.623\), so \(N=\lceil2.306\rceil=3\). The crossings are at \(z=1.226,\ 2.413,\ 3.451\), giving levels \(0.229\), \(0.887\) and \(1.815\) eV above the floor, against \(0.376\), \(1.504\) and \(3.384\) eV for an infinitely deep well of the same width. The top state is bound by only 0.185 eV, decays over \(1/\kappa=0.454\) nm, and spends 43 % of its time inside the walls. A GaAs quantum well 10 nm wide and 0.23 eV deep, with effective mass \(0.067m_e\), has \(z_0=3.18\) and also three bound states.',
 r'幅 1.00 nm、深さ 2.00 eV の井戸の中の電子では \(z_0=0.5\sqrt{2.00/0.0381}=3.623\) なので、\(N=\lceil2.306\rceil=3\) です。交点は \(z=1.226,\ 2.413,\ 3.451\) にあり、準位は底から \(0.229\)、\(0.887\)、\(1.815\) eV です。同じ幅の無限に深い井戸では \(0.376\)、\(1.504\)、\(3.384\) eV です。一番上の状態は 0.185 eV しか束縛されておらず、\(1/\kappa=0.454\) nm で減衰し、43 % の時間を壁の中で過ごします。有効質量 \(0.067m_e\) の GaAs の量子井戸（幅 10 nm、深さ 0.23 eV）は \(z_0=3.18\) で、やはり束縛状態を 3 つもちます。',
 r'The walls are perfectly sharp and the mass is the free-electron mass, \(\hbar^2/2m_e=0.0381\ \mathrm{eV\,nm^2}\). In a semiconductor the mass differs on the two sides of the wall, which changes the slope condition. Only bound states, \(-V_0<E<0\), are shown; above the well the spectrum is continuous.',
 r'壁は完全にくっきりしていて、質量は自由電子の質量（\(\hbar^2/2m_e=0.0381\ \mathrm{eV\,nm^2}\)）としています。半導体では壁の両側で有効質量が違い、傾きの接続条件が変わります。示しているのは束縛状態（\(-V_0<E<0\)）だけで、井戸より上ではスペクトルは連続です。',
 'Why does every one-dimensional well, however shallow, bind at least one state?','一次元の井戸は、どんなに浅くても束縛状態を少なくとも 1 つもつのはなぜですか？',
 r'The first branch \(\eta=z\tan z\) starts at the origin, so a circle of any radius \(z_0>0\) meets it. For a weak well the state has \(\eta\approx z_0^2\): it is bound by only about \(V_0z_0^2\) and spreads very far, but it exists. In three dimensions this fails, and a well must be deep enough before it binds anything.',
 r'最初の枝 \(\eta=z\tan z\) は原点から始まるので、どんな半径 \(z_0>0\) の円もこれと交わります。弱い井戸では \(\eta\approx z_0^2\) で、束縛エネルギーはおよそ \(V_0z_0^2\) しかなく、状態はとても遠くまで広がりますが、確かに存在します。三次元ではこれが成り立たず、井戸はある深さを越えないと何も束縛しません。',
 [p('V0',r'Well depth \(V_0\) (eV)',r'井戸の深さ \(V_0\)（eV）',0.1,10,0.05,2),p('w',r'Well width \(w\) (nm)',r'井戸の幅 \(w\)（nm）',0.1,2,0.01,1)]),
L('qmtwo-tunneling','2. Tunneling: a wave packet meets a barrier','2. トンネル効果：波束が障壁に当たる',
 r"""Send an electron wave packet at a barrier higher than its energy. Classically it must bounce back; quantum mechanically part of it comes out on the far side.

Try: Widen the barrier and watch the transmitted part shrink, then raise the packet’s energy above the barrier.

Inside the barrier the wave does not oscillate but decays as \(e^{-\kappa x}\) with \(\kappa=\sqrt{2m(V_0-E)}/\hbar\), so what leaks through falls roughly like \(e^{-2\kappa a}\): exponentially sensitive to the width, which is why a scanning tunneling microscope can resolve a change in height of a hundredth of a nanometer.

Above the barrier the opposite surprise happens: the wave is partly reflected at both edges, and only when a whole number of half-wavelengths fits across, \(k'a=n\pi\), do the two reflections cancel and the barrier become transparent.

The packet here is evolved exactly: it is a superposition of the exact stationary scattering states, each turning at its own frequency \(E/\hbar\). Its transmitted probability is not \(T(E_0)\) but \(T\) averaged over the packet’s spread of energies.""",
 r"""エネルギーより高い障壁に電子の波束を送ります。古典的には必ずはね返されますが、量子力学では一部が反対側に出てきます。

試す：障壁の幅を広げて、透過する部分が小さくなるのを見てください。次に、波束のエネルギーを障壁より高くしてください。

障壁の中では波は振動せず、\(\kappa=\sqrt{2m(V_0-E)}/\hbar\) として \(e^{-\kappa x}\) のように減衰するので、しみ出す量はおよそ \(e^{-2\kappa a}\) のように減ります。幅に対して指数関数的に敏感で、走査トンネル顕微鏡が 100 分の 1 ナノメートルの高さの変化を見分けられるのはこのためです。

障壁より上では逆の驚きがあります。波は両方の端で一部反射され、障壁の幅に半波長がちょうど整数個入る \(k'a=n\pi\) のときだけ 2 つの反射が打ち消し合い、障壁は透明になります。

ここでの波束は厳密に時間発展させています。厳密な定常散乱状態の重ね合わせで、それぞれが自分の振動数 \(E/\hbar\) で回ります。透過確率は \(T(E_0)\) ではなく、波束のエネルギーの広がりについて平均した \(T\) です。""",
 [('Below the barrier','障壁より低いとき',r"\begin{aligned}T&=\Bigl[1+\frac{V_0^2\sinh^2\kappa a}{4E(V_0-E)}\Bigr]^{-1}\\\kappa&=\frac{\sqrt{2m(V_0-E)}}{\hbar}\end{aligned}"),
  ('Above the barrier','障壁より高いとき',r"\begin{aligned}T&=\Bigl[1+\frac{V_0^2\sin^2k'a}{4E(E-V_0)}\Bigr]^{-1}\\k'&=\frac{\sqrt{2m(E-V_0)}}{\hbar}\end{aligned}"),
  ('Wave packet','波束',r"\psi(x,t)=\int\frac{\phi(k)}{\sqrt{2\pi}}\,\psi_k(x)\,e^{-iE_kt/\hbar}\,dk")],
 r'An electron of 1.60 eV meets a barrier 2.00 eV high and 0.40 nm wide. Then \(\kappa=\sqrt{0.40/0.0381}=3.240\ \mathrm{nm^{-1}}\), \(\kappa a=1.296\) and \(T=0.183\); the thick-barrier estimate \(16\cdot0.8\cdot0.2\,e^{-2.592}=0.192\) is already close. A packet 2.5 nm wide around that energy transmits 0.185, a little more, because its faster components tunnel more easily. The first resonance above the barrier is at \(E_1=2.00+0.0381\,\pi^2/0.40^2=4.35\) eV.',
 r'1.60 eV の電子が、高さ 2.00 eV、幅 0.40 nm の障壁に当たります。\(\kappa=\sqrt{0.40/0.0381}=3.240\ \mathrm{nm^{-1}}\)、\(\kappa a=1.296\) で、\(T=0.183\) です。厚い障壁の近似 \(16\cdot0.8\cdot0.2\,e^{-2.592}=0.192\) でも、すでに近い値です。このエネルギーのまわりの幅 2.5 nm の波束は 0.185 を透過し、少し多くなります。波束の中の速い成分ほどトンネルしやすいからです。障壁より上の最初の共鳴は \(E_1=2.00+0.0381\,\pi^2/0.40^2=4.35\) eV にあります。',
 r'The barrier is a perfect rectangle and the electron moves in one dimension with the free mass. Real barriers have rounded edges, which suppresses the above-barrier oscillations, and image charges lower the barrier near a metal surface. The color of the space-time picture is proportional to \(\sqrt{|\psi|^2}\) so that the weak transmitted packet can be seen.',
 r'障壁は完全な長方形で、電子は自由電子の質量で一次元を動くとしています。実際の障壁は縁が丸く、障壁より上での振動は弱められます。また、金属の表面近くでは鏡像電荷が障壁を下げます。時空の図の色は、弱い透過波束が見えるよう \(\sqrt{|\psi|^2}\) に比例させています。',
 'Does the electron spend time inside the barrier, and can it be caught there?','電子は障壁の中で時間を過ごすのですか？そこで捕まえることはできますか？',
 r'While the packet is hitting the barrier there is a small probability of finding it inside, shown by the violet curve. But a measurement that localizes it within the barrier, to better than \(1/\kappa\), gives it a momentum spread large enough to supply the missing energy, so one never catches an electron inside with less energy than the barrier.',
 r'波束が障壁に当たっている間は、中に見つかる確率が少しあります（紫の曲線）。しかし、障壁の中に \(1/\kappa\) より細かく位置を決める測定は、足りないエネルギーを補えるほど大きな運動量の広がりを与えるので、障壁より低いエネルギーの電子を中で捕まえることはできません。',
 [p('E',r'Packet energy \(E_0\) (eV)',r'波束のエネルギー \(E_0\)（eV）',0.5,8,0.05,1.6),p('V0',r'Barrier height \(V_0\) (eV)',r'障壁の高さ \(V_0\)（eV）',0.5,5,0.05,2),p('a',r'Barrier width \(a\) (nm)',r'障壁の幅 \(a\)（nm）',0.1,1.5,0.01,0.4),p('s',r'Packet width \(\sigma\) (nm)',r'波束の幅 \(\sigma\)（nm）',1.5,6,0.1,2.5)]),
L('qmtwo-perturbation','3. The oscillator and perturbation theory','3. 振動子と摂動論',
 r"""The harmonic oscillator \(H_0=\tfrac12p^2+\tfrac12x^2\) (units \(\hbar=m=\omega=1\)) has levels \(n+\tfrac12\) and eigenfunctions made of Hermite polynomials. With the ladder operators, \(x=(a+a^\dagger)/\sqrt2\), any polynomial perturbation becomes a sparse matrix: \(x\) links each level to its neighbors, \(x^2\) to the levels two away, \(x^4\) to those up to four away.

Try: Raise the strength of the perturbation and watch the series part from the exact levels, then compare the three perturbations.

Perturbation theory expands the energy in powers of the strength: first order is the average of the perturbation, \(E^{(1)}=\langle n|V|n\rangle\), and second order adds the pushing apart of levels by their mixing, \(\sum|V_{mn}|^2/(E_n-E_m)\). Here the full Hamiltonian is also diagonalized in a basis of 64 oscillator states, which is exact to the precision shown, so you can watch where the series works and where it fails.

A constant force is solved exactly at second order. A stiffer spring has a series that converges for \(|\lambda|<\tfrac12\). The quartic term gives coefficients that grow like a factorial: the series is asymptotic, useful only while \(\lambda\) is small.""",
 r"""調和振動子 \(H_0=\tfrac12p^2+\tfrac12x^2\)（単位 \(\hbar=m=\omega=1\)）の準位は \(n+\tfrac12\) で、固有関数はエルミート多項式でつくられます。はしご演算子で \(x=(a+a^\dagger)/\sqrt2\) と書くと、多項式の摂動はどれも疎な行列になります。\(x\) は各準位を隣の準位と、\(x^2\) は 2 つ離れた準位と、\(x^4\) は 4 つまで離れた準位と結びます。

試す：摂動の強さを上げて、級数が厳密な準位から離れていくのを見てください。次に、三つの摂動を比べてください。

摂動論は、エネルギーを摂動の強さのべきで展開します。1 次は摂動の平均 \(E^{(1)}=\langle n|V|n\rangle\) で、2 次は準位どうしが混ざって押し合う効果 \(\sum|V_{mn}|^2/(E_n-E_m)\) を加えます。ここでは全ハミルトニアンも振動子の状態 64 個の基底で対角化しており、表示の精度では厳密なので、級数がうまくいくところと破綻するところを見ることができます。

一定の力は 2 次で厳密に解けます。ばねを硬くした場合の級数は \(|\lambda|<\tfrac12\) で収束します。4 次の項では係数が階乗のように増え、級数は漸近級数となり、\(\lambda\) が小さいうちしか役に立ちません。""",
 [('Hamiltonian','ハミルトニアン',r"H=\tfrac12p^2+\tfrac12x^2+\lambda V"),
  ('Ladder operators','はしご演算子',r"x=\frac{a+a^\dagger}{\sqrt2}"),
  ('Energy to second order','2 次までのエネルギー',r"\begin{aligned}E_n\approx{}&n+\tfrac12+\lambda\langle n|V|n\rangle\\&{}+\lambda^2\sum_{m\neq n}\frac{|\langle m|V|n\rangle|^2}{n-m}\end{aligned}"),
  ('Quartic term','4 次の項',r"\begin{aligned}&V=x^4:\\&\ E_0\approx\tfrac12+\tfrac34\lambda-\tfrac{21}{8}\lambda^2+\tfrac{333}{16}\lambda^3-\cdots\end{aligned}")],
 r'For \(V=x^4\) at \(\lambda=0.1\) the exact ground state is \(0.559146\). First order gives \(0.5+0.075=0.575\), too high by 0.016; second order gives \(0.575-0.02625=0.54875\), too low by 0.010. At \(\lambda=0.2\) the exact value is \(0.602405\), while first order gives \(0.65\) (error \(+0.048\)) and second order \(0.545\) (error \(-0.057\)): already the extra term makes things worse. The matrix elements behind the second-order term are \(\langle2|x^4|0\rangle=3/\sqrt2\) and \(\langle4|x^4|0\rangle=\sqrt6/2\), giving \(-\tfrac{9/2}{2}-\tfrac{3/2}{4}=-\tfrac{21}{8}\).',
 r'\(V=x^4\)、\(\lambda=0.1\) での厳密な基底状態は \(0.559146\) です。1 次では \(0.5+0.075=0.575\) で 0.016 高すぎ、2 次では \(0.575-0.02625=0.54875\) で 0.010 低すぎます。\(\lambda=0.2\) では厳密な値は \(0.602405\) で、1 次は \(0.65\)（誤差 \(+0.048\)）、2 次は \(0.545\)（誤差 \(-0.057\)）となり、すでに項を足すとかえって悪くなっています。2 次の項のもとになる行列要素は \(\langle2|x^4|0\rangle=3/\sqrt2\)、\(\langle4|x^4|0\rangle=\sqrt6/2\) で、\(-\tfrac{9/2}{2}-\tfrac{3/2}{4}=-\tfrac{21}{8}\) となります。',
 r'The exact levels come from a truncated basis: 64 states for the even perturbations, split into two parity blocks of 32, and 44 for \(\lambda x\). For the five levels shown the truncation error is far below the last digit displayed. Only \(\lambda\ge0\) is offered, because for \(\lambda x^4\) with \(\lambda<0\) the potential is unbounded below and there are no true bound states.',
 r'厳密な準位は打ち切った基底から求めています。偶の摂動では状態 64 個（偶奇で 32 個ずつの 2 つのブロック）、\(\lambda x\) では 44 個です。表示する 5 つの準位では、打ち切りの誤差は表示の最後の桁よりはるかに小さくなっています。\(\lambda\ge0\) だけを扱うのは、\(\lambda x^4\) で \(\lambda<0\) とするとポテンシャルが下に有界でなくなり、本当の束縛状態がなくなるからです。',
 'Why does second-order perturbation theory always lower the ground state?','2 次の摂動論が基底状態を必ず下げるのはなぜですか？',
 r'Every term \(|V_{m0}|^2/(E_0-E_m)\) has a negative denominator, since all other levels lie above the ground state. Mixing in higher states always lets the ground state find a lower energy, the same reason a variational trial function can only overestimate it.',
 r'ほかの準位はすべて基底状態より上にあるので、どの項 \(|V_{m0}|^2/(E_0-E_m)\) も分母が負です。高い状態を混ぜると、基底状態は必ずより低いエネルギーを見つけられます。変分法の試行関数が基底状態のエネルギーを過大評価しかできないのと同じ理由です。',
 [c('mode','Perturbation','摂動',0,2,1,0,[['Quartic','4 次'],['Quadratic','2 次'],['Linear','1 次']]),p('lam',r'Strength \(\lambda\)',r'強さ \(\lambda\)',0,1,0.01,0.1),p('n',r'Level \(n\)',r'準位 \(n\)',0,4,1,0)])])
