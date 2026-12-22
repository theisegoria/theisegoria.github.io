# Addition by hand: linear-waves (exec'd by build.py). Lab 3 is 3D.
add_expansion('linear-waves','Waves: superposition, dispersion and standing modes','波：重ね合わせ、分散、定在波のモード',r"""A wave is a disturbance that travels while the medium stays where it is, and for small disturbances almost every medium obeys a linear equation: a string, a drumhead, the surface of the sea, the air in a pipe, the electromagnetic field, the wavefunction of a free electron. Linearity is the whole story of this page. It means that any two solutions can be added to give a third, so a complicated wave can be taken apart into simple ones, each followed on its own, and put back together.

Three consequences follow. Where a wave meets a change in the medium it splits into a reflected and a transmitted part, and the two amounts are fixed by a single number, the ratio of the impedances; an incoming wave and its reflection add to a standing pattern whose nodes give the ratio away.

When the speed of a wave depends on its wavelength, a pulse built from many wavelengths cannot keep its shape: the crests move at the phase velocity, but the packet, and the energy and information it carries, moves at the group velocity, which can be half as fast, as on deep water, or twice as fast, as for a quantum particle.

And on a bounded object only certain shapes, the normal modes, can vibrate at a single frequency; any motion is a sum of them, and which modes a blow excites depends on where it lands. On a string the mode frequencies are whole multiples of the lowest, which is why a string has a clear pitch. On a drumhead they are set by the zeros of Bessel functions and are not, which is why it does not. These experiments send a pulse into a junction, chase the crests through a packet and strike a drum.""",r"""波とは、媒質そのものはその場にとどまったまま、乱れが伝わっていくものです。乱れが小さければ、ほとんどどんな媒質も線形の方程式に従います。弦、ドラムヘッド、海面、管の中の空気、電磁場、自由電子の波動関数もそうです。このページの話はすべて線形性から来ています。二つの解を足すと三つ目の解になるので、複雑な波を単純な波に分解し、それぞれを別々に追いかけ、また組み立て直すことができます。

そこから三つのことが出てきます。媒質が変わる所に波が来ると、反射する部分と透過する部分に分かれ、その量はただ一つの数、インピーダンスの比で決まります。入ってくる波とその反射が足し合わされると定在する模様ができ、その節の位置から比がわかります。

波の速さが波長によるとき、多くの波長から作ったパルスは形を保てません。山は位相速度で進みますが、波束と、それが運ぶエネルギーや情報は群速度で進みます。群速度は深水波のように半分のこともあれば、量子粒子のように 2 倍のこともあります。

そして大きさに限りのある物体では、ある決まった形、つまり基準振動（モード）だけが単一の周波数で振動でき、どんな動きもその和です。どのモードが励起されるかは、どこを打つかで決まります。弦ではモードの周波数が最も低いものの整数倍になるので、弦ははっきりした音程をもちます。ドラムヘッドではベッセル関数の零点で決まり整数倍にならないので、音程ははっきりしません。ここでの実験では、パルスを接合点に送り込み、波束の中の山を追いかけ、太鼓を打ちます。""",'physics','The wave equation, complex exponentials, Fourier series and integrals, a first look at Bessel functions','波動方程式、複素指数関数、フーリエ級数とフーリエ積分、ベッセル関数の初歩','MIT OpenCourseWare · 8.03SC Physics III: Vibrations and Waves (W. Lewin, Y.-J. Lee); also A. P. French, Vibrations and Waves, and H. Georgi, The Physics of Waves','https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/',[
L('linwave-junction','1. Superposition at a junction: reflection, transmission and standing waves','1. 接合点での重ね合わせ：反射、透過、定在波',
 r"""Join a light string to a heavy one under the same tension and send a pulse along the light one. Away from the joint each string carries waves of fixed shape at its own speed \(c=\sqrt{\tau/\mu}\), so on the first string the solution is an incident pulse plus a reflected one, and on the second a transmitted pulse.

Try: Change the impedance ratio from below 1 to above it and watch the reflected pulse turn upside down.

Two conditions at the joint decide their sizes: the string does not break, so the displacement is continuous, and the massless joint cannot sustain a net force, so the vertical pull \(\tau\,\partial y/\partial x\) is continuous. Only the impedance \(Z=\sqrt{\tau\mu}\) of each string enters the answer. A heavier second string reflects the pulse upside down; a lighter one reflects it upright; the reflection is always a mirror image.

A wall and a free ring on a rod are the limits \(Z_2\to\infty\) and \(Z_2\to0\). Send a steady wave instead and the incident and reflected waves add to a partial standing wave: its envelope swings between \(1+|R|\) and \(1-|R|\), the minima half a wavelength apart, with a minimum at the joint if the far string is heavier. The ratio of largest to smallest is \(Z_2/Z_1\) itself, or \(Z_1/Z_2\) when the second string is the lighter one.""",
 r"""同じ張力で軽い弦と重い弦をつなぎ、軽いほうにパルスを送ります。つなぎ目から離れた所では、それぞれの弦が自分の速さ \(c=\sqrt{\tau/\mu}\) で形の変わらない波を運ぶので、第 1 の弦では解は入射パルスと反射パルスの和、第 2 の弦では透過パルスになります。

試す：インピーダンス比を 1 より小さい値から大きい値へ変えて、反射したパルスが上下逆さまになるのを見てください。

それらの大きさはつなぎ目での二つの条件で決まります。弦は切れないので変位は連続で、質量のないつなぎ目は正味の力を支えられないので、縦向きの張力 \(\tau\,\partial y/\partial x\) も連続です。答えに入るのは各弦のインピーダンス \(Z=\sqrt{\tau\mu}\) だけです。第 2 の弦が重ければパルスは上下逆さまに反射し、軽ければ上下そのまま反射します。反射はいつも鏡像です。

壁と棒の上の自由な輪は、\(Z_2\to\infty\) と \(Z_2\to0\) の極限です。代わりに定常な波を送ると、入射波と反射波が足し合わされて部分的な定在波になります。その包絡線は \(1+|R|\) と \(1-|R|\) の間を行き来し、極小は半波長ごとに並び、向こうの弦が重ければつなぎ目に極小が来ます。最大と最小の比は \(Z_2/Z_1\) そのもの、2 本目の弦のほうが軽ければ \(Z_1/Z_2\) です。""",
 [('Reflected share','反射の割合',r"R=\frac{Z_1-Z_2}{Z_1+Z_2}"),
  ('Transmitted share','透過の割合',r"T=\frac{2Z_1}{Z_1+Z_2}=1+R"),
  ('Impedance','インピーダンス',r"Z=\sqrt{\tau\mu}=\frac{\tau}{c}"),
  ('Energy balance','エネルギーの収支',r"R^2+\frac{Z_2}{Z_1}T^2=1"),
  ('Standing-wave ratio','定在波比',r"\frac{y_{\max}}{y_{\min}}=\frac{1+|R|}{1-|R|}")],
 r'A string of 1 g/m is tied to one of 9 g/m, both at 50 N. The impedances are \(\sqrt{50\times0.001}=0.224\) and \(\sqrt{50\times0.009}=0.671\) kg/s, so \(z=Z_2/Z_1=3\), \(R=(1-3)/(1+3)=-0.5\) and \(T=0.5\). The reflected pulse is half as tall and upside down; the transmitted one is half as tall, a third as wide and moves at 74.5 m/s against 224 m/s. Reflected power is \(R^2=25\%\), transmitted \(3\times0.5^2=75\%\). For a steady wave of wavelength 0.8 m on the light string, the envelope runs from 1.5 down to 0.5 (a standing-wave ratio of 3), with minima at the joint and every 0.4 m from it.',
 r'1 g/m の弦と 9 g/m の弦を、どちらも 50 N の張力でつなぎます。インピーダンスは \(\sqrt{50\times0.001}=0.224\) kg/s と \(\sqrt{50\times0.009}=0.671\) kg/s なので、\(z=Z_2/Z_1=3\)、\(R=(1-3)/(1+3)=-0.5\)、\(T=0.5\) です。反射パルスは高さが半分で上下逆さまです。透過パルスは高さが半分、幅が 3 分の 1 で、224 m/s ではなく 74.5 m/s で進みます。反射パワーは \(R^2=25\%\)、透過パワーは \(3\times0.5^2=75\%\) です。軽い弦の上の波長 0.8 m の定常な波では、包絡線は 1.5 から 0.5 まで変わり（定在波比 3）、極小はつなぎ目と、そこから 0.4 m ごとにあります。',
 r'Small amplitudes, no damping and a joint with no mass of its own. The tensions must be equal, or the joint would need a support to balance the horizontal forces. The steady-wave picture assumes the second string is long enough that nothing comes back from its far end. The transmitted amplitude \(T\) can exceed 1 (up to 2 for a very light second string) without creating energy, because power is proportional to \(Z\) as well as to amplitude squared.',
 r'振幅は小さく、減衰はなく、つなぎ目そのものには質量がないものとします。張力は等しくなければなりません。そうでないと、横向きの力をつり合わせるための支えがつなぎ目に必要になります。定常な波の図は、第 2 の弦が十分長く、その遠い端から何も戻ってこないものとしています。透過振幅 \(T\) は 1 を超えることがあります（第 2 の弦がとても軽ければ 2 まで）が、エネルギーを作り出しているわけではありません。パワーは振幅の 2 乗だけでなく \(Z\) にも比例するからです。',
 'Why does a pulse reflected from a fixed end come back upside down?','固定端で反射したパルスが上下逆さまに戻ってくるのはなぜですか？',
 r'The end cannot move, so at the wall the reflected wave must cancel the incident one at every instant. A mirror image with the opposite sign does exactly that: \(R=-1\).',
 r'端は動けないので、壁では反射波があらゆる瞬間に入射波を打ち消さなければなりません。符号が反対の鏡像がちょうどそれを満たし、\(R=-1\) となります。',
 [p('end','End','端',0,2,1,0)+[[['Joined string','弦をつなぐ'],['Fixed end','固定端'],['Free end','自由端']]],p('z',r'Impedance ratio \(z=Z_2/Z_1\)',r'インピーダンス比 \(z=Z_2/Z_1\)',0.05,20,0.05,3)]),
L('linwave-dispersion','2. Dispersion: phase velocity, group velocity and spreading','2. 分散：位相速度、群速度、波束の広がり',
 r"""A single sine wave \(e^{i(kx-\omega t)}\) has crests that move at the phase velocity \(\omega/k\), but it fills all of space and carries no message. A localized pulse is a superposition of many sine waves with wavenumbers near some \(k_0\), and how it moves depends on the dispersion relation \(\omega(k)\) of the medium.

Try: Choose the medium, drag \(k_0\) along the dispersion curve and watch the crests and the envelope part company.

On a stretched string \(\omega=ck\): every component has the same speed and the packet slides along unchanged. On deep water \(\omega=\sqrt{gk}\), for a relativistic field \(\omega=\sqrt{c^2k^2+\mu^2}\), and for a free quantum particle \(\omega=\hbar k^2/2m\). Then neighboring components drift in and out of phase, and the place where they all agree, the peak of the envelope, moves at the group velocity \(d\omega/dk\), while the crests inside it move at \(\omega/k\).

Energy and information travel with the envelope. Because the components spread over a range of \(k\), they also have a range of group velocities, and the packet widens at a rate set by \(\omega^{\prime\prime}(k_0)\).""",
 r"""一つの正弦波 \(e^{i(kx-\omega t)}\) の山は位相速度 \(\omega/k\) で動きますが、この波は空間全体を満たしていて、何の情報も運びません。局在したパルスは、ある \(k_0\) 付近の波数をもつ多くの正弦波の重ね合わせで、その動き方は媒質の分散関係 \(\omega(k)\) で決まります。

試す：媒質を選び、分散曲線に沿って \(k_0\) をドラッグし、山と包絡線が別れていく様子を見てください。

張った弦では \(\omega=ck\) で、すべての成分が同じ速さをもつので、波束は形を変えずに滑っていきます。深い水では \(\omega=\sqrt{gk}\)、相対論的な場では \(\omega=\sqrt{c^2k^2+\mu^2}\)、自由な量子粒子では \(\omega=\hbar k^2/2m\) です。このとき隣り合う成分は位相がそろったりずれたりし、すべてがそろう場所、つまり包絡線の頂点は群速度 \(d\omega/dk\) で動き、その中の山は \(\omega/k\) で動きます。

エネルギーと情報は包絡線とともに伝わります。成分には \(k\) の幅があるので群速度にも幅があり、波束は \(\omega^{\prime\prime}(k_0)\) で決まる割合で広がります。""",
 [('Wave packet','波束',r"\psi(x,t)=\int A(k)\,e^{i(kx-\omega(k)t)}\,dk"),
  ('Phase velocity','位相速度',r"v_p=\frac{\omega}{k}"),
  ('Group velocity','群速度',r"v_g=\frac{d\omega}{dk}"),
  ('Width of the packet','波束の幅',r"\sigma(t)=\sigma_0\sqrt{1+\Bigl(\frac{\omega''(k_0)\,t}{2\sigma_0^2}\Bigr)^2}")],
 r'A swell with a period of 14 s on the open ocean has \(\omega=2\pi/14=0.449\) rad/s. From \(\omega^2=gk\) its wavelength is \(gT^2/2\pi=306\) m, its crests move at \(g/\omega=21.9\) m/s, and its energy at half that, 10.9 m/s. A storm 4000 km away is therefore heard on the beach about 102 hours, or four and a quarter days, after it raised the swell, and the long-period waves arrive first because \(v_g=gT/4\pi\) grows with the period. For an electron of wavelength 1 nm the phase velocity is \(h/2m\lambda=3.64\times10^5\) m/s and the group velocity, the electron’s own speed, is twice that.',
 r'外洋の周期 14 s のうねりでは \(\omega=2\pi/14=0.449\) rad/s です。\(\omega^2=gk\) から波長は \(gT^2/2\pi=306\) m、山は \(g/\omega=21.9\) m/s で動き、エネルギーはその半分の 10.9 m/s で進みます。したがって 4000 km 離れた嵐が起こしたうねりは、約 102 時間、つまり 4 日と 6 時間ほど後に浜に届きます。\(v_g=gT/4\pi\) は周期とともに大きくなるので、周期の長い波が先に届きます。波長 1 nm の電子では、位相速度は \(h/2m\lambda=3.64\times10^5\) m/s で、群速度、すなわち電子そのものの速さはその 2 倍です。',
 r'The figures use units in which \(v_g=1\) at \(k_0=4\) (0.8 for Klein–Gordon), and the packet is a sum of a hundred or so sine waves, which repeats only beyond 150 units. The width formula keeps only the quadratic term of \(\omega(k)\); it is exact for the Schrödinger case and shown beside the computed width for the others. The group velocity loses its meaning where the medium absorbs strongly near a resonance: there it can exceed \(c\) without any signal doing so.',
 r'図では \(k_0=4\) で \(v_g=1\)（クライン–ゴルドンでは 0.8）となる単位を使い、波束は百個ほどの正弦波の和で、150 単位より先でしか繰り返しません。幅の式は \(\omega(k)\) の 2 次の項だけを残したもので、シュレーディンガーの場合には厳密です。他の場合は計算した幅と並べて示しています。共鳴の近くで媒質が強く吸収する所では群速度は意味を失い、どんな信号もそうしないのに \(c\) を超えることがあります。',
 'Can the group velocity be larger than the phase velocity?','群速度が位相速度より大きくなることはありますか？',
 r'Yes. Whenever \(\omega\) grows faster than \(k\), as for capillary ripples (\(v_g=\tfrac32v_p\)) or a free quantum particle (\(v_g=2v_p\)), the envelope outruns its crests, which appear at its front and drift backwards through it.',
 r'あります。表面張力波（\(v_g=\tfrac32v_p\)）や自由な量子粒子（\(v_g=2v_p\)）のように \(\omega\) が \(k\) より速く増えるときは、包絡線が山を追い越し、山は前で現れて後ろへ下がっていきます。',
 [p('mode','Medium','媒質',0,3,1,1)+[[['String','弦'],['Deep water','深水波'],['Klein–Gordon','クライン–ゴルドン'],['Schrödinger','シュレーディンガー']]],p('k0',r'Central wavenumber \(k_0\)',r'中心の波数 \(k_0\)',3,8,0.1,4),p('s0',r'Initial width \(\sigma_0\)',r'最初の幅 \(\sigma_0\)',1.2,5,0.1,1.6),p('t',r'Time \(t\)',r'時間 \(t\)',0,40,0.5,28)]),
L('linwave-drum','3. Standing modes of a drumhead: Bessel functions and where to strike','3. ドラムヘッドの定在波のモード：ベッセル関数と打つ場所',
 r"""A drumhead is a membrane under tension \(\tau\) per unit length, fixed at its rim, and small displacements obey the two-dimensional wave equation with speed \(c=\sqrt{\tau/\sigma}\). Separating variables in polar coordinates gives the normal modes \(J_m(j_{mn}r/a)\cos m\theta\): \(m\) nodal diameters, and \(n\) nodal circles counting the rim, where \(j_{mn}\) is the \(n\)-th zero of the Bessel function \(J_m\). Each mode oscillates at \(\omega_{mn}=j_{mn}c/a\), and the ratios 1, 1.594, 2.136, 2.296, 2.653, … are not whole numbers, so the overtones of a drum are inharmonic.

Try: Move the strike from the center toward the rim and widen the mallet, and see which modes ring.

A mallet blow gives the head a brief velocity near one point, and the strike divides its energy among the modes in proportion to the square of each mode shape at that point. Strike the center and only the axisymmetric modes \((0,n)\) sound; strike on a nodal circle and that mode is silent; strike near the rim and high modes take over.

A broad, soft mallet averages over its contact patch and filters out the high modes by \(e^{-j^2w^2/4}\), which is why felt sounds darker than wood. The 3D drum adds up its modes exactly, so the ripple spreads, reflects from the hoop and never repeats.""",
 r"""ドラムヘッドは単位長さあたり張力 \(\tau\) で張られ、縁を固定された膜で、小さな変位は速さ \(c=\sqrt{\tau/\sigma}\) の 2 次元の波動方程式に従います。極座標で変数分離すると、基準振動 \(J_m(j_{mn}r/a)\cos m\theta\) が得られます。節直径が \(m\) 本、縁を含めた節円が \(n\) 本で、\(j_{mn}\) はベッセル関数 \(J_m\) の \(n\) 番目の零点です。各モードは \(\omega_{mn}=j_{mn}c/a\) で振動し、その比 1、1.594、2.136、2.296、2.653、… は整数ではないので、太鼓の倍音は非調和です。

試す：打点を中心から縁へ動かし、マレットの幅を広げて、どのモードが鳴るかを見てください。

マレットで打つと、ヘッドの 1 点の近くに短い間だけ速度が与えられ、エネルギーは打点での各モードの形の 2 乗に比例して分けられます。中心を打つと軸対称なモード \((0,n)\) だけが鳴り、節円の上を打つとそのモードは鳴らず、縁の近くを打つと高いモードが優勢になります。

広くて柔らかいマレットは接触する範囲で平均をとり、高いモードを \(e^{-j^2w^2/4}\) で取り除くので、フェルトは木より暗い音になります。3D の太鼓はモードを厳密に足し合わせているので、波紋は広がり、フープで反射し、決して繰り返しません。""",
 [('Wave equation','波動方程式',r"u_{tt}=c^2\nabla^2u"),
  ('Fixed rim','固定された縁',r"u(a,\theta,t)=0"),
  ('Sum of modes','モードの和',r"u=\sum_{m,n}b_{mn}\,J_m\!\Bigl(\frac{j_{mn}r}{a}\Bigr)\cos m\theta\,\frac{\sin\omega_{mn}t}{\omega_{mn}}"),
  ('Mode frequencies','モードの振動数',r"\omega_{mn}=\frac{j_{mn}c}{a}"),
  ('Wave speed','波の速さ',r"c=\sqrt{\tau/\sigma}")],
 r'A 14-inch head (\(a=0.1778\) m) of polyester film 0.19 mm thick (\(\sigma=0.264\ \mathrm{kg/m^2}\)) at \(\tau=3000\) N/m has \(c=106.6\) m/s. In vacuum its fundamental would be \(f_{01}=2.4048\times106.6/(2\pi\times0.1778)=229\) Hz, with \(f_{11}=366\) Hz, \(f_{21}=490\) Hz, \(f_{02}=527\) Hz and \(f_{31}=609\) Hz. The nodal circle of the \((0,2)\) mode lies at \(r=(2.4048/5.5201)a=0.436a=7.7\) cm from the center; a strike anywhere on it leaves that mode silent. Doubling the tension raises every mode by a factor \(\sqrt2\), exactly six semitones.',
 r'厚さ 0.19 mm のポリエステルフィルム（\(\sigma=0.264\ \mathrm{kg/m^2}\)）でできた 14 インチのヘッド（\(a=0.1778\) m）を \(\tau=3000\) N/m で張ると \(c=106.6\) m/s です。真空中なら基本振動は \(f_{01}=2.4048\times106.6/(2\pi\times0.1778)=229\) Hz で、\(f_{11}=366\) Hz、\(f_{21}=490\) Hz、\(f_{02}=527\) Hz、\(f_{31}=609\) Hz が続きます。\((0,2)\) モードの節円は中心から \(r=(2.4048/5.5201)a=0.436a=7.7\) cm の所にあり、その上のどこを打ってもこのモードは鳴りません。張力を 2 倍にすると、すべてのモードが \(\sqrt2\) 倍、つまりちょうど 6 半音上がります。',
 r'An ideal membrane: no stiffness, no damping, and no air. A real drum pushes air, which lowers every mode (the axisymmetric ones most) and couples the two heads; in timpani the air loading pulls the \((1,1)\), \((2,1)\) and \((3,1)\) modes close to the ratios 2 : 3 : 4, which is what gives them a definite pitch. Each mode with \(m\ge1\) also has a partner with \(\sin m\theta\) at the same frequency; a strike excites only the one aligned with it. The mallet is modeled as a Gaussian velocity of width \(w\), kept at least \(2.5w\) inside the hoop so that the whole blow lands on the head; the displacement in the figure is greatly exaggerated.',
 r'理想的な膜とし、硬さも減衰も空気もないものとします。実際の太鼓は空気を押すので、すべてのモードが下がり（軸対称なものほど大きく）、二つのヘッドが結合します。ティンパニでは空気の効果が \((1,1)\)、\((2,1)\)、\((3,1)\) モードを 2 : 3 : 4 の比に近づけ、それがはっきりした音程を生みます。\(m\ge1\) の各モードには、同じ周波数で \(\sin m\theta\) をもつ相手もありますが、打撃はそれと向きのそろったほうだけを励起します。マレットは幅 \(w\) のガウス型の速度分布として扱い、打撃全体がヘッドに当たるよう、フープから \(2.5w\) 以上内側に置きます。図の変位は大きく誇張しています。',
 'Why does a drum have a less definite pitch than a guitar string?','太鼓の音程がギターの弦よりあいまいなのはなぜですか？',
 r'A string’s modes are at whole multiples of the fundamental, so together they form one periodic tone. A membrane’s modes sit at the zeros of Bessel functions, 1, 1.59, 2.14, 2.30, …, which no single pitch explains.',
 r'弦のモードは基本振動の整数倍にあるので、合わせて一つの周期的な音になります。膜のモードはベッセル関数の零点 1、1.59、2.14、2.30、… にあり、どの一つの音程でも説明できません。',
 [p('mode','Show','表示',0,1,1,0)+[[['Mallet strike','マレットで打つ'],['One mode','単一のモード']]],p('r0',r'Strike radius \(r_0/a\)',r'打点の半径 \(r_0/a\)',0,0.75,0.01,0.35),p('w',r'Mallet width \(w/a\)',r'マレットの幅 \(w/a\)',0.1,0.2,0.01,0.12),p('m',r'Mode \(m\) (diameters)',r'モード \(m\)（直径）',0,6,1,1),p('n',r'Mode \(n\) (circles)',r'モード \(n\)（円）',1,4,1,2)])])
